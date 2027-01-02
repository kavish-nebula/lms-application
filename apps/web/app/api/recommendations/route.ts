import { learnerId } from '@/lib/server/learner'
import { learning } from '@/lib/server/library/learning'
import { errorResponse, noStore } from '@/lib/server/http'

/** The modules that suit this learner best, each with its reasons, from their answers to the seven questions. */
export async function GET() {
  try {
    return Response.json(await learning.recommendationsFor(await learnerId()), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
