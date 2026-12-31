import 'server-only'
import type { CapstoneCard, CapstonePayload, LearnerPath, ModuleStanding, PathMilestone, PathPayload, PathStep, Submission, SubmissionAttempt, SubmissionKind } from '@knowlab/shared/types'
import { SUBMISSION_KINDS } from '@knowlab/shared/types'
import { buildPath, fitScore, milestoneOpen, schedule } from '@knowlab/shared/path'
import { currentSession } from '@/lib/server/accounts'
import { ApiError } from '@/lib/server/errors'
import { learners, type LearnerRecord } from '@/lib/server/store'
import { cleanLine, cleanText } from '@knowlab/shared/clean'
import { liveCapstone, liveCapstones, type LiveCapstone } from './capstones'
import { liveModules, type LiveModule } from './modules'
import { progressOf, standingOf } from './player'
import { randomBytes } from 'node:crypto'
import { addAttempt, certificateId, checkAttemptsLeft, getCertificate, repairCertificate, submissionId, workFor } from './submissions'
import { logEvent } from './log'

/* ───────── A learner's path ─────────
   The learner picks a goal project. Their path is the published modules that
   project's milestones need, plus anything those modules need first, in a
   valid order and spread over their weekly hours. Nothing is generated: the
   path only arranges modules that were reviewed and published.

   The stored path is a plan (module ids). Standing, weeks and what is open
   are worked out fresh on every read, so they always match real progress. */

const DEFAULT_HOURS = 3
const isDone = (s: ModuleStanding) => s === 'done' || s === 'tested_out'
const hoursOf = (rec: LearnerRecord | null) => {
  const h = rec?.profile?.hours
  return typeof h === 'number' && h > 0 ? Math.min(40, h) : DEFAULT_HOURS
}

async function library() {
  const mods = (await liveModules()).filter((m) => !m.archived)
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
export async function capstoneCards(lid: string | null): Promise<{ cards: CapstoneCard[]; current: string | null }> {
  const [caps, rec, lib] = await Promise.all([liveCapstones(), lid ? learners.get(lid) : null, library()])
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

export async function choosePath(lid: string, capstoneId: unknown): Promise<PathPayload> {
  const cap = typeof capstoneId === 'string' ? await liveCapstone(capstoneId) : null
  if (!cap || cap.archived) throw new ApiError('That goal project is not available.', 404)
  const lib = await library()
  await learners.update(lid, (rec) => {
    rec.path = planFor(cap, lib.mods)
  })
  logEvent({ actor: lid, verb: 'enrolled', object: { type: 'path', id: cap.id }, context: { capstoneId: cap.id, version: cap.version } })
  return pathFor(lid)
}

/** Drop the goal project. Module progress and anything handed in are kept. */
export async function leavePath(lid: string): Promise<PathPayload> {
  await learners.update(lid, (rec) => {
    rec.path = null
  })
  return pathFor(lid)
}

/* ───────── Reading the path ───────── */

const brief = (s: Submission | undefined) => (s ? { id: s.id, status: s.status, at: s.updatedAt } : null)

interface Journey {
  rec: LearnerRecord
  cap: LiveCapstone
  plan: LearnerPath
  steps: PathStep[]
  milestones: (PathMilestone & { work: Submission | null })[]
  finalOpen: boolean
  finalWork: Submission | null
  hours: number
  weeks: number
  minutesLeft: number
}

/** Everything about a learner's progress towards their goal project, or null when they have not chosen one. */
async function journey(lid: string | null): Promise<Journey | null> {
  let rec = lid ? await learners.get(lid) : null
  if (!lid || !rec?.path) return null
  const cap = await liveCapstone(rec.path.capstoneId)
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
  const work = await workFor(lid, cap.id, [...cap.doc.milestones.map((m) => m.key), 'final'])
  const milestones = cap.doc.milestones.map((m) => ({
    key: m.key,
    title: m.title,
    detail: m.detail,
    moduleIds: m.moduleIds.filter((id) => onPath.has(id)),
    // a milestone with no module left on the path (all archived) stays closed rather than opening for free
    open: m.moduleIds.some((id) => onPath.has(id)) && milestoneOpen(m.moduleIds, onPath, finished),
    submission: brief(work[m.key]),
    work: work[m.key] ?? null,
  }))
  await repairCertificate(work.final ?? null)
  const finalOpen = steps.length > 0 && steps.every((s) => isDone(s.standing)) && milestones.every((m) => m.submission?.status === 'meets')
  return { rec, cap, plan, steps, milestones, finalOpen, finalWork: work.final ?? null, hours, weeks: plan2.total, minutesLeft: plan2.minutesLeft }
}

export async function pathFor(lid: string | null): Promise<PathPayload> {
  const j = await journey(lid)
  if (!j) {
    const rec = lid ? await learners.get(lid) : null
    return { capstone: null, steps: [], milestones: [], stats: { done: 0, total: 0, minutesLeft: 0, weeks: 0, hoursPerWeek: hoursOf(rec), finishBy: null }, next: null, final: { open: false, submission: null, certificateId: null } }
  }
  const cert = certificateId(j.rec.id, j.cap.id)
  const finishBy = j.weeks ? new Date(Date.now() + j.weeks * 7 * 86400_000).toISOString() : null
  return {
    capstone: { id: j.cap.id, version: j.cap.version, title: j.cap.doc.title, summary: j.cap.doc.summary, estimateHours: j.cap.doc.estimateHours },
    steps: j.steps,
    milestones: j.milestones.map((m) => ({ key: m.key, title: m.title, detail: m.detail, moduleIds: m.moduleIds, open: m.open, submission: m.submission })),
    stats: { done: j.steps.filter((s) => isDone(s.standing)).length, total: j.steps.length, minutesLeft: j.minutesLeft, weeks: j.weeks, hoursPerWeek: j.hours, finishBy },
    next: j.steps.find((s) => s.standing === 'in_progress')?.moduleId ?? j.steps.find((s) => s.standing === 'new')?.moduleId ?? null,
    final: { open: j.finalOpen, submission: brief(j.finalWork ?? undefined), certificateId: (await getCertificate(cert)) ? cert : null },
  }
}

/** One goal project as a learner sees it: the brief, milestones, rubric, and their own work on it. */
export async function capstoneFor(lid: string | null, capstoneId: string): Promise<CapstonePayload> {
  const cap = await liveCapstone(capstoneId)
  if (!cap) throw new ApiError('There is no such goal project.', 404)
  const j = await journey(lid)
  const mine = j?.cap.id === cap.id ? j : null
  // someone who finished it, then chose another goal, can still open it
  const kept = cap.archived && !mine && lid ? await getCertificate(certificateId(lid, cap.id)) : null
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
  const cert = rec ? certificateId(rec.id, cap.id) : ''
  // the learner id stays on the server
  const shown = (w: Submission | null) => w && { ...w, learnerId: '' }
  return {
    capstone: { id: cap.id, version: cap.version, doc },
    onPath: !!mine,
    milestones: mine ? mine.milestones.map((m) => ({ ...m, work: shown(m.work) })) : cap.doc.milestones.map((m) => ({ key: m.key, title: m.title, detail: m.detail, moduleIds: m.moduleIds.filter((id) => lib.ids.has(id)), open: false, submission: null, work: null })),
    final: { open: !!mine?.finalOpen, work: shown(mine?.finalWork ?? null), certificateId: cert && (await getCertificate(cert)) ? cert : null },
    modules,
  }
}

/* ───────── Handing work in ───────── */

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
export const UPLOAD_TYPES = ['pdf', 'zip', 'png', 'jpg', 'jpeg', 'txt', 'md', 'csv', 'docx', 'pptx', 'xlsx']

export interface WorkInput {
  kind: unknown
  text: unknown
  link: unknown
  note: unknown
  file: { name: string; size: number; type: string } | null
}

/**
 * Check a hand-in and work out where it goes. Returns the cleaned attempt and
 * where its file goes; the route saves the file (if any) first and then calls
 * `record`, so a recorded hand-in always has its file.
 */
export async function prepareWork(lid: string, capstoneId: string, part: unknown, input: WorkInput) {
  const j = await journey(lid)
  if (!j || j.cap.id !== capstoneId) throw new ApiError('Choose this goal project first, then you can hand work in.', 409)
  const final = part === 'final'
  const ms = final ? null : j.milestones.find((m) => m.key === part)
  if (!final && !ms) throw new ApiError('There is no such milestone.', 404)
  if (final ? !j.finalOpen : !ms!.open) throw new ApiError(final ? 'The final project opens when every module is finished and every milestone is accepted.' : 'This milestone opens when its modules are finished.', 409)
  const existing = final ? j.finalWork : ms!.work
  if (existing?.status === 'meets') throw new ApiError('This has already been accepted.', 409)
  if (existing) checkAttemptsLeft(existing)

  const kind = SUBMISSION_KINDS.includes(input.kind as SubmissionKind) ? (input.kind as SubmissionKind) : null
  if (!kind) throw new ApiError('Choose how you are handing this in: a write-up, a link or a file.')
  const text = cleanText(input.text, 10_000)
  const link = cleanLine(input.link, 500)
  if (kind === 'text' && text.length < 20) throw new ApiError('Write a little more: at least a couple of sentences.')
  if (kind === 'link' && !/^https:\/\/[^\s"'<>]{4,}$/.test(link)) throw new ApiError('Paste a full link that starts with https://')
  if (kind === 'file') {
    const f = input.file
    if (!f || !f.size) throw new ApiError('Choose a file to hand in.')
    if (f.size > MAX_UPLOAD_BYTES) throw new ApiError('That file is over 10 MB. Share it as a link instead.')
    if (!UPLOAD_TYPES.includes(f.name.split('.').pop()?.toLowerCase() ?? '')) throw new ApiError(`That file type is not accepted. Use one of: ${UPLOAD_TYPES.join(', ')}.`)
  }
  // the stored name does not depend on the attempt number, so two hand-ins sent at once cannot collide
  const storedAs = `u${randomBytes(6).toString('hex')}-${(input.file?.name ?? '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+\./g, '.').replace(/\.{2,}/g, '.').replace(/^[.-]+/, '').slice(-60) || 'file'}`
  const safeName = (input.file?.name ?? '').replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+\./g, '.').replace(/\.{2,}/g, '.').replace(/^[.-]+/, '').slice(-60) || 'file'
  const attempt: SubmissionAttempt = {
    at: new Date().toISOString(),
    kind,
    text: kind === 'text' ? text : '',
    link: kind === 'link' ? link : '',
    file: kind === 'file' && input.file ? { name: safeName, size: input.file.size, type: cleanLine(input.file.type, 80), stored: storedAs } : null,
    note: cleanText(input.note, 500),
  }
  // the name on the account is the one that goes on the certificate
  const name = cleanLine((await currentSession())?.name, 60) || cleanLine(j.rec.profile?.name, 60) || 'Learner'
  return {
    attempt,
    /** where an uploaded file for this attempt is stored: uploads/<owner>/<storedAs> */
    owner: submissionId(lid, j.cap.id, final ? 'final' : ms!.key),
    storedAs,
    record: () =>
      addAttempt({ lid, name }, { id: j.cap.id, version: j.cap.version, title: j.cap.doc.title }, { key: final ? 'final' : ms!.key, title: final ? 'Final project' : ms!.title }, attempt).then((sub) => {
        logEvent({ actor: lid, verb: 'submitted', object: { type: 'capstone', id: `${j.cap.id}#${sub.part}` }, result: { tries: sub.attempts.length }, context: { capstoneId: j.cap.id, version: j.cap.version } })
        return sub
      }),
  }
}
