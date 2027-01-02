'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Store, useStore } from '@/lib/store'
import { I, P, Svg, pop } from '@/components/module/kit'

/* ───────── Small shared pieces for the learner pages and the Content Studio ───────── */

/* toasts: short confirmations and errors, bottom centre */
interface Toast {
  id: number
  text: string
  kind: 'ok' | 'error'
}
const toasts = new Store<{ list: Toast[] }>({ list: [] })
let seq = 0

export function toast(text: string, kind: 'ok' | 'error' = 'ok') {
  const id = ++seq
  toasts.update((s) => {
    // the same message again replaces the one on screen instead of piling up
    s.list = [...s.list.filter((t) => t.text !== text).slice(-2), { id, text, kind }]
  })
  setTimeout(
    () =>
      toasts.update((s) => {
        s.list = s.list.filter((t) => t.id !== id)
      }),
    kind === 'error' ? 6500 : 3200,
  )
}

/** Report a failed action in a toast. */
export const oops = (e: unknown) => toast(e instanceof Error ? e.message : 'Something went wrong. Try again.', 'error')

export function Toasts() {
  const { list } = useStore(toasts)
  return (
    <div className="ax-toasts" aria-live="polite">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div key={t.id} className={`ax-toast ${t.kind}`} role={t.kind === 'error' ? 'alert' : 'status'} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}>
            <Svg d={t.kind === 'error' ? I.warn : P.check} />
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

/** A modal dialog: closes on Escape and on a click outside, and returns focus to what opened it. */
export function Dialog({ title, children, onClose, wide, actions }: { title: string; children?: React.ReactNode; onClose: () => void; wide?: boolean; actions?: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  // always the newest onClose, so a dialog that is busy cannot be closed with Escape
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const first = ref.current?.querySelector<HTMLElement>('[autofocus], input, textarea, select, button')
    ;(first ?? ref.current)?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        close.current()
      }
    }
    addEventListener('keydown', onKey, true)
    return () => {
      removeEventListener('keydown', onKey, true)
      before?.focus?.()
    }
  }, [])
  return (
    <motion.div
      className="ax-dialog-scrim"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div ref={ref} tabIndex={-1} className={`ax-dialog ${wide ? 'wide' : ''}`} role="dialog" aria-modal="true" aria-label={title} variants={pop} initial="hidden" animate="show" exit="hidden">
        <h3>{title}</h3>
        {children}
        {actions ? <div className="ax-dialog-actions">{actions}</div> : null}
      </motion.div>
    </motion.div>
  )
}

/** The heading of a page inside the shell. */
export function PageHead({ kicker, title, children, actions }: { kicker?: string; title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="ax-head">
      <div>
        {kicker ? <span className="cx-kicker">{kicker}</span> : null}
        <h1>{title}</h1>
        {children ? <p>{children}</p> : null}
      </div>
      {actions ? <div className="ax-head-actions">{actions}</div> : null}
    </header>
  )
}

/** Shown wherever content will appear once there is some. */
export function Empty({ icon, title, children, action, slim }: { icon: React.ReactNode; title: string; children?: React.ReactNode; action?: React.ReactNode; slim?: boolean }) {
  return (
    <div className={`ax-empty ${slim ? 'slim' : ''}`}>
      <span className="mx-bigico">
        <Svg d={icon} />
      </span>
      <h2>{title}</h2>
      {children ? <p>{children}</p> : null}
      {action}
    </div>
  )
}

export function Badge({ kind = '', icon, children, title }: { kind?: '' | 'ok' | 'warn' | 'bad' | 'info' | 'ai'; icon?: React.ReactNode; children: React.ReactNode; title?: string }) {
  return (
    <span className={`ax-badge ${kind}`} title={title}>
      {icon ? <Svg d={icon} /> : null}
      {children}
    </span>
  )
}

/** Placeholder rows while a list loads. */
export function Loading({ rows = 3 }: { rows?: number }) {
  return (
    <div className="cx-loading ax-stack" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} className="cx-sk h64" />
      ))}
    </div>
  )
}

/** The thing this page is about does not exist (deleted, or a mistyped link). */
export function NotFound({ title, children, href, label }: { title: string; children?: React.ReactNode; href: string; label: string }) {
  return (
    <div className="cx-error">
      <span className="mx-bigico">
        <Svg d={I.search} />
      </span>
      <h2>{title}</h2>
      {children ? <p>{children}</p> : null}
      <Link href={href} className="cx-btn">
        {label}
      </Link>
    </div>
  )
}

export function LoadError({ text, retry }: { text: string; retry: () => void }) {
  return (
    <div className="cx-error" role="alert">
      <h2>This didn’t load</h2>
      <p>{text}</p>
      <button className="cx-btn" onClick={retry}>
        Try again
      </button>
    </div>
  )
}
