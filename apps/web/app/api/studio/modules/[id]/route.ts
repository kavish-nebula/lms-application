import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { deleteModule, getModule, issuesOf, listModules, saveDraft } from '@/lib/server/library/modules'
import type { ModuleRecord } from '@knowlab/shared/types'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** What the editor needs: the record, its publish checks, and the other modules (for the prerequisite picker). */
async function editorPayload(rec: ModuleRecord) {
  const others = (await listModules())
    .filter((m) => m.id !== rec.id && m.status !== 'archived')
    .map((m) => ({ id: m.id, title: m.draft.title || 'Untitled module', live: m.live > 0 }))
    .sort((a, b) => a.title.localeCompare(b.title))
  return { module: rec, issues: issuesOf(rec), others }
}

export async function GET(_req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    return Response.json(await editorPayload(await getModule(id)), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Save the working draft. Refused (409) if someone else saved since `base`. */
export async function PUT(req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]'>) {
  try {
    const admin = await requireAdmin()
    const { id } = await ctx.params
    const body = ((await jsonBody(req, 600_000)) ?? {}) as { draft?: unknown; base?: unknown }
    return Response.json(await editorPayload(await saveDraft(admin.name, id, body.draft, body.base)), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Delete a draft that was never published. */
export async function DELETE(_req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]'>) {
  try {
    await requireAdmin()
    const { id } = await ctx.params
    await deleteModule(id)
    return Response.json({ ok: true }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
