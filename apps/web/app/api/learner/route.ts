import { cleanProfile, saveAnswers } from '@knowlab/shared/learning/profile'
import { learnerId } from '@/lib/server/learner'
import { learners } from '@/lib/server/store'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'
import { ApiError } from '@/lib/server/errors'

/* Without the new sign-in only: with it, the backend answers these two (next.config.ts). */

/** The learner's saved onboarding profile. */
export async function GET() {
  try {
    const id = await learnerId()
    const rec = id ? await learners.get(id) : null
    return Response.json({ profile: rec?.profile ?? null }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Save the onboarding answers. Called by the onboarding app as answers change. */
export async function PUT(req: Request) {
  try {
    const body = (await jsonBody(req)) as { profile?: unknown }
    const profile = cleanProfile(body?.profile)
    if (!profile) throw new ApiError('Missing profile.')
    await learners.update(await learnerId(true), (r) => saveAnswers(r, profile))
    return Response.json({ ok: true }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
