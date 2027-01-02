import 'server-only'
import { randomBytes } from 'node:crypto'
import { cleanLine, cleanText } from '@knowlab/shared/clean'
import { isDone } from '@knowlab/shared/learning/paths'
import { SUBMISSION_KINDS, type CapstonePayload, type PathPayload, type Submission, type SubmissionAttempt, type SubmissionKind } from '@knowlab/shared/types'
import { currentSession } from '@/lib/server/accounts'
import { askBackend, backendUrl } from '@/lib/server/backend'
import { ApiError } from '@/lib/server/errors'
import { learners } from '@/lib/server/store'
import { learning } from './learning'
import { logEvent } from './log'
import { addAttempt, certificateId, checkAttemptsLeft, forLearner, getCertificate, repairCertificate, submissionId, workFor } from './submissions'

/* ───────── The goal project, with what was handed in ─────────
   The path comes from the learning rules: here without the new sign-in, in the backend with it. Hand-ins and
   certificates are kept in this app's files either way, until feature 006, so they are added here. */

const brief = (s: Submission | null | undefined) => (s ? { id: s.id, status: s.status, at: s.updatedAt } : null)

/** A learner's hand-ins for one project, and their certificate when they have it. */
async function handedIn(lid: string | null, capstoneId: string, parts: string[]) {
  if (!lid) return { work: {} as Record<string, Submission>, certificate: null }
  const work = await workFor(lid, capstoneId, [...parts, 'final'])
  await repairCertificate(work.final ?? null)
  const id = certificateId(lid, capstoneId)
  return { work, certificate: (await getCertificate(id)) ? id : null }
}

/** The final project opens when every module is finished and every milestone is accepted. */
const finalOpen = (path: PathPayload, work: Record<string, Submission>) => path.steps.length > 0 && path.steps.every((s) => isDone(s.standing)) && path.milestones.every((m) => work[m.key]?.status === 'meets')

async function withWork(lid: string | null, path: PathPayload): Promise<PathPayload> {
  if (!path.capstone) return path
  const { work, certificate } = await handedIn(lid, path.capstone.id, path.milestones.map((m) => m.key))
  return {
    ...path,
    milestones: path.milestones.map((m) => ({ ...m, submission: brief(work[m.key]) })),
    final: { open: finalOpen(path, work), submission: brief(work.final), certificateId: certificate },
  }
}

const plainPath = (lid: string | null) => (backendUrl() ? askBackend<PathPayload>('GET', '/api/path') : learning.pathFor(lid))

export const pathFor = async (lid: string | null) => withWork(lid, await plainPath(lid))

export const choosePath = async (lid: string, capstoneId: unknown) => withWork(lid, await (backendUrl() ? askBackend<PathPayload>('POST', '/api/path', { capstoneId }) : learning.choosePath(lid, capstoneId)))

export const leavePath = async (lid: string) => withWork(lid, await (backendUrl() ? askBackend<PathPayload>('DELETE', '/api/path') : learning.leavePath(lid)))

/** One goal project as a learner sees it, with their own work on it. */
export async function capstoneFor(lid: string | null, id: string): Promise<CapstonePayload> {
  // someone who finished it, then chose another goal, can still open it after it was archived
  const kept = !!lid && !!(await getCertificate(certificateId(lid, id)))
  const c = backendUrl()
    ? await askBackend<CapstonePayload>('GET', `/api/capstone/${encodeURIComponent(id)}`).catch((e) => {
        if (kept && e instanceof ApiError && e.status === 404) return learning.capstoneFor(null, id, kept)
        throw e
      })
    : await learning.capstoneFor(lid, id, kept)
  const { work, certificate } = await handedIn(lid, c.capstone.id, c.milestones.map((m) => m.key))
  // the learner id stays on the server
  const shown = (w: Submission | undefined) => (w ? forLearner(w) : null)
  return {
    ...c,
    // work on a project that is no longer the goal is kept, and shows again when it is chosen again
    milestones: c.onPath ? c.milestones.map((m) => ({ ...m, submission: brief(work[m.key]), work: shown(work[m.key]) })) : c.milestones,
    final: { open: c.onPath && finalOpen(await plainPath(lid), work), work: c.onPath ? shown(work.final) : null, certificateId: certificate },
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
  const path = await pathFor(lid)
  if (path.capstone?.id !== capstoneId) throw new ApiError('Choose this goal project first, then you can hand work in.', 409)
  const j = await capstoneFor(lid, capstoneId)
  const final = part === 'final'
  const ms = final ? null : j.milestones.find((m) => m.key === part)
  if (!final && !ms) throw new ApiError('There is no such milestone.', 404)
  if (final ? !j.final.open : !ms!.open) throw new ApiError(final ? 'The final project opens when every module is finished and every milestone is accepted.' : 'This milestone opens when its modules are finished.', 409)
  const existing = final ? j.final.work : ms!.work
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
  const name = cleanLine((await currentSession())?.name, 60) || cleanLine((await learners.get(lid))?.profile?.name, 60) || 'Learner'
  const cap = { id: capstoneId, version: j.capstone.version, title: j.capstone.doc.title }
  return {
    attempt,
    /** where an uploaded file for this attempt is stored: uploads/<owner>/<storedAs> */
    owner: submissionId(lid, capstoneId, final ? 'final' : ms!.key),
    storedAs,
    record: () =>
      addAttempt({ lid, name, finished: path.steps.filter((s) => isDone(s.standing)).map((s) => s.moduleId) }, cap, { key: final ? 'final' : ms!.key, title: final ? 'Final project' : ms!.title }, attempt).then((sub) => {
        logEvent({ actor: lid, verb: 'submitted', object: { type: 'capstone', id: `${cap.id}#${sub.part}` }, result: { tries: sub.attempts.length }, context: { capstoneId: cap.id, version: cap.version } })
        return sub
      }),
  }
}
