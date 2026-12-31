'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ask, draftKey, openSee, send, toggleAsk, useKept, usePlayer } from '@/lib/library/client'
import type { ModulePayload, PublicModule, SectorId, SeeRef } from '@knowlab/shared/types'
import { Btn, I, P, Rise, Svg, T, pop } from './kit'
import { Figure } from './figure'
import { ItemCard } from './stages'

/* ───────── What makes a module fit the person ─────────
   The field its examples are set in, the way back to a step after a mistake,
   the same idea in another field, a task on the learner's own work, and a
   place to ask. The server decides what each learner gets; these show it. */

/* ───────── The field the examples are set in ───────── */

export function FieldChoices({ d, onPick }: { d: ModulePayload; onPick?: () => void }) {
  const { busy } = usePlayer()
  const e = d.edition
  if (!e) return null
  const pick = async (sector: SectorId) => {
    if (sector !== e.sector) await send({ type: 'edition', sector })
    if (onPick) onPick()
    // the page is drawn again for the new field: keep the keyboard where it was
    else setTimeout(() => document.querySelector<HTMLElement>('.mx-fields [aria-pressed="true"]')?.focus({ preventScroll: true }), 60)
  }
  return (
    <div className="mx-fields" role="group" aria-label="Set the examples in">
      {e.options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === e.sector} disabled={busy} onClick={() => void pick(o.id)}>
          {o.id === e.sector ? <Svg d={P.check} /> : null}
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ───────── After a mistake: the step that explains it, and the way back ───────── */

export function SeeButton({ see, from }: { see: SeeRef; from?: { part: string; label: string } }) {
  return (
    <button type="button" className="cx-link mx-see" onClick={() => openSee(see, from)}>
      <Svg d={I.eye} /> See where this is explained: lesson {see.topic + 1}, step {see.step + 1}
    </button>
  )
}

/* ───────── Wrap-up: the same idea in another field ───────── */

export function Transfer({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const t = m.transfer
  if (!t) return null
  const st = d.progress.items[t.question.stepId]
  const done = !!(st?.correct || st?.revealed)
  return (
    <Rise className="mx-extra">
      <header>
        <span className="cx-kicker">Optional · 2 min</span>
        <h3>The same idea, somewhere else: {t.sector.toLowerCase().replace(/^it /, 'IT ')}</h3>
        <p className="cx-muted">Seeing an idea in a second setting is what helps you use it in a third one, your own.</p>
      </header>
      <T s={t.scenario} className="cx-lead" />
      {t.figure ? <Figure f={t.figure} /> : null}
      <ItemCard d={d} it={t.question} />
      <AnimatePresence>
        {done && t.same ? (
          <motion.div className="cx-card cx-take" variants={pop} initial="hidden" animate="show">
            <span className="cx-label">What stayed the same</span>
            <p>{t.same}</p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Rise>
  )
}

/* ───────── Wrap-up: the learner's own work ───────── */

export function OwnWorkTask({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const o = m.own
  const saved = d.state.own
  const { busy } = usePlayer()
  const [text, setText] = useKept(draftKey(d, 'own'), () => saved?.text ?? o?.starter ?? '')
  const [copied, setCopied] = useState(false)
  if (!o) return null
  const words = text.trim() ? text.trim().split(/\s+/).length : 0
  const same = saved?.text === text.trim()
  const met = same ? saved!.met : null
  const all = !!met?.every(Boolean)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // the browser said no: the text can still be selected by hand
    }
  }
  return (
    <Rise className="mx-extra">
      <header>
        <span className="cx-kicker">Optional · 5 min</span>
        <h3>Use it on your own work</h3>
        <T s={o.prompt} className="cx-muted" />
      </header>
      {o.goal ? (
        <p className="mx-goalline">
          <Svg d={P.target} />
          <span>
            When you started, you said your goal was: <q>{o.goal}</q> Could this task help with it?
          </span>
        </p>
      ) : null}
      <div className="mx-write">
        <label className="mx-editor">
          <span>
            Your brief <small>{words} words</small>
          </span>
          <textarea value={text} maxLength={4000} rows={Math.min(16, Math.max(8, text.split('\n').length + 2))} onChange={(e) => setText(e.target.value)} />
        </label>
        <p className="mx-private">
          <Svg d={I.lock} /> Leave out names and anything that points to a real person, such as a patient, client or colleague. Your text is saved with your progress and isn’t sent to any AI.
        </p>
        <ul className="mx-checks" aria-label="What a good brief has">
          {o.criteria.map((c, i) => (
            <li key={i} className={met ? (met[i] ? 'ok' : 'miss') : ''}>
              <span aria-hidden="true">{met?.[i] ? <Svg d={P.check} /> : null}</span>
              {c}
              <span className="sr-only">{met ? (met[i] ? ' (found)' : ' (not found yet)') : ''}</span>
            </li>
          ))}
        </ul>
        <AnimatePresence>
          {met ? (
            <motion.p className={`cx-fb ${all ? 'ok' : 'no'}`} role="status" variants={pop} initial="hidden" animate="show" exit="hidden">
              <b>{all ? 'Saved. It has every part.' : 'Saved.'}</b>{' '}
              {all ? 'Read it once more as if you were the one receiving it, then try it on something small.' : 'We couldn’t find the parts without a tick. This check looks for words, so if they’re there in your own way, trust your reading.'}
            </motion.p>
          ) : null}
        </AnimatePresence>
        <div className="cx-itemact">
          <Btn className="cx-btn sm" disabled={busy || same || words < 6} onClick={() => void send({ type: 'own', text })}>
            Check and save
          </Btn>
          <button type="button" className="cx-link" disabled={!words} onClick={() => void copy()}>
            <Svg d={copied ? P.check : I.copy} /> {copied ? 'Copied' : 'Copy it'}
          </button>
          {saved ? (
            <button type="button" className="cx-link" disabled={busy} onClick={() => void send({ type: 'own', text: '' }).then((r) => r && setText(o.starter))}>
              <Svg d={I.trash} /> Delete what I saved
            </button>
          ) : null}
        </div>
        <details className="cx-transcript">
          <summary>
            <Svg d={P.chevron} /> See a strong example
          </summary>
          <p>{o.example}</p>
        </details>
      </div>
    </Rise>
  )
}

/* ───────── Ask Orbi ───────── */

export function AskPanel({ m }: { m: PublicModule }) {
  const { chat, asking } = usePlayer()
  const [q, setQ] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    // while the panel is open, Tab stays inside it; closing it goes back to the button that opened it
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || !panel.current) return
      const all = [...panel.current.querySelectorAll<HTMLElement>('button:not(:disabled), input')]
      const at = all.indexOf(document.activeElement as HTMLElement)
      if (at < 0 || (e.shiftKey ? at === 0 : at === all.length - 1)) {
        e.preventDefault()
        all[e.shiftKey ? all.length - 1 : 0]?.focus()
      }
    }
    addEventListener('keydown', key)
    return () => {
      removeEventListener('keydown', key)
      document.querySelector<HTMLElement>('.mx-askbtn')?.focus({ preventScroll: true })
    }
  }, [])
  useEffect(() => {
    if (chat.length) end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [chat.length, asking])
  const go = (text: string) => {
    if (!text.trim() || asking) return
    setQ('')
    void ask(text.trim())
  }
  const last = chat[chat.length - 1]?.reply
  const suggestions = last ? last.suggestions : (m.ask?.suggestions ?? [])
  return (
    <>
      <motion.div className="mx-scrim" onClick={() => toggleAsk(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside
        ref={panel}
        className="mx-sheet mx-ask"
        role="dialog"
        aria-modal="true"
        aria-label="Ask Orbi"
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 40, opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <header>
          <div>
            <span className="cx-kicker">Ask Orbi</span>
            <h3>Stuck on something?</h3>
            <p className="cx-muted">I answer from this module only. If it isn’t covered, I’ll say so.</p>
          </div>
          <button className="cx-icon" aria-label="Close" onClick={() => toggleAsk(false)}>
            <Svg d={P.close} />
          </button>
        </header>
        <div className="mx-chat" aria-live="polite">
          {chat.map((c) => (
            <div key={c.id} className="mx-turn">
              <p className="mx-said">{c.q}</p>
              {c.reply ? (
                <div className={`mx-reply ${c.reply.kind}`}>
                  {c.reply.question ? <small>Closest question: {c.reply.question}</small> : null}
                  <p>{c.reply.text}</p>
                  <small className="mx-by">
                    {c.reply.kind === 'checked' ? (
                      <>
                        <Svg d={P.check} /> Prepared answer, not written by AI on the spot
                      </>
                    ) : c.reply.source ? (
                      <>
                        <Svg d={I.spark} /> Written by AI from this module. It can be wrong.
                      </>
                    ) : null}
                  </small>
                  {c.reply.see ? <SeeButton see={c.reply.see} /> : null}
                </div>
              ) : c.error ? (
                <p className="mx-reply bad" role="alert">
                  {c.error}
                </p>
              ) : (
                <p className="mx-reply wait">Looking…</p>
              )}
            </div>
          ))}
          {!asking && suggestions.length ? (
            <div className="mx-sugg">
              <span className="cx-label">{chat.length ? 'You could also ask' : 'People often ask'}</span>
              {suggestions.map((s) => (
                <button key={s} type="button" onClick={() => go(s)}>
                  {s}
                </button>
              ))}
            </div>
          ) : null}
          <div ref={end} />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            go(q)
          }}
        >
          <label className="sr-only" htmlFor="mx-askq">
            Your question
          </label>
          <input id="mx-askq" value={q} maxLength={300} autoComplete="off" autoFocus placeholder="Type a question about this module" onChange={(e) => setQ(e.target.value)} />
          <button className="cx-btn sm" disabled={asking || q.trim().length < 3} aria-label="Send your question">
            <Svg d={I.send} />
          </button>
          <small>Don’t include anyone’s personal details.</small>
        </form>
      </motion.aside>
    </>
  )
}
