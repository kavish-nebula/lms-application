'use server'

import { redirect } from 'next/navigation'
import { FormError, endSession, signInAccount, signUp, startDemo, type FieldErrors } from '@/lib/server/accounts'
import { ApiError } from '@/lib/server/errors'

/* ───────── Sign in and create account ─────────
   Both forms post here. The server checks everything, starts the session and
   sends the person to their side of the app: admins to the Content Studio,
   learners to their home. */

export interface SignInState {
  status: 'idle' | 'invalid' | 'failed'
  email: string
  name: string
  errors: FieldErrors
  message: string
}

/** Only ever send people to a page of this site, and learners never to the Studio. */
function target(from: unknown, role: 'learner' | 'admin'): string {
  const f = typeof from === 'string' && /^\/(?!\/)[\w\-./?=&%[\]]*$/.test(from) ? from : ''
  if (role === 'admin') return f || '/studio'
  return f && !f.startsWith('/studio') ? f : '/'
}

export async function authenticate(_prev: SignInState, form: FormData): Promise<SignInState> {
  const email = String(form.get('email') ?? '').trim().slice(0, 254)
  const name = String(form.get('name') ?? '').trim().slice(0, 40)
  let to: string
  try {
    const session =
      form.get('mode') === 'signup'
        ? await signUp({ name, email, password: form.get('password'), code: form.get('side') === 'admin' ? form.get('code') || ' ' : '' })
        : await signInAccount({ email, password: form.get('password') })
    // the admin tab is for admin and reviewer accounts only
    if (form.get('side') === 'admin' && session.role !== 'admin') {
      await endSession()
      return { status: 'failed', email, name, errors: {}, message: 'This is a learner account. Use the Learner tab to sign in.' }
    }
    to = target(form.get('from'), session.role)
  } catch (e) {
    if (e instanceof FormError) return { status: Object.keys(e.fields).length ? 'invalid' : 'failed', email, name, errors: e.fields, message: e.message }
    if (e instanceof ApiError) return { status: 'failed', email, name, errors: {}, message: e.message }
    throw e
  }
  redirect(to)
}

/** The free demo: straight in, no account. */
export async function demo() {
  await startDemo()
  redirect('/')
}
