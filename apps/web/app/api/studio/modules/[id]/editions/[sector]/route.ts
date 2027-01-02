import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { actOnEdition, readEdition, saveEdition } from '@/lib/server/library/editions'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

type Ctx = RouteContext<'/api/studio/modules/[id]/editions/[sector]'>

/** One field's version next to the general one, for the person who approves it. */
export async function GET(_req: NextRequest, ctx: Ctx) {
  try {
    await requireAdmin()
    const { id, sector } = await ctx.params
    return Response.json(await readEdition(id, sector), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Save the working words. Learners keep the approved ones until someone approves these. */
export async function PUT(req: NextRequest, ctx: Ctx) {
  try {
    const admin = await requireAdmin()
    const { id, sector } = await ctx.params
    const body = ((await jsonBody(req, 400_000)) ?? {}) as { doc?: unknown }
    return Response.json({ edition: await saveEdition(admin.name, id, sector, body.doc, admin.key) }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Approve it for learners, or take it down. */
export async function POST(req: NextRequest, ctx: Ctx) {
  try {
    const admin = await requireAdmin()
    const { id, sector } = await ctx.params
    const body = ((await jsonBody(req)) ?? {}) as { type?: unknown; base?: unknown }
    return Response.json({ edition: await actOnEdition(admin.name, id, sector, body.type, body.base, admin.key) }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
