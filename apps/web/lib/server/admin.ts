import 'server-only'
import { ApiError } from './errors'
import { currentSession } from './accounts'

/* ───────── Who may use the Content Studio? ─────────
   Anyone signed in with an admin account (see accounts.ts). The name on the
   account is what reviews and history show.

   Every Studio API calls requireAdmin(); the redirect in proxy.ts is only a
   convenience. */

export interface Admin {
  name: string
}

/** The signed-in admin, or null. */
export async function currentAdmin(): Promise<Admin | null> {
  const s = await currentSession()
  return s?.role === 'admin' ? { name: s.name } : null
}

/** Use at the top of every Studio API and server action. */
export async function requireAdmin(): Promise<Admin> {
  const a = await currentAdmin()
  if (a) return a
  throw new ApiError('Sign in with an admin account to use the Content Studio.', 401)
}
