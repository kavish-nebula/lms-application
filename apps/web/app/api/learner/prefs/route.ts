import { learnerId } from '@/lib/server/learner'
import { learners } from '@/lib/server/store'
import { prefsOf } from '@/lib/server/library/player'
import { DEFAULT_PREFS } from '@knowlab/shared/rules'
import type { PlayerPrefs } from '@knowlab/shared/types'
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
    const body = ((await jsonBody(req)) ?? {}) as Record<string, unknown>
    const patch: Partial<PlayerPrefs> = {}
    for (const k of Object.keys(DEFAULT_PREFS) as (keyof PlayerPrefs)[]) if (typeof body[k] === 'boolean') patch[k] = body[k] as boolean
    const { rec } = await learners.update(await learnerId(true), (r) => {
      r.prefs = { ...(r.prefs ?? {}), ...patch }
    })
    return Response.json({ prefs: prefsOf(rec) }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
