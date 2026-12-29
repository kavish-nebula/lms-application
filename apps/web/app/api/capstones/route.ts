import { learnerId } from '@/lib/server/learner'
import { capstoneCards } from '@/lib/server/library/paths'
import { errorResponse, noStore } from '@/lib/server/http'

/** Published goal projects, best fit for this learner first. */
export async function GET() {
  try {
    return Response.json(await capstoneCards(await learnerId()), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
