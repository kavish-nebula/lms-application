'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { send, usePlayer } from '@/lib/library/client'
import { betterPrompt, quotesIn, roughPrompt, wordCount } from '@knowlab/shared/mission'
import type { MissionDoc, ModulePayload, PublicItem } from '@knowlab/shared/types'
import { Bar, Btn, I, P, SPRING, Svg, T } from './kit'
import { turn } from './scenes'
import { Piece } from './screen'

/* ───────── Try it for real ─────────
   The learner runs a rough prompt in their own AI tool, upgrades it, runs it
   again and compares. What they paste back is kept in this browser tab only;
   the server hears which reply showed what, and nothing of the replies. */

const TOOLS = [
  ['ChatGPT', 'https://chatgpt.com/'],
  ['Claude', 'https://claude.ai/new'],
  ['Gemini', 'https://gemini.google.com/app'],
  ['Copilot', 'https://copilot.microsoft.com/'],
] as const

interface Draft {
  at: number
  rough: string
  better: string
  chosen: boolean[]
  /** "rough:0", "better:2": what the learner saw in each reply */
  seen: string[]
  sample: boolean
  finished: boolean
}

const blank = (m: MissionDoc): Draft => ({ at: 0, rough: '', better: '', chosen: m.parts.map(() => false), seen: [], sample: false, finished: false })

function load(key: string, m: MissionDoc, finished: boolean): Draft {
  try {
    const d = JSON.parse(sessionStorage.getItem(key) ?? '') as Draft
    // "Practise again" starts from nothing
    if (d.chosen.length === m.parts.length && d.finished === finished) return d
  } catch {}
  return finished ? { ...blank(m), at: 2, rough: m.sampleRough, better: m.sampleBetter, chosen: m.parts.map(() => true), sample: true, finished } : blank(m)
}

export function CopyPrompt({ text, label, quiet }: { text: string; label: string; quiet?: boolean }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
      setTimeout(() => setState('idle'), 2000)
    } catch {
      setState('failed')
    }
  }
  return (
    <>
      <Btn type="button" className={`cx-btn sm ${quiet ? 'ghost' : ''}`} onClick={copy}>
        <Svg d={state === 'copied' ? P.check : I.copy} /> <span role="status">{state === 'copied' ? 'Copied' : label}</span>
      </Btn>
      {state === 'failed' ? (
        <label className="mi-byhand">
          <span>Your browser blocked copying. Select this and copy it yourself.</span>
          <textarea readOnly rows={5} value={text} onFocus={(e) => e.target.select()} />
        </label>
      ) : null}
    </>
  )
}

/** Their own tool comes first, when they told us which one they can use. */
const Tools = ({ fresh, mine }: { fresh?: boolean; mine: string | null }) => (
  <div className="mi-tools">
    <span>{fresh ? 'Start a new chat in' : 'Open'}</span>
    {[...TOOLS].sort((a, b) => Number(b[0].toLowerCase() === mine) - Number(a[0].toLowerCase() === mine)).map(([name, href]) => (
      <a key={name} href={href} target="_blank" rel="noopener noreferrer">
        {name} <Svg d={I.external} />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ))}
  </div>
)

function Paste({ value, onChange, onSample }: { value: string; onChange: (v: string) => void; onSample: () => void }) {
  return (
    <div className="mi-paste mx-write">
      <label className="mx-editor">
        <span>
          Paste the reply here <small>{value.trim() ? `${wordCount(value)} words` : 'stays in this browser'}</small>
        </span>
        <textarea rows={5} maxLength={8000} value={value} onChange={(e) => onChange(e.target.value)} />
      </label>
      <button type="button" className="cx-link" onClick={onSample}>
        No AI tool here? Use a sample reply
      </button>
    </div>
  )
}

/** A reply with every quote checked against the data. */
function Reply({ name, text, m }: { name: string; text: string; m: MissionDoc }) {
  const quotes = quotesIn(text, m.data)
  const real = quotes.filter((q) => q.real).length
  const pieces: React.ReactNode[] = []
  let from = 0
  quotes.forEach((q, i) => {
    const n = text.indexOf(q.text, from)
    if (n < 0) return
    pieces.push(
      text.slice(from, n),
      <mark key={i} className={q.real ? 'ok' : 'no'}>
        {q.text}
      </mark>,
    )
    from = n + q.text.length
  })
  pieces.push(text.slice(from))
  return (
    <section className="mi-reply" aria-label={`${name} reply`}>
      <h4>{name}</h4>
      <div className="mi-facts">
        <span>{wordCount(text)} words</span>
        <span className={quotes.length ? (real === quotes.length ? 'ok' : 'no') : ''}>{quotes.length ? `${real} of ${quotes.length} quotes found in the data` : 'no quotes to check'}</span>
      </div>
      <div className="mi-text" tabIndex={0}>
        {pieces}
      </div>
    </section>
  )
}

export function Mission({ d, it, n }: { d: ModulePayload; it: PublicItem; n: number }) {
  const m = it.mission!
  const busy = usePlayer().busy
  const st = d.progress.items[it.stepId]
  const finished = !!(st?.correct || st?.revealed)
  // one draft for each field’s version: their data differ even where the title above it is the same
  const store = `nkl-mission-${it.stepId}-${d.edition?.sector ?? ''}`
  const [w, setW] = useState<Draft>(() => load(store, m, finished))
  const [dir, setDir] = useState(1)
  const id = useId()
  const rail = useRef<HTMLOListElement>(null)
  const reduced = useReducedMotion()
  const change = (x: Partial<Draft>) => setW((o) => ({ ...o, ...x }))
  useEffect(() => {
    try {
      sessionStorage.setItem(store, JSON.stringify(w))
    } catch {}
  }, [store, w])

  const picked = w.chosen.filter(Boolean).length
  const enough = (t: string) => wordCount(t) >= 5
  const open = [true, enough(w.rough), enough(w.rough) && picked >= 2 && enough(w.better)]
  const go = (at: number) => {
    setDir(at > w.at ? 1 : -1)
    change({ at })
    const el = rail.current
    if (el && el.getBoundingClientRect().top < 76) el.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
  }
  const count = (who: string) => w.seen.filter((x) => x.startsWith(who)).length
  const finish = async () => {
    if (!(await send({ type: 'solve', itemId: it.stepId, value: [w.sample ? 'sample' : 'own', ...w.seen] }))) return
    change({ finished: true })
  }

  return (
    <fieldset id={it.stepId} className={`cx-item mi ${finished ? 'finished' : ''}`}>
      <legend>
        <span className="cx-itemn">{finished ? <Svg d={P.check} /> : n}</span>
        <span>
          <span className="cx-kicker">Try it for real</span>
          <T s={it.prompt} as="span" className="cx-prompt" />
        </span>
      </legend>
      <ol ref={rail} className="mi-rail">
        {['Run it rough', 'Upgrade it', 'Spot the difference'].map((t, i) => (
          <li key={t} className={i === w.at ? 'on' : open[i] ? 'open' : ''}>
            <button type="button" disabled={!open[i]} aria-current={i === w.at ? 'step' : undefined} onClick={() => go(i)}>
              <b>{i + 1}</b> {t}
            </button>
          </li>
        ))}
      </ol>
      <div className="mi-view">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div key={w.at} className="mi-page" custom={dir} variants={turn} initial="enter" animate="center" exit="exit">
            {w.at === 0 ? (
              <>
                <div className="mi-card">
                  <p className="mi-prompt">{m.rough}</p>
                  <details>
                    <summary>
                      <Svg d={I.sheet} /> {m.dataLabel}
                    </summary>
                    <pre>{m.data}</pre>
                  </details>
                  <CopyPrompt text={roughPrompt(m)} label="Copy prompt and data" />
                </div>
                <Tools mine={d.tool} />
                <Paste value={w.rough} onChange={(rough) => change({ rough })} onSample={() => change({ rough: m.sampleRough, sample: true })} />
              </>
            ) : w.at === 1 ? (
              <>
                <div className="mi-build">
                  <div className="mi-parts" role="group" aria-label="Pieces to add to the prompt">
                    {m.parts.map((p, i) => (
                      <Btn key={p.label} type="button" data-tone={i % 6} aria-pressed={w.chosen[i]} onClick={() => change({ chosen: w.chosen.map((c, j) => (j === i ? !c : c)) })} className={`mi-add ${w.chosen[i] ? 'on' : ''}`}>
                        <Svg d={w.chosen[i] ? P.check : I.plus} /> {p.label}
                      </Btn>
                    ))}
                  </div>
                  <div className="mi-card">
                    <span className="sc-file">
                      <Svg d={I.sheet} /> {m.dataLabel}
                    </span>
                    <AnimatePresence initial={false} mode="popLayout">
                      {m.parts.map((p, i) =>
                        w.chosen[i] ? (
                          <motion.div key={p.label} layout initial={{ opacity: 0, x: -50, rotate: -2 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ ...SPRING, stiffness: 260, damping: 24 }}>
                            <Piece part={p} tone={i} />
                          </motion.div>
                        ) : null,
                      )}
                    </AnimatePresence>
                    {picked < 2 ? <p className="cx-muted">Tap at least two pieces. Which would fix the reply you just got?</p> : <CopyPrompt key={w.chosen.join()} text={betterPrompt(m, w.chosen)} label="Copy the upgraded prompt" />}
                  </div>
                </div>
                {picked >= 2 ? (
                  <>
                    <Tools fresh mine={d.tool} />
                    <Paste value={w.better} onChange={(better) => change({ better })} onSample={() => change({ better: m.sampleBetter, sample: true })} />
                  </>
                ) : null}
              </>
            ) : (
              <>
                <div className="mi-two">
                  <Reply name="Rough" text={w.rough} m={m} />
                  <Reply name="Upgraded" text={w.better} m={m} />
                </div>
                {finished && !w.seen.length ? null : (
                  <table className="mi-looks">
                    <caption>Tick what you can see in each reply</caption>
                    <thead>
                      <tr>
                        <th scope="col">Look for</th>
                        <th scope="col">Rough</th>
                        <th scope="col">Upgraded</th>
                      </tr>
                    </thead>
                    <tbody>
                      {m.looks.map((l, i) => (
                        <tr key={l}>
                          <th scope="row" id={`${id}-${i}`}>
                            {l}
                          </th>
                          {(['rough', 'better'] as const).map((who) => {
                            const v = `${who}:${i}`
                            const on = w.seen.includes(v)
                            return (
                              <td key={who}>
                                <label className="mi-tick">
                                  <input type="checkbox" checked={on} disabled={finished} aria-label={`${l}: ${who === 'rough' ? 'rough' : 'upgraded'} reply`} onChange={() => change({ seen: on ? w.seen.filter((x) => x !== v) : [...w.seen, v] })} />
                                  <span aria-hidden="true">
                                    <Svg d={P.check} />
                                  </span>
                                </label>
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <th scope="row">Score</th>
                        {['rough', 'better'].map((who) => (
                          <td key={who}>
                            <b>{count(who)}</b>
                            <Bar value={count(who)} max={m.looks.length} />
                          </td>
                        ))}
                      </tr>
                    </tfoot>
                  </table>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {finished && w.at === 2 ? (
        <motion.div className="cx-fb ok" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} role="status">
          <b>Done.</b> <T s={d.reveals.items[it.stepId]?.feedback ?? { text: '', placeholder: false }} as="span" />
        </motion.div>
      ) : null}
      <div className="cx-itemact">
        {w.at ? (
          <Btn type="button" className="cx-btn ghost sm" onClick={() => go(w.at - 1)}>
            Back
          </Btn>
        ) : null}
        {w.at < 2 ? (
          <Btn type="button" className="cx-btn sm" disabled={!open[w.at + 1]} onClick={() => go(w.at + 1)}>
            {w.at ? 'Compare them' : 'Now upgrade it'} <Svg d={P.arrowR} />
          </Btn>
        ) : finished ? null : (
          <Btn type="button" className="cx-btn sm" disabled={busy || !w.seen.length || !open[2]} onClick={finish}>
            I can see the difference <Svg d={P.check} />
          </Btn>
        )}
      </div>
    </fieldset>
  )
}
