import type { NextRequest } from 'next/server'
import { learnerId } from '@/lib/server/learner'
import { MAX_UPLOAD_BYTES, capstoneFor, prepareWork } from '@/lib/server/library/paths'
import { removeUpload, saveUpload } from '@/lib/server/library/files'
import { getSubmission } from '@/lib/server/library/submissions'
import { ApiError } from '@/lib/server/errors'
import { assertSameOrigin, errorResponse, noStore } from '@/lib/server/http'

/** One goal project: the brief, milestones and rubric, plus this learner's work on it. */
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/capstone/[id]'>) {
  try {
    const { id } = await ctx.params
    return Response.json(await capstoneFor(await learnerId(), id), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Hand in a milestone or the final project: a write-up, a link or a file (multipart form). */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/capstone/[id]'>) {
  try {
    const { id } = await ctx.params
    const lid = await learnerId()
    if (!lid) throw new ApiError('Choose this goal project first, then you can hand work in.', 409)
    assertSameOrigin(req)
    // the size is checked before anything is read; a request that does not state its size is refused
    const size = Number(req.headers.get('content-length'))
    if (!Number.isFinite(size) || size <= 0) throw new ApiError('That hand-in could not be read. Try again.', 411)
    if (size > MAX_UPLOAD_BYTES + 200_000) throw new ApiError('That file is over 10 MB. Share it as a link instead.', 413)
    const form = await req.formData().catch(() => null)
    if (!form) throw new ApiError('That hand-in could not be read. Try again.')
    const upload = form.get('file')
    const file = upload instanceof File && upload.size ? upload : null
    const work = await prepareWork(lid, id, form.get('part'), {
      kind: form.get('kind'),
      text: form.get('text'),
      link: form.get('link'),
      note: form.get('note'),
      file: file ? { name: file.name, size: file.size, type: file.type } : null,
    })
    // the file is stored first, so a recorded hand-in always has its file
    const stored = work.attempt.kind === 'file' && !!file
    try {
      if (stored) await saveUpload(work.owner, work.storedAs, new Uint8Array(await file.arrayBuffer()))
      await work.record()
    } catch (e) {
      // a refused hand-in leaves no file behind (unless it was recorded and something after that failed)
      if (stored && !(await getSubmission(work.owner))?.attempts.some((a) => a.file?.stored === work.storedAs)) await removeUpload(work.owner, work.storedAs)
      throw e
    }
    return Response.json(await capstoneFor(lid, id), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
