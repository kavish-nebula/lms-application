import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { learnerId } from '@/lib/server/learner'
import { loadPreview, resetPreview } from '@/lib/server/library/player'
import { errorResponse, noStore } from '@/lib/server/http'

/** The working draft, played as a learner would see it. Progress here is a sandbox. */
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]/preview'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    return Response.json(await loadPreview(await learnerId(true), id), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]/preview'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    return Response.json(await resetPreview(await learnerId(true), id), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
