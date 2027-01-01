import { ApiError } from './errors'

/* ───────── Who is asking, on the new backend ─────────
   The new backend signs people in (specs/004-backend-sign-in). The questions, lessons and progress are still in this app
   until feature 005, so they ask the backend who somebody is. It is asked every time: signing out or suspending a person
   works at their next click here too. */

export const SESSION_COOKIE = 'nkl_session'

export interface Who {
  /** the role is "admin" for admins only: authors and reviewers are learners here until feature 007 */
  user: { name: string; email: string; role: string } | null
  demo: boolean
  /** the learner record this session may use, for an account and for the demo */
  learnerId: string | null
}

/** The new backend's address, or empty when this app signs people in itself. */
export const backendUrl = () => process.env.BACKEND_URL?.replace(/\/$/, '') ?? ''

const NOBODY: Who = { user: null, demo: false, learnerId: null }

/** Who this session cookie belongs to. When the backend cannot be asked, nobody gets in and nobody is signed out. */
export async function askWho(token: string | undefined): Promise<Who> {
  if (!token) return NOBODY
  try {
    const res = await fetch(`${backendUrl()}/api/auth`, { headers: { cookie: `${SESSION_COOKIE}=${token}` }, cache: 'no-store', signal: AbortSignal.timeout(5_000) })
    if (!res.ok) throw new Error(`answer ${res.status}`)
    return (await res.json()) as Who
  } catch (e) {
    console.error('[backend] could not ask who is signed in:', (e as Error).message)
    throw new ApiError('We could not check your sign-in just now. Try again in a moment.', 503)
  }
}
