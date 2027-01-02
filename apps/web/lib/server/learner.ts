import 'server-only'
import { cookies } from 'next/headers'
import { ApiError } from './errors'
import { validLearnerId } from './store'
import { currentSession, hasAccount, inDemo } from './accounts'
import { askWho, backendUrl, SESSION_COOKIE } from './backend'

/* ───────── Who is this learner? ─────────
   Someone who is signed in learns under their account's id. A visitor on the
   free demo gets an anonymous id in an httpOnly cookie, and keeps what they did
   if they sign up. Nobody else has anywhere to save to: they are told to sign
   in, rather than working on into a record they will never see again. */

const COOKIE = 'nkl_lid'
const ENDED = 'Your session has ended. Sign in again to carry on. What you did before is saved.'

/** The learner id from the cookie; creates one (and sets the cookie) when asked to. */
export async function learnerId(create: true): Promise<string>
export async function learnerId(create?: false): Promise<string | null>
export async function learnerId(create = false): Promise<string | null> {
  if (backendUrl()) {
    // only the backend says whose record this is: a cookie of the old demo opens nothing here
    const { learnerId } = await askWho((await cookies()).get(SESSION_COOKIE)?.value)
    if (!learnerId && create) throw new ApiError(ENDED, 401)
    return learnerId
  }
  // a signed-in person's progress lives with their account
  const session = await currentSession()
  if (session) return session.learnerId
  const jar = await cookies()
  const id = jar.get(COOKIE)?.value
  // an id that became someone's account opens only with their sign-in
  if (validLearnerId(id) && !(await hasAccount(id))) return id
  if (!create) return null
  if (!(await inDemo())) throw new ApiError(ENDED, 401)
  const fresh = crypto.randomUUID()
  jar.set(COOKIE, fresh, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
  return fresh
}
