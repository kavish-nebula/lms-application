'use client'

import { type ReactNode, type RefObject, useEffect, useRef } from 'react'
import Link from 'next/link'
import { toggleTheme } from '@/lib/theme'
import { pointer } from '@/lib/pointer'
import { NovaBot } from '@/components/Orbi'
import Sky from '@/components/Sky'

/* What is around the sign-in form: the sky, the brand, and Orbi, who watches what you do. */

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

/** Orbi's eyes follow the pointer, and the caret while an email is typed. Gives the function to call when the caret moves. */
export function useOrbiEyes(orbiRef: RefObject<HTMLDivElement | null>, emailRef: RefObject<HTMLInputElement | null>, onEmail: boolean) {
  const typing = useRef(false)
  useEffect(() => {
    typing.current = onEmail
  }, [onEmail])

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
      if (!typing.current) lookAt(orbiRef.current, e.clientX, e.clientY)
    }
    addEventListener('pointermove', onMove)
    return () => removeEventListener('pointermove', onMove)
  }, [orbiRef])

  return followCaret
}

export function LoginStage({ orbiRef, orbi, say, children }: { orbiRef: RefObject<HTMLDivElement | null>; orbi: string; say: string; children: ReactNode }) {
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
              <div className={orbi} ref={orbiRef} aria-hidden="true">
                <NovaBot uid="Login" />
              </div>
              <p className="login-say" aria-hidden="true" key={say}>
                {say}
              </p>
            </div>
            <p className="login-word">Nebula KnowLab</p>
            <p className="tagline">Learning that orbits around you.</p>
          </section>

          {children}
        </main>
      </div>
    </>
  )
}
