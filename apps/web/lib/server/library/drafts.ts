import 'server-only'
import type { DocSection, FigureDoc, ModuleDoc, ModuleRecord } from '@knowlab/shared/types'
import { LEVEL_LABEL } from '@knowlab/shared/types'
import { FIGURE_VARIANTS, ICONS, TONES, figureIssues, parseFigure } from '@knowlab/shared/figure'
import { criteriaMet } from '@knowlab/shared/match'
import { itemErrors } from '@knowlab/shared/rules'
import { generate } from '@/lib/server/ai'
import { ApiError } from '@/lib/server/errors'
import { applyAiDraft, getModule } from './modules'
import { cleanModuleDoc, cleanText } from '@knowlab/shared/clean'

/* ───────── Draft with AI ─────────
   Writes a first draft of one part of a module from its brief (title,
   objectives, labels), what the module already says, and the author's notes.
   A part is a section, or the click-through steps of one lesson. The Studio
   drafts a whole module by asking for its parts in order: the basics, hook and
   lessons first (everything else is written to them), then the rest side by
   side.

   The model only ever produces a draft: the section is flagged as unchecked,
   and a module cannot be published until a person has checked every flagged
   section. Replies are constrained to a JSON schema, then pass through the
   same cleaning and checks as anything typed into the Studio; a picture or a
   task that would not work is repaired where that is safe, or left out. */

type Json = Record<string, unknown>
const S = { type: 'string' } as const
const B = { type: 'boolean' } as const
const N = { type: 'number' } as const
const obj = (properties: Json) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})
const list = (items: Json) => ({ type: 'array', items })
const oneOf = (values: readonly string[]) => ({
  type: 'string',
  enum: [...values],
})

const OPTION = obj({ text: S, correct: B, rationale: S })
const ITEM = obj({
  prompt: S,
  options: list(OPTION),
  hints: list(S),
  review: S,
})
/** A question that may be left out: an empty prompt means none. */
const ASK = obj({ prompt: S, options: list(OPTION) })
const FIG = obj({
  kind: oneOf(['none', 'window', 'flow', 'iso', 'compare']),
  variant: S,
  title: S,
  body: S,
  notes: list(S),
})

interface Task {
  schema: Json
  /** what to write, in the model's instructions */
  ask: (doc: ModuleDoc) => string
  /** rough reply size, for the token cap */
  tokens: number
  apply: (doc: ModuleDoc, out: Json) => void
}

const ITEM_RULES =
  'Each question has exactly four options, exactly one marked correct. Wrong options are plausible mistakes a real learner makes, not jokes. Every option gets a rationale of one or two sentences that says why it is right or wrong (never just "Correct" or "Incorrect", and never starting with "Yes" or "Right"). Vary where the correct option sits.'

const SAY_RULES = '"say" is what a warm narrator says over it, read aloud by a voice: two to four sentences that explain why, not a reading of what is on screen. Written for the ear: no symbols, code, links or abbreviations a voice would stumble on.'

const FIGURE_RULES = `Pictures ("figure" fields) are drawn by the app from a few lines of text, so they match the platform's look. Use one wherever a picture shows the idea better than words; pick the kind that fits:
- kind "window": a real app window. variant "terminal" (commands and output), "chat" (a message and the reply), "editor" (a file or code), "browser" (a web page). body: one line per window line. A line starts with a mark and a space: "> " what the person types, "$ " a shell command, "~ " something an AI agent does, "? " a question waiting for an answer, "+ " an added line, "- " a removed line, "= " a success, "! " a warning or error, "# " a quiet comment. A line with no mark is ordinary output (in a chat, the reply). At most 14 lines. Write the real thing: the actual command, the actual message, the actual output.
- kind "flow": boxes joined by arrows. variant "line" (a process, in order) or "loop" (a cycle that repeats). body: one box per line, "Label | short detail | icon | tone". 3 to 6 boxes.
- kind "iso": an isometric 3D diagram. variant "stack" (layers, the top layer first, no links) or "blocks" (the parts of a system and what passes between them). body: one block per line, "Label | short detail | icon | tone", and for blocks a grid place after the tone, "@column,row" (columns 0 to 3, rows 0 to 2, one block per place); then link lines "Label A -> Label B : what flows", using labels exactly as written. 3 to 6 blocks.
- kind "compare": two cards side by side, a weak version and a strong one. body: the first half starts "bad: Heading", then a line or two of text, then weakness points "! point"; then a line holding only ---; then the second half starts "good: Heading", text, then strength points "= point".
- kind "none": no picture (variant, title and body empty, notes an empty list).
icon is one of: ${ICONS.join(', ')}. tone is one of: ${TONES.join(', ')} (rust for a problem, green for success, teal for the main actor, slate for background systems). Labels are one to three words; details are under six words.
"title" is the window title, file name or a heading of a few words. Put a marker on the one to three things worth noticing by ending their line with {1}, {2} or {3}, and give "notes": one short sentence per marker, in order (note 1 explains {1}).
Example, kind "iso", variant "blocks", title "Where the context comes from":
Ticket system | refund tickets | database | slate @0,0
You | copy and paste | person | rust @1,1 {1}
Assistant | sees only pastes | agent | teal @3,1 {2}
Ticket system -> You : CSV export
You -> Assistant : pasted text
with notes ["Every piece of context passes through you, by hand.", "The assistant only knows what you remembered to paste."].`

/* ───────── Turning a reply into module content ───────── */

const LINK = /^(.+?)\s*(<->|->)\s*(.+?)(?:\s*:\s*(.*))?$/
const strip = (s: string) =>
  s
    .replace(/\{\d+\}/g, '')
    .replace(/@\s*\d+\s*,\s*\d+/, '')
    .trim()

/** A drafted picture, repaired where that is safe (stray markers, links to blocks that are not there, too many lines), or null. */
export function toFigure(raw: unknown): FigureDoc | null {
  const r = (raw ?? {}) as Json
  const kind = r.kind as FigureDoc['kind']
  if (!kind || (kind as string) === 'none' || !(kind in FIGURE_VARIANTS) || kind === 'image') return null
  const variants = FIGURE_VARIANTS[kind]
  const notes = (Array.isArray(r.notes) ? r.notes : []).filter((n): n is string => typeof n === 'string' && !!n.trim()).slice(0, 6)
  let body = String(r.body ?? '')
    .replace(/\r/g, '')
    .trim()
  if (!body) return null
  // a marker with no note to go with it is dropped
  body = body.replace(/\s*\{(\d+)\}/g, (m, n) => (Number(n) >= 1 && Number(n) <= notes.length ? m : ''))
  const f: FigureDoc = {
    kind,
    variant: variants.includes(String(r.variant)) ? String(r.variant) : variants[0],
    title: String(r.title ?? '').slice(0, 120),
    body,
    notes,
    src: '',
    alt: '',
  }
  if (kind === 'window') f.body = body.split('\n').slice(0, 22).join('\n')
  if (kind === 'iso') {
    const p = parseFigure(f)
    const labels = new Set(p.kind === 'iso' ? p.nodes.map((n) => n.label.toLowerCase()) : [])
    f.body = f.body
      .split('\n')
      .filter((l) => {
        const m = !l.includes('|') && LINK.exec(l.trim())
        if (!m) return true
        return f.variant === 'blocks' && labels.has(strip(m[1]).toLowerCase()) && labels.has(strip(m[3]).toLowerCase())
      })
      .join('\n')
  }
  return figureIssues(f).length ? null : f
}

const asked = (raw: unknown, key: string) => {
  const q = (raw ?? {}) as Json
  const options = Array.isArray(q.options) ? q.options : []
  return String(q.prompt ?? '').trim() && options.length >= 2 ? { key, kind: 'choice', prompt: q.prompt, options, hints: [], review: '' } : null
}

/** A drafted practice task, in the Studio's shape; null when it would not work. */
function toTask(raw: Json): Json | null {
  const kind = String(raw.kind)
  const base = {
    prompt: raw.prompt,
    hints: raw.hints,
    explain: raw.explain,
    figure: toFigure(raw.figure),
    review: '',
  }
  if (kind === 'sort') {
    const groups = ((raw.groups as string[]) ?? []).filter((g) => g.trim()).slice(0, 4)
    const cards = ((raw.cards as Json[]) ?? []).filter((c) => String(c.text ?? '').trim() && Number(c.group) >= 0 && Number(c.group) < groups.length).slice(0, 10)
    return {
      ...base,
      kind,
      buckets: groups,
      lines: cards.map((c) => c.text),
      sortKey: cards.map((c) => Math.floor(Number(c.group))),
    }
  }
  if (kind === 'write') {
    const solution = String(raw.solution ?? '')
    // a criterion the model answer itself does not meet would make the task impossible: it goes
    const criteria = ((raw.criteria as Json[]) ?? []).filter((c) => String(c.label ?? '').trim() && criteriaMet(solution, [c as never])[0]).slice(0, 6)
    const starter = criteria.length && criteriaMet(String(raw.starter ?? ''), criteria as never).every(Boolean) ? '' : raw.starter
    return { ...base, kind, starter, criteria, solution }
  }
  if (kind === 'order') return { ...base, kind, lines: raw.lines }
  return { ...base, kind: 'choice', options: raw.options, explain: '' }
}

/** Keep the tasks that pass the publish checks once cleaned; drop the rest. */
function working(doc: ModuleDoc, tasks: Json[]) {
  const cleaned = cleanModuleDoc({ ...doc, practice: tasks }).practice
  return cleaned.filter((it) => !itemErrors(it).length)
}

const TASKS: Record<DocSection, Task> = {
  basics: {
    schema: obj({
      summary: S,
      objectives: list(S),
      topic: S,
      minutes: N,
      teaches: list(S),
      requires: list(S),
    }),
    ask: () =>
      'Write the basics. "summary": the catalogue summary, one or two sentences on what the learner gets. "objectives": three learning objectives, each one observable action starting with a verb such as "Explain", "Use", "Decide", "Write". "topic": the subject area in one to three words (for example "AI tools" or "Web development"). "minutes": the total learning time, between 20 and 40. "teaches": three to five short skill names the module teaches (two to four words each). "requires": up to three skills the learner should already have (an empty list if none).',
    tokens: 800,
    apply: (doc, o) => {
      doc.summary = o.summary as string
      doc.objectives = o.objectives as string[]
      doc.labels.teaches = o.teaches as string[]
      doc.labels.requires = o.requires as string[]
      if (!doc.labels.topic.trim()) doc.labels.topic = String(o.topic ?? '').slice(0, 60)
      if (doc.labels.minutes < 5) doc.labels.minutes = Math.min(60, Math.max(10, Math.round(Number(o.minutes) / 5) * 5 || 25))
    },
  },
  hook: {
    schema: obj({
      scenario: S,
      question: S,
      objective: S,
      say: S,
      figure: FIG,
      guess: ASK,
    }),
    ask: () =>
      `Write the problem hook that opens the module. "scenario": a real workplace problem in 90 to 150 words, with specific details (who, what went wrong, what it cost), that this module teaches the learner to handle. Do not solve it. "question": the one question the scenario leaves open and the module answers. "objective": which learning objective this sets up, in one sentence. "say": 40 to 90 words a narrator says over the hook to set the scene, without reading the text out. "figure": a picture of the problem (the systems involved, the broken output, what was missing). "guess": one multiple-choice question asked before any teaching ("What went wrong here?"), where the tempting wrong answers are what people usually believe; four options, one correct, each with a rationale. ${FIGURE_RULES}`,
    tokens: 1800,
    apply: (doc, o) => {
      doc.hook = {
        ...doc.hook,
        scenario: o.scenario as string,
        // the drafted question asks what went wrong; it is not a decision with consequences
        problem: '',
        risk: '',
        question: o.question as string,
        objective: o.objective as string,
        say: o.say as string,
        audio: '',
        figure: toFigure(o.figure),
        guess: asked(o.guess, 'guess') as never,
      }
    },
  },
  concept: {
    schema: obj({
      lessons: list(
        obj({
          title: S,
          goal: S,
          concepts: list(S),
          minutes: N,
          transcript: S,
          check: obj({ prompt: S, options: list(OPTION) }),
        }),
      ),
    }),
    ask: () =>
      `Write the concept stage as three short lessons (four only if the objectives truly need it). Each lesson covers one idea. "title": a short name. "goal": what the learner can do after it, in one sentence. "concepts": two to four key terms. "minutes": the spoken length, between 1 and 2.5. "transcript": the narration, 150 to 320 words, conversational, built around one concrete example; it is read aloud and also shown as text, so it must make sense without seeing anything. "check": one question that tests the lesson's idea straight after it. ${ITEM_RULES}`,
    tokens: 4200,
    apply: (doc, o) => {
      // a new draft of the words keeps what a person built in each lesson: its steps, pictures and recording
      const was = doc.concept.videos
      doc.concept.videos = (o.lessons as Json[]).map((l, i) => ({
        key: was[i]?.key ?? '',
        title: l.title as string,
        goal: l.goal as string,
        concepts: l.concepts as string[],
        minutes: l.minutes as number,
        transcript: l.transcript as string,
        src: was[i]?.src ?? '',
        captions: was[i]?.captions ?? '',
        steps: was[i]?.steps ?? [],
        check: {
          ...(l.check as Json),
          key: 'check',
          hints: [],
          review: '',
        } as never,
        // these were about the lesson as it read before
        again: null,
        recap: [],
      }))
    },
  },
  worked: {
    schema: obj({
      problem: S,
      steps: list(obj({ title: S, body: S, say: S, figure: FIG, think: ASK })),
      takeaway: S,
      yourTurn: S,
    }),
    ask: () =>
      `Write the worked example: one realistic problem solved step by step, so the learner sees how an expert thinks. "problem": the problem, in two to four sentences. "steps": three to five steps that solve it. Each has a "title" that names the move (a few words), a "body" of two to four sentences that shows the reasoning, not just the action, a "figure" that shows the real artifact at that point (the prompt as it now reads, the terminal, the file, the plan), and ${SAY_RULES} On the one or two steps where the expert's choice matters most (never the first step), "think" is a multiple-choice question asked before the step opens ("What would you do next?"): four options, one correct, each with a rationale. On the other steps "think" has an empty prompt and no options. "takeaway": the one thing to remember, in a sentence or two. "yourTurn": a similar problem for the learner to try alone, without the solution. ${FIGURE_RULES}`,
    tokens: 4200,
    apply: (doc, o) => {
      doc.worked = {
        problem: o.problem as string,
        steps: (o.steps as Json[]).map((s, i) => ({
          key: doc.worked.steps[i]?.key ?? '',
          title: s.title as string,
          body: s.body as string,
          figure: toFigure(s.figure),
          scene: null,
          think: asked(s.think, 'think') as never,
          say: s.say as string,
          audio: '',
        })),
        takeaway: o.takeaway as string,
        yourTurn: o.yourTurn as string,
      }
    },
  },
  practice: {
    schema: obj({
      tasks: list(
        obj({
          kind: oneOf(['choice', 'sort', 'write', 'order']),
          prompt: S,
          hints: list(S),
          explain: S,
          figure: FIG,
          options: list(OPTION),
          groups: list(S),
          cards: list(obj({ text: S, group: N })),
          lines: list(S),
          starter: S,
          criteria: list(obj({ label: S, any: list(S) })),
          solution: S,
        }),
      ),
    }),
    ask: () =>
      `Write four guided practice tasks, easiest first, each applying an objective to a small realistic situation. Use these kinds, in this order:
1. kind "choice": a multiple-choice question about a picture or a short situation. ${ITEM_RULES}
2. kind "sort": the learner sorts six to eight short cards into two or three groups ("groups": the group names; "cards": each with its "text" and the "group" it belongs in, counting from 0). Mix the groups up in the card order.
3. kind "write": the learner writes or rewrites something real (a prompt, an instruction, a message, a plan). "starter": what the text box starts with, often a weak version to improve (or empty). "criteria": three or four things a good answer does, each with a "label" shown to the learner (for example "Says who the summary is for") and "any": three to six short words or phrases, any one of which shows the criterion is met (matching ignores case; keep phrases short and likely, such as "audience", "for the", "reader"). "solution": a model answer that contains at least one phrase of every criterion. The starter must not already meet every criterion.
4. kind "order": the learner puts four to six steps of a process back in order ("lines": the steps in the correct order, each different).
Every task: "prompt" says exactly what to do; "hints": two hints, the first points to the idea, the second narrows it down, neither gives the answer away; "explain": for every kind except choice, two or three sentences on why the answer is the answer (for choice, an empty string); "figure": a picture the task is about where it helps, otherwise kind "none". Fields a kind does not use are empty strings or empty lists. ${FIGURE_RULES}`,
    tokens: 4200,
    apply: (doc, o) => {
      const tasks = working(doc, (o.tasks as Json[]).map(toTask).filter(Boolean) as Json[])
      // nothing usable came back: keep the tasks that are there
      if (!tasks.length) throw new ApiError('The draft had no task that works, so nothing was changed. Try again, or add a note about what you want.', 502)
      doc.practice = tasks
    },
  },
  scenario: {
    schema: obj({
      title: S,
      context: S,
      figure: FIG,
      decision: S,
      options: list(obj({ text: S, expert: B, consequence: S })),
      debrief: S,
    }),
    ask: () =>
      `Write the scenario lab: a realistic situation where the learner has to make a judgement call using this module. "title": a short name. "context": the situation in 100 to 180 words, with enough detail to decide. "figure": what the learner is looking at when they decide (the output, the message, the dashboard). "decision": the question the learner must answer. "options": three choices a sensible person might make, exactly one marked expert; each has a "consequence" of two or three sentences describing what happens next if it is chosen. "debrief": what an expert weighs up here and why, in 60 to 120 words. ${FIGURE_RULES}`,
    tokens: 2000,
    apply: (doc, o) => {
      doc.scenario = {
        enabled: true,
        title: o.title as string,
        context: o.context as string,
        decision: o.decision as string,
        figure: toFigure(o.figure),
        options: (o.options as Json[]).map((x) => ({
          key: '',
          text: x.text as string,
          expert: x.expert === true,
          consequence: x.consequence as string,
        })),
        debrief: o.debrief as string,
      }
    },
  },
  quiz: {
    schema: obj({ setA: list(ITEM), setB: list(ITEM) }),
    ask: () =>
      `Write two quiz question sets, A and B, of four questions each. The sets test the same objectives with different questions, so a learner who retries gets fresh ones. Questions ask the learner to apply an idea to a new situation, not to recall wording from the lessons. ${ITEM_RULES} "review" names the lesson or stage to revisit if the question is missed (for example "Lesson 2: …"). Leave "hints" as an empty list.`,
    tokens: 5200,
    apply: (doc, o) => {
      doc.quiz.variants = [o.setA, o.setB] as never
    },
  },
  precheck: {
    schema: obj({ items: list(ITEM) }),
    ask: () =>
      `Write a pre-check of four questions. A learner who answers them correctly already has this module's skills and can skip it, so cover every objective and make each question need real understanding. ${ITEM_RULES} Leave "hints" as an empty list and "review" as an empty string.`,
    tokens: 2600,
    apply: (doc, o) => {
      doc.precheck = o.items as never
    },
  },
  cheatSheet: {
    schema: obj({ points: list(S) }),
    ask: () => 'Write the cheat sheet: five to seven key points the learner keeps after the module. Each is one or two sentences, stands on its own, and is something to act on (a rule of thumb, a check to run, a step order), not a topic heading.',
    tokens: 700,
    apply: (doc, o) => {
      doc.cheatSheet = o.points as string[]
    },
  },
  overview: {
    schema: obj({ title: S, lines: list(obj({ host: S, text: S })) }),
    ask: () =>
      'Write the audio overview: a three to four minute conversation about this module between two hosts, read aloud by two voices. Host "A" is Maya, curious, who asks what a learner would ask and sums up; host "B" is Theo, a practitioner who gives concrete examples and is honest about limits. "title": a short title for the episode. "lines": 16 to 24 short turns that alternate between the hosts ("host" is "A" or "B"), 450 to 650 words in all, in natural spoken English with contractions. Tell one concrete story or analogy, cover the key ideas of the lessons, and end with the one thing to remember. No greetings about a podcast, no reading of lists, no markdown, and no symbols that cannot be read aloud.',
    tokens: 2200,
    apply: (doc, o) => {
      const script = (o.lines as Json[]).map((l) => `${l.host === 'B' ? 'B' : 'A'}: ${String(l.text).replace(/\s*\n\s*/g, ' ')}`).join('\n')
      const hosts = doc.overview.hosts.filter((h) => h.trim()).length === 2 ? doc.overview.hosts : ['Maya', 'Theo']
      // a new script needs a new recording, so the old one is dropped
      doc.overview = {
        title: o.title as string,
        hosts,
        script,
        audio: '',
        cues: [],
      }
    },
  },
}

/** The click-through steps of one lesson: a caption and a picture each, what the narrator says, and a question on one of them. */
const stepsTask = (lesson: number): Task => ({
  schema: obj({
    steps: list(obj({ caption: S, say: S, figure: FIG, predict: ASK })),
  }),
  ask: (doc) => {
    const v = doc.concept.videos[lesson]
    return `Turn lesson ${lesson + 1}, "${v.title}", into three to five steps the learner clicks through or listens to. Here is the lesson's narration:
<lesson_transcript>
${v.transcript.trim()}
</lesson_transcript>
Each step teaches one small idea of the lesson, in order. "caption": what stays on screen, one or two sentences. "figure": the picture for this step, showing the idea concretely (a real window, a flow, an isometric diagram, or a weak-versus-strong comparison); vary the kinds across the steps. ${SAY_RULES} On one step in the middle of the lesson, "predict" is a multiple-choice question asked before the next step opens ("What happens next?" or "Which would you pick?"): four options, one correct, each with a rationale. On the other steps "predict" has an empty prompt and no options. ${FIGURE_RULES}`
  },
  tokens: 3200,
  apply: (doc, o) => {
    const v = doc.concept.videos[lesson]
    v.steps = (o.steps as Json[]).map((s) => {
      const figure = toFigure(s.figure)
      return {
        key: '',
        caption: s.caption as string,
        kind: figure ? 'figure' : 'text',
        figure,
        say: s.say as string,
        audio: '',
        code: '',
        codeB: '',
        labelA: '',
        labelB: '',
        highlight: [],
        preview: false,
        predict: asked(s.predict, 'predict') as never,
      }
    })
  },
})

const SYSTEM = `You are an instructional designer drafting part of a short, interactive online learning module for working adults. A subject-matter expert will check and edit everything you write before any learner sees it, so write a complete, polished first draft and never leave placeholders or notes to the editor.

Write in plain, direct language and address the learner as "you". Use concrete, realistic workplace situations that fit the module's topic, level and job roles, and keep one thread running through the module where you can (the same team, the same kind of problem). Stay within what the module brief and the author's notes support: where a specific detail (a number, a product behaviour, a menu name, a rule or regulation) is not given and you are not certain of it, keep the example general instead of inventing specifics.

Every field is plain text shown exactly as written: no markdown, no headings, no bullet characters, no emoji.`

const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).trimEnd()}…` : s)

/** The module so far, in a form the model can read: the brief first, then what other sections already say. */
function brief(doc: ModuleDoc, skip: DocSection): string {
  const L = doc.labels
  const lines = [
    `Title: ${doc.title}`,
    doc.summary.trim() && `Summary: ${doc.summary.trim()}`,
    L.topic && `Topic: ${L.topic}`,
    `Level: ${LEVEL_LABEL[L.level]}`,
    L.minutes >= 5 && `Planned learning time: ${L.minutes} minutes`,
    L.jobs.length && `Written for: ${L.jobs.join(', ')}`,
    L.teaches.length && `Skills it teaches: ${L.teaches.join(', ')}`,
    L.requires.length && `Skills the learner already has: ${L.requires.join(', ')}`,
  ].filter(Boolean)
  const objectives = doc.objectives.filter((o) => o.trim())
  if (objectives.length && skip !== 'basics') lines.push('Learning objectives:', ...objectives.map((o, i) => `  ${i + 1}. ${o}`))

  const so: string[] = []
  if (skip !== 'hook' && doc.hook.scenario.trim()) so.push(`Problem hook: ${clip(doc.hook.scenario.trim(), 500)}\nHook question: ${doc.hook.question.trim()}`)
  if (skip !== 'concept' && doc.concept.videos.length)
    so.push('Lessons:\n' + doc.concept.videos.map((v, i) => `  Lesson ${i + 1}: ${v.title}. ${v.goal} ${v.concepts.length ? `(${v.concepts.join(', ')})` : ''}\n    ${clip(v.transcript.trim(), 700)}`).join('\n'))
  if (skip !== 'worked' && doc.worked.problem.trim()) so.push(`Worked example problem: ${clip(doc.worked.problem.trim(), 400)}`)
  if (skip !== 'practice' && doc.practice.length) so.push('Practice tasks already written:\n' + doc.practice.map((p) => `  - ${clip(p.prompt.trim(), 200)}`).join('\n'))
  if (skip !== 'quiz' && doc.quiz.variants.some((v) => v.length))
    so.push(
      'Quiz questions already written (do not repeat them):\n' +
        doc.quiz.variants
          .flat()
          .map((p) => `  - ${clip(p.prompt.trim(), 200)}`)
          .join('\n'),
    )
  return `<module_brief>\n${lines.join('\n')}\n</module_brief>${so.length ? `\n\n<module_so_far>\n${so.join('\n\n')}\n</module_so_far>` : ''}`
}

const shaped = (v: unknown, schema: Json): boolean => {
  if (schema.type === 'string') return typeof v === 'string' && (!schema.enum || (schema.enum as string[]).includes(v))
  if (schema.type === 'boolean') return typeof v === 'boolean'
  if (schema.type === 'number') return typeof v === 'number' && Number.isFinite(v)
  if (schema.type === 'array') return Array.isArray(v) && v.length <= 40 && v.every((x) => shaped(x, schema.items as Json))
  if (schema.type === 'object') return !!v && typeof v === 'object' && !Array.isArray(v) && Object.entries(schema.properties as Json).every(([k, s]) => shaped((v as Json)[k], s as Json))
  return false
}

/** Pull the JSON object out of a reply (models without enforced schemas may wrap it in prose or a code fence). */
function parseReply(raw: string, schema: Json): string | null {
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try {
    const v = JSON.parse(raw.slice(start, end + 1)) as unknown
    return shaped(v, schema) ? JSON.stringify(v) : null
  } catch {
    return null
  }
}

/**
 * Draft one part of a module: a section, or (with `lesson`) the steps of one
 * lesson in the concept section. The result is saved as an unchecked AI draft.
 */
export async function draftSection(by: string, moduleId: string, section: DocSection, notes: unknown, lesson?: number): Promise<ModuleRecord> {
  if (!TASKS[section]) throw new ApiError('Unknown section.')
  const rec = await getModule(moduleId)
  if (rec.status === 'archived' || rec.status === 'in_review') throw new ApiError('Return this module to draft before drafting with AI.', 409)
  const doc = rec.draft
  const steps = lesson !== undefined
  if (steps && (section !== 'concept' || !Number.isInteger(lesson) || !doc.concept.videos[lesson!]?.transcript.trim())) throw new ApiError('That lesson has no narration yet, so its steps cannot be drafted.')
  const task = steps ? stepsTask(lesson!) : TASKS[section]
  const authorNotes = cleanText(notes, 2000)
  if (!doc.title.trim()) throw new ApiError('Give the module a title first, so the draft has something to work from.')
  if (section !== 'basics' && !doc.objectives.some((o) => o.trim()) && !authorNotes) throw new ApiError('Add at least one learning objective (or some notes) first. The draft is written to the objectives.')

  const prompt = `${brief(doc, steps ? 'overview' : section)}${authorNotes ? `\n\n<author_notes>\n${authorNotes}\n</author_notes>` : ''}\n\n${task.ask(doc)}\n\nReply with one JSON object that matches this schema, and nothing else:\n${JSON.stringify(task.schema)}`

  const { text, source } = await generate({
    learner: `studio:${by}`,
    key: `draft:${moduleId}:${section}${steps ? `:${lesson}` : ''}:${Date.now()}`,
    system: SYSTEM,
    prompt,
    maxTokens: task.tokens,
    schema: task.schema,
    effort: 'medium',
    timeoutMs: 270_000,
    cache: false,
    studio: true,
    clean: (raw) => parseReply(raw, task.schema),
  })
  const out = JSON.parse(text) as Json
  return applyAiDraft(
    by,
    moduleId,
    section,
    (d) => {
      // the lesson may have been removed while the draft was being written
      if (steps && !d.concept.videos[lesson!]) throw new ApiError('That lesson was removed while its steps were being drafted.', 409)
      task.apply(d, out)
    },
    source,
  )
}
