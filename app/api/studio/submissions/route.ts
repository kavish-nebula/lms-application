import { requireAdmin } from '@/lib/server/admin'
import { listSubmissions } from '@/lib/server/library/submissions'
import { errorResponse, noStore } from '@/lib/server/http'

/** Everything learners have handed in: what is waiting first. */
export async function GET() {
  try {
    await requireAdmin()
    return Response.json({ submissions: await listSubmissions() }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
