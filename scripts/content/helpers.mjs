// Small helpers for writing module content as code. Every module file in
// scripts/content/ai builds its module with these, so all modules share one shape:
// the same shape the Content Studio saves (lib/library/types.ts ModuleDoc).

let n = 0
const next = (p) => `${p}${++n}`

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
  figure: null,
  buckets: [],
  sortKey: [],
  criteria: [],
})

/** A picture written as lines. kind: window | flow | iso | compare | image (see lib/library/figure.ts for the grammar). */
export const fig = (kind, variant, title, body, notes = [], extra = {}) => ({ kind, variant, title, body, notes, src: extra.src ?? '', alt: extra.alt ?? '' })

/**
 * Multiple choice. right = [text, why it is right]; wrongs = [[text, why it is wrong], ...].
 * extra: { hints: [], review: 'where to look again (quiz only)', figure }
 */
export const q = (prompt, right, wrongs, extra = {}) => ({
  ...blankItem(),
  prompt,
  options: [{ key: 'r', text: right[0], correct: true, rationale: right[1] }, ...wrongs.map((w, i) => ({ key: `w${i + 1}`, text: w[0], correct: false, rationale: w[1] }))],
  hints: extra.hints ?? [],
  review: extra.review ?? '',
  figure: extra.figure ?? null,
})

const hands = (kind, prompt, fields, extra) => ({ ...blankItem(), kind, prompt, hints: extra.hints ?? [], explain: extra.explain ?? '', figure: extra.figure ?? null, ...fields })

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

/** One lesson: a set of steps, a text version, and one check question. */
export const lesson = ({ title, goal, concepts, minutes = 3, transcript, steps, check }) => ({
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
})

/** One step of the worked example. o: { figure, think (a choice question asked before the step opens), say } */
export const wstep = (title, body, o = {}) => ({ key: next('w'), title, body, figure: o.figure ?? null, think: o.think ? { ...o.think, key: next('t') } : null, say: o.say ?? '', audio: '' })

/** A whole module, with safe defaults for anything left out. */
// eslint-disable-next-line @next/next/no-assign-module-variable -- an ES module export, not CommonJS's `module`
export const module = (m) => ({
  title: m.title,
  summary: m.summary,
  objectives: m.objectives,
  labels: { topic: m.topic, level: m.level, minutes: m.minutes, teaches: m.teaches, requires: m.requires ?? [], prerequisites: [], jobs: m.jobs ?? [] },
  hook: { scenario: m.hook.scenario, question: m.hook.question, objective: m.hook.objective, guess: m.hook.guess ? { ...m.hook.guess, key: 'guess' } : null, figure: m.hook.figure ?? null, say: m.hook.say ?? '', audio: '' },
  concept: { videos: m.lessons },
  worked: { problem: m.worked.problem, steps: m.worked.steps, takeaway: m.worked.takeaway, yourTurn: m.worked.yourTurn },
  practice: m.practice,
  scenario: { enabled: true, title: m.scenario.title, context: m.scenario.context, decision: m.scenario.decision, figure: m.scenario.figure ?? null, options: m.scenario.options.map(([text, expert, consequence], i) => ({ key: `c${i + 1}`, text, expert, consequence })), debrief: m.scenario.debrief },
  quiz: { passPct: 80, variants: m.quiz },
  precheck: m.precheck,
  cheatSheet: m.cheatSheet,
  overview: { title: m.overview.title, hosts: m.overview.hosts ?? ['Maya', 'Theo'], script: m.overview.lines.map(([who, text]) => `${who}: ${text}`).join('\n'), audio: '', cues: [] },
  sources: m.sources,
})
