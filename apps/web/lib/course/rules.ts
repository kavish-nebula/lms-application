import { STAGES, type CourseProgress, type ModuleProgress, type StageId } from './types'

/* ───────── Progress helpers, shared by the server and the UI ─────────
   Navigation is free: every module and every stage is open from the start.
   Progress records what the learner has finished; nothing is locked by it. */

export const emptyModule = (): ModuleProgress => ({ done: {}, videos: [], workedRevealed: 0, practice: {}, scenarioChoice: null, quiz: [] })

export const modOf = (p: CourseProgress, moduleId: string): ModuleProgress => p.modules[moduleId] ?? emptyModule()

export const quizPassed = (m: ModuleProgress) => !!m.done.quiz

export const moduleDoneCount = (m: ModuleProgress) => STAGES.filter((s) => m.done[s]).length

/** The first stage not yet finished (or the quiz when everything is done). */
export const nextStage = (m: ModuleProgress): StageId => STAGES.find((s) => !m.done[s]) ?? 'quiz'

export function courseStats(course: { modules: { id: string }[] }, p: CourseProgress) {
  const total = course.modules.length * STAGES.length
  const done = course.modules.reduce((n, m) => n + moduleDoneCount(modOf(p, m.id)), 0)
  const passed = course.modules.filter((m) => quizPassed(modOf(p, m.id))).length
  return { total, done, passed, pct: total ? Math.round((done / total) * 100) : 0 }
}
