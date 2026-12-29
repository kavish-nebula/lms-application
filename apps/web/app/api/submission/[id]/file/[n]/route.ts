import type { NextRequest } from 'next/server'
import { currentAdmin } from '@/lib/server/admin'
import { learnerId } from '@/lib/server/learner'
import { readUpload } from '@/lib/server/library/files'
import { getSubmission } from '@/lib/server/library/submissions'
import { ApiError } from '@/lib/server/errors'
import { errorResponse } from '@/lib/server/http'

/** Download a file that was handed in. Only the learner who sent it and Studio reviewers can. */
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/submission/[id]/file/[n]'>) {
  try {
    const { id, n } = await ctx.params
    const sub = await getSubmission(id)
    const allowed = sub && ((await currentAdmin()) || (await learnerId()) === sub.learnerId)
    // the same answer whether it is missing or not yours, so ids cannot be probed
    const file = allowed ? sub.attempts[Number(n) - 1]?.file : null
    const data = file ? await readUpload(id, file.stored ?? `a${Number(n)}-${file.name}`) : null
    if (!file || !data) throw new ApiError('There is no such file.', 404)
    return new Response(new Uint8Array(data), {
      headers: {
        // always a download, never rendered in the page: an uploaded file must not run as our site
        'content-type': 'application/octet-stream',
        'content-disposition': `attachment; filename="${file.name}"`,
        'x-content-type-options': 'nosniff',
        'cache-control': 'private, no-store',
      },
    })
  } catch (e) {
    return errorResponse(e)
  }
}
