'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { clearQuizResult, draftKey, goBack, openPart, openStage, openTopic, openView, send, toggleSheet, useKept, usePart, usePlayer } from '@/lib/library/client'
import type { ItemResult, ModulePayload, PublicItem, PublicModule, PublicVideo, Slot, StageId } from '@knowlab/shared/types'
import { Btn, I, P, Ring, Svg, T, pop } from './kit'
import { CodeInput, GapInput, NarrateButton, OrderInput, SortInput, SpotInput, WriteInput, byHand, runChecks } from './hands'
import { Figure } from './figure'
import { LessonSteps, Slides, slidesFor } from './slides'
import { SeeButton } from './adapt'
import { Guide } from './guide'
import { HelpLinks, Hints } from './help'
import { Mission } from './mission'
import { WorkedScenes } from './scenes'
import { Act, Screen, readMs, useJustDone, type Next } from './screens'

/** Optional text that was left empty is only pointed out to authors (in the Studio preview), never to learners. */
const visible = (s: Slot, d: ModulePayload) => d.preview || !s.placeholder

const answeredIn = (d: ModulePayload, it: PublicItem | null) => !it || !!(d.progress.items[it.stepId]?.correct || d.progress.items[it.stepId]?.revealed)
const triedIn = (d: ModulePayload, it: PublicItem | null) => !!it && !!d.progress.items[it.stepId]?.tries
/** What the learner reads after answering, to work out when the next screen may open. */
const saidOf = (d: ModulePayload, it: PublicItem | null) => (it && d.reveals.items[it.stepId]?.feedback.text) || ''

/** The stage before and after this one; after the last stage comes the wrap-up. */
export const stageBefore = (m: PublicModule, st: StageId) => {
  const prev = m.stages[m.stages.indexOf(st) - 1]
  if (!prev) return null
  // back is the screen just before this one: the end of the hook, or the last lesson
  return () => {
    openStage(prev, prev === 'concept' ? m.concept.videos.length - 1 : undefined)
    if (prev === 'hook') openPart('point')
  }
}
export const stageAfter = (m: PublicModule, st: StageId) => {
  const next = m.stages[m.stages.indexOf(st) + 1]
  return () => (next ? openStage(next) : openView('finish'))
}

/* ───────── The stages of a module ─────────
   Each stage is a row of screens, and the last screen of one opens the next.
   They read the server payload and send learner actions back; nothing here
   grades or decides anything. */

/* ───────── Stage 1: problem hook ───────── */

export function Hook({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const slides = slidesFor([m.hook.audio], m.hook.scenario.text)
  // a hook with a problem statement asks for a decision, and shows what each choice leads to
  const it = m.hook.guess
  const decision = !!m.hook.problem && !!it
  const decided = answeredIn(d, it)
  const justDecided = useJustDone(decided)
  const [told, setTold] = useState(false)
  const parts = ['story', ...(it ? ['decide'] : []), 'point']
  const part = usePart(() => (d.progress.done.hook || !it ? 'story' : decided ? 'point' : triedIn(d, it) ? 'decide' : 'story'))
  const at = Math.max(0, parts.indexOf(part))
  const on = parts[at]
  const forward = () => openPart(parts[at + 1])
  const finish = async () => {
    if (!d.progress.done.hook && !(await send({ type: 'complete', stage: 'hook' }))) return
    stageAfter(m, 'hook')()
  }
  const place = { at, of: parts.length, back: at ? () => openPart(parts[at - 1]) : null }

  if (on === 'story')
    return slides ? (
      <Screen k="story" label="The problem" {...place} size="film" next={{ onGo: forward, auto: told ? 4000 : 0, quiet: !told && !d.progress.done.hook }}>
        <Slides key={slides.page} set={slides} title="The situation and the problem, as narrated slides" d={d} onEnd={() => setTold(true)} />
      </Screen>
    ) : (
      <Screen k="story" label="The problem" kicker="The problem" {...place} next={{ onGo: forward }}>
        <div className="cx-flow">
          <div className="fx-text">
            <T s={m.hook.scenario} className="cx-lead" />
            <NarrateButton id={m.hook.stepId} text={m.hook.say || m.hook.scenario.text} audio={m.hook.audio} label="Listen" />
          </div>
          {m.hook.figure ? <Figure f={m.hook.figure} className="mx-hero" /> : null}
        </div>
      </Screen>
    )
  if (on === 'decide' && it)
    return (
      <Screen k="decide" label="Your decision" kicker={decision ? 'Your decision' : 'Your first guess'} {...place} next={decided || d.preview || !decision ? { onGo: forward, auto: justDecided ? readMs(saidOf(d, it)) : 0 } : null}>
        {decision && !decided ? <p className="fx-lead">{m.hook.problem}</p> : null}
        <ItemCard d={d} it={it} outcome={decision} />
      </Screen>
    )
  return (
    <Screen k="point" label="What this module answers" {...place} next={{ label: m.stages[1] === 'concept' ? 'Start lesson 1' : 'Continue', onGo: finish, auto: justDecided ? readMs(`${decision ? m.hook.risk : ''} ${m.hook.question.text}`) : 0 }}>
      <div className="fx-point">
        <span className="cx-label">The question this module answers</span>
        <T s={m.hook.question} as="h2" />
        {decision && m.hook.risk ? (
          <p>
            <b>If this goes wrong at work.</b> {m.hook.risk}
          </p>
        ) : null}
        {visible(m.hook.objective, d) ? (
          <p>
            <b>What you will be able to do.</b> <T s={m.hook.objective} as="span" />
          </p>
        ) : null}
      </div>
    </Screen>
  )
}

/* ───────── Stage 2: concept (one short lesson at a time) ─────────
   A lesson is watched, clicked through or read, and then ends with one check
   question; answering it finishes the lesson and opens the next. Someone who
   misses the check can ask for a second question about the same idea. */

export function Concept({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const { topic, focus } = usePlayer()
  const vids = m.concept.videos
  if (!vids.length)
    return (
      <Screen k="none" label="Lessons" back={stageBefore(m, 'concept')} next={{ onGo: stageAfter(m, 'concept') }}>
        <Empty text="This module has no lessons yet." />
      </Screen>
    )
  const i = Math.min(Math.max(0, topic), vids.length - 1)
  const at = focus?.topic === i ? focus : null
  return <Lesson key={`${vids[i].stepId}-${at?.n ?? ''}`} m={m} d={d} v={vids[i]} i={i} start={at?.step} />
}

function Lesson({ m, d, v, i, start }: { m: PublicModule; d: ModulePayload; v: PublicVideo; i: number; start?: number }) {
  const { busy, back } = usePlayer()
  const n = m.concept.videos.length
  const seen = d.progress.videos.includes(v.stepId)
  // a lesson the pre-check showed they know is a recap, until it is opened in full
  const [whole, setWhole] = useState(!v.known || start !== undefined)
  const [told, setTold] = useState(false)
  const checked = answeredIn(d, v.check)
  const justChecked = useJustDone(checked)
  const againDone = !!v.again && answeredIn(d, v.again)
  const justAgain = useJustDone(againDone)
  const missed = triedIn(d, v.check) && !(checked && d.progress.items[v.check!.stepId].tries === 1)
  const part = usePart(() => (start === undefined && !seen && triedIn(d, v.check) ? 'check' : 'learn'))
  const on = part === 'again' && v.again ? 'again' : part === 'check' && v.check ? 'check' : 'learn'

  const nextLesson = () => (i + 1 < n ? openTopic(i + 1) : stageAfter(m, 'concept')())
  const learned = async () => {
    if (v.check) return openPart('check')
    if (!seen && !(await send({ type: 'video', videoId: v.stepId }))) return
    nextLesson()
  }
  const place = { of: n, kicker: `Lesson ${i + 1} of ${n} · ${v.title.text}`, label: v.title.text }
  // sent here from a question: the way forward is back to it
  const wayBack: Next | null = back ? { label: `Back to ${back.label}`, onGo: goBack } : null

  if (on === 'again')
    return (
      <Screen k={`${v.stepId}-again`} {...place} at={i + 0.7} back={() => openPart('check')} next={againDone ? { label: i + 1 < n ? 'Next lesson' : 'Continue', onGo: nextLesson, auto: justAgain ? readMs(saidOf(d, v.again)) : 0 } : null}>
        <ItemCard d={d} it={v.again!} part="again" />
      </Screen>
    )
  if (on === 'check')
    return (
      <Screen
        k={`${v.stepId}-check`}
        {...place}
        at={i + 0.6}
        back={() => openPart('learn')}
        next={checked || seen ? { label: i + 1 < n ? 'Next lesson' : 'Continue', onGo: nextLesson, auto: justChecked ? readMs(saidOf(d, v.check)) : 0 } : null}
      >
        <ItemCard d={d} it={v.check!} part="check" />
        {v.again && missed && !againDone ? (
          <button type="button" className="cx-link fx-other" onClick={() => openPart('again')}>
            <Svg d={I.refresh} /> Ask me about this in another way
          </button>
        ) : null}
      </Screen>
    )
  const before = i ? () => openTopic(i - 1) : stageBefore(m, 'concept')
  if (!whole)
    return (
      <Screen k={`${v.stepId}-recap`} {...place} at={i} back={wayBack ? null : before} next={wayBack ?? { onGo: learned, disabled: busy }}>
        <div className="mx-recap">
          <span className="cx-label">You know this already. The short version</span>
          <ul>
            {v.recap.map((r, j) => (
              <li key={j}>
                <Svg d={P.check} />
                <span>{r}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="cx-link" onClick={() => setWhole(true)}>
            <Svg d={P.play} /> Take the full lesson instead ({v.minutes} min)
          </button>
        </div>
      </Screen>
    )
  const go: Next = wayBack ?? { label: v.check && !seen ? 'Answer one question' : 'Continue', onGo: learned, disabled: busy, auto: told ? 4000 : 0 }
  if (v.steps.length)
    return (
      <LessonSteps
        title={v.title.text}
        text={visible(v.transcript, d) ? v.transcript : null}
        concepts={v.concepts}
        start={start}
        steps={v.steps}
        d={d}
        onEnd={() => setTold(true)}
        fresh={!told && !seen && !wayBack}
        away={!!wayBack}
        question={(q) => <ItemCard d={d} it={q} />}
        screen={{ k: `${v.stepId}-learn`, ...place, at: i, back: wayBack ? null : before, next: go }}
      />
    )
  return (
    <Screen k={`${v.stepId}-learn`} {...place} at={i} size={v.src ? 'film' : ''} back={wayBack ? null : before} next={{ ...go, quiet: !!v.src && !told && !seen && !wayBack }}>
      {v.src ? (
        <div className="cx-screen">
          <video src={v.src} controls preload="metadata" playsInline onEnded={() => setTold(true)}>
            {v.captions ? <track kind="captions" src={v.captions} srcLang="en" label="English" default={d.prefs.captions} /> : null}
          </video>
        </div>
      ) : (
        <T s={v.transcript} className="cx-lead fx-read" />
      )}
    </Screen>
  )
}

/** A stage with nothing in it yet (only ever seen in the Studio preview). */
export function Empty({ text }: { text: string }) {
  return (
    <div className="cx-emptystage">
      <Svg d={I.info} />
      <p>{text}</p>
    </div>
  )
}

/* ───────── Stage 3: worked example (acted out as scenes, or one step on a screen) ───────── */

export const Worked = ({ m, d }: { m: PublicModule; d: ModulePayload }) => (m.worked.scenes ? <WorkedScenes m={m} d={d} /> : <WorkedSteps m={m} d={d} />)

/** The problem, then each step on a screen of its own (after its question, if it has one), then the takeaway. */
function WorkedSteps({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const { busy } = usePlayer()
  const w = m.worked
  const shown = d.progress.workedRevealed
  const over = !!d.progress.done.worked
  const n = w.steps.length
  const ends = visible(w.takeaway, d) || visible(w.yourTurn, d)
  // p: the problem; q3: the question before step 3; s3: step 3; end: the takeaway
  const part = usePart(() => (over || !shown ? 'p' : `s${Math.min(shown, n) - 1}`))
  const i = Math.min(n - 1, Math.max(0, Number(part.slice(1)) || 0))
  const think = w.steps[i]?.think ?? null
  const answered = answeredIn(d, think)
  const justAnswered = useJustDone(answered, think?.stepId)
  const place = { of: n + 2, label: 'Worked example' }

  /** Opens a step, or the question that comes before it. */
  const open = async (to: number) => {
    if (to >= shown && !answeredIn(d, w.steps[to].think)) return openPart(`q${to}`)
    if (to >= shown && !(await send({ type: 'worked-step' }))) return
    openPart(`s${to}`)
  }
  const finish = async () => {
    if (over || (await send({ type: 'complete', stage: 'worked' }))) stageAfter(m, 'worked')()
  }

  if (part === 'end')
    return (
      <Screen k="worked-end" {...place} at={n + 1} back={() => openPart(`s${n - 1}`)} next={{ onGo: finish, disabled: busy }}>
        <div className="fx-point">
          {visible(w.takeaway, d) ? (
            <>
              <span className="cx-label">Key takeaway</span>
              <T s={w.takeaway} as="h2" />
            </>
          ) : null}
          {visible(w.yourTurn, d) ? (
            <p>
              <b>Your turn.</b> <T s={w.yourTurn} as="span" />
            </p>
          ) : null}
        </div>
      </Screen>
    )
  if (part.startsWith('q') && think)
    return (
      <Screen
        k={think.stepId}
        {...place}
        kicker={`Before step ${i + 1} of ${n}`}
        at={i + 0.6}
        back={() => openPart(i ? `s${i - 1}` : 'p')}
        next={answered ? { label: `Show step ${i + 1}`, onGo: () => open(i), disabled: busy, auto: justAnswered ? readMs(saidOf(d, think)) : 0 } : null}
      >
        <ItemCard d={d} it={think} part={part} />
      </Screen>
    )
  if (part.startsWith('s') && i < shown) {
    const x = w.steps[i]
    const last = i === n - 1
    return (
      <Screen k={x.stepId} {...place} kicker={`Step ${i + 1} of ${n}`} at={i + 1} back={() => openPart(i ? `s${i - 1}` : 'p')} next={{ label: last ? 'Continue' : 'Next step', onGo: last ? (ends ? () => openPart('end') : finish) : () => open(i + 1), disabled: busy }}>
        <div className="fx-show">
          <div className="fx-text">
            <T s={x.title} as="h2" className="fx-ask" />
            <T s={x.body} className="fx-lead" />
            <NarrateButton id={x.stepId} text={x.say || `${x.title.text}. ${x.body.text}`} audio={x.audio} label="Listen" />
          </div>
          {x.figure ? <Figure f={x.figure} /> : null}
        </div>
      </Screen>
    )
  }
  return (
    <Screen k="worked" {...place} kicker="Worked example" back={stageBefore(m, 'worked')} next={{ label: n ? 'Show step 1' : 'Continue', onGo: n ? () => open(0) : finish, disabled: busy }}>
      <div className="fx-point">
        <span className="cx-label">The problem</span>
        <T s={w.problem} className="cx-lead" />
        {d.prefs.tryFirst && !shown ? <p className="cx-tryfirst">Have a go at the problem yourself first. A rough attempt is enough: it makes the steps stick.</p> : null}
      </div>
    </Screen>
  )
}

/* ───────── Stage 4: guided practice ───────── */

export function Practice({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const mp = d.progress
  // counts "Practise again" runs, so each run gets clean task cards
  const [runs, setRuns] = useState(0)
  const busy = usePlayer().busy
  const items = m.practice.items
  const after = stageAfter(m, 'practice')
  const part = usePart(() => {
    const open = items.findIndex((it) => !answeredIn(d, it))
    return `t${mp.done.practice || open < 0 ? 0 : open}`
  })
  if (!items.length)
    return (
      <Screen k="none" label="Practice" back={stageBefore(m, 'practice')} next={{ onGo: after }}>
        <Empty text="This module has no practice tasks yet." />
      </Screen>
    )
  const at = Math.min(items.length - 1, Math.max(0, Number(part.slice(1)) || 0))
  const it = items[at]
  const last = at === items.length - 1
  const place: TaskPlace = {
    kicker: `Practice ${at + 1} of ${items.length}`,
    at,
    of: items.length,
    back: at ? () => openPart(`t${at - 1}`) : stageBefore(m, 'practice'),
    onward: () => (last ? after() : openPart(`t${at + 1}`)),
    more:
      mp.done.practice && last ? (
        <button
          type="button"
          className="cx-link"
          disabled={busy}
          onClick={() =>
            void send({ type: 'practice-again' }).then((r) => {
              if (!r) return
              setRuns((x) => x + 1)
              openPart('t0')
            })
          }
        >
          <Svg d={I.refresh} /> Practise again
        </button>
      ) : null,
  }
  // "Practise again" clears a task on the server; the new key gives it a clean card here too
  const key = `${it.stepId}-${runs}`
  return it.guide ? <Guide key={key} d={d} it={it} place={place} /> : it.mission ? <Mission key={key} d={d} it={it} place={place} /> : <Task key={key} d={d} it={it} place={place} />
}

/** Where a practice task sits, and what comes after it. */
export interface TaskPlace {
  kicker: string
  at: number
  of: number
  back: (() => void) | null
  onward: () => void
  more: React.ReactNode
}

function Task({ d, it, place }: { d: ModulePayload; it: PublicItem; place: TaskPlace }) {
  const done = answeredIn(d, it)
  const just = useJustDone(done)
  return (
    <Screen k={it.stepId} size={it.kind === 'write' ? 'wide' : ''} label={place.kicker} kicker={place.kicker} at={place.at} of={place.of} back={place.back} next={done ? { onGo: place.onward, auto: just ? readMs(saidOf(d, it)) : 0 } : { label: 'Skip for now', onGo: place.onward, quiet: true }}>
      <ItemCard d={d} it={it} part={`t${place.at}`} />
      {place.more}
    </Screen>
  )
}

/* ───────── Answering: the same inputs in practice, checks, decisions and the pre-check ───────── */

export function Options({ name, item, pick, setPick, onTap, disabled, state }: { name: string; item: PublicItem; pick: string | null; setPick: (id: string) => void; /** chosen with a finger or the mouse, not by moving through the answers with the arrow keys */ onTap?: (id: string) => void; disabled: boolean; state?: (id: string) => string }) {
  return (
    <div className={`cx-opts ${item.options.length === 2 ? 'two' : ''}`} role="radiogroup" aria-label={item.prompt.text}>
      {item.options.map((o, i) => (
        <label key={o.id} className={`cx-opt ${pick === o.id ? 'on' : ''} ${state?.(o.id) ?? ''}`} onClick={(e) => !disabled && byHand(e) && onTap?.(o.id)}>
          <input type="radio" name={name} value={o.id} disabled={disabled} checked={pick === o.id} onChange={() => setPick(o.id)} />
          <span className="cx-letter">{String.fromCharCode(65 + i)}</span>
          <span className="cx-otext">{o.text}</span>
        </label>
      ))}
    </div>
  )
}

/** What the learner has built so far for one question, whatever its kind. */
export function useAnswer(d: ModulePayload, it: PublicItem) {
  const kept = (what: string) => draftKey(d, `${it.stepId}/${what}`)
  const kind = it.kind
  const [pick, setPick] = useKept<string | null>(kept('pick'), () => null)
  const [order, setOrder] = useKept<string[]>(kept('order'), () => it.lines.map((l) => l.id))
  const [gaps, setGaps] = useKept<string[]>(kept('gaps'), () => Array.from({ length: Math.max(0, (it.gap?.parts.length ?? 1) - 1) }, () => ''))
  const [code, setCode] = useKept(kept('code'), () => it.code?.starter ?? '')
  const [placed, setPlaced] = useKept<Record<string, number>>(kept('placed'), () => ({}))
  const [text, setText] = useKept(kept('text'), () => it.write?.starter ?? '')
  const sorted = it.lines.filter((l) => placed[l.id] !== undefined).map((l) => `${l.id}:${placed[l.id]}`)
  const one = kind === 'choice' || kind === 'spot'
  // what is sent (the playground's checks run when it is), and whether there is enough of it
  const value = () => (one ? (pick ? [pick] : []) : kind === 'order' ? order : kind === 'gap' ? gaps : kind === 'sort' ? sorted : kind === 'write' ? [text] : [runChecks(code, it.code?.checks ?? []).every(Boolean) ? 'pass' : 'fail'])
  const ready = one ? !!pick : kind === 'gap' ? gaps.every(Boolean) : kind === 'code' ? code.trim().length > 0 : kind === 'sort' ? sorted.length === it.lines.length : kind === 'write' ? text.trim().split(/\s+/).length >= 6 : true
  // the answer as one string, so "nothing changed since the last try" can be told for every kind
  const now = kind === 'code' ? code : value().join('|')
  return { it, one, pick, setPick, order, setOrder, gaps, setGaps, code, setCode, placed, setPlaced, text, setText, value, ready, now }
}

export function AnswerInput({ a, locked, finished, res, state, onTap }: { a: ReturnType<typeof useAnswer>; locked: boolean; finished: boolean; res: ItemResult | null; state: (id: string) => string; onTap?: (id: string) => void }) {
  const it = a.it
  const solution = finished ? res?.solution : undefined
  switch (it.kind) {
    case 'choice':
      return <Options name={it.stepId} item={it} pick={a.pick} setPick={a.setPick} onTap={onTap} disabled={locked} state={state} />
    case 'spot':
      return <SpotInput item={it} pick={a.pick} setPick={a.setPick} onTap={onTap} disabled={locked} state={state} />
    case 'order':
      return <OrderInput item={it} value={a.order} onChange={a.setOrder} disabled={locked} solution={solution} />
    case 'gap':
      return <GapInput item={it} value={a.gaps} onChange={a.setGaps} disabled={locked} solution={solution} />
    case 'sort':
      return <SortInput item={it} value={a.placed} onChange={a.setPlaced} disabled={locked} solution={solution} />
    case 'write':
      return <WriteInput item={it} value={a.text} onChange={a.setText} disabled={locked} met={res?.met} solution={solution?.[0]} />
    case 'code':
      return <CodeInput item={it} value={a.code} onChange={a.setCode} disabled={locked} solution={res?.correct ? undefined : solution?.[0]} />
    default:
      return null
  }
}

/**
 * One task answered on its own, with feedback, hints and a reveal: a practice
 * task, a lesson check, a prediction or a first guess. The way it is answered
 * depends on its kind; the server marks every kind.
 * `outcome`: a decision, where the feedback tells what the choice leads to.
 * `part`: the screen it is on, for the way back from the lesson that explains it.
 */
export function ItemCard({ d, it, outcome, part = '' }: { d: ModulePayload; it: PublicItem; outcome?: boolean; part?: string }) {
  const busy = usePlayer().busy
  const st = d.progress.items[it.stepId]
  const kept = (what: string) => draftKey(d, `${it.stepId}/${what}`)
  const [lastTry, setLastTry] = useKept<ItemResult | null>(kept('result'), () => null)
  // finished items get their feedback from the server on every load; a wrong try's feedback is kept here
  const res = d.reveals.items[it.stepId] ?? lastTry
  const finished = answeredIn(d, it)
  const a = useAnswer(d, it)
  const [tried, setTried] = useKept<string | null>(kept('tried'), () => null)
  const check = async () => {
    if (!a.ready) return
    const before = tried
    setTried(a.now)
    const r = await send(a.one ? { type: 'answer', itemId: it.stepId, optionId: a.pick! } : { type: 'solve', itemId: it.stepId, value: a.value() })
    // it never reached the server, so the same answer can be sent again
    if (!r) return setTried(before)
    setLastTry(r.reveals.items[it.stepId] ?? null)
  }
  const mark = (id: string) => (res?.answerId === id ? 'right' : tried === id && res && !st?.correct ? 'wrong' : '')
  return (
    <fieldset id={it.stepId} className={`cx-item ${finished ? 'finished' : ''}`}>
      <legend>
        <T s={it.prompt} as="span" className={`cx-prompt ${it.prompt.text.length > 150 ? 'long' : ''}`} />
      </legend>
      {it.figure ? <Figure f={it.figure} /> : null}
      <AnswerInput a={a} locked={finished || busy} finished={finished} res={res} state={mark} />
      <AnimatePresence mode="wait">
        {res && (finished || tried) ? (
          <motion.div key={`${res.correct}-${st?.revealed}-${tried}`} className={`cx-fb ${res.correct ? 'ok' : st?.revealed ? 'shown' : 'no'}`} variants={pop} initial="hidden" animate="show" exit="hidden" role="status">
            {outcome ? (
              <>
                <b>{res.correct ? 'Good decision.' : st?.revealed ? 'The better decision.' : 'That did not end well. Choose again.'}</b> <T s={res.feedback} as="span" />
              </>
            ) : (
              <>
                <b>{res.correct ? 'Correct.' : st?.revealed ? 'Here’s the answer.' : 'Not quite.'}</b> <T s={res.feedback} as="span" />
              </>
            )}
            {res.see && !res.correct ? <SeeButton see={res.see} from={{ part, label: 'your question' }} /> : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
      <Hints d={d} it={it} />
      {!finished ? (
        <>
          <div className="cx-itemact">
            <HelpLinks d={d} it={it} />
          </div>
          <Act>
            <Btn type="button" className="cx-btn" disabled={!a.ready || busy || a.now === tried} onClick={check}>
              {it.kind === 'code' ? 'Check my page' : it.kind === 'write' ? 'Check my writing' : outcome ? 'See what happens' : 'Check answer'}
            </Btn>
          </Act>
        </>
      ) : null}
    </fieldset>
  )
}

/* ───────── Stage 5: scenario lab ───────── */

export function Scenario({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const mp = d.progress
  const busy = usePlayer().busy
  const r = d.reveals.scenario ?? null
  const part = usePart(() => 'story')
  const sc = m.scenario
  if (!sc) return null
  const finish = async () => {
    if (mp.done.scenario || (await send({ type: 'complete', stage: 'scenario' }))) stageAfter(m, 'scenario')()
  }
  const place = { of: 3, label: 'Scenario' }
  if (part === 'debrief' && r)
    return (
      <Screen k="scenario-debrief" {...place} at={2} back={() => openPart('decide')} next={{ onGo: finish, disabled: busy }}>
        <div className="fx-point">
          <span className="cx-label">Debrief</span>
          <T s={r.debrief} className="cx-lead" />
        </div>
      </Screen>
    )
  if (part === 'decide')
    return (
      <Screen k="scenario-decide" {...place} kicker="Your decision" at={1} back={() => openPart('story')} next={r ? { onGo: () => openPart('debrief') } : null}>
        <T s={sc.decision} className="fx-ask" />
        <div className="cx-choices">
          {sc.options.map((o, i) => (
            <Btn key={o.id} className={`cx-choice ${r?.choice === o.id ? 'on' : ''} ${r && r.choice !== o.id ? 'dim' : ''}`} disabled={!!r || busy} onClick={() => send({ type: 'scenario', optionId: o.id })}>
              <span className="cx-letter">{String.fromCharCode(65 + i)}</span>
              <span>{o.text}</span>
            </Btn>
          ))}
        </div>
        <div role="status">
          {r ? (
            <motion.div className={`cx-fb ${r.expert ? 'ok' : 'no'}`} variants={pop} initial="hidden" animate="show">
              <b>{r.expert ? 'That’s the expert call.' : 'Here’s what happens.'}</b> <T s={r.consequence} as="span" />
            </motion.div>
          ) : null}
        </div>
      </Screen>
    )
  return (
    <Screen k="scenario" {...place} kicker="Scenario" back={stageBefore(m, 'scenario')} next={{ onGo: () => openPart('decide') }}>
      <div className="fx-show">
        <div className="fx-text">
          {visible(sc.title, d) ? <T s={sc.title} as="h2" className="fx-ask" /> : null}
          <T s={sc.context} className="fx-lead" />
        </div>
        {sc.figure ? <Figure f={sc.figure} /> : null}
      </div>
    </Screen>
  )
}

/* ───────── Stage 6: quiz ─────────
   One question on a screen. Tapping an answer opens the next question; nothing
   is sent before the learner has seen all their answers in one list. */

export function Quiz({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const s = usePlayer()
  const mp = d.progress
  const fresh = s.quizResult
  const qs = m.quiz.questions
  const [answers, setAnswers] = useKept<Record<string, string>>(draftKey(d, `quiz/${mp.quiz.length}`), () => ({}))
  const passed = !!mp.done.quiz
  const best = mp.quiz.reduce((b, a) => Math.max(b, Math.round((a.score / a.total) * 100)), 0)
  const left = qs.filter((q) => !answers[q.stepId])
  const part = usePart(() => (Object.keys(answers).length ? (left.length ? `q${qs.indexOf(left[0])}` : 'send') : 'intro'))
  const before = stageBefore(m, 'quiz')

  if (!qs.length)
    return (
      <Screen k="none" label="Quiz" back={before}>
        <Empty text="This module has no quiz questions yet." />
      </Screen>
    )

  if (fresh) {
    const pct = Math.round((fresh.score / fresh.total) * 100)
    const list = Object.values(fresh.items)
    return (
      <Screen size="slide" k="result" label="Your quiz result" at={1} of={1} next={fresh.passed ? { onGo: () => openView('finish') } : { label: 'Try new questions', onGo: () => (clearQuizResult(), openPart('q0')) }}>
        <div className={`cx-result fx-result ${fresh.passed ? 'ok' : 'no'}`}>
          <Ring
            pct={pct}
            size={112}
            stroke={9}
            label={
              <>
                <b>{fresh.score}</b>/{fresh.total}
              </>
            }
          />
          <div role="status">
            <h2>{fresh.passed ? 'You passed.' : 'Not passed yet.'}</h2>
            <p className="cx-muted">{fresh.passed ? `You scored ${pct}%. The pass mark is ${fresh.passPct}%.` : `You scored ${pct}%, and the pass mark is ${fresh.passPct}%. Look at what you missed, then try again with new questions.`}</p>
          </div>
        </div>
        {list.some((it) => !it.correct) ? (
          <ul className="cx-review">
            {list.map((it, i) =>
              it.correct ? null : (
                <li key={i} className="no">
                  <span className="cx-rvn">
                    <Svg d={P.close} />
                  </span>
                  <span>Question {i + 1}</span>
                  {it.see ? <SeeButton see={it.see} from={{ part: 'result', label: 'your quiz result' }} /> : <b>{`Review: ${it.review ?? 'this module'}`}</b>}
                </li>
              ),
            )}
          </ul>
        ) : null}
        {fresh.passed && m.cheatSheet.length && d.prefs.cheatSheet ? (
          <button type="button" className="cx-link fx-other" onClick={() => toggleSheet(true)}>
            <Svg d={I.sheet} /> Open your cheat sheet
          </button>
        ) : null}
      </Screen>
    )
  }

  if (part === 'send')
    return (
      <Screen size="slide" k="send" label="Check your answers" kicker="Quiz" at={qs.length} of={qs.length + 1} back={() => openPart(`q${qs.length - 1}`)}>
        <div className="fx-point">
          <h2>{left.length ? 'You left some questions open.' : 'Ready to send?'}</h2>
          <p>{left.length ? 'Tap a number without a tick to answer it.' : 'You answered every question. Tap a number to go back and change it.'}</p>
        </div>
        <ol className="fx-sent">
          {qs.map((q, i) => (
            <li key={q.stepId}>
              <button type="button" className={answers[q.stepId] ? 'ok' : ''} aria-label={`Question ${i + 1}, ${answers[q.stepId] ? 'answered. Change it' : 'not answered yet. Answer it'}`} onClick={() => openPart(`q${i}`)}>
                {i + 1}
                {answers[q.stepId] ? <Svg d={P.check} /> : null}
              </button>
            </li>
          ))}
        </ol>
        <Act>
          <Btn type="button" className="cx-btn" disabled={!!left.length || s.busy} onClick={() => void send({ type: 'quiz', answers }).then((r) => r && setAnswers({}))}>
            Send my answers <Svg d={P.arrowR} />
          </Btn>
        </Act>
      </Screen>
    )

  if (part === 'intro' || part === 'result')
    return (
      <Screen size="slide" k="intro" label="Quiz" at={0} of={qs.length + 1} back={before} next={passed ? { onGo: () => openView('finish') } : { label: 'Start the quiz', onGo: () => openPart('q0') }}>
        <div className="fx-point">
          <span className="cx-label">Quiz</span>
          <h2>{passed ? 'You passed this quiz.' : `${qs.length} questions. You need ${m.quiz.passPct}% to pass.`}</h2>
          <p>{passed ? `Your best score is ${best}%. Your pass is saved, so you can try again just to practise.` : mp.quiz.length ? `Your best score so far is ${best}%. These are new questions.` : 'You can change an answer until you send them all. If you do not pass, you can try again with new questions.'}</p>
          {passed ? (
            <button type="button" className="cx-link" onClick={() => openPart('q0')}>
              <Svg d={I.refresh} /> Take the quiz again
            </button>
          ) : null}
        </div>
      </Screen>
    )

  const i = Math.min(qs.length - 1, Math.max(0, Number(part.slice(1)) || 0))
  const q = qs[i]
  const pick = answers[q.stepId] ?? null
  // a question changed from the list goes back to the list
  const onward = (now: Record<string, string>) => {
    const later = qs.findIndex((x, j) => j > i && !now[x.stepId])
    openPart(later >= 0 ? `q${later}` : 'send')
  }
  return (
    <Screen size="slide" page={[i, qs.length]} k={q.stepId} label={`Question ${i + 1} of ${qs.length}`} kicker={`Question ${i + 1} of ${qs.length}`} at={i} of={qs.length + 1} back={() => openPart(i ? `q${i - 1}` : 'intro')} next={pick ? { onGo: () => (i + 1 < qs.length ? openPart(`q${i + 1}`) : openPart('send')) } : null}>
      <fieldset className="cx-item">
        <legend>
          <T s={q.prompt} as="span" className="cx-prompt" />
        </legend>
        {q.figure ? <Figure f={q.figure} /> : null}
        <Options
          name={q.stepId}
          item={q}
          pick={pick}
          setPick={(id) => setAnswers((a) => ({ ...a, [q.stepId]: id }))}
          onTap={(id) => {
            const now = { ...answers, [q.stepId]: id }
            // long enough to see the answer land
            setTimeout(() => onward(now), 420)
          }}
          disabled={s.busy}
        />
      </fieldset>
    </Screen>
  )
}
