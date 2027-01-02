import { learnerId } from '@/lib/server/learner'
import { learners } from '@/lib/server/store'
import { prefsOf } from '@knowlab/shared/learning/player'
import { cleanPrefs } from '@knowlab/shared/learning/profile'
import { DEFAULT_PREFS } from '@knowlab/shared/rules'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** The learner's player switches: their learning-style cards, plus anything they changed by hand. */
export async function GET() {
  try {
    const id = await learnerId()
    const rec = id ? await learners.get(id) : null
    return Response.json({ prefs: rec ? prefsOf(rec) : DEFAULT_PREFS }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Change one or more switches. Only known switches with true or false are kept. */
export async function PUT(req: Request) {
  try {
    const patch = cleanPrefs(await jsonBody(req))
    const { rec } = await learners.update(await learnerId(true), (r) => {
      r.prefs = { ...(r.prefs ?? {}), ...patch }
    })
    return Response.json({ prefs: prefsOf(rec) }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
