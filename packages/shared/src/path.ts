/* ───────── Building a learner's path (pure logic, no I/O) ─────────
   A path is not generated content: it is an arrangement of modules that have
   already been checked and published. The goal project (capstone) names the
   modules each milestone needs; this file adds anything those modules need
   first, puts everything in a valid learning order and spreads it over weeks.
   Kept free of runtime imports so it can be tested on its own (path.test.mjs). */

import type { LearnerPath } from './types.ts'

export interface PathModule {
  id: string
  /** modules that must be finished first */
  prerequisites: string[]
}

export type PathPlan = Pick<LearnerPath, 'moduleIds' | 'milestoneOf' | 'prerequisites'>

/**
 * Order the modules a capstone needs.
 *  - milestones come in the capstone's order, and so do the modules inside each
 *  - a module's prerequisites are pulled in (and placed before it) even when no milestone lists them
 *  - a module needed by two milestones appears once, at its first use
 *  - modules that are not published are left out; a prerequisite loop cannot hang the build
 */
export function buildPath(milestones: { key: string; moduleIds: string[] }[], published: PathModule[]): PathPlan {
  const byId = new Map(published.map((m) => [m.id, m]))
  const listed = new Set(milestones.flatMap((ms) => ms.moduleIds))
  const moduleIds: string[] = []
  const milestoneOf: Record<string, string> = {}
  const prerequisites: string[] = []
  const placed = new Set<string>()
  const visiting = new Set<string>()

  const place = (id: string, milestone: string) => {
    const m = byId.get(id)
    if (!m || placed.has(id) || visiting.has(id)) return
    visiting.add(id)
    for (const p of m.prerequisites) if (p !== id) place(p, milestone)
    visiting.delete(id)
    placed.add(id)
    moduleIds.push(id)
    milestoneOf[id] = milestone
    if (!listed.has(id)) prerequisites.push(id)
  }

  for (const ms of milestones) for (const id of ms.moduleIds) place(id, ms.key)
  return { moduleIds, milestoneOf, prerequisites }
}

/**
 * Spread the modules still to do over weeks. Returns one week number per step,
 * counting from 1; a finished step gets 0. A module starts in the week its
 * first minute falls in, so a long module can run over into the next week.
 */
export function schedule(steps: { minutes: number; done: boolean }[], hoursPerWeek: number): { weeks: number[]; total: number; minutesLeft: number } {
  const perWeek = Math.max(30, Math.round(hoursPerWeek * 60))
  let used = 0
  const weeks = steps.map((s) => {
    if (s.done) return 0
    const week = Math.floor(used / perWeek) + 1
    used += Math.max(1, s.minutes)
    return week
  })
  return { weeks, total: used ? Math.ceil(used / perWeek) : 0, minutesLeft: used }
}

const STOP = new Set('about above after again also another because before being between both could does doing during each from have having here into just know learn like make more most much need only other over same should some such than that their them then there these they this those through under until very want what when where which while will with would your'.split(' '))
const words = (s: string) => new Set((s.toLowerCase().match(/[a-z][a-z0-9+#.-]{3,}/g) ?? []).filter((w) => !STOP.has(w)))

/**
 * How well a goal project suits a learner, 0 to 100: mostly whether it is made
 * for their field, then how much of what they said they want shows up in it.
 */
export function fitScore(project: { fields: string[]; text: string }, learner: { field: string | null; text: string }): number {
  const field = !project.fields.length ? 30 : learner.field && project.fields.includes(learner.field) ? 50 : 8
  const mine = words(learner.text)
  let shared = 0
  for (const w of words(project.text)) if (mine.has(w)) shared++
  return Math.min(100, 10 + field + Math.min(40, shared * 10))
}

/** A milestone opens when every module it needs is finished or tested out of. */
export const milestoneOpen = (moduleIds: string[], onPath: Set<string>, finished: Set<string>) => moduleIds.filter((id) => onPath.has(id)).every((id) => finished.has(id))
