import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { learnerId } from '@/lib/server/learner'
import { parseEvent } from '@knowlab/shared/learning/player'
import { learning } from '@/lib/server/library/learning'
import { ApiError } from '@/lib/server/errors'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

export async function POST(req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]/preview/event'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    const ev = parseEvent(await jsonBody(req))
    if (!ev) throw new ApiError('Unknown or malformed event.')
    return Response.json(await learning.handlePreviewEvent(await learnerId(true), id, ev), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
