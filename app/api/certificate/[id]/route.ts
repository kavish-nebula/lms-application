import type { NextRequest } from 'next/server'
import { getCertificate } from '@/lib/server/library/submissions'
import { ApiError } from '@/lib/server/errors'
import { errorResponse, noStore } from '@/lib/server/http'

/** A certificate, by its unguessable id (so a learner can share the link). */
export async function GET(_req: NextRequest, ctx: RouteContext<'/api/certificate/[id]'>) {
  try {
    const { id } = await ctx.params
    const cert = await getCertificate(id)
    if (!cert) throw new ApiError('There is no such certificate.', 404)
    return Response.json({ certificate: cert }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
