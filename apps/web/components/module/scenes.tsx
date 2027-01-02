'use client'

import { useEffect, useEffectEvent, useState } from 'react'
import { animate, motion, useReducedMotion } from 'motion/react'
import { send, usePlayer } from '@/lib/library/client'
import { wordCount } from '@knowlab/shared/mission'
import { linesOf, paneText } from '@knowlab/shared/screen'
import type { ModulePayload, PublicItem, PublicModule, SceneDoc } from '@knowlab/shared/types'
import { NarrateButton } from './hands'
import { Btn, I, P, Svg, T } from './kit'
import { actMs, BUILD, EASE, KeptPanes, Line, MARKS, REPLY, Screen as ToolScreen, TITLE, TOOL_NAME } from './screen'
import { Act, Screen, readMs, useJustDone } from './screens'
import { stageAfter, stageBefore } from './stages'

/* ───────── The worked example, acted out ─────────
   Each worked step is one scene, played in a drawing of the tool the module is
   about (screen.tsx): a headline lands, the prompt builds in a draft, it is
   sent, the reply arrives and marks land on it. Everything is in place from
   the start and only fades in, so nothing jumps. The moving parts are hidden
   from screen readers, which get the same scene as plain text. */

/** Where the before/after handle comes to rest: the whole new reply shows, the old one is a drag away. */
const WIPED = 5

function sceneAsText(s: SceneDoc) {
  const marks = s.marks.map((m) => `${m.ok ? 'Good' : 'Problem'}: ${m.text}.`).join(' ')
  const said = (r: string) => linesOf(r).map((l) => (l.tone === 'asks' ? `It asks: ${l.text}` : l.text)).join(' ')
  const early = (s.panes ?? []).filter((p) => p.early).map(paneText).join(' ')
  const late = (s.panes ?? []).filter((p) => !p.early).map(paneText).join(' ')
  if (s.before) return `Before, the prompt was “${s.before.prompt}” and the reply was: ${said(s.before.reply)} After, the reply is: ${said(s.reply)} ${marks} ${early} ${late}`
  return `${s.app ? `${s.app}. ` : ''}${s.file ? `Open: ${s.file}. ` : ''}${early ? `On the screen: ${early} ` : ''}The prompt: ${s.parts.map((p) => `${p.label ? `${p.label}: ` : ''}${p.text}`).join(' ')} The reply: ${said(s.reply)} ${late} ${marks}`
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
    <div className={`sc-wipe ${s.panes?.length ? 'kept' : ''} sc-w-${s.ui ?? 'chat'}`} style={{ ['--cut' as string]: `${cut}%` }}>
      <div className="sc-counts">
        <span>
          <b>{words[0]}</b> words in
        </span>
        <span>
          <b>{words[1]}</b> words in
        </span>
      </div>
      <div className="sc-pages">
        <div className="sn-bar">
          <b>{s.app || 'AI chat'}</b>
          {s.file ? <span className="sn-file">{s.file}</span> : null}
        </div>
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
      {s.panes?.length ? (
        <div className="sc-kept" aria-hidden="true">
          <KeptPanes s={s} act={act} still={still} />
        </div>
      ) : null}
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
  useEffect(() => {
    if (act >= MARKS) return
    const last = s.before ? BUILD : REPLY
    const t = setTimeout(() => {
      if (act === last) done()
      setAt(act === last ? MARKS : act + 1)
    }, actMs(s, act))
    return () => clearTimeout(t)
  }, [act, s])
  return (
    <>
      <motion.h3 className="sc-head" initial={still ? false : { opacity: 0, scale: 1.12, y: 96 }} animate={{ opacity: 1, scale: act === TITLE ? 1.3 : 1, y: act === TITLE ? 96 : 0 }} transition={{ duration: 0.7, ease: EASE }}>
        <span>{s.lead}</span> <span>{s.punch}</span>
      </motion.h3>
      <p className="sr-only">{sceneAsText(s)}</p>
      <motion.div aria-hidden={s.before ? undefined : true} initial={still ? false : { opacity: 0, y: 30 }} animate={act === TITLE ? undefined : { opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }}>
        {s.before ? (
          <Wipe s={s} act={act} still={still} skip={skip} />
        ) : (
          <div className="sc-demo">
            <ToolScreen s={s} act={act} still={still} />
            <ul className="sc-marks row">
              {s.marks.map((m, i) => (
                <Mark key={i} m={m} i={i} on={act >= MARKS} still={still} />
              ))}
            </ul>
          </div>
        )}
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
            <b>{st?.correct ? 'Yes.' : 'Not quite. The better move:'}</b> {res.feedback.text}
          </motion.p>
        ) : null}
      </div>
    </motion.div>
  )
}

const WHERE = { chat: '', antigravity: ' in Antigravity', 'claude-code': ' in Claude Code', inspector: ' in the Inspector', agent: ' inside an agent' }

export function WorkedScenes({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const mp = d.progress
  const busy = usePlayer().busy
  const reduced = !!useReducedMotion()
  const steps = m.worked.steps
  const shown = mp.workedRevealed
  const over = !!mp.done.worked
  const [at, setAt] = useState(() => (over ? 0 : Math.max(0, shown - 1)))
  // between two scenes the learner says what they would do next; after the last one comes the takeaway
  const [page, setPage] = useState<'scene' | 'ask' | 'take'>('scene')
  const [run, setRun] = useState(0)
  const [ended, setEnded] = useState('')
  const [skipped, setSkipped] = useState('')
  const st = steps[at]
  const last = at === steps.length - 1
  const think = steps[at + 1]?.think ?? null
  const answered = !think || !!(mp.items[think.stepId]?.correct || mp.items[think.stepId]?.revealed)
  const justAnswered = useJustDone(answered, think?.stepId)
  const key = `${at}-${run}`
  const still = reduced || (!over && at < shown - 1 && !run)
  const played = still || ended === key

  const go = (to: number, p: typeof page = 'scene') => {
    setAt(to)
    setPage(p)
    setRun(0)
    setEnded('')
    setSkipped('')
  }
  const forward = async () => {
    if (at + 1 < shown || (await send({ type: 'worked-step' }))) go(at + 1)
  }
  const after = stageAfter(m, 'worked')
  const of = steps.length + 1

  if (!shown || !st?.scene)
    return (
      <Screen k="poster" label="Worked example" kicker="Worked example" of={of} back={stageBefore(m, 'worked')} next={{ label: 'Play it', onGo: () => void send({ type: 'worked-step' }), disabled: busy }}>
        <div className="sc-poster">
          <span className="sc-orbit" aria-hidden="true">
            <i />
            <i />
            <Svg d={P.play} />
          </span>
          <h2 className="sc-head">
            <span>Don’t read it.</span> <span>Watch it happen{WHERE[m.worked.ui]}.</span>
          </h2>
          <T s={m.worked.problem} />
          {d.prefs.tryFirst ? <p className="cx-tryfirst">Have a go at the problem yourself first. A rough attempt is enough: it makes the steps stick.</p> : null}
        </div>
      </Screen>
    )

  if (page === 'take')
    return (
      <Screen
        k="take"
        label="Key takeaway"
        at={of - 1}
        of={of}
        back={() => go(at)}
        next={{
          onGo: async () => {
            if (over || (await send({ type: 'complete', stage: 'worked' }))) after()
          },
          disabled: busy,
          auto: over ? 0 : readMs(m.worked.takeaway.text),
        }}
      >
        <div className="fx-point">
          <span className="cx-label">Key takeaway</span>
          <T s={m.worked.takeaway} as="h2" />
        </div>
      </Screen>
    )

  if (page === 'ask' && think)
    return (
      <Screen k={think.stepId} label="Your move" kicker={`Before scene ${at + 2} of ${steps.length}`} at={at + 0.6} of={of} back={() => go(at)} next={answered ? { label: 'See what happens', onGo: forward, disabled: busy, auto: justAnswered ? readMs(d.reveals.items[think.stepId]?.feedback.text ?? '') : 0 } : null}>
        <Move it={think} d={d} />
      </Screen>
    )

  const words = `${st.scene.marks.map((x) => x.text).join(' ')} ${st.scene.punch}`
  return (
    <Screen
      k={key}
      label={`Scene ${at + 1} of ${steps.length}`}
      kicker={
        <>
          Scene {at + 1} of {steps.length} <small className="sc-drawn">A simplified drawing of {TOOL_NAME[st.scene.ui ?? 'chat']}, with made-up data</small>
        </>
      }
      at={at}
      of={of}
      size="wide"
      least={0.56}
      back={at ? () => go(at - 1) : stageBefore(m, 'worked')}
      next={played ? { onGo: last ? () => setPage('take') : think && !answered ? () => setPage('ask') : forward, disabled: busy, auto: !over && !still && skipped !== key ? readMs(words) : 0 } : null}
    >
      <div className="sc-scene">
        <ScenePlay s={st.scene} still={still} skip={skipped === key} onDone={() => setEnded(key)} />
      </div>
      {played ? (
        <Act>
          {st.say ? <NarrateButton id={st.stepId} text={st.say} audio={st.audio} label="Hear why this works" /> : null}
          {reduced ? null : (
            <button
              type="button"
              className="cx-link"
              onClick={() => {
                setRun(run + 1)
                setEnded('')
              }}
            >
              <Svg d={I.refresh} /> <span>Play again</span>
            </button>
          )}
        </Act>
      ) : (
        <Act>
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
        </Act>
      )}
    </Screen>
  )
}
