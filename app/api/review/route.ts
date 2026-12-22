import { learnerId } from '@/lib/server/learner'
import { answerReview, finishReview, reviewFor } from '@/lib/server/library/review'
import { ApiError } from '@/lib/server/errors'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** Spaced reviews that are due for this learner, and the ones coming up. */
export async function GET() {
  try {
    return Response.json(await reviewFor(await learnerId()), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Answer one review question, or mark a review as done. */
export async function POST(req: Request) {
  try {
    const lid = await learnerId()
    if (!lid) throw new ApiError('There is nothing to review yet.', 409)
    const body = ((await jsonBody(req)) ?? {}) as Record<string, unknown>
    if (body.type === 'answer') return Response.json({ result: await answerReview(lid, body.moduleId, body.itemId, body.optionId) }, { headers: noStore })
    if (body.type === 'done') return Response.json(await finishReview(lid, body.moduleId, body.day), { headers: noStore })
    throw new ApiError('Unknown action.')
  } catch (e) {
    return errorResponse(e)
  }
}
