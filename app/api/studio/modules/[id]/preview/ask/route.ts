import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { learnerId } from '@/lib/server/learner'
import { askModule } from '@/lib/server/library/ask'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** The Ask panel in the Studio preview: the working draft's answers, nothing logged. */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]/preview/ask'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    const body = ((await jsonBody(req)) ?? {}) as { question?: unknown }
    return Response.json(await askModule(await learnerId(true), id, body.question, { preview: true, ai: true }), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
