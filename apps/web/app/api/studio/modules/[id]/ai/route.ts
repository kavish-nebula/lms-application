import type { NextRequest } from 'next/server'
import { requireAdmin } from '@/lib/server/admin'
import { DOC_SECTIONS, type DocSection } from '@knowlab/shared/types'
import { draftSection } from '@/lib/server/library/drafts'
import { issuesOf } from '@/lib/server/library/modules'
import { ApiError } from '@/lib/server/errors'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

// drafting a whole section can take a minute or two
export const maxDuration = 300

/** Draft one part of a module with AI: a section, or (with `lesson`) the steps of one lesson. The result is saved as an unchecked draft; a person must check it before publishing. */
export async function POST(req: NextRequest, ctx: RouteContext<'/api/studio/modules/[id]/ai'>) {
  try {
    const admin = await requireAdmin()
    const { id } = await ctx.params
    const body = ((await jsonBody(req)) ?? {}) as { section?: unknown; notes?: unknown; lesson?: unknown }
    if (typeof body.section !== 'string' || !(DOC_SECTIONS as readonly string[]).includes(body.section)) throw new ApiError('Unknown section.')
    if (body.lesson !== undefined && (typeof body.lesson !== 'number' || !Number.isInteger(body.lesson) || body.lesson < 0)) throw new ApiError('Unknown lesson.')
    const rec = await draftSection(admin.name, id, body.section as DocSection, body.notes, body.lesson as number | undefined)
    return Response.json({ module: rec, issues: issuesOf(rec) }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
