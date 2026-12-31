'use server'

import { redirect } from 'next/navigation'
import { FormError, endSession, signInAccount, signUp, startDemo, type FieldErrors } from '@/lib/server/accounts'
import { ApiError } from '@/lib/server/errors'
import { learners } from '@/lib/server/store'
import { landing } from '@knowlab/shared/landing'
import { questionsDone } from '@knowlab/shared/learner-types'

/* ───────── Sign in and create account ─────────
   Both forms post here. The server checks everything, starts the session and
   sends the person to their side of the app: admins to the Content Studio,
   learners to their home, which asks a new learner the first questions. */

export interface SignInState {
  status: 'idle' | 'invalid' | 'failed'
  email: string
  name: string
  errors: FieldErrors
  message: string
}

export async function authenticate(_prev: SignInState, form: FormData): Promise<SignInState> {
  // these can be called without their page, so hiding the form is not enough
  if (process.env.BACKEND_URL) return { status: 'failed', email: '', name: '', errors: {}, message: 'Passwords are not used any more. Load this page again to sign in with a code.' }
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
    // a record that cannot be read just now is no reason to ask everything again
    const ready = await learners.get(session.learnerId).then((r) => questionsDone(r?.profile), () => true)
    to = landing(form.get('from'), session.role, ready)
  } catch (e) {
    if (e instanceof FormError) return { status: Object.keys(e.fields).length ? 'invalid' : 'failed', email, name, errors: e.fields, message: e.message }
    if (e instanceof ApiError) return { status: 'failed', email, name, errors: {}, message: e.message }
    throw e
  }
  redirect(to)
}

/** The free demo: straight in, no account. */
export async function demo() {
  if (process.env.BACKEND_URL) redirect('/login')
  await startDemo()
  redirect('/')
}
