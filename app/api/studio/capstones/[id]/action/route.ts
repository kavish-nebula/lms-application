import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { actOnCapstone, capstoneIssues, type CapstoneAction } from '@/lib/server/library/capstones'
import { ApiError } from '@/lib/server/errors'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** Publish, archive or restore a capstone. */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/studio/capstones/[id]/action'>) {
  try {
    const admin = await requireAdmin()
    const { id } = await ctx.params
    const body = ((await jsonBody(req)) ?? {}) as { type?: unknown }
    if (body.type !== 'publish' && body.type !== 'archive' && body.type !== 'restore') throw new ApiError('Unknown action.')
    const rec = await actOnCapstone(admin.name, id, { type: body.type } as CapstoneAction)
    return Response.json({ capstone: rec, issues: await capstoneIssues(rec) }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
