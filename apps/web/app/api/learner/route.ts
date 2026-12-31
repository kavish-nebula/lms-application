import { learnerId, cleanProfile } from '@/lib/server/learner'
import { askAgain, currentSession } from '@/lib/server/accounts'
import { backendUrl } from '@/lib/server/backend'
import { learners } from '@/lib/server/store'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'
import { ApiError } from '@/lib/server/errors'

/** The learner's saved onboarding profile. */
export async function GET() {
  try {
    const id = await learnerId()
    let rec = id ? await learners.get(id) : null
    if (!id || !backendUrl()) return Response.json({ profile: rec?.profile ?? null }, { headers: noStore })
    // the new sign-in already asked for a name, so the first questions do not ask for it again
    const name = (await currentSession())?.name
    if (name && rec?.demo) {
      await askAgain(id, name)
      rec = await learners.get(id)
    }
    return Response.json({ profile: rec?.profile ?? null, ...(name ? { name } : {}) }, { headers: noStore })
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
    const id = await learnerId(true)
    const demo = !!backendUrl() && !(await currentSession())
    await learners.update(id, (r) => {
      // answering again resets the switches that answer governs, so the newest answer wins over an old hand-set one
      const before = r.profile?.styles ?? {}
      const governs: Record<string, keyof NonNullable<typeof r.prefs>> = { testout: 'offerPrecheck', tryfirst: 'tryFirst', cheat: 'cheatSheet', spaced: 'spacedReview' }
      for (const [card, pref] of Object.entries(governs)) if (r.prefs && before[card] !== profile.styles[card]) delete r.prefs[pref]
      if (r.prefs && r.profile?.needs?.experience?.[0] !== profile.needs?.experience?.[0]) {
        delete r.prefs.offerPrecheck
        delete r.prefs.tryFirst
      }
      r.profile = profile
      if (demo) r.demo = true
    })
    return Response.json({ ok: true }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
