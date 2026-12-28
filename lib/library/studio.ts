'use client'

import { Store, useStore } from '@/lib/store'
import { HttpError, api } from './http'

/* ───────── Content Studio: the browser side ─────────
   Who is signed in, what is waiting for them, and a fetch helper that sends an
   expired session back to the sign-in page. */

export interface StudioSession {
  admin: { name: string } | null
  ai: { enabled: boolean; provider: string | null; model: string | null; local: boolean; ready: boolean } | null
  counts: { review: number; submissions?: number }
}

export const studio = new Store<{ session: StudioSession | null; error: string | null }>({ session: null, error: null })
export const useStudio = () => useStore(studio)

export function toSignIn() {
  if (location.pathname.startsWith('/login')) return
  location.replace(`/login?from=${encodeURIComponent(location.pathname + location.search)}`)
}

/** Load (or refresh) the session. Anyone who is not signed in is sent to the sign-in page. */
export async function loadSession(): Promise<StudioSession | null> {
  try {
    const session = await api<StudioSession>('/api/studio/session')
    studio.update((s) => {
      s.session = session
      s.error = null
    })
    if (!session.admin) toSignIn()
    return session
  } catch (e) {
    studio.update((s) => {
      s.error = (e as Error).message
    })
    return null
  }
}

/** A Studio API call. A lapsed session goes back to sign-in instead of showing an error. */
export async function sapi<T>(url: string, init?: Parameters<typeof api>[1]): Promise<T> {
  try {
    return await api<T>(url, init)
  } catch (e) {
    if (e instanceof HttpError && e.status === 401) toSignIn()
    throw e
  }
}

/** For a button shown to everyone: signs out whoever is signed in. A demo visitor goes to the sign-in page and keeps their progress for a new account. */
export async function signInOrOut() {
  const auth = await api<{ user: unknown }>('/api/auth').catch(() => null)
  if (auth?.user) await signOut()
  else location.replace(`${location.origin}/login`)
}

/** What this browser keeps for one person (pasted AI replies, the Lab's progress) must not greet the next one. */
function forgetWork() {
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith('nkl-mission-')) sessionStorage.removeItem(k)
    localStorage.removeItem('nkl-lab')
  } catch {
    // storage is blocked, so nothing was kept
  }
}

export async function signOut() {
  await api('/api/auth', { method: 'DELETE' }).catch(() => {})
  forgetWork()
  // a full page load, so nothing from the signed-in session stays in memory
  location.replace(`${location.origin}/login`)
}
