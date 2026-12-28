'use client'

import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useReducedMotion, type Variants } from 'motion/react'
import { send, usePlayer } from '@/lib/library/client'
import { wordCount } from '@/lib/library/mission'
import type { ModulePayload, PromptPart, PublicItem, PublicModule, SceneDoc } from '@/lib/library/types'
import { NarrateButton } from './hands'
import { Btn, I, P, Rise, SPRING, Svg, T } from './kit'

/* ───────── The worked example, acted out ─────────
   Each worked step is one scene: a headline lands, the prompt builds in a
   draft, it is sent, the reply arrives and marks land on it. Everything is in
   place from the start and only fades in, so nothing jumps. The moving parts
   are hidden from screen readers, which get the same scene as plain text. */

const EASE = [0.22, 1, 0.36, 1] as const

/** A page turn with depth: the page you leave comes past you, the next rises from behind. */
export const turn: Variants = {
  enter: (dir: number) => ({ opacity: 0, scale: dir > 0 ? 0.9 : 1.06, y: dir > 0 ? 28 : 0, filter: 'blur(8px)' }),
  center: { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: EASE } },
  exit: (dir: number) => ({ opacity: 0, scale: dir > 0 ? 1.07 : 0.93, filter: 'blur(8px)', transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }),
}

/** The acts of a scene, in order. */
const TITLE = 0
const BUILD = 1
const SENT = 2
const THINKING = 3
const REPLY = 4
const MARKS = 5

const TYPE_MS = 45
const PART_MS = 650
const LINE_MS = 260
/** Where the before/after handle comes to rest: the whole new reply shows, the old one is a drag away. */
const WIPED = 5

// what the player's fixed bars cover, with some air
const TOPBAR = 76
const FOOTER = 104

/** Scrolls down just enough to show the end of `el`, but keeps the reply in sight. */
function follow(el: HTMLElement | null, instant: boolean) {
  const main = el?.closest('.cx-main')
  const reply = el?.closest('.sc-stage')?.querySelector('.sc-ai, .sc-pages')
  if (!el || !main || !reply) return
  const hidden = el.getBoundingClientRect().bottom - (window.innerHeight - FOOTER)
  const by = Math.min(hidden, reply.getBoundingClientRect().top - TOPBAR)
  if (by > 0) main.scrollBy({ top: by, behavior: instant ? 'auto' : 'smooth' })
}

/** How a line of a reply starts, and what that makes it. An agent's actions and questions look like that at once; good and weak lines wait for the marks. */
const TONES: Record<string, string> = { '!': 'bad', '=': 'good', '~': 'did', '?': 'asks' }

const linesOf = (reply: string) =>
  reply
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => {
      const m = /^([!=~?]) (.*)$/.exec(l)
      return m ? { tone: TONES[m[1]], text: m[2] } : { tone: '', text: l }
    })

const judged = (tone: string) => tone === 'bad' || tone === 'good'

const Line = ({ l }: { l: { tone: string; text: string } }) => (
  <>
    {l.tone === 'did' ? <Svg d={P.arrowR} /> : l.tone === 'asks' ? <Svg d={I.lock} /> : null}
    {l.text}
  </>
)

/** One piece of a prompt: its label in its own colour, then its words. */
export const Piece = ({ part, tone }: { part: PromptPart; tone: number }) => (
  <span className="sc-piece" data-tone={tone % 6}>
    {part.label ? <b>{part.label}</b> : null}
    <span>{part.text}</span>
  </span>
)

function Typed({ text, on, still }: { text: string; on: boolean; still: boolean }) {
  const [n, setN] = useState(still ? text.length : 0)
  useEffect(() => {
    if (!on || still || n >= text.length) return
    const t = setTimeout(() => setN(n + 1), TYPE_MS)
    return () => clearTimeout(t)
  }, [on, still, n, text])
  const cut = still ? text.length : n
  return (
    <span className="sc-typed">
      {text.slice(0, cut)}
      {on && cut < text.length ? <i className="sc-caret" /> : null}
      <span className="sc-unseen">{text.slice(cut)}</span>
    </span>
  )
}

function sceneAsText(s: SceneDoc) {
  const marks = s.marks.map((m) => `${m.ok ? 'Good' : 'Problem'}: ${m.text}.`).join(' ')
  const said = (r: string) => linesOf(r).map((l) => (l.tone === 'asks' ? `It asks: ${l.text}` : l.text)).join(' ')
  if (s.before) return `Before, the prompt was “${s.before.prompt}” and the reply was: ${said(s.before.reply)} After, the reply is: ${said(s.reply)} ${marks}`
  return `${s.app ? `${s.app}. ` : ''}${s.file ? `Attached: ${s.file}. ` : ''}The prompt: ${s.parts.map((p) => `${p.label ? `${p.label}: ` : ''}${p.text}`).join(' ')} The reply: ${said(s.reply)} ${marks}`
}

const Mark = ({ m, i, on, still }: { m: SceneDoc['marks'][number]; i: number; on: boolean; still: boolean }) => (
  <motion.li
    className={m.ok ? 'ok' : 'no'}
    initial={still ? false : { opacity: 0, scale: 0.6, x: -14 }}
    animate={on ? { opacity: 1, scale: 1, x: 0 } : undefined}
    transition={{ type: 'spring', stiffness: 320, damping: 17, delay: still ? 0 : i * 0.16 }}
  >
    <Svg d={m.ok ? P.check : P.close} />
    {m.text}
  </motion.li>
)

function Chat({ s, act, still }: { s: SceneDoc; act: number; still: boolean }) {
  const old = s.parts.slice(0, s.parts.length - s.fresh)
  const fresh = s.parts.slice(s.parts.length - s.fresh)
  const typed = s.parts.length === 1 && !s.parts[0].label
  const sent = act >= SENT
  return (
    <div className="sc-demo">
      <div className="sc-win">
        <div className="sc-bar">
          <Svg d={I.comment} /> {s.app || 'AI chat'}
          {s.file ? (
            <span className="sc-file">
              <Svg d={I.sheet} /> {s.file}
            </span>
          ) : null}
        </div>
        <div className="sc-log">
          <motion.div className={`sc-me ${sent ? 'sent' : ''}`} initial={false} animate={{ y: act === BUILD ? 10 : 0 }} transition={SPRING}>
            {old.length ? (
              <span className="sc-old">
                {old.map((p, i) => (
                  <span key={i} data-tone={i % 6}>
                    <Svg d={P.check} /> {p.label || 'First try'}
                  </span>
                ))}
              </span>
            ) : null}
            {typed ? (
              <Typed text={s.parts[0].text} on={act >= BUILD} still={still || act > BUILD} />
            ) : (
              fresh.map((p, i) => (
                <motion.span
                  key={i}
                  className="sc-fly"
                  initial={still ? false : { opacity: 0, x: 70, rotate: 3 }}
                  animate={act >= BUILD ? { opacity: 1, x: 0, rotate: 0 } : undefined}
                  transition={{ ...SPRING, stiffness: 240, damping: 22, delay: act === BUILD ? (i * PART_MS) / 1000 : 0 }}
                >
                  <Piece part={p} tone={old.length + i} />
                </motion.span>
              ))
            )}
            <motion.span className="sc-send" animate={act === SENT ? { scale: [1, 0.8, 1.15, 1] } : { scale: 1 }} transition={{ duration: 0.4 }}>
              <Svg d={sent ? P.check : I.up} />
            </motion.span>
          </motion.div>
          <div className="sc-ai">
            <motion.span className="sc-dots" animate={{ opacity: act === THINKING ? 1 : 0 }} transition={{ duration: 0.2 }}>
              <i />
              <i />
              <i />
            </motion.span>
            {linesOf(s.reply).map((l, i) => (
              <motion.p
                key={i}
                className={act >= MARKS || !judged(l.tone) ? l.tone : ''}
                initial={still ? false : { opacity: 0, y: 8 }}
                animate={act >= REPLY ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.35, ease: EASE, delay: act === REPLY ? (i * LINE_MS) / 1000 : 0 }}
              >
                <Line l={l} />
              </motion.p>
            ))}
          </div>
        </div>
      </div>
      <ul className="sc-marks">
        {s.marks.map((m, i) => (
          <Mark key={i} m={m} i={i} on={act >= MARKS} still={still} />
        ))}
      </ul>
    </div>
  )
}

/** The old reply and the new one on top of each other, with a handle to wipe between them. */
function Wipe({ s, act, still, skip }: { s: SceneDoc; act: number; still: boolean; skip: boolean }) {
  const on = act >= BUILD
  const [cut, setCut] = useState(still ? WIPED : 100)
  useEffect(() => {
    if (!on) return
    const a = animate(100, WIPED, still || skip ? { duration: 0, onUpdate: setCut } : { duration: 1.4, delay: 1.2, ease: EASE, onUpdate: setCut })
    return () => a.stop()
  }, [on, still, skip])
  const before = s.before!
  const words = [wordCount(before.prompt), wordCount(s.parts.map((p) => p.text).join(' '))]
  const page = (reply: string) => linesOf(reply).map((l, i) => <p key={i} className={l.tone}><Line l={l} /></p>)
  return (
    <div className="sc-wipe" style={{ ['--cut' as string]: `${cut}%` }}>
      <div className="sc-counts">
        <span>
          <b>{words[0]}</b> words in
        </span>
        <span>
          <b>{words[1]}</b> words in
        </span>
      </div>
      <div className="sc-pages">
        <div className="sc-page after">
          <span className="sc-tag">After</span>
          {page(s.reply)}
        </div>
        <div className="sc-page before">
          <span className="sc-tag">Before</span>
          {page(before.reply)}
        </div>
        <span className="sc-handle" />
        <input type="range" min={0} max={100} value={cut} onChange={(e) => setCut(Number(e.target.value))} aria-label="Slide to compare the old reply with the new one" />
      </div>
      <ul className="sc-marks row">
        {s.marks.map((m, i) => (
          <Mark key={i} m={m} i={i} on={act >= MARKS} still={still} />
        ))}
      </ul>
    </div>
  )
}

/** Plays one scene from its headline to its marks. `skip` jumps to the end. */
function ScenePlay({ s, still, skip, onDone }: { s: SceneDoc; still: boolean; skip: boolean; onDone: () => void }) {
  const [at, setAt] = useState(still ? MARKS : TITLE)
  const act = skip ? MARKS : at
  const done = useEffectEvent(onDone)
  const typed = s.parts.length === 1 && !s.parts[0].label
  useEffect(() => {
    if (act >= MARKS) return
    const last = s.before ? BUILD : REPLY
    const ms = [
      1150,
      s.before ? 2800 : typed ? s.parts[0].text.length * TYPE_MS + 500 : s.fresh * PART_MS + 700,
      450,
      1100,
      linesOf(s.reply).length * LINE_MS + 700,
    ][act]
    const t = setTimeout(() => {
      if (act === last) done()
      setAt(act === last ? MARKS : act + 1)
    }, ms)
    return () => clearTimeout(t)
  }, [act, s, typed])
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (at === THINKING) follow(box.current, false)
  }, [at])
  return (
    <>
      <motion.h3 className="sc-head" initial={still ? false : { opacity: 0, scale: 1.12, y: 96 }} animate={{ opacity: 1, scale: act === TITLE ? 1.3 : 1, y: act === TITLE ? 96 : 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <span>{s.lead}</span> <span>{s.punch}</span>
      </motion.h3>
      <p className="sr-only">{sceneAsText(s)}</p>
      <motion.div ref={box} aria-hidden={s.before ? undefined : true} initial={still ? false : { opacity: 0, y: 30 }} animate={act === TITLE ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }}>
        {s.before ? <Wipe s={s} act={act} still={still} skip={skip} /> : <Chat s={s} act={act} still={still} />}
      </motion.div>
    </>
  )
}

/** "What would you do next?", as one tap between two scenes. */
function Move({ it, d }: { it: PublicItem; d: ModulePayload }) {
  const busy = usePlayer().busy
  const [pick, setPick] = useState<string | null>(null)
  const st = d.progress.items[it.stepId]
  const res = d.reveals.items[it.stepId]
  const finished = !!(st?.correct || st?.revealed)
  const choose = async (id: string) => {
    setPick(id)
    if (!(await send({ type: 'answer', itemId: it.stepId, optionId: id }))) setPick(null)
  }
  return (
    <motion.div className="sc-move" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
      <span className="cx-label">Your move</span>
      <T s={it.prompt} className="cx-prompt" />
      <div className="sc-choices">
        {it.options.map((o) => {
          const right = finished && res?.answerId === o.id
          return (
            <Btn key={o.id} type="button" className={`sc-choice ${right ? 'right' : finished && pick === o.id ? 'wrong' : ''}`} disabled={busy || finished} aria-pressed={pick === o.id} onClick={() => choose(o.id)}>
              {right ? <Svg d={P.check} /> : null}
              {o.text}
            </Btn>
          )
        })}
      </div>
      <div role="status">
        {finished && res ? (
          <motion.p className={`sc-why ${st?.correct ? 'ok' : ''}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
            <b>{st?.correct ? 'Yes.' : 'Close.'}</b> {res.feedback.text}
          </motion.p>
        ) : null}
      </div>
    </motion.div>
  )
}

export function WorkedScenes({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const mp = d.progress
  const busy = usePlayer().busy
  const reduced = !!useReducedMotion()
  const steps = m.worked.steps
  const shown = mp.workedRevealed
  const over = !!mp.done.worked
  const [at, setAt] = useState(() => (over ? 0 : Math.max(0, shown - 1)))
  const [dir, setDir] = useState(1)
  const [run, setRun] = useState(0)
  const [ended, setEnded] = useState('')
  const [skipped, setSkipped] = useState('')
  const stage = useRef<HTMLDivElement>(null)
  const nav = useRef<HTMLDivElement>(null)
  const st = steps[at]
  const next = steps[at + 1]
  const key = `${at}-${run}`
  const still = reduced || (!over && at < shown - 1 && !run)
  const played = still || ended === key
  const ask = played && next?.think && at + 1 >= shown ? next.think : null
  const answered = !ask || !!(mp.items[ask.stepId]?.correct || mp.items[ask.stepId]?.revealed)

  // a question or its answer pushes the controls down
  useEffect(() => {
    if (ended) follow(nav.current, reduced)
  }, [ended, answered, reduced])

  const go = (to: number) => {
    setDir(to > at ? 1 : -1)
    setAt(to)
    setRun(0)
    setEnded('')
    setSkipped('')
    // the page above may be scrolled past; bring the new scene into view and to the keyboard
    requestAnimationFrame(() => {
      const el = stage.current
      if (!el) return
      el.focus({ preventScroll: true })
      if (el.getBoundingClientRect().top < TOPBAR) el.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
    })
  }
  const forward = async () => {
    if (at + 1 < shown || (await send({ type: 'worked-step' }))) go(at + 1)
  }

  if (!shown || !st?.scene)
    return (
      <div className="cx-flow">
        <Rise className="cx-card sc-poster">
          <span className="sc-orbit" aria-hidden="true">
            <i />
            <i />
            <Svg d={I.comment} />
          </span>
          <h3 className="sc-head">
            <span>Don’t read it.</span> <span>Watch it happen.</span>
          </h3>
          <T s={m.worked.problem} />
          {d.prefs.tryFirst ? <p className="cx-tryfirst">Have a go at the problem yourself first. A rough attempt is enough: it makes the steps stick.</p> : null}
          <Btn disabled={busy} onClick={() => send({ type: 'worked-step' })}>
            <Svg d={P.play} /> Play the first of {steps.length} scenes
          </Btn>
        </Rise>
      </div>
    )

  const last = at === steps.length - 1
  return (
    <div className="cx-flow">
      <Rise className="cx-card sc-stage">
        <div ref={stage} tabIndex={-1} className="sc-view" role="group" aria-label={`Scene ${at + 1} of ${steps.length}`}>
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div key={key} className="sc-scene" custom={dir} variants={turn} initial="enter" animate="center" exit="exit">
              <ScenePlay
                s={st.scene}
                still={still}
                skip={skipped === key}
                onDone={() => setEnded(key)}
              />
            </motion.div>
          </AnimatePresence>
        </div>
        {ask ? <Move key={ask.stepId} it={ask} d={d} /> : null}
        <div ref={nav} className="sc-nav">
          <ol aria-hidden="true">
            {steps.map((s, i) => (
              <li key={s.stepId} className={i === at ? 'on' : i < shown ? 'seen' : ''} />
            ))}
          </ol>
          <span className="sc-tools">
            {st.say ? <NarrateButton id={st.stepId} text={st.say} audio={st.audio} label="Hear why" /> : null}
            {reduced ? null : played ? (
              <button
                type="button"
                className="cx-icon"
                aria-label="Play this scene again"
                onClick={() => {
                  setRun(run + 1)
                  setEnded('')
                }}
              >
                <Svg d={I.refresh} />
              </button>
            ) : (
              <button
                type="button"
                className="cx-link"
                onClick={() => {
                  setSkipped(key)
                  setEnded(key)
                }}
              >
                Skip to the end
              </button>
            )}
            <button type="button" className="cx-icon" aria-label="Previous scene" disabled={!at} onClick={() => go(at - 1)}>
              <Svg d={P.arrowL} />
            </button>
            {last ? null : (
              <Btn className="cx-btn sm" disabled={busy || !played || !answered} onClick={forward}>
                Next <Svg d={P.arrowR} />
              </Btn>
            )}
          </span>
        </div>
        {played ? (
          <details key={st.stepId} className="sc-more">
            <summary>Why this works</summary>
            <T s={st.body} />
          </details>
        ) : null}
      </Rise>
      {last && played ? (
        <motion.div className="cx-card cx-take sc-take" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
          <span className="cx-label">Key takeaway</span>
          <T s={m.worked.takeaway} />
          {over ? null : (
            <Btn disabled={busy} onClick={() => send({ type: 'complete', stage: 'worked' })}>
              Got it <Svg d={P.check} />
            </Btn>
          )}
        </motion.div>
      ) : null}
    </div>
  )
}
