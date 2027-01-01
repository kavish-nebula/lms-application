/* ───────── Module library: shared types (client + server) ─────────
   A module is the unit of learning. Every module runs the same stages, in order:
     hook → concept → worked example → guided practice → scenario lab (optional) → quiz
   Modules are written in the Content Studio, reviewed, and published as frozen
   versions. Learners only ever see a published version, and never an answer
   key: the Public* types below are what the browser receives. */

import type { FigureDoc } from './figure.ts'
import type { PaneDoc, SceneUi } from './screen.ts'
import type { SectorId } from './sectors.ts'
export type { SectorId } from './sectors.ts'
export type { FigureDoc } from './figure.ts'

export const STAGES = ['hook', 'concept', 'worked', 'practice', 'scenario', 'quiz'] as const
export type StageId = (typeof STAGES)[number]

export const STAGE_LABEL: Record<StageId, string> = {
  hook: 'Problem hook',
  concept: 'Concept',
  worked: 'Worked example',
  practice: 'Guided practice',
  scenario: 'Scenario lab',
  quiz: 'Quiz',
}

export const STAGE_BLURB: Record<StageId, string> = {
  hook: 'A real-world problem that makes the module matter.',
  concept: 'The ideas of this module, one short lesson at a time.',
  worked: 'A problem solved step by step, with the reasoning shown.',
  practice: 'Small tasks with hints and instant feedback.',
  scenario: 'A realistic situation where you make the call.',
  quiz: 'Check what you have learned. Anything you miss points you to what to review.',
}

export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
export type Level = (typeof LEVELS)[number]
export const LEVEL_LABEL: Record<Level, string> = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' }

export const MODULE_STATUSES = ['draft', 'in_review', 'published', 'archived'] as const
export type ModuleStatus = (typeof MODULE_STATUSES)[number]
export const STATUS_LABEL: Record<ModuleStatus, string> = { draft: 'Draft', in_review: 'In review', published: 'Published', archived: 'Archived' }

/* ───────── Authoring shapes (Content Studio and server only) ─────────
   These hold answer keys and rationales. They are sent to the Studio, which is
   behind the admin gate, and never to a learner. */

export interface OptionDoc {
  key: string
  text: string
  correct: boolean
  /** why this option is right or wrong; shown as feedback */
  rationale: string
}

/* How a task is answered. Everything except 'choice' is a hands-on format:
     order  put shuffled lines back in the right order
     gap    fill the blanks in a text or a line of code
     spot   tap the one line that is wrong (or that matters)
     code   edit real HTML in a live playground until the checks pass
     sort   sort cards into two to four groups
     write  write something real (a prompt, an instruction) that is checked against criteria
     try    run a rough and an upgraded prompt in the learner's own AI tool, and compare the replies
     do     work through a real task in the tool the module is about, and bring back what it showed */
export const ITEM_KINDS = ['choice', 'order', 'gap', 'spot', 'code', 'sort', 'write', 'try', 'do'] as const
export type ItemKind = (typeof ITEM_KINDS)[number]
/** What a pre-check can ask: kinds that are marked straight away and have one answer to show. */
export const PROBE_KINDS = ['choice', 'spot', 'order', 'gap', 'sort'] as const
export const ITEM_KIND_LABEL: Record<ItemKind, string> = { choice: 'Multiple choice', order: 'Put in order', gap: 'Fill the gap', spot: 'Spot the line', code: 'Code playground', sort: 'Sort into groups', write: 'Write and check', try: 'Try it for real', do: 'Do it in the tool' }

/** One piece of a prompt: a short label ("Reader") and the words it adds. */
export interface PromptPart {
  label: string
  text: string
}

/** A task done in the learner's own AI tool. The replies they paste back stay in their browser. */
export interface MissionDoc {
  /** what the sample data is called ("12 complaints"), and the tag it is wrapped in */
  dataLabel: string
  tag: string
  data: string
  rough: string
  parts: PromptPart[]
  /** what to look for in the two replies */
  looks: string[]
  /** for learners with no AI tool to hand */
  sampleRough: string
  sampleBetter: string
}

/** One step of a task done in the real tool. */
export interface GuideStep {
  title: string
  /** what to do: one short line each */
  body: string
  /** text to paste into the tool */
  copy: string
  /** a small file for the practice folder */
  file: { name: string; text: string } | null
  /** what the learner should see, drawn as a panel of the tool */
  pane: PaneDoc | null
  /** the panel belongs to the recorded run only: next to a real run it would give the answer away */
  recorded: boolean
  /** what to do when it looks different */
  stuck: string
}

/** A real task in the tool the module is about. What the learner makes stays on their computer: only the answer to one question about it comes back. */
export interface GuideDoc {
  tool: string
  ui: SceneUi
  minutes: number
  /** what to have ready */
  need: string[]
  links: { label: string; url: string }[]
  steps: GuideStep[]
  /** shown to learners who cannot use the tool, before they follow the recorded run */
  sample: string
  /** the closing question: something only a finished run can answer */
  ask: string
  /** the answers that are right, and the near misses with what each one means */
  accept: string[]
  near: { any: string[]; say: string }[]
}

/** One thing a written answer must do. It is met when the text contains any of the phrases (case is ignored). */
export interface WriteCriterion {
  label: string
  any: string[]
}

/** One thing the playground checks in the learner's page: an element that must exist, and optionally text it must hold. */
export interface CodeCheck {
  label: string
  selector: string
  contains: string
}

export interface ItemDoc {
  key: string
  kind: ItemKind
  prompt: string
  /** choice only */
  options: OptionDoc[]
  /** order: the lines in their correct order. spot: the lines shown. sort: the cards */
  lines: string[]
  /** spot: which line (counting from 0) is the answer */
  target: number
  /** gap: the text, with each blank written as [[answer]] or [[answer|also accepted]] */
  gapText: string
  /** gap: extra wrong words offered next to the right ones */
  bank: string[]
  /** code and write: what the editor starts with, and a model answer. code: what is checked */
  starter: string
  checks: CodeCheck[]
  solution: string
  /** sort: the group names, and the group (counting from 0) each card belongs in */
  buckets: string[]
  sortKey: number[]
  /** write: what the answer must do */
  criteria: WriteCriterion[]
  /** try: what to run and compare */
  mission: MissionDoc | null
  /** do: the task, step by step */
  guide: GuideDoc | null
  /** a picture the question is about (a terminal session, a prompt, a diagram) */
  figure: FigureDoc | null
  /** every kind but choice: the explanation shown once the task is finished */
  explain: string
  /** tiered hints, gentlest first */
  hints: string[]
  /** quiz only: what to review when this is missed */
  review: string
  /** where this is taught: a lesson's key, or "lessonKey.stepKey". A miss links there; in the pre-check it says which lesson the question covers */
  see: string
}

/* A lesson told as steps the learner clicks through at their own pace: one short
   caption and one picture per step, and (on some steps) a question to answer
   before the next step is shown. This replaces watching with doing. */
export const STEP_KINDS = ['figure', 'code', 'compare', 'text'] as const
export type StepKind = (typeof STEP_KINDS)[number]

export interface StepDoc {
  key: string
  caption: string
  /** figure: a picture with notes. code: one code sample. compare: two samples side by side. text: caption only */
  kind: StepKind
  figure: FigureDoc | null
  /** what the narrator says over this step (it explains; the caption is what stays on screen) */
  say: string
  /** the recorded narration; empty means the browser reads `say` aloud */
  audio: string
  code: string
  /** compare only: the second sample, and a label for each side */
  codeB: string
  labelA: string
  labelB: string
  /** lines of `code` to highlight (counting from 1) */
  highlight: number[]
  /** show what the code looks like in a browser, next to it */
  preview: boolean
  /** "what happens next?": answered once, before the next step opens */
  predict: ItemDoc | null
}

export interface VideoDoc {
  key: string
  title: string
  /** what the learner can do after this lesson */
  goal: string
  concepts: string[]
  /** planned length in minutes (target: 1 to 2.5) */
  minutes: number
  /** the narration; doubles as the transcript */
  transcript: string
  /** a hosted video file; empty means the lesson is read from the transcript */
  src: string
  /** WebVTT captions for the video */
  captions: string
  /** the lesson as click-through steps; when present it is shown instead of the read or the video */
  steps: StepDoc[]
  /** one question right after the lesson */
  check: ItemDoc | null
  /** a different question on the same idea, offered when the check was missed */
  again: ItemDoc | null
  /** the lesson in three or four lines, for someone whose pre-check shows they know it */
  recap: string[]
}

/** A worked step acted out in a drawing of the tool: the prompt builds, it is sent, a prepared reply arrives and marks land on it. */
export interface SceneDoc {
  /** the headline, in two short lines */
  lead: string
  punch: string
  /** the name on the window ("Claude Code"); empty means a plain AI chat */
  app: string
  /** the data attached to the prompt ("214 complaints") */
  file: string
  parts: PromptPart[]
  /** how many of the last parts are new in this scene (the others show as labels) */
  fresh: number
  /** one line each; "! " marks a weak line, "= " a strong one, "~ " something an agent did and "? " a permission it asks for */
  reply: string
  marks: { ok: boolean; text: string }[]
  /** an earlier prompt and reply to compare with */
  before: { prompt: string; reply: string } | null
  /** the tool whose screen this is; none means a plain AI chat (versions published before there were tool screens have none) */
  ui?: SceneUi
  /** the line at the foot of the tool's window ("plan mode on") */
  status?: string
  /** the tool's other panels: a plan, a page in the browser, a diff (lib/library/screen.ts) */
  panes?: PaneDoc[]
}

export interface WorkedStepDoc {
  key: string
  title: string
  body: string
  figure: FigureDoc | null
  /** when every step has one, the worked example plays as scenes */
  scene: SceneDoc | null
  /** "what would you do next?": answered before this step opens */
  think: ItemDoc | null
  say: string
  audio: string
}

/** A short conversation between two hosts about the module, to listen to anywhere. */
export interface OverviewDoc {
  title: string
  /** the two hosts' names: A and B in the script */
  hosts: string[]
  /** one line per turn, each starting "A: " or "B: " */
  script: string
  /** the recorded conversation; empty until it is made */
  audio: string
  /** where each line starts in the recording, in seconds */
  cues: number[]
}

export interface ScenarioOptionDoc {
  key: string
  text: string
  expert: boolean
  consequence: string
}

export interface ModuleLabels {
  topic: string
  level: Level
  /** planned learning time for the whole module */
  minutes: number
  /** skills this module teaches */
  teaches: string[]
  /** skills the learner should already have */
  requires: string[]
  /** modules that must be finished first (module ids) */
  prerequisites: string[]
  /** job roles this module is written for */
  jobs: string[]
}

/** One checked answer for the "Ask Orbi" panel. */
export interface AskDoc {
  key: string
  q: string
  a: string
  /** words and phrases that point to this answer */
  words: string[]
  /** where the module teaches it (as in ItemDoc.see) */
  see: string
}

/** The parts of a module that reach the learner's own world. All optional. */
export interface AdaptDoc {
  /** asked at the end of learners who took another field's version: the same idea, seen in this version's story */
  transfer: ItemDoc | null
  /** what stays the same in every field, said after that question */
  same: string
  /** a writing task about the learner's own work */
  own: ItemDoc | null
  ask: AskDoc[]
}

export interface ModuleDoc {
  title: string
  summary: string
  objectives: string[]
  labels: ModuleLabels
  /** `guess` is one question asked before any teaching: a first guess, right or wrong, makes the answer stick */
  /** `problem`: the problem statement. With one, `guess` is a decision: each option's rationale says what happens next, and a wrong choice can be tried again. `risk`: what it costs when this goes wrong at work. */
  hook: { scenario: string; problem: string; risk: string; question: string; objective: string; guess: ItemDoc | null; figure: FigureDoc | null; say: string; audio: string }
  concept: { videos: VideoDoc[] }
  worked: { problem: string; steps: WorkedStepDoc[]; takeaway: string; yourTurn: string }
  practice: ItemDoc[]
  scenario: { enabled: boolean; title: string; context: string; decision: string; figure: FigureDoc | null; options: ScenarioOptionDoc[]; debrief: string }
  /** each variant is a full question set; a retry moves to the next one */
  quiz: { passPct: number; variants: ItemDoc[][] }
  /** test-out questions: pass these and the module counts as known */
  precheck: ItemDoc[]
  /** one page of key points the learner keeps */
  cheatSheet: string[]
  overview: OverviewDoc
  /** where the content comes from: "Title, https://address" */
  sources: string[]
  adapt: AdaptDoc
}

/* ───────── Editions: the same module, set in one field ─────────
   A published module is the core: written for any workplace. An edition holds
   only the parts that change for one field and is laid over the core when a
   learner opens it (lib/library/editions.ts). The quiz, pre-check, objectives
   and cheat sheet are never part of an edition, so a pass means the same thing
   for everyone. */

export interface EditionLesson {
  /** the core lesson this belongs to */
  key: string
  transcript: string
  /** only the steps that change, under the core step's key */
  steps: StepDoc[]
  check: ItemDoc | null
  again: ItemDoc | null
}

export interface EditionDoc {
  /** the catalogue summary; empty keeps the core's */
  summary: string
  hook: ModuleDoc['hook'] | null
  lessons: EditionLesson[]
  worked: ModuleDoc['worked'] | null
  /** only the tasks that change, under the core task's key */
  practice: ItemDoc[]
  scenario: ModuleDoc['scenario'] | null
  overview: OverviewDoc | null
  transfer: ItemDoc | null
  own: ItemDoc | null
  /** extra questions people in this field ask */
  ask: AskDoc[]
}

export type EditionStatus = 'draft' | 'live' | 'off'

export interface EditionRecord {
  id: string
  moduleId: string
  sector: SectorId
  createdAt: string
  updatedAt: string
  /** who last changed the words (someone else approves them) */
  writtenBy: string
  /** the account behind that name. Without one, nobody can approve new words */
  writtenKey?: string
  status: EditionStatus
  doc: EditionDoc
  /** what learners get: the approved words, and the shape of the core they were approved against */
  live: { at: string; by: string; core: number; shape: string; doc: EditionDoc } | null
  history: { at: string; by: string; action: 'saved' | 'approved' | 'taken_down' }[]
}

/** One row of the Studio's list of editions. */
export interface EditionSummary {
  sector: SectorId
  label: string
  /** null: not written yet */
  status: EditionStatus | null
  updatedAt: string | null
  approved: { at: string; by: string } | null
  /** the working words differ from the approved ones */
  changed: boolean
  /** learners get it right now */
  serving: boolean
  /** why an approved edition is not being served, or what to look at */
  note: string
  issues: Issue[]
  /** what it changes, in words: "Hook", "11 of 19 lesson steps" */
  covers: string[]
}

/** A piece of text in the core and in an edition, side by side for a reviewer. */
export interface EditionRow {
  part: string
  label: string
  core: string
  edition: string
}

/** A part of the module an AI draft or a review comment is attached to. */
export const DOC_SECTIONS = ['basics', 'hook', 'concept', 'worked', 'practice', 'scenario', 'quiz', 'precheck', 'cheatSheet', 'overview'] as const
export type DocSection = (typeof DOC_SECTIONS)[number]
export const SECTION_LABEL: Record<DocSection, string> = {
  basics: 'Basics and labels',
  hook: 'Problem hook',
  concept: 'Concept',
  worked: 'Worked example',
  practice: 'Guided practice',
  scenario: 'Scenario lab',
  quiz: 'Quiz',
  precheck: 'Pre-check',
  cheatSheet: 'Cheat sheet',
  overview: 'Audio overview',
}

export interface ReviewComment {
  id: string
  section: DocSection
  by: string
  at: string
  text: string
  resolved: boolean
}

export interface HistoryEntry {
  at: string
  by: string
  /** the account behind the name, where a rule depends on who it was: names can be changed */
  key?: string
  action: 'created' | 'edited' | 'submitted' | 'changes_requested' | 'approved' | 'published' | 'archived' | 'restored' | 'ai_draft'
  note?: string
}

export interface ModuleRecord {
  id: string
  createdAt: string
  updatedAt: string
  /** where the working draft is in the review flow */
  status: ModuleStatus
  /** the latest published version number; 0 until first published */
  live: number
  publishedAt: string | null
  draft: ModuleDoc
  /** sections holding AI-drafted text that nobody has checked yet; publishing is blocked while any remain */
  aiPending: DocSection[]
  comments: ReviewComment[]
  history: HistoryEntry[]
}

/** A published version: frozen, never edited. */
export interface ModuleVersion {
  moduleId: string
  version: number
  publishedAt: string
  publishedBy: string
  doc: ModuleDoc
}

/** One problem found by the publish checks. */
export interface Issue {
  section: DocSection
  level: 'error' | 'warning'
  text: string
}

/** A row in the Studio module list. */
export interface ModuleSummary {
  id: string
  title: string
  status: ModuleStatus
  live: number
  topic: string
  level: Level
  minutes: number
  updatedAt: string
  aiPending: number
  openComments: number
  errors: number
  /** while in review: who sent it, when, and their note */
  submitted: { by: string; at: string; note?: string } | null
}

/* ───────── What a learner sees ───────── */

/** Text that may not be written yet. Unwritten slots only ever show in the Studio preview. */
export interface Slot {
  text: string
  placeholder: boolean
}

export interface PublicOption {
  id: string
  text: string
}

export interface PublicItem {
  stepId: string
  kind: ItemKind
  prompt: Slot
  options: PublicOption[]
  /** order: shuffled. spot: in their own order */
  lines: PublicOption[]
  /** gap: the text between the blanks (one more piece than there are blanks), and the words on offer */
  gap: { parts: string[]; bank: string[] } | null
  /** code: the playground's starting point and what it checks */
  code: { starter: string; checks: CodeCheck[] } | null
  /** sort: the groups (the cards are in `lines`, shuffled) */
  sort: { buckets: string[] } | null
  /** write: the starting text and what the answer must do */
  write: { starter: string; criteria: string[] } | null
  mission: MissionDoc | null
  /** do: the task without its answers */
  guide: Omit<GuideDoc, 'accept' | 'near'> | null
  figure: FigureDoc | null
  /** how many tiered hints exist (text is fetched one at a time) */
  hintCount: number
}

export interface PublicStep {
  stepId: string
  caption: Slot
  kind: StepKind
  code: string
  codeB: string
  labelA: string
  labelB: string
  highlight: number[]
  preview: boolean
  predict: PublicItem | null
  figure: FigureDoc | null
  say: string
  audio: string
}

export interface PublicOverview {
  title: string
  hosts: string[]
  lines: { who: 0 | 1; text: string; at: number }[]
  audio: string
}

export interface PublicVideo {
  stepId: string
  title: Slot
  goal: Slot
  concepts: string[]
  minutes: number
  transcript: Slot
  src: string
  captions: string
  steps: PublicStep[]
  check: PublicItem | null
  again: PublicItem | null
  /** the short version */
  recap: string[]
  /** the pre-check showed this learner knows it: it opens as the recap */
  known: boolean
}

export interface PublicModule {
  id: string
  version: number
  title: Slot
  summary: Slot
  objectives: string[]
  labels: Pick<ModuleLabels, 'topic' | 'level' | 'minutes' | 'teaches'>
  /** the stages this module runs, in order (the scenario lab is optional) */
  stages: StageId[]
  hook: { stepId: string; scenario: Slot; problem: string; risk: string; question: Slot; objective: Slot; guess: PublicItem | null; figure: FigureDoc | null; say: string; audio: string }
  concept: { stepId: string; videos: PublicVideo[] }
  /** `scenes`: every step is acted out (a step not opened yet travels without its scene). `ui`: the tool the first one happens in */
  worked: { stepId: string; problem: Slot; scenes: boolean; ui: SceneUi; steps: { stepId: string; title: Slot; body: Slot; figure: FigureDoc | null; scene: SceneDoc | null; think: PublicItem | null; say: string; audio: string }[]; takeaway: Slot; yourTurn: Slot }
  practice: { stepId: string; items: PublicItem[] }
  scenario: { stepId: string; title: Slot; context: Slot; decision: Slot; figure: FigureDoc | null; options: PublicOption[] } | null
  quiz: { stepId: string; passPct: number; questions: PublicItem[]; variant: number; variants: number }
  /** test-out questions; null when the module has none or the learner has used their one try. `answered`: what they have answered so far, right or wrong */
  precheck: { stepId: string; passPct: number; questions: PublicItem[]; answered: Record<string, boolean> } | null
  /** the pre-check can tell which lessons a learner already knows (two or more questions about each) */
  plan: boolean
  cheatSheet: string[]
  overview: PublicOverview | null
  sources: { title: string; url: string }[]
  /** the same idea in another field's story, for the wrap-up */
  transfer: { sector: string; scenario: Slot; figure: FigureDoc | null; question: PublicItem; same: string } | null
  /** a writing task on the learner's own work */
  own: { stepId: string; prompt: Slot; starter: string; criteria: string[]; example: string; goal: string } | null
  /** the Ask panel: questions to start from (null when the module has no checked answers) */
  ask: { suggestions: string[] } | null
}

/* ───────── Progress (stored per learner, per module) ───────── */

export interface ItemState {
  tries: number
  correct: boolean
  revealed: boolean
  hintsUsed: number
  /** a code task: the checks ran in the learner's browser, and it reported the result */
  byBrowser?: true
}

export interface QuizAttempt {
  at: string
  variant: number
  score: number
  total: number
  passed: boolean
  /** question key → whether it was right */
  items: Record<string, boolean>
}

export interface ModuleProgress {
  /** stage → completed-at */
  done: Partial<Record<StageId, string>>
  /** reviewed lesson step ids */
  videos: string[]
  workedRevealed: number
  /** practice items and lesson checks, by step id */
  items: Record<string, ItemState>
  scenarioChoice: string | null
  quiz: QuizAttempt[]
}

export interface LearnerModule {
  /** the published version this progress belongs to */
  version: number
  startedAt: string
  updatedAt: string
  lastStage: StageId | null
  progress: ModuleProgress
  /** first time every stage was finished (kept across new versions) */
  completedAt: string | null
  completedVersion: number | null
  /** the one pre-check try, when taken */
  precheck: QuizAttempt | null
  /** a pre-check in the middle: question key → whether it was right */
  probe?: Record<string, boolean>
  /** set when a new version restarted this module; cleared when the learner dismisses the notice */
  restartedFrom: number | null
  /** lessons (by key) the pre-check showed they already know */
  known?: string[]
  /** their own-work task: kept when the module restarts, because it is theirs */
  own?: OwnWork | null
}

export interface OwnWork {
  text: string
  met: boolean[]
  at: string
}

/** Player switches. Defaults come from the learning-style cards; the learner can change them. */
export interface PlayerPrefs {
  /** offer the pre-check before a module starts */
  offerPrecheck: boolean
  /** ask for an attempt before the worked example opens */
  tryFirst: boolean
  /** bring the cheat sheet forward once the quiz is passed */
  cheatSheet: boolean
  /** schedule short reviews 1, 3 and 7 days after a module */
  spacedReview: boolean
  /** captions on by default */
  captions: boolean
  /** keep each lesson's transcript open */
  transcript: boolean
  /** open the next screen by itself once a part is finished */
  autoNext: boolean
}

export const PREF_LABEL: Record<keyof PlayerPrefs, [string, string]> = {
  offerPrecheck: ['Offer a pre-check', 'Before a module starts, check whether you already know it.'],
  tryFirst: ['Try first', 'Have a go at the problem before the worked example opens.'],
  cheatSheet: ['Cheat sheets', 'Bring the one-page summary forward when you pass a quiz.'],
  spacedReview: ['Spaced review', 'Short reviews 1, 3 and 7 days after you finish a module.'],
  captions: ['Captions', 'Turn captions on when a lesson video starts.'],
  transcript: ['Read instead of watch', 'Open each lesson as text first.'],
  autoNext: ['Move on by itself', 'Open the next screen when you finish one.'],
}

/* ───────── Player API shapes ───────── */

/** A place in the lessons: which one, which step (both counting from 0), and its title. */
export interface SeeRef {
  topic: number
  step: number
  title: string
}

export interface ItemResult {
  /** after a miss: where this is explained */
  see?: SeeRef
  correct: boolean
  feedback: Slot
  /** pre-check, after a miss: why the right answer is right */
  why?: Slot
  /** only once revealed or correct */
  answerId?: string
  /** only once finished. order: the line ids in order. gap: the words. code and write: the model answer. sort: "cardId:group" pairs */
  solution?: string[]
  /** write: which criteria the answer met, on every try */
  met?: boolean[]
}

export interface QuizResult {
  score: number
  total: number
  passed: boolean
  passPct: number
  /** per question: right or wrong, plus where to review when wrong (never the answer) */
  items: Record<string, { correct: boolean; review?: string; see?: SeeRef }>
  nextVariant: number
}

/** Feedback the learner has already earned, so a reload shows it again. */
export interface ModuleReveals {
  hints: Record<string, Slot[]>
  items: Record<string, ItemResult>
  scenario: { choice: string; consequence: Slot; debrief: Slot; expert: boolean } | null
  quiz: QuizResult | null
}

export interface ModuleLock {
  /** prerequisite modules not finished yet */
  missing: { id: string; title: string }[]
}

export interface ModulePayload {
  module: PublicModule
  progress: ModuleProgress
  reveals: ModuleReveals
  state: {
    completedAt: string | null
    /** passed the pre-check, so the module counts as known */
    testedOut: boolean
    precheckTaken: boolean
    restartedFrom: number | null
    lastStage: StageId | null
    own: OwnWork | null
  }
  /** which field's version this is, and the others on offer; null when the module has only one */
  edition: {
    sector: SectorId
    label: string
    options: { id: SectorId; label: string }[]
    /** the learner's field decided it, they chose it themselves, or neither */
    from: 'field' | 'chosen' | 'none'
    /** their own field, when it has no version yet */
    missing: string | null
  } | null
  lock: ModuleLock | null
  prefs: PlayerPrefs
  /** the AI tool they said they can use (needs.ts), 'none', or null when they did not say */
  tool: string | null
  /** true in the Studio preview: progress is a sandbox and nothing is logged */
  preview: boolean
  /** where this module sits on the learner's path, when it is on it */
  path: { prev: { id: string; title: string } | null; next: { id: string; title: string } | null; capstoneId: string } | null
}

export type ModuleEvent =
  | { type: 'visit'; stage: StageId }
  | { type: 'complete'; stage: 'hook' | 'worked' | 'scenario' }
  | { type: 'video'; videoId: string }
  | { type: 'worked-step' }
  | { type: 'hint'; itemId: string }
  | { type: 'answer'; itemId: string; optionId: string }
  | { type: 'solve'; itemId: string; value: string[] }
  | { type: 'reveal'; itemId: string }
  | { type: 'practice-again' }
  | { type: 'scenario'; optionId: string }
  | { type: 'quiz'; answers: Record<string, string> }
  /** one pre-check question; an empty value means "I don't know yet" */
  | { type: 'precheck'; itemId: string; value: string[] }
  | { type: 'dismiss-restart' }
  | { type: 'own'; text: string }
  | { type: 'edition'; sector: SectorId }

export interface EventResult extends ModulePayload {
  quiz?: QuizResult
  /** the pre-check question just answered: only whether it was right, because the pre-check can still skip the module */
  probe?: { correct: boolean }
  /** the whole pre-check, with its last answer */
  precheck?: QuizResult
  /** with it, every question explained, by step id */
  explained?: Record<string, ItemResult>
}

/** A reply in the Ask panel. */
export interface AskReply {
  /** checked: written and checked by people. ai: written by a model from this module's text. none: nothing fits */
  kind: 'checked' | 'ai' | 'none'
  text: string
  /** the checked question this answers, when it is not word for word what was asked */
  question?: string
  see?: SeeRef
  /** who wrote it, for an AI answer */
  source?: string
  suggestions: string[]
}

/* ───────── Catalogue (published modules, for learners) ───────── */

export type ModuleStanding = 'new' | 'in_progress' | 'done' | 'tested_out' | 'locked'

export interface CatalogModule {
  id: string
  title: string
  summary: string
  topic: string
  level: Level
  minutes: number
  teaches: string[]
  standing: ModuleStanding
  /** stages finished out of the module's stages */
  progress: { done: number; total: number }
  /** the learner's field, when the module has a version set in it */
  setIn: string | null
}

/* ───────── Capstones ───────── */

export interface MilestoneDoc {
  key: string
  title: string
  detail: string
  /** modules whose skills this milestone uses; it opens when they are finished */
  moduleIds: string[]
}

export interface RubricRowDoc {
  key: string
  criterion: string
  /** what "meets" looks like; the rubric is binary */
  meets: string
}

export interface CapstoneDoc {
  title: string
  summary: string
  /** the real-world brief the learner works from */
  brief: string
  topic: string
  level: Level
  /** fields (onboarding field ids) this project suits; empty means any */
  fields: string[]
  estimateHours: number
  milestones: MilestoneDoc[]
  deliverables: { key: string; title: string; detail: string }[]
  rubric: RubricRowDoc[]
  submission: string
}

export type CapstoneStatus = 'draft' | 'published' | 'archived'

export interface CapstoneRecord {
  id: string
  createdAt: string
  updatedAt: string
  status: CapstoneStatus
  draft: CapstoneDoc
  /** the published snapshot learners see */
  live: { version: number; at: string; by: string; doc: CapstoneDoc } | null
  history: HistoryEntry[]
}

export interface CapstoneSummary {
  id: string
  title: string
  status: CapstoneStatus
  version: number
  topic: string
  level: Level
  milestones: number
  modules: number
  updatedAt: string
  errors: number
}

/** What to take next, from the seven questions (needs.ts). */
export interface Recommendations {
  /** they have been through the questions, so an empty list is not for lack of asking */
  asked: boolean
  modules: { id: string; title: string; minutes: number; level: Level; started: boolean; reasons: string[]; lesson: string | null }[]
  /** a goal project that suits them, when a project is what they want and they have none */
  project: { id: string; title: string } | null
  /** they want a project, but none is made for their field yet */
  noProject: boolean
  /** every module is finished or known */
  allDone: boolean
}

/** A published capstone as a learner sees it in the goal picker. */
export interface CapstoneCard {
  id: string
  title: string
  summary: string
  topic: string
  level: Level
  estimateHours: number
  milestones: number
  modules: number
  /** how well it fits the learner's answers, 0 to 100 */
  fit: number
}

/* ───────── Learning path (per learner) ───────── */

export interface PathStep {
  moduleId: string
  title: string
  minutes: number
  level: Level
  topic: string
  standing: ModuleStanding
  progress: { done: number; total: number }
  /** the milestone this module feeds (the first, when several) */
  milestone: string | null
  /** added because another module on the path needs it */
  prerequisite: boolean
  /** planned week, counting from 1 */
  week: number
}

export type SubmissionStatus = 'submitted' | 'meets' | 'needs_changes'

export interface PathMilestone {
  key: string
  title: string
  detail: string
  moduleIds: string[]
  /** every module it needs is finished */
  open: boolean
  submission: { id: string; status: SubmissionStatus; at: string } | null
}

export interface PathPayload {
  capstone: { id: string; version: number; title: string; summary: string; estimateHours: number } | null
  steps: PathStep[]
  milestones: PathMilestone[]
  stats: { done: number; total: number; minutesLeft: number; weeks: number; hoursPerWeek: number; finishBy: string | null }
  /** the module to open next */
  next: string | null
  final: { open: boolean; submission: { id: string; status: SubmissionStatus; at: string } | null; certificateId: string | null }
}

/* ───────── Capstone work: what a learner sees and hands in ───────── */

export const SUBMISSION_KINDS = ['text', 'link', 'file'] as const
export type SubmissionKind = (typeof SUBMISSION_KINDS)[number]

/** 'final' is the finished project; anything else is a milestone key. */
export type SubmissionPart = string

export interface SubmissionAttempt {
  at: string
  kind: SubmissionKind
  text: string
  link: string
  /** `stored` is the file's name on the server (absent on hand-ins made before it was recorded) */
  file: { name: string; size: number; type: string; stored?: string } | null
  note: string
}

export interface SubmissionReview {
  at: string
  by: string
  status: 'meets' | 'needs_changes'
  feedback: string
  /** final only: rubric row key → meets */
  rubric: Record<string, boolean>
}

export interface Submission {
  id: string
  learnerId: string
  learnerName: string
  capstoneId: string
  capstoneVersion: number
  capstoneTitle: string
  part: SubmissionPart
  partTitle: string
  status: SubmissionStatus
  createdAt: string
  updatedAt: string
  attempts: SubmissionAttempt[]
  reviews: SubmissionReview[]
  /** the modules of the path that were finished at the last hand-in, for the certificate. Never sent to a page */
  finished?: string[]
}

/** A row in the Studio's submissions list. */
export interface SubmissionSummary {
  id: string
  learnerName: string
  capstoneTitle: string
  part: SubmissionPart
  partTitle: string
  status: SubmissionStatus
  attempts: number
  createdAt: string
  updatedAt: string
}

/** What a reviewer needs to judge one submission. */
export interface SubmissionDetail {
  submission: Submission
  /** what was asked for: the milestone's task, or the project brief */
  task: string
  deliverables: { key: string; title: string; detail: string }[]
  /** final project only: the binary rubric */
  rubric: RubricRowDoc[]
}

export interface CapstonePayload {
  capstone: { id: string; version: number; doc: Omit<CapstoneDoc, 'fields'> }
  onPath: boolean
  milestones: (PathMilestone & { work: Submission | null })[]
  final: { open: boolean; work: Submission | null; certificateId: string | null }
  modules: Record<string, { title: string; standing: ModuleStanding }>
}

export interface Certificate {
  id: string
  learnerName: string
  capstoneId: string
  capstoneTitle: string
  issuedAt: string
  modules: { title: string; minutes: number }[]
  skills: string[]
  reviewedBy: string
}

/* ───────── Spaced review ───────── */

export const REVIEW_DAYS = [1, 3, 7] as const

export interface ReviewSession {
  moduleId: string
  title: string
  /** which review this is: 1, 3 or 7 days after finishing */
  day: number
  dueAt: string
  items: PublicItem[]
}

export interface ReviewPayload {
  enabled: boolean
  due: ReviewSession[]
  upcoming: { moduleId: string; title: string; day: number; dueAt: string }[]
  doneCount: number
}

/* ───────── Event log (xAPI-shaped) ───────── */

export interface LogEvent {
  timestamp: string
  actor: string
  verb: 'launched' | 'experienced' | 'completed' | 'answered' | 'asked-hint' | 'revealed' | 'passed' | 'failed' | 'tested-out' | 'restarted' | 'enrolled' | 'submitted' | 'reviewed' | 'earned' | 'asked'
  object: { type: 'module' | 'stage' | 'item' | 'quiz' | 'precheck' | 'path' | 'capstone' | 'review' | 'certificate'; id: string }
  result?: { success?: boolean; score?: number; max?: number; tries?: number }
  context?: { moduleId?: string; version?: number; stage?: StageId; capstoneId?: string; edition?: SectorId }
}

/* ───────── Insights (Studio) ───────── */

export interface InsightsPayload {
  generatedAt: string
  totals: { learners: number; activeWeek: number; started: number; completed: number; submissions: number; certificates: number }
  modules: {
    id: string
    title: string
    started: number
    completed: number
    testedOut: number
    quizPassRate: number | null
    avgQuizTries: number | null
    /** learners whose furthest finished stage is this one */
    stoppedAt: Partial<Record<StageId | 'start', number>>
    /** the same counts for each field's version (empty when the module has only one) */
    editions: { sector: SectorId; label: string; started: number; completed: number; quizPassRate: number | null }[]
  }[]
  /** practice and quiz items learners find hardest */
  hardItems: { moduleId: string; moduleTitle: string; itemId: string; tries: number; firstTryRate: number; hints: number }[]
  activity: { day: string; events: number }[]
}

/* ───────── Stored per learner (alongside their profile) ───────── */

/** The learner's chosen goal project and the ordered modules that lead to it. */
export interface LearnerPath {
  capstoneId: string
  capstoneVersion: number
  createdAt: string
  /** modules in learning order */
  moduleIds: string[]
  /** module id → the milestone it feeds */
  milestoneOf: Record<string, string>
  /** modules added only because another module needs them */
  prerequisites: string[]
}

/** Spaced reviews already done for one module: the day marks (1, 3, 7) finished. */
export interface ReviewState {
  done: number[]
  lastAt: string | null
}
