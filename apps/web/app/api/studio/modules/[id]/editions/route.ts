import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { listEditions } from '@/lib/server/library/editions'
import { errorResponse, noStore } from '@/lib/server/http'

/** Which fields this module is written for, and where each version stands. */
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]/editions'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    return Response.json(await listEditions(id), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
