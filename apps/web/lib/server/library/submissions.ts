import 'server-only'
import { createHash } from 'node:crypto'
import type { Certificate, Submission, SubmissionAttempt, SubmissionDetail, SubmissionPart, SubmissionSummary } from '@knowlab/shared/types'
import { finishedOrKnown } from '@knowlab/shared/rules'
import { ApiError } from '@/lib/server/errors'
import { learners } from '@/lib/server/store'
import { Collection } from './files'
import { cleanText } from '@knowlab/shared/clean'
import { liveCapstone } from './capstones'
import { liveModules, selfReviewAllowed } from './modules'
import { buildPath } from '@knowlab/shared/path'
import { logEvent } from './log'

/* ───────── Capstone work: what learners hand in, and its review ─────────
   One record per learner, capstone and part (a milestone, or the final
   project). A learner can hand in again until it is accepted; every attempt
   and every review is kept. The rubric is binary: each row either meets the
   bar or needs changes, so feedback says exactly what to fix. Accepting the
   final project issues the certificate. */

const submissions = new Collection<Submission>('submissions')
const certificates = new Collection<Certificate>('certificates')

const now = () => new Date().toISOString()
const hash = (...parts: string[]) => createHash('sha256').update(parts.join('|')).digest('hex')

/** Stable ids: the same learner, capstone and part always map to the same record. */
export const submissionId = (lid: string, capstoneId: string, part: SubmissionPart) => `sub-${hash(lid, capstoneId, part).slice(0, 20)}`
export const certificateId = (lid: string, capstoneId: string) => `cert-${hash('cert', lid, capstoneId).slice(0, 20)}`

export const getSubmission = (id: string) => submissions.get(id)
export const getCertificate = (id: string) => certificates.get(id)

/** A learner's work on one capstone, by part. */
export async function workFor(lid: string, capstoneId: string, parts: SubmissionPart[]): Promise<Record<string, Submission>> {
  const found = await Promise.all(parts.map((p) => submissions.get(submissionId(lid, capstoneId, p))))
  const out: Record<string, Submission> = {}
  found.forEach((s, i) => {
    if (s) out[parts[i]] = s
  })
  return out
}

/** A hand-in as pages get it: the learner id, and what the certificate is made from, stay on the server. */
export function forLearner({ finished: _, ...sub }: Submission): Submission {
  return { ...sub, learnerId: '' }
}

const MAX_UNREVIEWED = 10

/** Hand-ins are limited between reviews, not in total: each time a reviewer asks for changes, the learner can hand in again. */
export function checkAttemptsLeft(sub: Submission) {
  const seen = sub.reviews.at(-1)?.at ?? ''
  if (sub.status === 'submitted' && sub.attempts.filter((a) => a.at > seen).length >= MAX_UNREVIEWED) throw new ApiError(`You have handed this in ${MAX_UNREVIEWED} times since it was last reviewed. Wait for your reviewer’s feedback, then you can hand it in again.`, 409)
}

/** Add an attempt to a learner's work on one part (creating the record on the first hand-in). */
export async function addAttempt(
  who: { lid: string; name: string; finished: string[] },
  cap: { id: string; version: number; title: string },
  part: { key: SubmissionPart; title: string },
  attempt: SubmissionAttempt,
): Promise<Submission> {
  const id = submissionId(who.lid, cap.id, part.key)
  const existing = await submissions.get(id)
  const first = !existing && (await firstAttempt())
  if (first) return first
  async function firstAttempt(): Promise<Submission | null> {
    const t = now()
    const sub: Submission = { id, learnerId: who.lid, learnerName: who.name, capstoneId: cap.id, capstoneVersion: cap.version, capstoneTitle: cap.title, part: part.key, partTitle: part.title, status: 'submitted', createdAt: t, updatedAt: t, attempts: [attempt], reviews: [], finished: who.finished }
    try {
      await submissions.create(sub)
    } catch {
      // two first hand-ins arrived together: the other one made the record, so this one is added to it below
      return null
    }
    await learners.update(who.lid, (rec) => {
      rec.submissions = [...new Set([...(rec.submissions ?? []), id])]
    })
    return sub
  }
  const done = await submissions.update(id, (sub) => {
    if (sub.status === 'meets') throw new ApiError('This has already been accepted.', 409)
    checkAttemptsLeft(sub)
    sub.attempts.push(attempt)
    sub.status = 'submitted'
    sub.learnerName = who.name
    sub.finished = who.finished
    sub.capstoneVersion = cap.version
    sub.capstoneTitle = cap.title
    sub.partTitle = part.title
    sub.updatedAt = now()
  })
  return done!.rec
}

/* ───────── Studio: the review queue ───────── */

const summary = (s: Submission): SubmissionSummary => ({ id: s.id, learnerName: s.learnerName, capstoneTitle: s.capstoneTitle, part: s.part, partTitle: s.partTitle, status: s.status, attempts: s.attempts.length, createdAt: s.createdAt, updatedAt: s.updatedAt })

/** Everything handed in: what is waiting first (longest wait at the top), then the rest, newest first. */
export async function listSubmissions(): Promise<SubmissionSummary[]> {
  const all = await submissions.list()
  const waiting = all.filter((s) => s.status === 'submitted').sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
  const rest = all.filter((s) => s.status !== 'submitted').sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return [...waiting, ...rest].map(summary)
}

export const waitingCount = async () => (await submissions.list()).filter((s) => s.status === 'submitted').length

export async function submissionDetail(id: string): Promise<SubmissionDetail> {
  const sub = await submissions.get(id)
  if (!sub) throw new ApiError('There is no such submission.', 404)
  await repairCertificate(sub)
  const cap = await liveCapstone(sub.capstoneId)
  const final = sub.part === 'final'
  const ms = cap?.doc.milestones.find((m) => m.key === sub.part)
  return {
    submission: forLearner(sub),
    task: final ? (cap?.doc.brief ?? '') : (ms?.detail ?? ''),
    deliverables: final ? (cap?.doc.deliverables ?? []) : [],
    rubric: final ? (cap?.doc.rubric ?? []) : [],
  }
}

/** Accept a submission or ask for changes. Accepting the final project issues the certificate. */
export async function reviewSubmission(by: string, reviewer: string, id: string, raw: { status?: unknown; feedback?: unknown; rubric?: unknown; attempt?: unknown }): Promise<SubmissionDetail> {
  const status = raw.status === 'meets' || raw.status === 'needs_changes' ? raw.status : null
  if (!status) throw new ApiError('Choose “meets the bar” or “needs changes”.')
  const feedback = cleanText(raw.feedback, 3000)
  if (status === 'needs_changes' && feedback.length < 10) throw new ApiError('Say what needs to change, so the learner knows what to do next.')

  const before = await submissions.get(id)
  if (!before) throw new ApiError('There is no such submission.', 404)
  if (before.learnerId === reviewer && !selfReviewAllowed()) throw new ApiError('Your own work is reviewed by someone else.', 403)
  const cap = await liveCapstone(before.capstoneId)
  const rows = before.part === 'final' ? (cap?.doc.rubric ?? []) : []
  const given = raw.rubric && typeof raw.rubric === 'object' && !Array.isArray(raw.rubric) ? (raw.rubric as Record<string, unknown>) : {}
  const rubric: Record<string, boolean> = {}
  // only the rows the reviewer decided on: the learner is not told that a row nobody judged needs changes
  for (const r of rows) if (typeof given[r.key] === 'boolean') rubric[r.key] = given[r.key] as boolean
  if (status === 'meets' && rows.some((r) => !rubric[r.key])) throw new ApiError('Every rubric row has to meet the bar before the project can be accepted. Otherwise, ask for changes.')

  // an accepted final whose certificate did not get written (a crash at the wrong moment) is finished here
  if (before.part === 'final' && before.status === 'meets' && status === 'meets' && !(await certificates.get(certificateId(before.learnerId, before.capstoneId)))) {
    await issueCertificate(before, before.reviews.at(-1)?.by ?? by)
    return submissionDetail(id)
  }

  const done = await submissions.update(id, (sub) => {
    if (sub.status !== 'submitted') throw new ApiError('This submission has already been reviewed.', 409)
    // the review is for the attempt the reviewer had on screen, not one handed in since
    if (typeof raw.attempt === 'number' && raw.attempt !== sub.attempts.length) throw new ApiError('The learner has handed in again since you opened this. Reload to see the latest attempt.', 409)
    sub.reviews.push({ at: now(), by, status, feedback, rubric })
    sub.status = status
    sub.updatedAt = now()
  })
  const sub = done!.rec
  logEvent({ actor: sub.learnerId, verb: 'reviewed', object: { type: 'capstone', id: `${sub.capstoneId}#${sub.part}` }, result: { success: status === 'meets', tries: sub.attempts.length }, context: { capstoneId: sub.capstoneId } })
  if (sub.part === 'final' && status === 'meets') await issueCertificate(sub, by)
  return submissionDetail(id)
}

/** An accepted final project whose certificate was never written (a crash at the wrong moment) gets it when its page is next opened. */
export async function repairCertificate(sub: Submission | null) {
  if (sub?.part !== 'final' || sub.status !== 'meets') return
  // the page still opens if this fails again; the next visit tries once more
  await issueCertificate(sub, sub.reviews.at(-1)?.by ?? '').catch((e) => console.error('[certificate]', e))
}

async function issueCertificate(sub: Submission, by: string) {
  const id = certificateId(sub.learnerId, sub.capstoneId)
  if (await certificates.get(id)) return
  // what the project needs is read from the project itself, so the list is right even if the learner has since changed goal
  const cap = await liveCapstone(sub.capstoneId)
  const live = (await liveModules()).filter((m) => !m.archived)
  const plan = buildPath(cap?.doc.milestones ?? [], live.map((m) => ({ id: m.id, prerequisites: m.doc.labels.prerequisites })))
  // hand-ins made before 2027 do not say which modules were finished
  const modules = sub.finished ? null : (await learners.get(sub.learnerId))?.modules
  const mods = plan.moduleIds.filter((m) => sub.finished?.includes(m) ?? finishedOrKnown(modules?.[m])).map((id) => live.find((m) => m.id === id)!)
  const made = await certificates.create({
    id,
    learnerName: sub.learnerName,
    capstoneId: sub.capstoneId,
    capstoneTitle: sub.capstoneTitle,
    issuedAt: now(),
    modules: mods.map((m) => ({ title: m.doc.title, minutes: m.doc.labels.minutes })),
    skills: [...new Set(mods.flatMap((m) => m.doc.labels.teaches))].slice(0, 30),
    reviewedBy: by,
  }).catch(async (e) => {
    // someone opening the page at the same moment may have issued it already
    if (await certificates.get(id)) return null
    throw e
  })
  if (!made) return
  await learners.update(sub.learnerId, (r) => {
    r.certificates = [...new Set([...(r.certificates ?? []), id])]
  })
  logEvent({ actor: sub.learnerId, verb: 'earned', object: { type: 'certificate', id }, context: { capstoneId: sub.capstoneId } })
}
