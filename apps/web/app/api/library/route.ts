import { learnerId } from '@/lib/server/learner'
import { learning } from '@/lib/server/library/learning'
import { errorResponse, noStore } from '@/lib/server/http'

/** Every published module, with where this learner stands in each. */
export async function GET() {
  try {
    return Response.json({ modules: await learning.catalogFor(await learnerId()) }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
