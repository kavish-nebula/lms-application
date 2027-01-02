import type { NextRequest } from 'next/server'
import { learnerId } from '@/lib/server/learner'
import { parseEvent } from '@knowlab/shared/learning/player'
import { learning } from '@/lib/server/library/learning'
import { ApiError } from '@/lib/server/errors'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** Something the learner did in a module; the server checks it, grades it and saves it. */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/module/[moduleId]/event'>) {
  try {
    const { moduleId } = await ctx.params
    const ev = parseEvent(await jsonBody(req))
    if (!ev) throw new ApiError('Unknown or malformed event.')
    return Response.json(await learning.handleModuleEvent(await learnerId(true), moduleId, ev), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
