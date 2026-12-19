/* ───────── Structured course: shared types (client + server) ─────────
   Every module runs the same six stages, in order:
     hook → concept (3–4 videos) → worked example → guided practice → scenario lab → quiz
   Each block carries a stable step id, so progress can follow content across
   versions. Answer keys never appear in these public types; they stay on the
   server (lib/server/course). */

export const STAGES = ['hook', 'concept', 'worked', 'practice', 'scenario', 'quiz'] as const
export type StageId = (typeof STAGES)[number]

export const STAGE_LABEL: Record<StageId, string> = {
  hook: 'Problem hook',
  concept: 'Concept',
  worked: 'Worked example',
  practice: 'Guided practice',
  scenario: 'Scenario lab',
  quiz: 'Quiz assessment',
}

export const STAGE_BLURB: Record<StageId, string> = {
  hook: 'A real-world problem that makes the module matter.',
  concept: 'The subtopics of this module, each with a short lesson.',
  worked: 'A problem solved step by step, with the reasoning shown.',
  practice: 'Small tasks with hints and instant feedback.',
  scenario: 'A realistic situation where you make the call.',
  quiz: 'Check what you have learned, with feedback on every answer.',
}

/** A slot not yet filled with real content is shown as a placeholder, never as finished material. */
export interface Slot {
  text: string
  placeholder: boolean
}

/** A subtopic of the concept stage, taught by one short lesson video. */
export interface PublicVideo {
  stepId: string
  /** catalogue code, e.g. "AI-M1-T2" */
  code?: string
  title: Slot
  goal: Slot
  /** key concepts the subtopic covers */
  concepts: Slot[]
  /** planned length, e.g. "4–6 min" (unset when the catalogue gives none) */
  duration?: string
  script: Slot
  /** a real video source; unset means "video coming soon" */
  src?: string
}

export interface PublicOption {
  id: string
  text: string
}

export interface PublicItem {
  stepId: string
  prompt: Slot
  options: PublicOption[]
  /** how many tiered hints exist (text is fetched one at a time) */
  hintCount: number
}

export interface PublicScenarioOption {
  id: string
  text: string
}

export interface PublicModule {
  id: string
  index: number
  title: Slot
  objectives: Slot[]
  hook: { stepId: string; scenario: Slot; question: Slot; objective: Slot }
  concept: { stepId: string; videos: PublicVideo[] }
  worked: { stepId: string; problem: Slot; steps: { stepId: string; title: Slot; body: Slot }[]; takeaway: Slot; yourTurn: Slot }
  practice: { stepId: string; items: PublicItem[] }
  scenario: { stepId: string; title: Slot; context: Slot; decision: Slot; options: PublicScenarioOption[] }
  quiz: { stepId: string; passPct: number; questions: PublicItem[]; variant: number; variants: number }
}

export interface PublicCourse {
  id: string
  version: number
  title: string
  template: boolean
  modules: PublicModule[]
  /** after the modules: a project that applies all of them */
  capstone: PublicCapstone
  /** after the capstone: one assessment across every module */
  final: PublicFinal
}

/* ───────── Course-level sections after the modules ───────── */

export type SectionId = 'capstone' | 'final'

export const SECTION_LABEL: Record<SectionId, string> = {
  capstone: 'Capstone project',
  final: 'Final assessment',
}

export const SECTION_BLURB: Record<SectionId, string> = {
  capstone: 'One real project that brings every module together.',
  final: 'Questions from across the whole course.',
}

export interface PublicCapstone {
  stepId: string
  title: Slot
  summary: Slot
  scenario: Slot
  /** planned effort, e.g. "8–10 hours" */
  estimate: string
  /** one milestone per module, in order */
  milestones: { key: string; moduleId: string; title: Slot; detail: Slot }[]
  deliverables: { key: string; title: Slot; detail: Slot }[]
  rubric: { key: string; criterion: Slot; weight: number; excellent: Slot }[]
  submission: Slot
}

export interface PublicFinal {
  stepId: string
  passPct: number
  /** one set of questions across the whole course (answer keys stay on the server) */
  questions: PublicItem[]
}

/* ───────── Progress (stored per learner, per course) ───────── */

export interface PracticeState {
  tries: number
  correct: boolean
  revealed: boolean
  hintsUsed: number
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
  done: Partial<Record<StageId, string>> // stage → completed-at
  videos: string[] // reviewed video step ids
  workedRevealed: number
  practice: Record<string, PracticeState>
  scenarioChoice: string | null
  quiz: QuizAttempt[]
}

export interface CourseProgress {
  version: number
  startedAt: string
  updatedAt: string
  lastModule: string | null
  lastStage: StageId | null
  modules: Record<string, ModuleProgress>
  /** final assessment attempts (absent until the first one) */
  final?: QuizAttempt[]
}

/* ───────── API shapes ───────── */

/** Feedback the learner has already earned, so a reload shows it again. */
export interface ModuleReveals {
  hints: Record<string, Slot[]>
  practice: Record<string, PracticeResult>
  scenario: { choice: string; consequence: Slot; debrief: Slot; expert: boolean } | null
  /** the last quiz attempt's per-question result */
  quiz: QuizResult | null
}

export interface CoursePayload {
  course: PublicCourse
  progress: CourseProgress
  reveals: Record<string, ModuleReveals>
}

export type CourseEvent =
  | { type: 'visit'; moduleId: string; stage: StageId }
  | { type: 'complete'; moduleId: string; stage: 'hook' | 'worked' | 'scenario' }
  | { type: 'video'; moduleId: string; videoId: string }
  | { type: 'worked-step'; moduleId: string }
  | { type: 'hint'; moduleId: string; itemId: string }
  | { type: 'practice'; moduleId: string; itemId: string; optionId: string }
  | { type: 'reveal'; moduleId: string; itemId: string }
  | { type: 'scenario'; moduleId: string; optionId: string }
  | { type: 'quiz'; moduleId: string; answers: Record<string, string> }
  | { type: 'final'; answers: Record<string, string> }

export interface PracticeResult {
  correct: boolean
  feedback: Slot
  /** only once revealed or correct */
  answerId?: string
}

export interface QuizResult {
  score: number
  total: number
  passed: boolean
  passPct: number
  /** per question: right or wrong, plus where to review when wrong (never the answer) */
  items: Record<string, { correct: boolean; review?: string }>
  nextVariant: number
}

export interface EventResult extends CoursePayload {
  quiz?: QuizResult
}
