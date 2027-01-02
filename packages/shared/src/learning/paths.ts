import type { CapstoneCard, CapstonePayload, LearnerPath, ModuleStanding, PathPayload, PathStep } from '../types.ts'
import { buildPath, fitScore, milestoneOpen, schedule } from '../path.ts'
import { ApiError } from './error.ts'
import { progressOf, standingOf } from './player.ts'
import type { LearnerState, LiveCapstone, LiveModule, Ports } from './ports.ts'

/* ───────── A learner's path ─────────
   The learner picks a goal project. Their path is the published modules that
   project's milestones need, plus anything those modules need first, in a
   valid order and spread over their weekly hours. Nothing is generated: the
   path only arranges modules that were reviewed and published.

   The stored path is a plan (module ids). Standing, weeks and what is open
   are worked out fresh on every read, so they always match real progress.

   What was handed in is kept somewhere else, so here every milestone comes
   without work, and the final project is closed. withWork() adds them. */

const DEFAULT_HOURS = 3
export const isDone = (s: ModuleStanding) => s === 'done' || s === 'tested_out'
const hoursOf = (rec: LearnerState | null) => {
  const h = rec?.profile?.hours
  return typeof h === 'number' && h > 0 ? Math.min(40, h) : DEFAULT_HOURS
}

/** The path of somebody who has not chosen a goal project. */
export const emptyPath = (rec: LearnerState | null): PathPayload => ({ capstone: null, steps: [], milestones: [], stats: { done: 0, total: 0, minutesLeft: 0, weeks: 0, hoursPerWeek: hoursOf(rec), finishBy: null }, next: null, final: { open: false, submission: null, certificateId: null } })

export function createPaths({ learners, content }: Ports) {
  async function library() {
    const mods = (await content.liveModules()).filter((m) => !m.archived)
    return { mods, byId: new Map(mods.map((m) => [m.id, m])), ids: new Set(mods.map((m) => m.id)) }
  }

  function planFor(cap: LiveCapstone, mods: LiveModule[]): LearnerPath {
    const plan = buildPath(
      cap.doc.milestones,
      mods.map((m) => ({ id: m.id, prerequisites: m.doc.labels.prerequisites })),
    )
    return { capstoneId: cap.id, capstoneVersion: cap.version, createdAt: new Date().toISOString(), ...plan }
  }

  /* ───────── Choosing a goal project ───────── */

  /** Published goal projects, best fit for this learner first. */
  async function capstoneCards(lid: string | null): Promise<{ cards: CapstoneCard[]; current: string | null }> {
    const [caps, rec, lib] = await Promise.all([content.liveCapstones(), lid ? learners.get(lid) : null, library()])
    const p = rec?.profile
    const learner = { field: p?.field ?? null, text: [p?.goalText ?? '', ...(p?.chips ?? []).map((c) => c.label)].join(' ') }
    const cards = caps
      .map((c) => {
        const plan = planFor(c, lib.mods)
        const skills = plan.moduleIds.flatMap((id) => lib.byId.get(id)?.doc.labels.teaches ?? [])
        return {
          id: c.id,
          title: c.doc.title,
          summary: c.doc.summary,
          topic: c.doc.topic,
          level: c.doc.level,
          estimateHours: c.doc.estimateHours,
          milestones: c.doc.milestones.length,
          modules: plan.moduleIds.length,
          fit: fitScore({ fields: c.doc.fields, text: [c.doc.title, c.doc.summary, c.doc.topic, ...skills].join(' ') }, learner),
        }
      })
      .sort((a, b) => b.fit - a.fit || a.title.localeCompare(b.title))
    return { cards, current: rec?.path?.capstoneId ?? null }
  }

  async function choosePath(lid: string, capstoneId: unknown): Promise<PathPayload> {
    const cap = typeof capstoneId === 'string' ? await content.liveCapstone(capstoneId) : null
    if (!cap || cap.archived) throw new ApiError('That goal project is not available.', 404)
    const lib = await library()
    await learners.update(lid, (rec, events) => {
      rec.path = planFor(cap, lib.mods)
      events.push({ actor: lid, verb: 'enrolled', object: { type: 'path', id: cap.id }, context: { capstoneId: cap.id, version: cap.version } })
    })
    return pathFor(lid)
  }

  /** Drop the goal project. Module progress and anything handed in are kept. */
  async function leavePath(lid: string): Promise<PathPayload> {
    await learners.update(lid, (rec) => {
      rec.path = null
    })
    return pathFor(lid)
  }

  /* ───────── Reading the path ───────── */

  interface Journey {
    rec: LearnerState
    cap: LiveCapstone
    plan: LearnerPath
    steps: PathStep[]
    milestones: PathPayload['milestones']
    hours: number
    weeks: number
    minutesLeft: number
  }

  /** Everything about a learner's progress towards their goal project, or null when they have not chosen one. */
  async function journey(lid: string | null): Promise<Journey | null> {
    let rec = lid ? await learners.get(lid) : null
    if (!lid || !rec?.path) return null
    const cap = await content.liveCapstone(rec.path.capstoneId)
    if (!cap) return null
    const lib = await library()

    // an archived project whose modules are all archived too has nothing left to do: let the learner choose a new goal
    if (cap.archived && !planFor(cap, lib.mods).moduleIds.length) return null

    // the capstone was republished, or a module was archived, restored or given other prerequisites: rebuild the plan (progress is per module, so nothing is lost)
    let plan = rec.path
    const now = planFor(cap, lib.mods)
    if (plan.capstoneVersion !== cap.version || plan.moduleIds.join() !== now.moduleIds.join()) {
      const fresh = { ...now, createdAt: plan.createdAt }
      rec = (
        await learners.update(lid, (r) => {
          if (r.path?.capstoneId === cap.id) r.path = fresh
        })
      ).rec
      plan = rec.path ?? fresh
    }

    const hours = hoursOf(rec)
    const titles = new Map(cap.doc.milestones.map((m) => [m.key, m.title]))
    const base = plan.moduleIds.map((id) => {
      const m = lib.byId.get(id)!
      return { m, standing: standingOf(m, rec, lib.ids) }
    })
    const plan2 = schedule(
      base.map((b) => ({ minutes: b.m.doc.labels.minutes, done: isDone(b.standing) })),
      hours,
    )
    const steps: PathStep[] = base.map(({ m, standing }, i) => ({
      moduleId: m.id,
      title: m.doc.title,
      minutes: m.doc.labels.minutes,
      level: m.doc.labels.level,
      topic: m.doc.labels.topic,
      standing,
      progress: progressOf(m, rec),
      milestone: titles.get(plan.milestoneOf[m.id]) ?? null,
      prerequisite: plan.prerequisites.includes(m.id),
      week: plan2.weeks[i],
    }))

    const onPath = new Set(plan.moduleIds)
    const finished = new Set(steps.filter((s) => isDone(s.standing)).map((s) => s.moduleId))
    const milestones = cap.doc.milestones.map((m) => ({
      key: m.key,
      title: m.title,
      detail: m.detail,
      moduleIds: m.moduleIds.filter((id) => onPath.has(id)),
      // a milestone with no module left on the path (all archived) stays closed rather than opening for free
      open: m.moduleIds.some((id) => onPath.has(id)) && milestoneOpen(m.moduleIds, onPath, finished),
      submission: null,
    }))
    return { rec, cap, plan, steps, milestones, hours, weeks: plan2.total, minutesLeft: plan2.minutesLeft }
  }

  async function pathFor(lid: string | null): Promise<PathPayload> {
    const j = await journey(lid)
    if (!j) {
      return emptyPath(lid ? await learners.get(lid) : null)
    }
    const finishBy = j.weeks ? new Date(Date.now() + j.weeks * 7 * 86400_000).toISOString() : null
    return {
      capstone: { id: j.cap.id, version: j.cap.version, title: j.cap.doc.title, summary: j.cap.doc.summary, estimateHours: j.cap.doc.estimateHours },
      steps: j.steps,
      milestones: j.milestones,
      stats: { done: j.steps.filter((s) => isDone(s.standing)).length, total: j.steps.length, minutesLeft: j.minutesLeft, weeks: j.weeks, hoursPerWeek: j.hours, finishBy },
      next: j.steps.find((s) => s.standing === 'in_progress')?.moduleId ?? j.steps.find((s) => s.standing === 'new')?.moduleId ?? null,
      final: { open: false, submission: null, certificateId: null },
    }
  }

  /** One goal project as a learner sees it: the brief, milestones and rubric. `kept`: they finished it once, so they may open it after it was archived. */
  async function capstoneFor(lid: string | null, capstoneId: string, kept = false): Promise<CapstonePayload> {
    const cap = await content.liveCapstone(capstoneId)
    if (!cap) throw new ApiError('There is no such goal project.', 404)
    const j = await journey(lid)
    const mine = j?.cap.id === cap.id ? j : null
    if (cap.archived && !mine && !kept) throw new ApiError('That goal project is not available.', 404)

    const lib = await library()
    const rec = mine?.rec ?? (lid ? await learners.get(lid) : null)
    const modules: CapstonePayload['modules'] = {}
    for (const id of new Set(cap.doc.milestones.flatMap((m) => m.moduleIds))) {
      const m = lib.byId.get(id)
      if (m) modules[id] = { title: m.doc.title, standing: standingOf(m, rec, lib.ids) }
    }
    const c = cap.doc
    // `fields` is how the Studio targets a project; learners do not need it
    const doc = { title: c.title, summary: c.summary, brief: c.brief, topic: c.topic, level: c.level, estimateHours: c.estimateHours, milestones: c.milestones, deliverables: c.deliverables, rubric: c.rubric, submission: c.submission }
    return {
      capstone: { id: cap.id, version: cap.version, doc },
      onPath: !!mine,
      milestones: mine ? mine.milestones.map((m) => ({ ...m, work: null })) : cap.doc.milestones.map((m) => ({ key: m.key, title: m.title, detail: m.detail, moduleIds: m.moduleIds.filter((id) => lib.ids.has(id)), open: false, submission: null, work: null })),
      final: { open: false, work: null, certificateId: null },
      modules,
    }
  }

  return { capstoneCards, choosePath, leavePath, pathFor, capstoneFor }
}

export type Paths = ReturnType<typeof createPaths>
