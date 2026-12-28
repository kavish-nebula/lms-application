import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { currentSession } from '@/lib/server/accounts'
import { reviewSubmission, submissionDetail } from '@/lib/server/library/submissions'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

export async function GET(_req: NextRequest, ctx: RouteContext<'/api/studio/submissions/[id]'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    return Response.json(await submissionDetail(id), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Accept the work or ask for changes. */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/studio/submissions/[id]'>) {
  try {
    const admin = await requireAdmin()
    const { id } = await ctx.params
    const body = ((await jsonBody(req)) ?? {}) as { status?: unknown; feedback?: unknown; rubric?: unknown }
    return Response.json(await reviewSubmission(admin.name, (await currentSession())?.learnerId ?? '', id, body), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
