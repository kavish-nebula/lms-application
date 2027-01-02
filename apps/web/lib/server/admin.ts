import 'server-only'
import { createHash } from 'node:crypto'
import { ApiError } from './errors'
import { currentSession } from './accounts'
import { backendUrl } from './backend'

/* ───────── Who may use the Content Studio? ─────────
   Anyone signed in with an admin account (see accounts.ts). The name on the
   account is what reviews and history show.

   Every Studio API calls requireAdmin(); the redirect in proxy.ts is only a
   convenience. */

export interface Admin {
  name: string
  /** tells two people apart, also after one of them changes their name; says nothing about the account itself.
      It starts with the sign-in it comes from: one person has different accounts in the old and the new one. */
  key: string
}

/** The signed-in admin, or null. */
export async function currentAdmin(): Promise<Admin | null> {
  const s = await currentSession()
  return s?.role === 'admin' ? { name: s.name, key: `${backendUrl() ? 'backend' : 'web'}:${createHash('sha256').update(`person|${s.accountId}`).digest('base64url').slice(0, 16)}` } : null
}

/** Use at the top of every Studio API and server action. */
export async function requireAdmin(): Promise<Admin> {
  const a = await currentAdmin()
  if (a) return a
  throw new ApiError('Sign in with an admin account to use the Content Studio.', 401)
}
