import type { NextRequest } from 'next/server'
import { learnerId } from '@/lib/server/learner'
import { loadCourse, resetCourse } from '@/lib/server/course/service'
import { errorResponse, noStore } from '@/lib/server/http'

/** The course (without answer keys) and this learner's progress in it. */
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/course/[courseId]'>) {
  try {
    const { courseId } = await ctx.params
    return Response.json(await loadCourse(await learnerId(true), courseId), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Start this course over. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<'/api/course/[courseId]'>) {
  try {
    const { courseId } = await ctx.params
    return Response.json(await resetCourse(await learnerId(true), courseId), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
