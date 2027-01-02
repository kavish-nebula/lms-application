import { currentAdmin } from '@/lib/server/admin'
import { aiStatus } from '@/lib/server/ai'
import { listModules } from '@/lib/server/library/modules'
import { waitingCount } from '@/lib/server/library/submissions'
import { errorResponse, noStore } from '@/lib/server/http'

/** Who is signed in to the Studio (an admin account), and what is waiting for them. */
export async function GET() {
  try {
    const admin = await currentAdmin()
    // what is waiting for this person, for the badges in the Studio menu
    const counts = admin ? { review: (await listModules()).filter((m) => m.status === 'in_review').length, submissions: await waitingCount() } : { review: 0, submissions: 0 }
    return Response.json({ admin: admin && { name: admin.name }, ai: admin ? aiStatus() : null, counts }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
