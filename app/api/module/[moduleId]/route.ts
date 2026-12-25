import type { NextRequest } from 'next/server'
import { learnerId } from '@/lib/server/learner'
import { loadModule, resetModule } from '@/lib/server/library/player'
import { errorResponse, noStore } from '@/lib/server/http'

/** One published module as this learner sees it, with their progress. Answer keys never leave the server. */
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/module/[moduleId]'>) {
  try {
    const { moduleId } = await ctx.params
    return Response.json(await loadModule(await learnerId(true), moduleId), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Start the module over: clears the work in it, keeps the record that it was finished. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<'/api/module/[moduleId]'>) {
  try {
    const { moduleId } = await ctx.params
    return Response.json(await resetModule(await learnerId(true), moduleId), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
