import type { Needs } from './needs.ts'
import { criteriaMet } from './match.ts'
import { figureIssues } from './figure.ts'
import { judge } from './guide.ts'
import { paneIssues } from './screen.ts'
import { PROBE_KINDS, STAGES, type CapstoneDoc, type FigureDoc, type DocSection, type Issue, type ItemDoc, type LearnerModule, type ModuleDoc, type ModuleProgress, type PlayerPrefs, type StageId } from './types.ts'

/* ───────── Module rules shared by the server, the player and the Studio ─────────
   Pure functions only: no storage, no network. */

export const emptyProgress = (): ModuleProgress => ({ done: {}, videos: [], workedRevealed: 0, items: {}, scenarioChoice: null, quiz: [] })

/** The stages a module runs: all six, minus the scenario lab when it is switched off. */
export const stagesOf = (doc: Pick<ModuleDoc, 'scenario'>): StageId[] => STAGES.filter((s) => s !== 'scenario' || doc.scenario.enabled)

export const doneCount = (stages: StageId[], p: ModuleProgress) => stages.filter((s) => p.done[s]).length

export const allDone = (stages: StageId[], p: ModuleProgress) => stages.every((s) => p.done[s])

/** The first stage not yet finished (or the last stage when everything is done). */
export const nextStage = (stages: StageId[], p: ModuleProgress): StageId => stages.find((s) => !p.done[s]) ?? stages[stages.length - 1]

export const finishedOrKnown = (lm: LearnerModule | undefined | null) => !!lm && (!!lm.completedAt || !!lm.precheck?.passed)

export const DEFAULT_PASS_PCT = 80

const HANDS_ON = { lines: [], target: 0, gapText: '', bank: [], starter: '', checks: [], solution: '', explain: '', buckets: [], sortKey: [], criteria: [], mission: null, guide: null, figure: null }

export const emptyItem = (key: string): ItemDoc => ({
  key,
  kind: 'choice',
  ...HANDS_ON,
  prompt: '',
  options: [
    { key: 'a', text: '', correct: true, rationale: '' },
    { key: 'b', text: '', correct: false, rationale: '' },
    { key: 'c', text: '', correct: false, rationale: '' },
    { key: 'd', text: '', correct: false, rationale: '' },
  ],
  hints: ['', ''],
  review: '',
  see: '',
})

/** A new module: the full skeleton, nothing written. */
export const emptyDoc = (title = ''): ModuleDoc => ({
  title,
  summary: '',
  objectives: ['', '', ''],
  labels: { topic: '', level: 'beginner', minutes: 30, teaches: [], requires: [], prerequisites: [], jobs: [] },
  hook: { scenario: '', problem: '', risk: '', question: '', objective: '', guess: null, figure: null, say: '', audio: '' },
  concept: { videos: [] },
  worked: { problem: '', steps: [], takeaway: '', yourTurn: '' },
  practice: [],
  scenario: { enabled: false, title: '', context: '', decision: '', figure: null, options: [], debrief: '' },
  quiz: { passPct: DEFAULT_PASS_PCT, variants: [[]] },
  precheck: [],
  cheatSheet: [],
  overview: { title: '', hosts: ['Maya', 'Theo'], script: '', audio: '', cues: [] },
  sources: [],
  adapt: { transfer: null, same: '', own: null, ask: [] },
})

/** Does a written answer meet each criterion? A criterion is met when the text holds any of its phrases (case and extra spaces ignored). */
export { criteriaMet }

/** The lines of an overview script: "A: text" or "B: text". Lines in another form are skipped. */
export function overviewLines(script: string): { who: 0 | 1; text: string }[] {
  return script
    .split('\n')
    .map((l) => /^\s*([AB])\s*:\s*(.+)$/.exec(l))
    .filter((m): m is RegExpExecArray => !!m)
    .map((m) => ({ who: m[1] === 'A' ? 0 : 1, text: m[2].trim() }))
}

/** A short unique key for a new block, unlike any key already in use. */
export function newKey(prefix: string, used: Iterable<string>): string {
  const taken = new Set(used)
  for (let i = 1; ; i++) {
    const k = `${prefix}${i}`
    if (!taken.has(k)) return k
  }
}

/* ───────── Player preferences ─────────
   How much they have used AI sets the starting point. Learners from before the
   seven questions keep what their learning-style cards switched on or off. */

export const DEFAULT_PREFS: PlayerPrefs = { offerPrecheck: true, tryFirst: false, cheatSheet: true, spacedReview: true, captions: true, transcript: false, autoNext: true }

export function prefsFromAnswers(styles: Record<string, 0 | 1 | null> | undefined, needs: Needs | undefined): PlayerPrefs {
  const s = styles ?? {}
  const experience = needs?.experience?.[0]
  return {
    // somebody new to AI goes straight to the first lesson; somebody who builds with it tries each problem first
    offerPrecheck: experience ? experience !== 'never' : s.testout !== 0,
    tryFirst: experience ? experience === 'build' || s.tryfirst === 1 : s.tryfirst === 1,
    cheatSheet: s.cheat !== 0,
    spacedReview: s.spaced !== 0,
    captions: true,
    transcript: false,
    autoNext: true,
  }
}

/* ───────── Publish checks ─────────
   What a module needs before it can go to learners. Errors block publishing;
   warnings are advice from the learning-design research and never block. */

const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0)

function checkItem(out: Issue[], section: DocSection, label: string, it: ItemDoc, opts: { hints: boolean; review: boolean }) {
  const err = (text: string) => out.push({ section, level: 'error', text: `${label}: ${text}` })
  const warn = (text: string) => out.push({ section, level: 'warning', text: `${label}: ${text}` })
  if (!it.prompt.trim()) err('the question is empty.')
  if (it.figure) figureCheck(err, it.figure)
  if (it.kind !== 'choice') {
    if (it.kind === 'sort') {
      if (it.buckets.filter((b) => b.trim()).length < 2) err('needs at least two groups.')
      if (it.buckets.some((b) => !b.trim())) err('has a group with no name. Name it or remove it.')
      if (it.lines.filter((l) => l.trim()).length < 3) err('needs at least three cards to sort.')
      if (it.sortKey.length !== it.lines.length || it.sortKey.some((b) => !(b >= 0 && b < it.buckets.length))) err('every card needs the group it belongs in.')
    }
    if (it.kind === 'write') {
      if (!it.criteria.length) err('needs at least one criterion, so the answer can be checked.')
      if (it.criteria.some((c) => !c.label.trim() || !c.any.some((p) => p.trim()))) err('every criterion needs a label and at least one phrase to look for.')
      if (!it.solution.trim()) err('needs a model answer for learners who ask to see it.')
      else if (criteriaMet(it.solution, it.criteria).some((m) => !m)) err('the model answer does not meet all of its own criteria.')
      if (it.criteria.length && criteriaMet(it.starter, it.criteria).every(Boolean)) err('the starting text already meets every criterion, so there is nothing to do.')
    }
    if (it.kind === 'try') {
      const m = it.mission
      if (!m || !m.data.trim() || !m.rough.trim()) err('needs its sample data and a rough prompt.')
      else {
        if (m.parts.filter((p) => p.label.trim() && p.text.trim()).length < 2) err('needs at least two pieces to add to the prompt.')
        if (m.looks.filter((l) => l.trim()).length < 2) err('needs at least two things to look for in the replies.')
        if (!m.sampleRough.trim() || !m.sampleBetter.trim()) err('needs both sample replies, for learners with no AI tool.')
      }
    }
    if (it.kind === 'do') {
      const g = it.guide
      if (!g || !g.tool.trim() || !g.steps.length) err('needs the tool and the steps to do in it.')
      else {
        if (g.steps.some((s) => !s.title.trim() || !s.body.trim())) err('every step needs a title and what to do.')
        if (!g.ask.trim() || !g.accept.length) err('needs a closing question and the answers that are right.')
        if (!g.sample.trim()) err('needs a line for learners who cannot use the tool.')
        if (g.near.some((n) => !n.any.length || !n.say.trim())) err('every near miss needs its answers and what they mean.')
        if (g.near.some((n) => n.any.some((a) => judge(a, g).right))) err('a near miss is also accepted as right.')
        for (const s of g.steps) if (s.pane) for (const t of paneIssues(s.pane)) err(`${t}.`)
      }
    }
    if ((it.kind === 'sort' || it.kind === 'order') && it.lines.some((l) => !l.trim())) err(`has an empty ${it.kind === 'sort' ? 'card' : 'line'}. Fill it in or remove it.`)
    if (it.kind === 'order' && it.lines.filter((l) => l.trim()).length < 3) err('needs at least three lines to put in order.')
    if (it.kind === 'order' && new Set(it.lines.map((l) => l.trim())).size !== it.lines.length) err('has two identical lines, so more than one order would be right.')
    if (it.kind === 'spot' && it.lines.filter((l) => l.trim()).length < 2) err('needs at least two lines to choose from.')
    if (it.kind === 'spot' && !(it.target >= 0 && it.target < it.lines.length)) err('the answer points at a line that does not exist.')
    if (it.kind === 'gap' && !gapsOf(it.gapText).answers.length) err('has no blank. Write a blank as [[answer]].')
    if (it.kind === 'code' && !it.checks.length) err('needs at least one check, so the playground can tell when the task is done.')
    if (it.kind === 'code' && it.checks.some((c) => !c.selector.trim() || !c.label.trim())) err('every check needs a label and what to look for.')
    if (it.kind === 'code' && !it.solution.trim()) err('needs a model answer for learners who ask to see it.')
    if (!it.explain.trim()) warn('has no explanation. Say why the answer is the answer.')
    if (opts.hints && !it.hints.some((h) => h.trim())) warn('has no hint. One or two hints keep learners moving.')
    return
  }
  const filled = it.options.filter((o) => o.text.trim())
  if (filled.length < 2) err('needs at least two answer options.')
  if (it.options.some((o) => !o.text.trim())) err('has an empty answer option. Fill it in or remove it.')
  const right = it.options.filter((o) => o.correct)
  if (right.length !== 1) err(right.length ? 'has more than one correct answer.' : 'has no correct answer marked.')
  if (it.options.some((o) => o.text.trim() && !o.rationale.trim())) err('every option needs feedback that says why it is right or wrong.')
  if (filled.length === 2 && it.options[0].text !== 'True') warn('two options make guessing easy. Three or four work better.')
  if (opts.hints && !it.hints.some((h) => h.trim())) warn('has no hint. One or two hints keep learners moving.')
  if (opts.review && !it.review.trim()) warn('does not say what to review when it is missed.')
}

function figureCheck(err: (text: string) => void, f: FigureDoc) {
  for (const t of figureIssues(f)) err(`picture: ${t}`)
}

/** Split a gap text into the pieces around its blanks and what each blank accepts. "[[href|HREF]]" accepts both. */
export function gapsOf(text: string): { parts: string[]; answers: string[][] } {
  const parts: string[] = []
  const answers: string[][] = []
  let last = 0
  for (const m of text.matchAll(/\[\[([^\]]+)\]\]/g)) {
    parts.push(text.slice(last, m.index))
    answers.push(m[1].split('|').map((x) => x.trim()).filter(Boolean))
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  // a blank with nothing in it cannot be answered, so the text counts as having no valid blanks
  return { parts, answers: answers.every((a) => a.length) ? answers : [] }
}

/** What stops one task or question from working (used to drop a broken AI-drafted task before anyone sees it). */
export function itemErrors(it: ItemDoc): string[] {
  const out: Issue[] = []
  checkItem(out, 'practice', 'Task', it, { hints: false, review: false })
  return out.filter((x) => x.level === 'error').map((x) => x.text)
}

export function checkModule(doc: ModuleDoc): Issue[] {
  const out: Issue[] = []
  const err = (section: DocSection, text: string) => out.push({ section, level: 'error', text })
  const warn = (section: DocSection, text: string) => out.push({ section, level: 'warning', text })

  // basics
  if (!doc.title.trim()) err('basics', 'The module needs a title.')
  if (!doc.summary.trim()) err('basics', 'Add a one or two sentence summary for the catalogue.')
  const objectives = doc.objectives.filter((o) => o.trim())
  if (!objectives.length) err('basics', 'Write at least one learning objective.')
  if (objectives.length > 5) warn('basics', 'More than five objectives is a lot for one module. Consider splitting it.')
  if (!doc.labels.topic.trim()) err('basics', 'Choose a topic, so the module can be found and placed on a path.')
  if (!doc.labels.teaches.length) err('basics', 'List at least one skill this module teaches. Paths are built from skills.')
  if (doc.labels.minutes < 5) err('basics', 'Set the planned learning time (at least 5 minutes).')
  if (doc.labels.minutes > 90) warn('basics', 'Over 90 minutes is long for one module. Shorter modules are finished more often.')

  // hook
  if (!doc.hook.scenario.trim()) err('hook', 'Describe the real-world problem that opens the module.')
  if (!doc.hook.question.trim()) err('hook', 'Add the question the module answers.')
  if (doc.hook.problem?.trim() && !doc.hook.guess) err('hook', 'A problem statement needs a decision question under it.')
  if (words(doc.hook.scenario) > 220) warn('hook', 'The hook is long. Aim for something read in under two minutes.')
  if (doc.hook.figure) figureCheck((t) => err('hook', `Hook ${t}`), doc.hook.figure)
  if (doc.hook.guess) checkItem(out, 'hook', 'First-guess question', doc.hook.guess, { hints: false, review: false })
  else warn('hook', 'No first-guess question. Asking learners to guess before the lessons helps the answer stick.')

  // concept
  const vids = doc.concept.videos
  if (!vids.length) err('concept', 'Add at least one lesson.')
  if (vids.length > 4) warn('concept', 'More than four lessons in one module. Three or four is the target.')
  vids.forEach((v, i) => {
    const n = `Lesson ${i + 1}`
    if (!v.title.trim()) err('concept', `${n}: needs a title.`)
    if (!v.transcript.trim()) err('concept', `${n}: needs a transcript. It is the lesson until the video is made, and the accessible version after.`)
    if (v.src.trim() && !v.captions.trim()) err('concept', `${n}: a video needs captions (WCAG 2.2, 1.2.2).`)
    if (v.minutes > 2.5 && v.src.trim()) warn('concept', `${n}: planned at ${v.minutes} minutes. Lesson videos work best at 1 to 2.5 minutes.`)
    v.steps.forEach((s, j) => {
      const sn = `${n}, step ${j + 1}`
      if (!s.caption.trim()) err('concept', `${sn}: needs a caption.`)
      if ((s.kind === 'code' || s.kind === 'compare') && !s.code.trim()) err('concept', `${sn}: needs its code sample.`)
      if (s.kind === 'figure' && !s.figure) err('concept', `${sn}: needs its picture.`)
      if (s.figure) figureCheck((t) => err('concept', `${sn} ${t}`), s.figure)
      if (s.kind === 'compare' && !s.codeB.trim()) err('concept', `${sn}: needs the second sample to compare with.`)
      if (words(s.caption) > 60) warn('concept', `${sn}: the caption is long. One idea per step.`)
      if (s.predict) checkItem(out, 'concept', `${sn} question`, s.predict, { hints: false, review: false })
    })
    if (v.steps.length && !v.steps.some((s) => s.predict)) warn('concept', `${n}: none of its steps asks a question. A "what happens next?" on one or two steps keeps learners thinking.`)
    if (v.check) checkItem(out, 'concept', `${n} check question`, v.check, { hints: false, review: false })
    else warn('concept', `${n}: has no check question. One question after each lesson keeps attention up.`)
    if (v.again) {
      checkItem(out, 'concept', `${n} second question`, v.again, { hints: false, review: false })
      if (!v.check) err('concept', `${n}: a second question needs a check question to follow.`)
    }
  })

  // worked example
  if (!doc.worked.problem.trim()) err('worked', 'State the problem the worked example solves.')
  if (doc.worked.steps.length < 2) err('worked', 'Break the solution into at least two steps.')
  doc.worked.steps.forEach((s, i) => {
    if (!s.title.trim() || !s.body.trim()) err('worked', `Step ${i + 1}: needs a title and an explanation.`)
    if (s.figure) figureCheck((t) => err('worked', `Step ${i + 1} ${t}`), s.figure)
    if (s.scene && (!s.scene.lead.trim() || !s.scene.parts.length || !s.scene.reply.trim())) err('worked', `Step ${i + 1}: its scene needs a headline, a prompt and a reply.`)
    for (const p of s.scene?.panes ?? []) for (const t of paneIssues(p)) err('worked', `Step ${i + 1}: ${t}.`)
    if (s.think) checkItem(out, 'worked', `Step ${i + 1} question`, s.think, { hints: false, review: false })
  })
  if (doc.worked.steps.some((s) => s.scene) && !doc.worked.steps.every((s) => s.scene)) warn('worked', 'Only some steps have a scene, so the example is shown as a list of steps.')
  if (!doc.worked.takeaway.trim()) warn('worked', 'Add a key takeaway, so the example ends on the point.')

  // practice
  if (doc.practice.length < 2) err('practice', 'Add at least two practice tasks.')
  doc.practice.forEach((it, i) => checkItem(out, 'practice', `Task ${i + 1}`, it, { hints: true, review: false }))

  // scenario (optional)
  if (doc.scenario.enabled) {
    const sc = doc.scenario
    if (!sc.context.trim()) err('scenario', 'Describe the situation.')
    if (!sc.decision.trim()) err('scenario', 'Add the decision the learner has to make.')
    if (sc.options.length < 2) err('scenario', 'Offer at least two choices.')
    if (sc.options.some((o) => !o.text.trim() || !o.consequence.trim())) err('scenario', 'Every choice needs its text and what happens next.')
    if (sc.options.length && sc.options.filter((o) => o.expert).length !== 1) err('scenario', 'Mark exactly one choice as the expert call.')
    if (!sc.debrief.trim()) err('scenario', 'Write the debrief shown after the learner decides.')
    if (sc.figure) figureCheck((t) => err('scenario', `Scenario ${t}`), sc.figure)
  }

  // quiz
  if (doc.quiz.passPct < 50 || doc.quiz.passPct > 100) err('quiz', 'The pass mark must be between 50% and 100%.')
  const sets = doc.quiz.variants
  if (!sets.length || !sets[0].length) err('quiz', 'Add quiz questions.')
  sets.forEach((set, v) => {
    const name = `Question set ${String.fromCharCode(65 + v)}`
    if (v > 0 && !set.length) err('quiz', `${name} is empty. Add questions or remove the set.`)
    if (set.length && set.length < 3) warn('quiz', `${name} has fewer than three questions, so one slip decides the result.`)
    set.forEach((it, i) => checkItem(out, 'quiz', `${name}, question ${i + 1}`, it, { hints: false, review: true }))
  })
  if (sets.length === 1 && sets[0].length) warn('quiz', 'There is one question set. A second set gives learners fresh questions on a retry.')

  // pre-check (optional)
  doc.precheck.forEach((it, i) => {
    checkItem(out, 'precheck', `Pre-check question ${i + 1}`, it, { hints: false, review: false })
    if (!(PROBE_KINDS as readonly string[]).includes(it.kind ?? 'choice')) err('precheck', `Pre-check question ${i + 1} is a kind of task the pre-check cannot ask. Use multiple choice, order, blanks, spot the line or sort.`)
  })
  if (doc.precheck.length && doc.precheck.length < 3) warn('precheck', 'With fewer than three questions, a lucky guess can skip the module.')

  // links back into the lessons
  const places = new Set(vids.flatMap((v) => [v.key, ...v.steps.map((s) => `${v.key}.${s.key}`)]))
  const linked: [DocSection, string, string][] = [
    ...vids.flatMap((v, i): [DocSection, string, string][] => [
      ['concept', `Lesson ${i + 1} check question`, v.check?.see ?? ''],
      ['concept', `Lesson ${i + 1} second question`, v.again?.see ?? ''],
    ]),
    ...doc.practice.map((it, i): [DocSection, string, string] => ['practice', `Task ${i + 1}`, it.see]),
    ...sets.flatMap((set, v) => set.map((it, i): [DocSection, string, string] => ['quiz', `Question set ${String.fromCharCode(65 + v)}, question ${i + 1}`, it.see])),
    ...doc.precheck.map((it, i): [DocSection, string, string] => ['precheck', `Pre-check question ${i + 1}`, it.see]),
    ...doc.adapt.ask.map((a): [DocSection, string, string] => ['basics', `Answer to "${a.q}"`, a.see]),
  ]
  for (const [section, what, see] of linked) if (see && !places.has(see)) warn(section, `${what}: links to a lesson step that no longer exists.`)

  // the learner's own world (all optional)
  const { transfer, own, ask } = doc.adapt
  if (transfer) checkItem(out, 'basics', 'Question for learners from other fields', transfer, { hints: false, review: false })
  if (own) checkItem(out, 'basics', 'Own-work task', own, { hints: false, review: false })
  ask.forEach((a, i) => {
    if (!a.q.trim() || !a.a.trim()) err('basics', `Ask Orbi answer ${i + 1}: needs its question and its answer.`)
  })

  // cheat sheet
  if (!doc.cheatSheet.some((p) => p.trim())) warn('cheatSheet', 'No cheat sheet yet. Learners who asked for one will not get it for this module.')

  // audio overview (optional)
  if (doc.overview.script.trim()) {
    const ls = overviewLines(doc.overview.script)
    if (ls.length < doc.overview.script.split('\n').filter((l) => l.trim()).length) err('overview', 'Every line of the script starts with "A: " or "B: ".')
    if (doc.overview.audio && doc.overview.cues.length && doc.overview.cues.length !== ls.length) warn('overview', 'The recording was made from a different script. Record it again so the transcript follows along.')
  }

  return out
}

export const errorsOf = (issues: Issue[]) => issues.filter((i) => i.level === 'error')

/* ───────── Capstones (goal projects) ───────── */

/** A new capstone: the full skeleton, nothing written. */
export const emptyCapstone = (title = ''): CapstoneDoc => ({
  title,
  summary: '',
  brief: '',
  topic: '',
  level: 'beginner',
  fields: [],
  estimateHours: 10,
  milestones: [],
  deliverables: [],
  rubric: [],
  submission: '',
})

export interface CapstoneIssue {
  level: 'error' | 'warning'
  text: string
}

/**
 * What stands between a capstone draft and publishing. `published` is the set
 * of module ids learners can open; a milestone can only be built from those.
 * Leave it out (in the browser, while typing) to skip that one check.
 */
export function checkCapstone(doc: CapstoneDoc, published?: Set<string>): CapstoneIssue[] {
  const out: CapstoneIssue[] = []
  const err = (text: string) => out.push({ level: 'error', text })
  const warn = (text: string) => out.push({ level: 'warning', text })

  if (!doc.title.trim()) err('The project needs a title.')
  if (!doc.summary.trim()) err('Add a one or two sentence summary for the goal picker.')
  if (!doc.brief.trim()) err('Write the brief: the real-world task the learner works from.')
  if (!doc.topic.trim()) err('Choose a topic.')
  if (doc.estimateHours < 1) err('Estimate the hours the project itself takes (at least 1).')

  if (!doc.milestones.length) err('Add at least one milestone. Milestones decide which modules go on the path.')
  doc.milestones.forEach((m, i) => {
    const n = `Milestone ${i + 1}`
    if (!m.title.trim()) err(`${n}: needs a title.`)
    if (!m.detail.trim()) warn(`${n}: say what the learner hands in for it.`)
    if (!m.moduleIds.length) err(`${n}: choose the modules it needs. A milestone opens when they are finished.`)
    else if (published && m.moduleIds.some((id) => !published.has(id))) err(`${n}: uses a module that is not published yet.`)
  })
  if (doc.milestones.length > 6) warn('More than six milestones is a lot of check-ins. Three to five is typical.')

  if (!doc.deliverables.length) warn('List what the finished project must include, so learners know when they are done.')
  doc.deliverables.forEach((d, i) => {
    if (!d.title.trim()) err(`Deliverable ${i + 1}: needs a name.`)
  })

  if (doc.rubric.length < 2) err('Add at least two rubric rows. Each is one thing the reviewer checks: it meets the bar or it needs changes.')
  doc.rubric.forEach((r, i) => {
    if (!r.criterion.trim() || !r.meets.trim()) err(`Rubric row ${i + 1}: needs what is checked and what meeting it looks like.`)
  })
  if (!doc.submission.trim()) warn('Tell learners how to hand the project in (a link, a file, or a write-up).')
  return out
}
