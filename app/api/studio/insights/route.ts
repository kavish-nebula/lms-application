import { requireAdmin } from '@/lib/server/admin'
import { insights } from '@/lib/server/library/insights'
import { errorResponse, noStore } from '@/lib/server/http'

/** How the library is doing, worked out from the event log. */
export async function GET() {
  try {
    await requireAdmin()
    return Response.json(await insights(), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
