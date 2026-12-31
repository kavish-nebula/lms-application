'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import { landing } from '@knowlab/shared/landing'
import { backend, codeDigits } from '@/lib/backend'
import { store } from '@/lib/store'
import { forgetLearner } from '@/lib/library/client'
import { ARROW_P } from '@/lib/data'
import { Ic } from '@/components/Ic'
import { LoginStage, useOrbiEyes } from './LoginStage'

/* ───────── Signing in on the new backend ─────────
   One door for everyone, new or not: an email, then the code that arrives there. Or Google, or the free demo. */

type Step = 'email' | 'code' | 'name'

/** Why the browser came back from Google without being signed in (apps/api/src/auth/google.ts). */
const PROBLEMS: Record<string, string> = {
  'google-cancelled': 'You stopped signing in with Google. Try again, or use a code by email.',
  'google-failed': 'Signing in with Google did not work. Try again, or use a code by email.',
  'google-unconfirmed': 'Google has not confirmed that email address yet. Use a code by email instead.',
  'google-other': 'The account with that email is joined to another Google account. Use that one, or a code by email.',
  'too-many': 'Too many tries with Google. Wait an hour, or use a code by email.',
  suspended: 'This account is suspended. Write to the people who run your platform.',
}

const TITLES: Record<Step, string> = { email: 'Welcome', code: 'Check your email', name: 'What should we call you?' }
const WAIT = 60

/* A code that was sent and not used yet, for as long as it works. Phones often load the page again when someone comes back
   from their mail app: without this they would have a good code and nowhere to type it. */
const PENDING = 'nkl-code-sent'
function pending(): { email: string; at: number } | null {
  try {
    const p = JSON.parse(sessionStorage.getItem(PENDING) ?? 'null')
    return typeof p?.email === 'string' && Date.now() - p.at < 10 * 60_000 ? p : null
  } catch {
    return null
  }
}
function setPending(email: string | null) {
  try {
    if (email) sessionStorage.setItem(PENDING, JSON.stringify({ email, at: Date.now() }))
    else sessionStorage.removeItem(PENDING)
  } catch {
    /* storage is switched off: only the convenience is lost */
  }
}

const GOOGLE_G = (
  <svg viewBox="0 0 18 18" aria-hidden="true">
    <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z" />
    <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18z" />
    <path fill="#FBBC05" d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33z" />
    <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58z" />
  </svg>
)

export default function CodeLogin() {
  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'' | 'form' | 'again' | 'google' | 'demo'>('')
  const [google, setGoogle] = useState(false)
  const [from, setFrom] = useState('')
  // the address of a Google account that waits for a code
  const [joining, setJoining] = useState('')
  // seconds until another code may be asked for
  const [wait, setWait] = useState(0)
  const [typing, setTyping] = useState(false)
  const orbiRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLInputElement>(null)
  const followCaret = useOrbiEyes(orbiRef, fieldRef, typing && step === 'email')

  useEffect(() => {
    // the last person's answers may still be in memory of an open tab: they must not greet the next one
    store.reset()
    forgetLearner()
    const q = new URLSearchParams(location.search)
    const wanted = q.get('from') ?? ''
    let live = true
    void backend<{ user: { name: string; role: string } | null; google: boolean; googleEmail?: string | null }>('GET', '/api/auth').then((r) => {
      if (!live) return
      setFrom(wanted)
      setError(PROBLEMS[q.get('error') ?? ''] ?? '')
      if (!r.ok) return setError(r.error)
      setGoogle(r.data.google)
      if (r.data.user?.name) location.replace(landing(wanted, r.data.user.role))
      // signed in, but left before giving a name
      else if (r.data.user) setStep('name')
      else {
        const sent = pending()
        const waiting = r.data.googleEmail ?? ''
        setJoining(waiting)
        // a code that was sent to another address has nothing to do with this one
        if (waiting && sent?.email.toLowerCase() !== waiting) return setEmail(waiting)
        if (!sent) return
        setEmail(sent.email)
        setWait(Math.max(0, WAIT - Math.floor((Date.now() - sent.at) / 1_000)))
        setStep('code')
      }
    })
    // Back from Google can bring this page back exactly as it was left, with its buttons waiting
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) setBusy('')
    }
    addEventListener('pageshow', onShow)
    return () => {
      live = false
      removeEventListener('pageshow', onShow)
    }
  }, [])

  // the next field is ready to type in, also for a keyboard or screen reader
  const first = useRef(true)
  useEffect(() => {
    if (first.current) first.current = false
    else fieldRef.current?.focus()
  }, [step])

  useEffect(() => {
    if (!wait) return
    const t = setTimeout(() => setWait(wait - 1), 1_000)
    return () => clearTimeout(t)
  }, [wait])

  const fail = (message: string) => {
    setError(message)
    setBusy('')
    fieldRef.current?.focus()
  }

  async function send(again = false) {
    setBusy(again ? 'again' : 'form')
    setError('')
    const r = await backend('POST', '/api/auth/code', { email })
    if (!r.ok) {
      // too soon for another one, but the one that was sent still works
      if (r.status === 429 && pending()?.email === email.trim()) setStep('code')
      return fail(r.error)
    }
    setPending(email.trim())
    setBusy('')
    setCode('')
    setWait(WAIT)
    setStep('code')
  }

  async function check(digits: string) {
    setBusy('form')
    setError('')
    const r = await backend<{ next: string; to?: string }>('POST', '/api/auth/code/verify', { email, code: digits, from })
    if (!r.ok) return fail(r.error)
    setPending(null)
    if (r.data.next === 'name') {
      setBusy('')
      setStep('name')
    } else location.assign(r.data.to ?? '/')
  }

  async function saveName() {
    setBusy('form')
    setError('')
    const r = await backend<{ to?: string }>('POST', '/api/auth/name', { name, from })
    if (!r.ok) return fail(r.error)
    location.assign(r.data.to ?? '/')
  }

  async function demo() {
    setBusy('demo')
    setError('')
    const r = await backend('POST', '/api/auth/demo')
    if (!r.ok) return fail(r.error)
    location.assign('/')
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (step === 'email') void send()
    else if (step === 'code') void check(code)
    else void saveName()
  }

  const say = error
    ? 'That didn’t work. Have another go.'
    : step === 'code'
      ? 'I sent it. It should be there in a moment.'
      : step === 'name'
        ? 'Nice to meet you!'
        : typing
          ? 'I’ll keep an eye on that email.'
          : 'Good to see you. Sign in, or try the demo.'
  const describe = error ? 'loginErr' : step === 'code' ? 'codeHelp' : undefined
  const field = { ref: fieldRef, 'aria-invalid': !!error, 'aria-describedby': describe, readOnly: !!busy }
  const working = busy === 'form'
  const confirming = step === 'email' && !!joining && email.trim().toLowerCase() === joining

  return (
    <LoginStage orbiRef={orbiRef} orbi={`big-nova login-orbi${error ? ' think' : step === 'name' ? ' happy' : ''}`} say={say}>
      <section className="panel login-card" aria-labelledby="loginTitle">
        <h1 id="loginTitle" className="login-title">
          {confirming ? 'One more step' : TITLES[step]}
        </h1>
        <p className="login-sub">
          {confirming ? (
            'Google does not run this email address, so we check once that it is yours. We send a code to it. After that, Google is enough.'
          ) : step === 'email' ? (
            'New here or coming back, it is the same: type your email and we send you a code. No password.'
          ) : step === 'code' ? (
            <>
              We sent six digits to <b className="login-to">{email}</b>.
            </>
          ) : (
            'This name is on your path and your certificates. You can change it later.'
          )}
        </p>

        <form onSubmit={submit} className="login-form" noValidate>
          <div className={`lf${error ? ' bad' : ''}`}>
            {step === 'email' ? (
              <>
                <label htmlFor="email">Email</label>
                <input
                  {...field}
                  key="email"
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  maxLength={254}
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => {
                    setTyping(true)
                    requestAnimationFrame(followCaret)
                  }}
                  onBlur={() => setTyping(false)}
                  onInput={followCaret}
                  onKeyUp={followCaret}
                  onClick={followCaret}
                />
              </>
            ) : step === 'code' ? (
              <>
                <label htmlFor="code">Six-digit code</label>
                <input
                  {...field}
                  key="code"
                  id="code"
                  className="lf-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="000000"
                  value={code}
                  onChange={(e) => {
                    const digits = codeDigits(e.target.value)
                    setCode(digits)
                    // the last digit is enough: nobody needs to look for the button
                    if (digits.length === 6 && digits !== code && !busy) void check(digits)
                  }}
                />
              </>
            ) : (
              <>
                <label htmlFor="name">Your name</label>
                <input {...field} key="name" id="name" type="text" autoComplete="name" maxLength={40} placeholder="First name is fine" value={name} onChange={(e) => setName(e.target.value)} />
              </>
            )}
            <p className="lf-err" id="loginErr" role="alert">
              {error}
            </p>
            {step === 'code' && !error ? (
              <p className="lf-hint" id="codeHelp">
                It works for 10 minutes, in this browser. Nothing there? Look in your spam folder.
              </p>
            ) : null}
          </div>

          <button className="btn login-submit" type="submit" disabled={!!busy}>
            {step === 'email' ? (working ? 'Sending your code…' : 'Email me a code') : step === 'code' ? (working ? 'Checking…' : 'Sign in') : working ? 'Saving…' : 'Start learning'}
            {working ? null : <Ic paths={ARROW_P} strokeWidth={2} />}
          </button>
        </form>

        {step === 'code' ? (
          <p className="login-demo-note login-again">
            <button type="button" className="login-switch inline" disabled={!!wait || !!busy} onClick={() => void send(true)}>
              {busy === 'again' ? 'Sending…' : wait ? `Send a new code in ${wait} s` : 'Send a new code'}
            </button>
            <button
              type="button"
              className="login-switch inline"
              onClick={() => {
                setError('')
                setStep('email')
              }}
            >
              Use another email
            </button>
          </p>
        ) : null}

        {step === 'email' ? (
          <>
            <div className="login-or" role="separator">
              <span>or</span>
            </div>
            <div className="login-other">
              {google ? (
                <a
                  className="btn ghost login-demo"
                  href={`/api/auth/google${from ? `?from=${encodeURIComponent(from)}` : ''}`}
                  onClick={() => setBusy('google')}
                >
                  {GOOGLE_G}
                  Continue with Google
                </a>
              ) : null}
              <button type="button" className="btn ghost login-demo" disabled={!!busy} onClick={() => void demo()}>
                {busy === 'demo' ? 'Starting the demo…' : 'Try the free demo'}
                {busy === 'demo' ? null : <Ic paths={ARROW_P} strokeWidth={2} />}
              </button>
            </div>
            <p className="login-demo-note">The demo needs no account. If you sign up later, you keep what you did.</p>
          </>
        ) : null}
      </section>
    </LoginStage>
  )
}
