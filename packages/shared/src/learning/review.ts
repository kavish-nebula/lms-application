import { REVIEW_DAYS, type ItemResult, type ReviewPayload, type ReviewSession } from '../types.ts'
import { ApiError } from './error.ts'
import { editionFor } from './edition.ts'
import { prefsOf, type Player } from './player.ts'
import type { LearnerState, LiveModule, Ports } from './ports.ts'

/* ───────── Spaced review ─────────
   Forgetting is fastest in the first days, so a finished module comes back
   three times: 1, 3 and 7 days after it was finished. Each review is a few
   of the module's own practice questions, takes minutes and is never scored.
   One review per module is open at a time: the earliest one not yet done. */

const DAY = 86_400_000

/** When a review opens. A late one pushes the next one back, so the three never collapse into one sitting. */
export function dueAt(completedAt: string, day: number, last: string | null | undefined): number {
  const prev = REVIEW_DAYS[REVIEW_DAYS.indexOf(day as (typeof REVIEW_DAYS)[number]) - 1] ?? 0
  return Math.max(Date.parse(completedAt) + day * DAY, last && prev ? Date.parse(last) + (day - prev) * DAY : 0)
}

/** questions in one review; learners who asked for more practice get a longer one */
const perSession = (rec: LearnerState) => (rec.profile?.styles?.practice === 1 ? 6 : 4)

export const nothingToReview: ReviewPayload = { enabled: true, due: [], upcoming: [], doneCount: 0 }

export function createReviews({ learners, content }: Ports, { reviewAnswer, reviewItem, reviewPool }: Player) {
  interface Slot {
    m: LiveModule
    day: number
    dueAt: number
  }

  /** The next review each finished module is waiting for (due now, or still ahead). */
  async function slots(rec: LearnerState): Promise<Slot[]> {
    const out: Slot[] = []
    for (const [id, lm] of Object.entries(rec.modules ?? {})) {
      if (!lm.completedAt) continue
      const done = rec.reviews?.[id]?.done ?? []
      const day = REVIEW_DAYS.find((d) => !done.includes(d))
      if (!day) continue
      const live = await content.liveModule(id)
      // a review asks its questions in the same field the learner took the module in
      const m = live ? (await editionFor(content, live, rec)).m : null
      if (!m || m.archived || !reviewPool(m).length) continue
      out.push({ m, day, dueAt: dueAt(lm.completedAt, day, rec.reviews?.[id]?.lastAt) })
    }
    return out.sort((a, b) => a.dueAt - b.dueAt)
  }

  /** A few questions for this review; each of the three reviews starts further along the pool, so they differ. */
  function sessionOf(lid: string, s: Slot, size: number): ReviewSession {
    const pool = reviewPool(s.m)
    const n = Math.min(size, pool.length)
    const start = (REVIEW_DAYS.indexOf(s.day as (typeof REVIEW_DAYS)[number]) * n) % pool.length
    const picked = Array.from({ length: n }, (_, i) => pool[(start + i) % pool.length])
    return { moduleId: s.m.id, title: s.m.doc.title, day: s.day, dueAt: new Date(s.dueAt).toISOString(), items: picked.map((x) => reviewItem(lid, x.stepId, x.item, `review-${s.day}`)) }
  }

  async function reviewFor(lid: string | null): Promise<ReviewPayload> {
    const rec = lid ? await learners.get(lid) : null
    if (!lid || !rec) return nothingToReview
    const enabled = prefsOf(rec).spacedReview
    const doneCount = Object.values(rec.reviews ?? {}).reduce((n, r) => n + r.done.length, 0)
    if (!enabled) return { enabled, due: [], upcoming: [], doneCount }
    const all = await slots(rec)
    const now = Date.now()
    return {
      enabled,
      due: all.filter((s) => s.dueAt <= now).map((s) => sessionOf(lid, s, perSession(rec))),
      upcoming: all.filter((s) => s.dueAt > now).map((s) => ({ moduleId: s.m.id, title: s.m.doc.title, day: s.day, dueAt: new Date(s.dueAt).toISOString() })),
      doneCount,
    }
  }

  async function answerReview(lid: string, moduleId: unknown, itemId: unknown, optionId: unknown): Promise<ItemResult> {
    if (typeof moduleId !== 'string' || typeof itemId !== 'string' || typeof optionId !== 'string') throw new ApiError('Unknown or malformed answer.')
    // only a question from a review that is open for this learner right now can be answered here
    const rec = await learners.get(lid)
    const open = rec ? (await slots(rec)).find((s) => s.m.id === moduleId && s.dueAt <= Date.now()) : null
    if (!rec || !open || !sessionOf(lid, open, perSession(rec)).items.some((x) => x.stepId === itemId)) throw new ApiError('That review is not open.', 409)
    const m = open.m
    const result = reviewAnswer(lid, m, itemId, optionId)
    await learners.log({ actor: lid, verb: 'answered', object: { type: 'review', id: itemId }, result: { success: result.correct }, context: { moduleId } })
    return result
  }

  /** Mark the open review of a module as done. */
  async function finishReview(lid: string, moduleId: unknown, day: unknown): Promise<ReviewPayload> {
    const rec = await learners.get(lid)
    const open = rec ? (await slots(rec)).find((s) => s.m.id === moduleId) : null
    if (!rec || !open || open.day !== day || open.dueAt > Date.now()) throw new ApiError('That review is not open.', 409)
    await learners.update(lid, (r, events) => {
      const state = ((r.reviews ??= {})[open.m.id] ??= { done: [], lastAt: null })
      if (!state.done.includes(open.day)) state.done.push(open.day)
      state.lastAt = new Date().toISOString()
      events.push({ actor: lid, verb: 'completed', object: { type: 'review', id: `${open.m.id}#day${open.day}` }, context: { moduleId: open.m.id, version: open.m.version } })
    })
    return reviewFor(lid)
  }

  return { reviewFor, answerReview, finishReview }
}
