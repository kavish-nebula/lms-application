'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { authenticate, demo, type SignInState } from '@/app/login/actions'
import { landing } from '@/lib/landing'
import { toggleTheme } from '@/lib/theme'
import { pointer } from '@/lib/pointer'
import { store } from '@/lib/store'
import { forgetLearner } from '@/lib/library/client'
import { ARROW_P } from '@/lib/data'
import { Ic } from '@/components/Ic'
import { NovaBot } from '@/components/Orbi'
import Sky from '@/components/Sky'

const INITIAL: SignInState = { status: 'idle', email: '', name: '', errors: {}, message: '' }

type Mode = 'signin' | 'signup'

type Focus = 'none' | 'email' | 'password'

const EYE_P = '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'
const EYE_OFF_P =
  '<path d="M3 3l18 18"/><path d="M10.6 5.6A9.7 9.7 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-3 3.8M6.6 6.6C3.9 8.3 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>'

/** What Orbi says above the form, by what the learner is doing. */
function orbiLine(focus: Focus, shown: boolean, state: SignInState, mode: Mode): string {
  if (focus === 'password') return shown ? 'Okay, I peeked. Only a little.' : 'I’m not looking. Promise.'
  if (focus === 'email') return 'I’ll keep an eye on that email.'
  if (state.status === 'invalid') return 'A field needs another look.'
  if (state.status === 'failed') return 'That didn’t work. Have another go.'
  return mode === 'signup' ? 'New here? Let’s get you set up.' : 'Good to see you. Sign in, or try the demo.'
}

/** Turn Orbi's eyes toward a point on screen (same math as the docked Orbi). */
function lookAt(host: HTMLElement | null, x: number, y: number) {
  if (!host) return
  const r = host.getBoundingClientRect()
  if (!r.width) return
  const dx = x - (r.left + r.width / 2)
  const dy = y - (r.top + r.height * 0.4)
  const d = Math.hypot(dx, dy) || 1
  const m = Math.min(4, d / 50)
  host.style.setProperty('--ex', ((dx / d) * m).toFixed(1) + 'px')
  host.style.setProperty('--ey', ((dy / d) * m * 0.7).toFixed(1) + 'px')
}

/** Width of `text` set in the input's own font, so Orbi can follow the caret. */
let measureCtx: CanvasRenderingContext2D | null = null
function textWidth(input: HTMLInputElement, text: string): number {
  measureCtx ??= document.createElement('canvas').getContext('2d')
  if (!measureCtx) return text.length * 8
  const cs = getComputedStyle(input)
  measureCtx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
  return measureCtx.measureText(text).width
}

export default function LoginScreen() {
  const [state, formAction, pending] = useActionState(authenticate, INITIAL)
  const [mode, setMode] = useState<Mode>('signin')
  // which door: learners, or the people who build and review content
  const [side, setSide] = useState<'learner' | 'admin'>('learner')
  const asAdmin = side === 'admin'
  // where to go after signing in (set by the page that sent the visitor here), and the developer admin code
  const [from, setFrom] = useState('')
  const [devCode, setDevCode] = useState<string | null>(null)
  // when a session ends in an open tab, the last person's answers are still in memory: they must not greet, or be saved for, the next one
  useEffect(() => {
    store.reset()
    forgetLearner()
  }, [])
  useEffect(() => {
    const wanted = new URLSearchParams(location.search).get('from') ?? ''
    let live = true
    fetch('/api/auth', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d: { user: { role: string } | null; devAdminCode: string | null }) => {
        if (!live) return
        // already signed in: go straight to the right side of the app
        if (d.user) location.replace(landing(wanted, d.user.role))
        else {
          if (wanted.startsWith('/studio')) setSide('admin')
          setFrom(wanted)
          setDevCode(d.devAdminCode)
        }
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [])
  const [focus, setFocus] = useState<Focus>('none')
  const [shown, setShown] = useState(false)
  const hover = false
  const orbiRef = useRef<HTMLDivElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const focusRef = useRef<Focus>('none')
  useEffect(() => {
    focusRef.current = focus
  }, [focus])

  const followCaret = () => {
    const el = emailRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0
    const upto = el.value.slice(0, el.selectionStart ?? el.value.length)
    const x = r.left + pad + Math.min(textWidth(el, upto), r.width - pad * 2)
    lookAt(orbiRef.current, x, r.top + r.height / 2)
  }

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.mx = e.clientX / innerWidth
      pointer.my = e.clientY / innerHeight
      if (focusRef.current !== 'email') lookAt(orbiRef.current, e.clientX, e.clientY)
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [])

  // react to the server's answer: put focus where the learner needs to act,
  // and let Orbi's reaction to it fade after a moment
  const [settled, setSettled] = useState<SignInState | null>(null)
  useEffect(() => {
    if (state.status === 'idle') return
    if (state.errors.name) document.getElementById('name')?.focus()
    else if (state.errors.email) emailRef.current?.focus()
    else if (state.errors.password) passwordRef.current?.focus()
    const t = setTimeout(() => setSettled(state), 2400)
    return () => clearTimeout(t)
  }, [state])
  const reaction = state.status === 'idle' || settled === state ? '' : 'think'
  const mood = reaction || (hover ? 'happy' : '')

  const covering = focus === 'password'
  const orbiCls = ['big-nova', 'login-orbi', covering ? (shown ? 'peek' : 'shy') : mood].filter(Boolean).join(' ')
  const emailErr = state.errors.email
  const passErr = state.errors.password
  const nameErr = state.errors.name
  const codeErr = state.errors.code
  const signup = mode === 'signup'

  return (
    <>
      <Sky />
      <div className="app login-app">
        <header className="login-top">
          <Link href="/login" className="login-brand" aria-label="Nebula KnowLab home">
            <span className="logo" aria-hidden="true" />
            <span>Nebula KnowLab</span>
          </Link>
          <button className="icon-btn" aria-label="Toggle light and dark theme" title="Toggle theme" onClick={toggleTheme}>
            <svg className="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
            </svg>
            <svg className="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
            </svg>
          </button>
        </header>

        <main className="login-main">
          <section className="login-intro" aria-label="About Nebula KnowLab">
            <div className="login-guide">
              <div className={orbiCls} ref={orbiRef} aria-hidden="true">
                <NovaBot uid="Login" />
              </div>
              <p className="login-say" aria-hidden="true" key={orbiLine(focus, shown, state, mode)}>
                {orbiLine(focus, shown, state, mode)}
              </p>
            </div>
            <p className="login-word">Nebula KnowLab</p>
            <p className="tagline">Learning that orbits around you.</p>
          </section>

          <section className="panel login-card" aria-labelledby="loginTitle">
            <div className="login-tabs" role="tablist" aria-label="Who is signing in">
              <button type="button" role="tab" aria-selected={!asAdmin} className={asAdmin ? '' : 'on'} onClick={() => setSide('learner')}>
                Learner
              </button>
              <button type="button" role="tab" aria-selected={asAdmin} className={asAdmin ? 'on' : ''} onClick={() => setSide('admin')}>
                Admin or reviewer
              </button>
            </div>

            <h1 id="loginTitle" className="login-title">
              {asAdmin ? (signup ? 'Create an admin account' : 'Content Studio') : signup ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="login-sub">
              {asAdmin
                ? signup
                  ? 'For people who write, review and publish modules, and review learners’ work.'
                  : 'Sign in to write, review and publish modules, and to review learners’ work.'
                : signup
                  ? 'One account for your learning path, your progress and your certificates.'
                  : 'Sign in to pick up where you left off.'}
            </p>

            <form action={formAction} className="login-form" noValidate>
              <input type="hidden" name="mode" value={mode} />
              <input type="hidden" name="side" value={side} />
              <input type="hidden" name="from" value={from} />
              {signup ? (
                <div className={`lf${nameErr ? ' bad' : ''}`}>
                  <label htmlFor="name">Your name</label>
                  <input id="name" name="name" type="text" autoComplete="name" maxLength={40} placeholder="First name is fine" defaultValue={state.name} aria-invalid={!!nameErr} aria-describedby={nameErr ? 'nameErr' : undefined} />
                  {nameErr ? (
                    <p className="lf-err" id="nameErr">
                      {nameErr}
                    </p>
                  ) : null}
                </div>
              ) : null}
              <div className={`lf${emailErr ? ' bad' : ''}`}>
                <label htmlFor="email">Email</label>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  spellCheck={false}
                  placeholder="name@company.com"
                  defaultValue={state.email}
                  aria-invalid={!!emailErr}
                  aria-describedby={emailErr ? 'emailErr' : undefined}
                  onFocus={() => {
                    setFocus('email')
                    requestAnimationFrame(followCaret)
                  }}
                  onBlur={() => setFocus('none')}
                  onInput={followCaret}
                  onKeyUp={followCaret}
                  onClick={followCaret}
                />
                {emailErr ? (
                  <p className="lf-err" id="emailErr">
                    {emailErr}
                  </p>
                ) : null}
              </div>

              <div className={`lf${passErr ? ' bad' : ''}`}>
                <label htmlFor="password">Password</label>
                <div className="lf-pass">
                  <input
                    ref={passwordRef}
                    id="password"
                    name="password"
                    type={shown ? 'text' : 'password'}
                    autoComplete={signup ? 'new-password' : 'current-password'}
                    aria-invalid={!!passErr}
                    aria-describedby={passErr ? 'passErr' : undefined}
                    onFocus={() => setFocus('password')}
                    onBlur={(e) => {
                      // keep Orbi covering while the show/hide button takes focus
                      if (!(e.relatedTarget as HTMLElement | null)?.closest?.('.lf-pass')) setFocus('none')
                    }}
                  />
                  <button
                    type="button"
                    className="lf-eye"
                    aria-label={shown ? 'Hide password' : 'Show password'}
                    aria-pressed={shown}
                    onClick={() => {
                      setShown((v) => !v)
                      passwordRef.current?.focus()
                    }}
                    onBlur={(e) => {
                      if (e.relatedTarget !== passwordRef.current) setFocus('none')
                    }}
                  >
                    <Ic paths={shown ? EYE_OFF_P : EYE_P} strokeWidth={1.8} />
                  </button>
                </div>
                {passErr ? (
                  <p className="lf-err" id="passErr">
                    {passErr}
                  </p>
                ) : signup ? (
                  <p className="lf-hint">At least 8 characters.</p>
                ) : null}
              </div>

              {signup && asAdmin ? (
                <div className={`lf${codeErr ? ' bad' : ''}`}>
                  <label htmlFor="code">Admin code</label>
                  <input id="code" name="code" type="password" autoComplete="off" aria-invalid={!!codeErr} aria-describedby="codeHelp" />
                  <p className={codeErr ? 'lf-err' : 'lf-hint'} id="codeHelp">
                    {codeErr || (devCode ? `This is a developer machine: the code is “${devCode}”.` : 'Your organisation gives this code to people who build and review content.')}
                  </p>
                </div>
              ) : null}

              <button className="btn login-submit" type="submit" disabled={pending}>
                {pending ? (signup ? 'Creating your account…' : 'Signing in…') : signup ? 'Create account' : 'Sign in'}
                {pending ? null : <Ic paths={ARROW_P} strokeWidth={2} />}
              </button>

              <p className={`login-note${state.status === 'failed' ? ' show' : ''}`} role="alert" aria-live="polite">
                {state.status === 'failed' ? state.message : ''}
              </p>
            </form>

            <p className="login-demo-note">
              {signup ? 'Already have an account? ' : asAdmin ? 'New admin or reviewer? ' : 'New to Nebula KnowLab? '}
              <button type="button" className="login-switch inline" onClick={() => setMode(signup ? 'signin' : 'signup')}>
                {signup ? 'Sign in' : 'Create an account'}
              </button>
            </p>

            {asAdmin ? null : (
              <>
                <div className="login-or" role="separator">
                  <span>or</span>
                </div>
                <form action={demo}>
                  <button type="submit" className="btn ghost login-demo">
                    Try the free demo
                    <Ic paths={ARROW_P} strokeWidth={2} />
                  </button>
                </form>
                <p className="login-demo-note">No account needed. Answer a few questions and see your dashboard in about 2 minutes.</p>
              </>
            )}
          </section>
        </main>
      </div>
    </>
  )
}
