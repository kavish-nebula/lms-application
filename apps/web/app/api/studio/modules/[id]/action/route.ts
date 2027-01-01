import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { actOnModule, duplicateModule, issuesOf, type ModuleAction } from '@/lib/server/library/modules'
import { liveCapstones } from '@/lib/server/library/capstones'
import { ApiError } from '@/lib/server/errors'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

const TYPES = new Set(['submit', 'request-changes', 'publish', 'archive', 'restore', 'comment', 'resolve', 'ai-checked'])

/** Move a module through the review flow, comment on it, or copy it. */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]/action'>) {
  try {
    const admin = await requireAdmin()
    const { id } = await ctx.params
    const body = ((await jsonBody(req)) ?? {}) as Record<string, unknown>
    if (body.type === 'duplicate') {
      const copy = await duplicateModule(admin.name, id)
      return Response.json({ id: copy.id }, { status: 201, headers: noStore })
    }
    if (typeof body.type !== 'string' || !TYPES.has(body.type)) throw new ApiError('Unknown action.')
    if (body.type === 'archive') {
      // a milestone that loses its only module can never open, so learners on that project would be stuck
      const uses = (await liveCapstones()).find((c) => c.doc.milestones.some((m) => m.moduleIds.includes(id)))
      if (uses) throw new ApiError(`The goal project “${uses.doc.title}” uses this module. Take it out of the project and publish the project first.`, 409)
    }
    const rec = await actOnModule(admin.name, id, body as unknown as ModuleAction, admin.key)
    return Response.json({ module: rec, issues: issuesOf(rec) }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
