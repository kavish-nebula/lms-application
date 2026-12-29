'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { currentVoice, speak, stopVoice, useAudio } from '@/lib/library/audio'
import type { CodeCheck, ModulePayload, PublicItem, PublicStep } from '@knowlab/shared/types'
import { Figure } from './figure'
import { Btn, I, P, Svg, T, pop } from './kit'

/* ───────── Learning by doing: the pieces that replace watching ─────────
   A lesson is a set of steps the learner clicks through at their own pace,
   with a "what happens next?" question on some of them. Practice tasks are
   hands-on: put lines in order, fill a gap, spot the faulty line, or edit a
   real page until it passes its checks. Nothing here decides what is right:
   every answer goes to the server, as with multiple choice. */

/** A code sample with line numbers; `highlight` lines (counting from 1) stand out. */
export function CodeBlock({ code, highlight = [], label }: { code: string; highlight?: number[]; label?: string }) {
  const lines = code.replace(/\n$/, '').split('\n')
  return (
    <figure className="mx-code">
      {label ? <figcaption>{label}</figcaption> : null}
      <pre>
        <code>
          {lines.map((l, i) => (
            <span key={i} className={highlight.includes(i + 1) ? 'hl' : ''}>
              <i aria-hidden="true">{i + 1}</i>
              {l || ' '}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}

const PAGE_STYLE = '<style>body{font:15px/1.5 system-ui,sans-serif;margin:14px;color:#1c2226}img{max-width:100%}</style>'

/** What a piece of HTML looks like in a browser. Sandboxed: no scripts, no forms, no links out. */
export function PagePreview({ html, title = 'How the browser shows it' }: { html: string; title?: string }) {
  return (
    <figure className="mx-page">
      <figcaption>
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        <span aria-hidden="true" />
        {title}
      </figcaption>
      <iframe title={title} sandbox="" srcDoc={PAGE_STYLE + html} />
    </figure>
  )
}

/** Three bars that move while someone is speaking. */
export const Talking = () => (
  <span className="mx-eq" aria-hidden="true">
    <i />
    <i />
    <i />
  </span>
)

/** Play or stop the narration of one thing (a step, the hook, a worked-example step). */
export function NarrateButton({ id, text, audio, label = 'Listen' }: { id: string; text: string; audio: string; label?: string }) {
  const { voice, canSpeak } = useAudio()
  const on = voice === id
  // stop this narration when the part it belongs to goes away
  useEffect(() => () => void (currentVoice() === id && stopVoice()), [id])
  if (!text.trim() && !audio) return null
  if (!audio && !canSpeak) return null
  return (
    <button type="button" className={`mx-narrate ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => (on ? stopVoice() : speak(id, text, audio))}>
      {on ? <Talking /> : <Svg d={I.sound} />}
      <span>{on ? 'Stop' : label}</span>
    </button>
  )
}

/**
 * One lesson as click-through steps. The learner sets the pace, or presses
 * Listen and the narrator talks them through it like a video, moving on by
 * itself and stopping at every question. A step that asks a question does not
 * let them on until they have answered it. `question` renders that step's
 * question (the caller owns the answer card).
 */
export function Stepper({ steps, d, question, end, start }: { steps: PublicStep[]; d: ModulePayload; question: (it: PublicItem) => React.ReactNode; end: string; start?: number }) {
  const answered = (s: PublicStep) => !s.predict || !!(d.progress.items[s.predict.stepId]?.correct || d.progress.items[s.predict.stepId]?.revealed)
  // a lesson opens on its first step. Only a learner who already answered a question here, with more still to
  // answer, picks up again: on the step right after that question, so no step they haven't seen is skipped
  const [i, setI] = useState(() => {
    // sent here by a mistake or an answer: open on the step that explains it
    if (start !== undefined) return Math.min(start, steps.length - 1)
    const lastDone = steps.findLastIndex((s) => !!s.predict && answered(s))
    return lastDone < 0 || steps.every(answered) ? 0 : lastDone + 1
  })
  const [auto, setAuto] = useState(false)
  /** the step whose narration ended while its question was still open */
  const [held, setHeld] = useState(-1)
  const { voice, canSpeak } = useAudio()
  const s = steps[Math.min(i, steps.length - 1)]
  const last = i >= steps.length - 1
  const ok = answered(s)
  const talking = voice === s.stepId
  const said = s.say || s.caption.text
  const hasSound = steps.some((x) => x.audio) || canSpeak
  // the latest answers, for the moment a narration ends
  const okRef = useRef(ok)
  useEffect(() => {
    okRef.current = ok
  })

  // listening: read each step as it opens; when the voice ends, move on, unless a question is waiting
  useEffect(() => {
    if (!auto) return
    const step = steps[i]
    speak(step.stepId, step.say || step.caption.text, step.audio, () => {
      if (i >= steps.length - 1) setAuto(false)
      else if (okRef.current) setTimeout(() => setI((cur) => (cur === i ? cur + 1 : cur)), 700)
      else setHeld(i)
    }, { owner: steps[0].stepId, onStop: () => setAuto(false) })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the narration follows the step and the switch, nothing else
  }, [auto, i])
  // the voice ended on a question: once it is answered, leave time to read the feedback, then carry on
  useEffect(() => {
    if (!auto || held !== i || !ok) return
    const id = setTimeout(() => setI((cur) => (cur === i ? cur + 1 : cur)), 4000)
    return () => clearTimeout(id)
  }, [auto, held, i, ok])
  // leaving a step (or the lesson) stops its voice
  useEffect(() => () => void (currentVoice() === s.stepId && stopVoice(true)), [s.stepId])

  const go = (to: number) => {
    setI(to)
    if (!auto) stopVoice()
  }
  return (
    <div className={`mx-stepper ${auto ? 'listening' : ''}`}>
      <div className="mx-steptop">
        <ol className="mx-dots" aria-label={`Step ${i + 1} of ${steps.length}`}>
          {steps.map((x, j) => (
            <li key={x.stepId}>
              <button className={j === i ? 'on' : j < i ? 'past' : ''} aria-label={`Step ${j + 1}`} aria-current={j === i ? 'step' : undefined} disabled={j > i && !steps.slice(0, j).every(answered)} onClick={() => go(j)} />
            </li>
          ))}
        </ol>
        <span className="cx-kicker">
          Step {i + 1} of {steps.length}
        </span>
        {hasSound ? (
          <button
            type="button"
            className={`mx-listen ${auto ? 'on' : ''}`}
            aria-pressed={auto}
            onClick={() => {
              if (auto) stopVoice()
              setAuto(!auto)
            }}
          >
            {auto ? <Svg d={I.pause} /> : <Svg d={I.headphones} />}
            <span>{auto ? 'Pause' : 'Listen'}</span>
          </button>
        ) : null}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={s.stepId} className="mx-step" initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }} transition={{ duration: 0.22 }}>
          <div className="mx-caprow">
            <T s={s.caption} className="mx-stepcap" />
            {!auto ? <NarrateButton id={s.stepId} text={said} audio={s.audio} label="Hear it" /> : null}
          </div>
          {s.kind === 'figure' && s.figure ? <Figure f={s.figure} /> : null}
          {s.kind === 'code' ? (
            <div className={s.preview ? 'mx-split' : ''}>
              <CodeBlock code={s.code} highlight={s.highlight} label={s.labelA || undefined} />
              {s.preview ? <PagePreview html={s.code} /> : null}
            </div>
          ) : null}
          {s.kind === 'compare' ? (
            <div className="mx-split">
              <CodeBlock code={s.code} highlight={s.highlight} label={s.labelA || 'A'} />
              <CodeBlock code={s.codeB} label={s.labelB || 'B'} />
            </div>
          ) : null}
          <AnimatePresence>
            {talking && d.prefs.captions && s.say ? (
              <motion.p className="mx-subtitle" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} aria-live="off">
                <Talking /> {s.say}
              </motion.p>
            ) : null}
          </AnimatePresence>
          {s.predict ? question(s.predict) : null}
          {auto && !ok ? <p className="mx-waiting">Answer to keep listening.</p> : null}
        </motion.div>
      </AnimatePresence>
      <div className="cx-row end mx-stepnav">
        <Btn className="cx-btn ghost sm" disabled={i === 0} onClick={() => go(i - 1)}>
          <Svg d={P.back} /> Back
        </Btn>
        {last ? (
          <span className="cx-muted">{ok ? end : 'Answer the question to finish the steps.'}</span>
        ) : (
          <Btn className="cx-btn sm" disabled={!ok} title={ok ? undefined : 'Answer the question first'} onClick={() => go(i + 1)}>
            Next step <Svg d={P.arrowR} />
          </Btn>
        )}
      </div>
    </div>
  )
}

/* ───────── Hands-on answers: each returns what to send, the card around them does the rest ───────── */

/** Put the lines back in order with the arrows (works with a keyboard and on a phone: nothing to drag). */
export function OrderInput({ item, value, onChange, disabled, solution }: { item: PublicItem; value: string[]; onChange: (v: string[]) => void; disabled: boolean; solution?: string[] }) {
  const ids = solution ?? value
  const text = (id: string) => item.lines.find((l) => l.id === id)?.text ?? ''
  const move = (i: number, to: number) => {
    const next = [...value]
    ;[next[i], next[to]] = [next[to], next[i]]
    onChange(next)
  }
  return (
    <ol className="mx-order">
      {ids.map((id, i) => (
        <li key={id}>
          <span className="mx-ordn">{i + 1}</span>
          <code>{text(id)}</code>
          {disabled ? null : (
            <span className="mx-ordbtns">
              <button type="button" className="cx-icon" aria-label={`Move line ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>
                <Svg d={P.chevron} className="up" />
              </button>
              <button type="button" className="cx-icon" aria-label={`Move line ${i + 1} down`} disabled={i === ids.length - 1} onClick={() => move(i, i + 1)}>
                <Svg d={P.chevron} className="down" />
              </button>
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

/** A text or a line of code with blanks; each blank is a small menu of the words on offer. */
export function GapInput({ item, value, onChange, disabled, solution }: { item: PublicItem; value: string[]; onChange: (v: string[]) => void; disabled: boolean; solution?: string[] }) {
  const gap = item.gap
  if (!gap) return null
  const shown = solution ?? value
  return (
    <div className="mx-gap">
      {gap.parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < gap.parts.length - 1 ? (
            <select
              aria-label={`Blank ${i + 1}`}
              className={shown[i] ? 'set' : ''}
              value={shown[i] ?? ''}
              disabled={disabled}
              onChange={(e) => {
                const next = [...value]
                next[i] = e.target.value
                onChange(next)
              }}
            >
              <option value="">choose…</option>
              {gap.bank.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          ) : null}
        </span>
      ))}
    </div>
  )
}

/** Lines of code or text; the learner picks the one that is wrong (or the one that matters). */
export function SpotInput({ item, pick, setPick, disabled, state }: { item: PublicItem; pick: string | null; setPick: (id: string) => void; disabled: boolean; state: (id: string) => string }) {
  return (
    <div className="mx-spot" role="radiogroup">
      {item.lines.map((l, i) => (
        <label key={l.id} className={`${pick === l.id ? 'on' : ''} ${state(l.id)}`}>
          <input type="radio" name={item.stepId} value={l.id} disabled={disabled} checked={pick === l.id} onChange={() => setPick(l.id)} />
          <i aria-hidden="true">{i + 1}</i>
          <code>{l.text || ' '}</code>
        </label>
      ))}
    </div>
  )
}

/** Run the playground's checks on the learner's page. The page is parsed, never run. */
export function runChecks(html: string, checks: CodeCheck[]): boolean[] {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return checks.map((c) => {
    try {
      const found = [...doc.querySelectorAll(c.selector)]
      const want = c.contains.trim().toLowerCase()
      return found.length > 0 && (!want || found.some((el) => `${el.textContent ?? ''} ${[...el.attributes].map((a) => a.value).join(' ')}`.toLowerCase().includes(want)))
    } catch {
      return false
    }
  })
}

/** A small editor, the page it makes, and the list of things the page must have. */
export function CodeInput({ item, value, onChange, disabled, solution }: { item: PublicItem; value: string; onChange: (v: string) => void; disabled: boolean; solution?: string }) {
  const checks = item.code?.checks ?? []
  // re-checked on every keystroke: parsing a small page is instant
  const passed = runChecks(value, checks)
  return (
    <div className="mx-pg">
      <div className="mx-split">
        <label className="mx-editor">
          <span>Your HTML</span>
          <textarea value={value} spellCheck={false} autoCapitalize="off" autoCorrect="off" rows={Math.min(16, Math.max(7, value.split('\n').length + 1))} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
        </label>
        <PagePreview html={value} title="Your page" />
      </div>
      <ul className="mx-checks" aria-label="What your page needs">
        {checks.map((c, i) => (
          <li key={i} className={passed[i] ? 'ok' : ''}>
            <span aria-hidden="true">{passed[i] ? <Svg d={P.check} /> : null}</span>
            {c.label}
            <span className="sr-only">{passed[i] ? ' (done)' : ' (not yet)'}</span>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {solution ? (
          <motion.div variants={pop} initial="hidden" animate="show">
            <CodeBlock code={solution} label="One way to do it" />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/* ───────── Sort the cards into groups ─────────
   Cards wait in a tray; each has one button per group. Placed cards sit under
   their group and can be sent back. Buttons, not dragging, so it works with a
   keyboard, a screen reader and a thumb. */

export function SortInput({ item, value, onChange, disabled, solution }: { item: PublicItem; value: Record<string, number>; onChange: (v: Record<string, number>) => void; disabled: boolean; solution?: string[] }) {
  const buckets = item.sort?.buckets ?? []
  const placed: Record<string, number> = solution ? Object.fromEntries(solution.map((x) => [x.slice(0, x.lastIndexOf(':')), Number(x.slice(x.lastIndexOf(':') + 1))])) : value
  const tray = item.lines.filter((c) => placed[c.id] === undefined)
  const root = useRef<HTMLDivElement>(null)
  const put = (id: string, b: number | null) => {
    const next = { ...value }
    if (b === null) delete next[id]
    else next[id] = b
    onChange(next)
    // the button pressed disappears with its card: keep keyboard focus on the next thing to do
    const at = tray.findIndex((c) => c.id === id)
    const after = b === null ? id : (tray[at + 1] ?? tray[at - 1])?.id
    requestAnimationFrame(() => {
      const el = root.current
      if (!el) return
      const target = after ? el.querySelector<HTMLElement>(`.mx-tray li[data-id="${after}"] button`) : el.querySelector<HTMLElement>(`.mx-bucket li[data-id="${id}"] button`)
      target?.focus()
    })
  }
  return (
    <div className="mx-sort" ref={root}>
      {tray.length ? (
        <ul className="mx-tray" aria-label="Cards to sort">
          {tray.map((c) => (
            <li key={c.id} data-id={c.id}>
              <span>{c.text}</span>
              {disabled ? null : (
                <span className="mx-to" role="group" aria-label={`Put “${c.text}” in`}>
                  {buckets.map((b, j) => (
                    <button key={j} type="button" onClick={() => put(c.id, j)}>
                      {b}
                    </button>
                  ))}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mx-buckets" style={{ ['--n' as string]: buckets.length }}>
        {buckets.map((b, j) => {
          const cards = item.lines.filter((c) => placed[c.id] === j)
          return (
            <section key={j} className="mx-bucket" aria-label={b}>
              <h4>
                {b} <small>{cards.length}</small>
              </h4>
              <ul>
                {cards.map((c) => (
                  <motion.li key={c.id} data-id={c.id} layout variants={pop} initial="hidden" animate="show">
                    <span>{c.text}</span>
                    {disabled || solution ? null : (
                      <button type="button" className="cx-icon" aria-label={`Take “${c.text}” out of ${b}`} onClick={() => put(c.id, null)}>
                        <Svg d={P.close} />
                      </button>
                    )}
                  </motion.li>
                ))}
                {!cards.length ? <li className="mx-drop">Nothing here yet</li> : null}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}

/* ───────── Write something real and have it checked ───────── */

export function WriteInput({ item, value, onChange, disabled, met, solution }: { item: PublicItem; value: string; onChange: (v: string) => void; disabled: boolean; met?: boolean[]; solution?: string }) {
  const criteria = item.write?.criteria ?? []
  const words = value.trim() ? value.trim().split(/\s+/).length : 0
  return (
    <div className="mx-write">
      <label className="mx-editor">
        <span>
          Your answer <small>{words} words</small>
        </span>
        <textarea value={value} maxLength={4000} rows={Math.min(14, Math.max(6, value.split('\n').length + 2))} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
      </label>
      <ul className="mx-checks" aria-label="What your answer needs">
        {criteria.map((c, i) => (
          <li key={i} className={met?.[i] ? 'ok' : met ? 'miss' : ''}>
            <span aria-hidden="true">{met?.[i] ? <Svg d={P.check} /> : null}</span>
            {c}
            <span className="sr-only">{met ? (met[i] ? ' (met)' : ' (not yet)') : ''}</span>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {solution ? (
          <motion.div className="mx-model" variants={pop} initial="hidden" animate="show">
            <span className="cx-label">A strong answer</span>
            <pre>{solution}</pre>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
