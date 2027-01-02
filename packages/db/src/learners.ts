import { and, eq, isNull, sql } from 'drizzle-orm'
import { dueAt } from '@knowlab/shared/learning/review'
import type { LearnerState, LearnerStore, NewEvent } from '@knowlab/shared/learning/ports'
import type { LearnerProfile } from '@knowlab/shared/learner-types'
import { emptyProgress } from '@knowlab/shared/rules'
import { REVIEW_DAYS, type LearnerModule, type LearnerPath, type ModuleProgress, type PlayerPrefs, type QuizAttempt, type SectorId, type StageId } from '@knowlab/shared/types'
import type { Tx } from './client.ts'
import { learnerProfiles, learningEvents, learningPaths, moduleProgress, pathModules, quizAttempts, reviewProgress } from './schema.ts'

/* One learner's answers, goal, progress and reviews. The learning rules see them as one record; here they are seven
   tables. Saving compares with what was read and writes only what changed, and the events of the same step go with it. */

type ProgressRow = typeof moduleProgress.$inferSelect
type AttemptRow = typeof quizAttempts.$inferSelect

/** What module_progress.state holds: only ever read together with the module. */
interface State {
  progress?: Omit<ModuleProgress, 'quiz'>
  /** which row of quiz_attempts is the pre-check that counts */
  precheck?: string
  probe?: LearnerModule['probe']
  known?: LearnerModule['known']
  own?: LearnerModule['own']
}

const iso = (d: Date) => d.toISOString()
const plain = (v: unknown) => JSON.stringify(v)

/* ───────── Reading ───────── */

/** `hoursPerWeek` is part of every saved set of answers: without it there are only settings. */
const profileOf = (p: typeof learnerProfiles.$inferSelect): LearnerProfile | null =>
  p.hoursPerWeek === null
    ? null
    : {
        name: p.displayName,
        field: p.field || null,
        fieldOther: p.fieldOther,
        role: p.role || null,
        roleOther: p.roleOther,
        goalText: p.goalText,
        chips: p.topics,
        hours: p.hoursPerWeek,
        weeks: p.weeks ?? 12,
        rhythmDone: p.onboardingFlags.rhythmDone === true,
        needs: p.needs as LearnerProfile['needs'],
        styles: p.styles,
        enrolled: (p.onboardingFlags.enrolled ?? {}) as Record<string, true>,
        max: p.onboardingStep,
      }

const attemptOf = (a: AttemptRow): QuizAttempt => ({ at: iso(a.createdAt), variant: a.variant, score: a.score, total: a.total, passed: a.passed, items: a.items })

function moduleOf(row: ProgressRow, tries: AttemptRow[]): LearnerModule {
  const s = row.state as State
  const precheck = tries.find((a) => a.id === s.precheck)
  return {
    version: row.version,
    startedAt: iso(row.startedAt),
    updatedAt: iso(row.updatedAt),
    lastStage: row.lastStage as StageId | null,
    progress: { ...emptyProgress(), ...s.progress, quiz: tries.filter((a) => a.kind === 'quiz' && a.cycle === row.cycle).map(attemptOf) },
    completedAt: row.completedAt && iso(row.completedAt),
    completedVersion: row.completedVersion,
    precheck: precheck ? attemptOf(precheck) : null,
    restartedFrom: row.restartedFrom,
    ...(s.probe ? { probe: s.probe } : {}),
    ...(s.known ? { known: s.known } : {}),
    ...(s.own ? { own: s.own } : {}),
  }
}

interface Held {
  rec: LearnerState
  /** the rows behind it, to see what changed */
  rows: Map<string, ProgressRow>
  path: { id: string; value: LearnerPath } | null
}

async function read(tx: Tx, id: string): Promise<Held | null> {
  const [profile] = await tx.select().from(learnerProfiles).where(eq(learnerProfiles.learnerId, id))
  const progress = await tx.select().from(moduleProgress).where(eq(moduleProgress.learnerId, id)).orderBy(moduleProgress.startedAt, moduleProgress.id)
  const [path] = await tx.select().from(learningPaths).where(and(eq(learningPaths.learnerId, id), eq(learningPaths.active, true)))
  if (!profile && !progress.length && !path) return null

  const tries = progress.length
    ? await tx
        .select({ attempt: quizAttempts })
        .from(quizAttempts)
        .innerJoin(moduleProgress, eq(moduleProgress.id, quizAttempts.progressId))
        .where(eq(moduleProgress.learnerId, id))
        .orderBy(quizAttempts.createdAt, quizAttempts.id)
    : []
  const reviews = progress.length ? await tx.select().from(reviewProgress).where(eq(reviewProgress.learnerId, id)) : []
  const steps = path ? await tx.select().from(pathModules).where(eq(pathModules.pathId, path.id)).orderBy(pathModules.position) : []

  const rec: LearnerState = { id, profile: profile ? profileOf(profile) : null }
  if (profile && Object.keys(profile.preferences).length) rec.prefs = profile.preferences as Partial<PlayerPrefs>
  if (profile?.chosenSector) rec.sector = profile.chosenSector as SectorId
  if (progress.length) rec.modules = Object.fromEntries(progress.map((row) => [row.moduleId, moduleOf(row, tries.map((t) => t.attempt).filter((a) => a.progressId === row.id))]))
  for (const r of reviews) {
    if (!r.completedAt) continue
    const state = ((rec.reviews ??= {})[r.moduleId] ??= { done: [], lastAt: null })
    state.done.push(r.day)
    state.done.sort((a, b) => a - b)
    if (!state.lastAt || iso(r.completedAt) > state.lastAt) state.lastAt = iso(r.completedAt)
  }
  if (path)
    rec.path = {
      capstoneId: path.capstoneId,
      capstoneVersion: path.capstoneVersion,
      createdAt: iso(path.createdAt),
      moduleIds: steps.map((s) => s.moduleId),
      milestoneOf: Object.fromEntries(steps.flatMap((s) => (s.milestoneKey ? [[s.moduleId, s.milestoneKey]] : []))),
      prerequisites: steps.filter((s) => s.prerequisite).map((s) => s.moduleId),
    }
  return { rec, rows: new Map(progress.map((row) => [row.moduleId, row])), path: path ? { id: path.id, value: rec.path! } : null }
}

/* ───────── Saving ───────── */

/** PostgreSQL refuses a zero character, and half an emoji, which is what cutting a text to its length can leave. */
const storable = <T>(v: T): T => JSON.parse(JSON.stringify(v), (_, x: unknown) => (typeof x === 'string' ? x.replaceAll('\0', '').toWellFormed() : x)) as T

const answersOf = (rec: LearnerState) => plain([rec.profile, rec.prefs ?? {}, rec.sector ?? null])

async function saveProfile(tx: Tx, rec: LearnerState) {
  const p = rec.profile
  const row = {
    ...(p
      ? {
          displayName: p.name,
          field: p.field ?? '',
          fieldOther: p.fieldOther,
          role: p.role ?? '',
          roleOther: p.roleOther,
          goalText: p.goalText,
          topics: p.chips,
          hoursPerWeek: p.hours,
          weeks: p.weeks,
          needs: p.needs ?? {},
          styles: p.styles,
          onboardingStep: p.max,
          onboardingFlags: { rhythmDone: p.rhythmDone, enrolled: p.enrolled },
        }
      : {}),
    preferences: rec.prefs ?? {},
    chosenSector: rec.sector ?? null,
  }
  await tx
    .insert(learnerProfiles)
    .values({ learnerId: rec.id, ...row })
    .onConflictDoUpdate({ target: learnerProfiles.learnerId, set: { ...row, updatedAt: sql`now()` } })
}

async function savePath(tx: Tx, rec: LearnerState, before: Held['path']) {
  const now = rec.path ?? null
  const isSame = before && now && before.value.capstoneId === now.capstoneId && before.value.createdAt === now.createdAt
  let id = before?.id
  if (isSame) await tx.update(learningPaths).set({ capstoneVersion: now.capstoneVersion }).where(eq(learningPaths.id, id!))
  else {
    // the old goal is kept as history
    if (before) await tx.update(learningPaths).set({ active: false, endedAt: sql`now()` }).where(eq(learningPaths.id, before.id))
    if (!now) return
    id = crypto.randomUUID()
    await tx.insert(learningPaths).values({ id, learnerId: rec.id, capstoneId: now.capstoneId, capstoneVersion: now.capstoneVersion, createdAt: new Date(now.createdAt) })
  }
  await tx.delete(pathModules).where(eq(pathModules.pathId, id!))
  if (now!.moduleIds.length) await tx.insert(pathModules).values(now!.moduleIds.map((moduleId, position) => ({ pathId: id!, moduleId, position, milestoneKey: now!.milestoneOf[moduleId] ?? null, prerequisite: now!.prerequisites.includes(moduleId) })))
}

async function saveModule(tx: Tx, learnerId: string, moduleId: string, lm: LearnerModule, before: { row: ProgressRow; value: LearnerModule } | null, sector: string | null | undefined) {
  const id = before?.row.id ?? crypto.randomUUID()
  const { quiz, ...progress } = lm.progress
  // tries are only ever added. Fewer than before, or other ones, mean the module was started again
  const old = before?.value.progress.quiz ?? []
  const goesOn = old.length <= quiz.length && old.every((a, i) => plain(a) === plain(quiz[i]))
  const cycle = before ? before.row.cycle + (goesOn ? 0 : 1) : 1

  const tries: (typeof quizAttempts.$inferInsert)[] = []
  const add = (a: QuizAttempt, kind: 'quiz' | 'precheck') => {
    const row = { id: crypto.randomUUID(), progressId: id, version: lm.version, kind, cycle, variant: a.variant, score: a.score, total: a.total, passed: a.passed, items: a.items, createdAt: new Date(a.at) }
    tries.push(row)
    return row.id
  }
  for (const a of goesOn ? quiz.slice(old.length) : quiz) add(a, 'quiz')
  let precheck: string | undefined
  if (lm.precheck) precheck = plain(lm.precheck) === plain(before?.value.precheck) ? (before!.row.state as State).precheck : add(lm.precheck, 'precheck')

  const state: State = { progress, precheck, probe: lm.probe, known: lm.known, own: lm.own ?? undefined }
  const row = {
    version: lm.version,
    ...(sector === undefined ? {} : { sector }),
    cycle,
    startedAt: new Date(lm.startedAt),
    updatedAt: new Date(lm.updatedAt),
    lastStage: lm.lastStage,
    testedOut: !!lm.precheck?.passed,
    completedAt: lm.completedAt ? new Date(lm.completedAt) : null,
    completedVersion: lm.completedVersion,
    restartedFrom: lm.restartedFrom,
    state: state as Record<string, unknown>,
  }
  if (before) await tx.update(moduleProgress).set(row).where(eq(moduleProgress.id, id))
  else await tx.insert(moduleProgress).values({ id, learnerId, moduleId, ...row })
  if (tries.length) await tx.insert(quizAttempts).values(tries)
}

/** Three reviews for each finished module, each with the day it opens as far as is known now. */
async function saveReviews(tx: Tx, rec: LearnerState, moduleId: string) {
  const completedAt = rec.modules?.[moduleId]?.completedAt
  if (!completedAt) return
  const { done, lastAt } = rec.reviews?.[moduleId] ?? { done: [], lastAt: null }
  for (const day of REVIEW_DAYS) {
    const last = done.includes(day) && day === Math.max(...done)
    const due = { dueAt: new Date(dueAt(completedAt, day, lastAt)) }
    await tx
      .insert(reviewProgress)
      .values({ learnerId: rec.id, moduleId, day, ...due, completedAt: done.includes(day) ? new Date(lastAt ?? completedAt) : null })
      .onConflictDoUpdate({
        target: [reviewProgress.learnerId, reviewProgress.moduleId, reviewProgress.day],
        // a review that was done keeps its dates
        set: last ? { completedAt: sql`coalesce(${reviewProgress.completedAt}, ${new Date(lastAt ?? completedAt)})` } : done.includes(day) ? { completedAt: sql`${reviewProgress.completedAt}` } : due,
        setWhere: isNull(reviewProgress.completedAt),
      })
  }
}

export type Audience = 'learner' | 'demo' | 'staff'

async function saveEvents(tx: Tx, events: NewEvent[], audience: Audience) {
  if (!events.length) return
  await tx.insert(learningEvents).values(
    events.map((e) => ({
      learnerId: e.actor,
      audience,
      verb: e.verb,
      objectType: e.object.type,
      objectId: e.object.id,
      moduleId: e.context?.moduleId ?? null,
      version: e.context?.version ?? null,
      sector: e.context?.edition ?? null,
      stage: e.context?.stage ?? null,
      capstoneId: e.context?.capstoneId ?? null,
      result: e.result ?? null,
    })),
  )
}

/** Learners in this transaction. `audience` says who the events are about, so demo visitors and staff can be left out of reports. */
export function learnerStore(tx: Tx, audience: Audience): LearnerStore {
  // one request reads the same learner several times
  let latest: LearnerState | null | undefined
  return {
    async get(id) {
      if (latest?.id !== id && latest !== null) latest = (await read(tx, id))?.rec ?? null
      return latest
    },

    async update(id, fn) {
      // the whole learner, not a row: on a first visit there is no row yet. It is released when the transaction ends
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${id}, 0))`)
      const held = (await read(tx, id)) ?? { rec: { id, profile: null }, rows: new Map<string, ProgressRow>(), path: null }
      const before = structuredClone(held.rec)
      const events: NewEvent[] = []
      const result = fn(held.rec, events)
      const rec = storable(held.rec)

      if (answersOf(rec) !== answersOf(before)) await saveProfile(tx, rec)
      if (plain(rec.path ?? null) !== plain(before.path ?? null)) await savePath(tx, rec, held.path)
      for (const [moduleId, lm] of Object.entries(rec.modules ?? {})) {
        const old = before.modules?.[moduleId]
        const row = held.rows.get(moduleId)
        const isNew = plain(lm) !== plain(old)
        // the field it is set in is known from what happened in it
        const edition = events.findLast((e) => e.context?.moduleId === moduleId && e.context.edition)?.context?.edition
        if (isNew) await saveModule(tx, id, moduleId, lm, old && row ? { row, value: old } : null, edition && (edition === 'general' ? null : edition))
        if (lm.completedAt !== (old?.completedAt ?? null) || plain(rec.reviews?.[moduleId]) !== plain(before.reviews?.[moduleId])) await saveReviews(tx, rec, moduleId)
      }
      await saveEvents(tx, events, audience)
      latest = rec
      return { rec, result }
    },

    log: (...events) => saveEvents(tx, events, audience),
  }
}
