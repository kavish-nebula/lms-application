import type { NextRequest } from 'next/server'
import { currentSession } from '@/lib/server/accounts'
import { learnerId } from '@/lib/server/learner'
import { askModule } from '@/lib/server/library/ask'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** A question about this module, answered from its checked content. The question itself is not stored. */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/module/[moduleId]/ask'>) {
  try {
    const { moduleId } = await ctx.params
    const body = ((await jsonBody(req)) ?? {}) as { question?: unknown }
    return Response.json(await askModule(await learnerId(true), moduleId, body.question, { ai: !!(await currentSession()) }), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
