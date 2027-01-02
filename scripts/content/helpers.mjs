// Small helpers for writing module content as code. Every module file in
// scripts/content/ai builds its module with these, so all modules share one shape:
// the same shape the Content Studio saves (lib/library/types.ts ModuleDoc).

let n = 0
const next = (p) => `${p}${++n}`
/** Call before loading a module's file: its parts then get the same names whichever modules were loaded before it, so an unchanged module is seen as unchanged. */
export const freshNames = () => void (n = 0)

const blankItem = () => ({
  key: next('i'),
  kind: 'choice',
  prompt: '',
  options: [],
  lines: [],
  target: 0,
  gapText: '',
  bank: [],
  starter: '',
  checks: [],
  solution: '',
  explain: '',
  hints: [],
  review: '',
  see: '',
  figure: null,
  buckets: [],
  sortKey: [],
  criteria: [],
  mission: null,
  guide: null,
})

/** A picture written as lines. kind: window | flow | iso | compare | image (see lib/library/figure.ts for the grammar). */
export const fig = (kind, variant, title, body, notes = [], extra = {}) => ({ kind, variant, title, body, notes, src: extra.src ?? '', alt: extra.alt ?? '' })

/**
 * Multiple choice. right = [text, why it is right]; wrongs = [[text, why it is wrong], ...].
 * extra: { hints: [], review: 'where to look again (quiz only)', figure, see: [lesson, step] }
 * see says where the idea is taught, counting from 1; a miss links the learner there. [2] alone means the lesson.
 */
export const q = (prompt, right, wrongs, extra = {}) => ({
  ...blankItem(),
  prompt,
  options: [{ key: 'r', text: right[0], correct: true, rationale: right[1] }, ...wrongs.map((w, i) => ({ key: `w${i + 1}`, text: w[0], correct: false, rationale: w[1] }))],
  hints: extra.hints ?? [],
  review: extra.review ?? '',
  see: extra.see ?? '',
  figure: extra.figure ?? null,
})

/** True or false, for a pre-check: a statement, whether it is true, and why. */
export const yesNo = (prompt, isTrue, why, extra = {}) => ({
  ...blankItem(),
  prompt,
  options: [
    { key: 't', text: 'True', correct: isTrue, rationale: why },
    { key: 'f', text: 'False', correct: !isTrue, rationale: why },
  ],
  see: extra.see ?? '',
})

const hands = (kind, prompt, fields, extra) => ({ ...blankItem(), kind, prompt, hints: extra.hints ?? [], explain: extra.explain ?? '', see: extra.see ?? '', figure: extra.figure ?? null, ...fields })

/** Put lines back in order. `lines` are given in the right order; the player shuffles them. */
export const order = (prompt, lines, extra = {}) => hands('order', prompt, { lines }, extra)

/** Fill the blanks: write each blank in `text` as [[answer]] or [[answer|also accepted]]. `bank` holds extra wrong words. */
export const gap = (prompt, text, bank, extra = {}) => hands('gap', prompt, { gapText: text, bank }, extra)

/** Tap the one line that matters. `target` counts from 0. */
export const spot = (prompt, lines, target, extra = {}) => hands('spot', prompt, { lines, target }, extra)

/** Sort cards into groups. buckets = ['Group A', 'Group B']; cards = [['card text', 0], ['card text', 1], ...]. */
export const sort = (prompt, buckets, cards, extra = {}) => hands('sort', prompt, { buckets, lines: cards.map((c) => c[0]), sortKey: cards.map((c) => c[1]) }, extra)

/**
 * Write something (a prompt, an instruction, a config line) and have it checked.
 * criteria = [['what is checked, as the learner sees it', ['phrase', 'another phrase']], ...]:
 * a criterion is met when the text contains any of its phrases (case does not matter).
 */
export const write = (prompt, starter, criteria, solution, extra = {}) => hands('write', prompt, { starter, criteria: criteria.map(([label, any]) => ({ label, any })), solution }, extra)

/** A piece of a prompt: ['Reader', 'the words it adds']. */
const pieces = (xs) => xs.map(([label, text]) => ({ label, text }))

/**
 * Something to run in the learner's own AI tool, first roughly and then upgraded.
 * m: { dataLabel, tag, data, rough, parts: [['Reader', 'text'], ...], looks: [], sampleRough, sampleBetter }
 */
export const tryIt = (prompt, m, extra = {}) => hands('try', prompt, { mission: { ...m, parts: pieces(m.parts) } }, extra)

/**
 * One panel of a tool's screen, written as lines (the kinds and signs are in lib/library/screen.ts).
 * o: { note: 'a comment on its first ! or = line', buttons: ['Proceed', '*the one that is pressed'], early: true (there before the reply) }
 */
export const pane = (kind, title, body, o = {}) => ({ kind, title, body, note: o.note ?? '', buttons: o.buttons ?? [], early: !!o.early })

/**
 * A task done in the real tool, with one closing question that only a finished run can answer.
 * g: { tool, ui, minutes, need: [], links: [['Label', 'https://…']], steps: [['Title', 'what to do', { copy, file: [name, text], pane, recorded (the pane is for the recorded run only), stuck }], ...],
 *      sample (for people who cannot use the tool), ask, accept: ['13'], near: [[['9'], 'what that answer means'], ...] }
 */
export const doIt = (prompt, g, extra = {}) =>
  hands(
    'do',
    prompt,
    {
      guide: {
        ...g,
        links: g.links.map(([label, url]) => ({ label, url })),
        steps: g.steps.map(([title, body, o = {}]) => ({ title, body, copy: o.copy ?? '', file: o.file ? { name: o.file[0], text: o.file[1] } : null, pane: o.pane ?? null, recorded: !!o.recorded, stuck: o.stuck ?? '' })),
        near: g.near.map(([any, say]) => ({ any, say })),
      },
    },
    extra,
  )

/** The rows of a small practice file, without its head: each is a list of cells. */
export const rowsOf = (csv) => csv.split('\n').slice(1).map((row) => row.split(','))
/** What a practice file adds up to: `count` gives each row's share, from its cells and a helper that cuts a time down to its day. */
export const tally = (csv, count) => rowsOf(csv).reduce((n, row) => n + count(row, (at) => at.slice(0, 10)), 0)

/**
 * A worked step acted out in a drawing of the tool. head: ['Four words in.', 'Vague out.'].
 * o: { ui (chat | antigravity | claude-code | inspector | agent), app (the name on the window), file, status (the line at its foot), panes: [pane(...)],
 *      parts: [['Reader', 'text'], ...], fresh (how many of the last parts are new), reply, marks: [['✗', 'text']], before: { prompt, reply } }
 */
export const scene = (head, o) => ({ lead: head[0], punch: head[1], app: o.app ?? '', file: o.file, parts: pieces(o.parts), fresh: o.fresh ?? o.parts.length, reply: o.reply, marks: (o.marks ?? []).map(([m, text]) => ({ ok: m === '✓', text })), before: o.before ?? null, ui: o.ui ?? 'chat', status: o.status ?? '', panes: o.panes ?? [] })

/**
 * One step of a lesson. caption: what is on screen (one or two short sentences).
 * say: what the narrator says over it (two to four spoken sentences that explain, not repeat).
 * o: { figure, code, codeB, labelA, labelB, highlight, predict }
 */
export const step = (caption, say, o = {}) => ({
  key: next('s'),
  caption,
  kind: o.kind ?? (o.figure ? 'figure' : o.codeB ? 'compare' : o.code ? 'code' : 'text'),
  code: o.code ?? '',
  codeB: o.codeB ?? '',
  labelA: o.labelA ?? '',
  labelB: o.labelB ?? '',
  highlight: o.highlight ?? [],
  preview: false,
  predict: o.predict ? { ...o.predict, key: next('p') } : null,
  figure: o.figure ?? null,
  say,
  audio: '',
})

/**
 * One lesson: a set of steps, a text version, and one check question.
 * again: a different question on the same idea, for someone who missed the check.
 * recap: three or four lines for someone who already knows it (needs two pre-check questions about the lesson).
 */
export const lesson = ({ title, goal, concepts, minutes = 3, transcript, steps, check, again, recap }) => ({
  key: next('l'),
  title,
  goal,
  concepts,
  minutes,
  transcript,
  src: '',
  captions: '',
  steps,
  check: check ? { ...check, key: 'check' } : null,
  again: again ? { ...again, key: 'again' } : null,
  recap: recap ?? [],
})

/** One step of the worked example. o: { figure, scene, think (a choice question asked before the step opens), say } */
export const wstep = (title, body, o = {}) => ({ key: next('w'), title, body, figure: o.figure ?? null, scene: o.scene ?? null, think: o.think ? { ...o.think, key: next('t') } : null, say: o.say ?? '', audio: '' })

/** One prepared answer for the Ask panel. words: phrases that point to it. see: [lesson, step]. */
export const answer = (question, a, words, see) => ({ key: next('a'), q: question, a, words, see: see ?? '' })

/** Turn [lesson, step] into the keys the app uses. */
const place = (see, lessons) => {
  if (!Array.isArray(see)) return see ?? ''
  const v = lessons[see[0] - 1]
  const s = see[1] ? v?.steps[see[1] - 1] : null
  if (!v || (see[1] && !s)) throw new Error(`see: [${see}] points at a step that does not exist`)
  return s ? `${v.key}.${s.key}` : v.key
}
const placed = (it, lessons) => (it ? { ...it, see: place(it.see, lessons) } : it)

/** A whole module, with safe defaults for anything left out. */
// eslint-disable-next-line @next/next/no-assign-module-variable -- an ES module export, not CommonJS's `module`
export const module = (m) => ({
  title: m.title,
  summary: m.summary,
  objectives: m.objectives,
  labels: { topic: m.topic, level: m.level, minutes: m.minutes, teaches: m.teaches, requires: m.requires ?? [], prerequisites: [], jobs: m.jobs ?? [] },
  hook: { scenario: m.hook.scenario, problem: m.hook.problem ?? '', risk: m.hook.risk ?? '', question: m.hook.question ?? '', objective: m.hook.objective ?? '', guess: m.hook.guess ? { ...m.hook.guess, key: 'guess' } : null, figure: m.hook.figure ?? null, say: m.hook.say ?? '', audio: '' },
  concept: { videos: m.lessons.map((v) => ({ ...v, check: placed(v.check, m.lessons), again: placed(v.again, m.lessons) })) },
  worked: { problem: m.worked.problem, steps: m.worked.steps, takeaway: m.worked.takeaway ?? '', yourTurn: m.worked.yourTurn ?? '' },
  practice: m.practice.map((it) => placed(it, m.lessons)),
  scenario: { enabled: false, title: m.scenario.title, context: m.scenario.context, decision: m.scenario.decision, figure: m.scenario.figure ?? null, options: m.scenario.options.map(([text, expert, consequence], i) => ({ key: `c${i + 1}`, text, expert, consequence })), debrief: m.scenario.debrief },
  quiz: { passPct: 80, variants: m.quiz.map((set) => set.map((it) => placed(it, m.lessons))) },
  precheck: m.precheck.map((it) => placed(it, m.lessons)),
  cheatSheet: m.cheatSheet,
  overview: { title: m.overview.title, hosts: m.overview.hosts ?? ['Maya', 'Theo'], script: m.overview.lines.map(([who, text]) => `${who}: ${text}`).join('\n'), audio: '', cues: [] },
  sources: m.sources,
  adapt: {
    transfer: m.adapt?.transfer ? { ...m.adapt.transfer, key: 'transfer' } : null,
    same: m.adapt?.same ?? '',
    own: m.adapt?.own ? { ...m.adapt.own, key: 'own' } : null,
    ask: (m.adapt?.ask ?? []).map((a) => placed(a, m.lessons)),
  },
})

/* ───────── Editions: the same module, set in one field ─────────
   Written by position, next to the general version: `null` keeps what the
   general version has. bindEdition() then ties each part to the module's keys.

   edition({
     sector: 'health',
     summary, hook, worked, scenario, overview,           // as in module(), or left out
     lessons: [{ transcript, steps: [null, step(...)], check, again }, null, ...],
     practice: [null, q(...), ...],
     transfer, own, ask: [answer(...)],
   }) */
export const edition = (e) => {
  // module() gives the hook, worked example, scenario and overview their full shape
  const full = module({ hook: e.hook ?? {}, worked: e.worked ?? { steps: [] }, scenario: e.scenario ?? { options: [] }, overview: e.overview ?? { lines: [] }, lessons: [], practice: [], quiz: [], precheck: [] })
  const m = (part) => (e[part] ? full[part] : null)
  return { sector: e.sector, summary: e.summary ?? '', hook: m('hook'), lessons: e.lessons ?? [], worked: m('worked'), practice: e.practice ?? [], scenario: m('scenario'), overview: m('overview'), transfer: e.transfer ?? null, own: e.own ?? null, ask: e.ask ?? [] }
}

/** The edition as the Studio stores it (EditionDoc), tied to the keys of `core` (a ModuleDoc). */
export const bindEdition = (e, core) => {
  const vids = core.concept.videos
  const many = (what, mine, theirs) => {
    if (mine.length > theirs.length) throw new Error(`${e.sector}: ${mine.length} ${what}, but the general version has ${theirs.length}`)
  }
  many('lessons', e.lessons, vids)
  many('practice tasks', e.practice, core.practice)
  return {
    summary: e.summary,
    hook: e.hook,
    lessons: e.lessons
      .map((l, i) => {
        if (!l) return null
        many(`steps in lesson ${i + 1}`, l.steps ?? [], vids[i].steps)
        return { key: vids[i].key, transcript: l.transcript ?? '', steps: (l.steps ?? []).map((s, j) => s && { ...s, key: vids[i].steps[j].key }).filter(Boolean), check: l.check ? { ...l.check, key: 'check' } : null, again: l.again ? { ...l.again, key: 'again' } : null }
      })
      .filter(Boolean),
    worked: e.worked,
    practice: e.practice.map((it, i) => it && { ...it, key: core.practice[i].key }).filter(Boolean),
    scenario: e.scenario,
    overview: e.overview,
    transfer: e.transfer ? { ...e.transfer, key: 'transfer' } : null,
    own: e.own ? { ...e.own, key: 'own' } : null,
    ask: e.ask.map((a) => placed(a, vids)),
  }
}

