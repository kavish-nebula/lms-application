import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { capstoneIssues, deleteCapstone, getCapstone, saveCapstoneDraft } from '@/lib/server/library/capstones'
import { listModules } from '@/lib/server/library/modules'
import type { CapstoneRecord } from '@knowlab/shared/types'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** The record, its publish checks, and the modules a milestone can be built from. */
async function editorPayload(rec: CapstoneRecord) {
  const modules = (await listModules())
    .filter((m) => m.status !== 'archived')
    .map((m) => ({ id: m.id, title: m.draft.title || 'Untitled module', live: m.live > 0, topic: m.draft.labels.topic, minutes: m.draft.labels.minutes }))
    .sort((a, b) => a.topic.localeCompare(b.topic) || a.title.localeCompare(b.title))
  return { capstone: rec, issues: await capstoneIssues(rec), modules }
}

export async function GET(_req: NextRequest, ctx: RouteContext<'/api/studio/capstones/[id]'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    return Response.json(await editorPayload(await getCapstone(id)), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

export async function PUT(req: NextRequest, ctx: RouteContext<'/api/studio/capstones/[id]'>) {
  try {
    const admin = await requireAdmin()
    const { id } = await ctx.params
    const body = ((await jsonBody(req, 200_000)) ?? {}) as { draft?: unknown; base?: unknown }
    return Response.json(await editorPayload(await saveCapstoneDraft(admin.name, id, body.draft, body.base)), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<'/api/studio/capstones/[id]'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    await deleteCapstone(id)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
