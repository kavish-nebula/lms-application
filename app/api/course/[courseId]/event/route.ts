import type { NextRequest } from 'next/server'
import { learnerId } from '@/lib/server/learner'
import { handleCourseEvent, parseEvent } from '@/lib/server/course/service'
import { ApiError } from '@/lib/server/errors'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** Something the learner did in a module; the server checks it, grades it and saves it. */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/course/[courseId]/event'>) {
  try {
    const { courseId } = await ctx.params
    const ev = parseEvent(await jsonBody(req))
    if (!ev) throw new ApiError('Unknown or malformed event.')
    return Response.json(await handleCourseEvent(await learnerId(true), courseId, ev), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
