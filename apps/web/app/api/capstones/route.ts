import { learnerId } from '@/lib/server/learner'
import { learning } from '@/lib/server/library/learning'
import { errorResponse, noStore } from '@/lib/server/http'

/** Published goal projects, best fit for this learner first. */
export async function GET() {
  try {
    return Response.json(await learning.capstoneCards(await learnerId()), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
