'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { orbi } from '@/lib/orbi'
import { clearQuizResult, draftKey, goBack, openStage, openTopic, openView, send, toggleSheet, useKept, usePlayer } from '@/lib/library/client'
import type { ItemResult, ModulePayload, PublicItem, PublicModule, Slot } from '@/lib/library/types'
import { Bar, Btn, I, P, Ring, Rise, STAGE_ICON, Svg, T, pop, rise } from './kit'
import { CodeInput, GapInput, NarrateButton, OrderInput, SortInput, SpotInput, WriteInput, runChecks } from './hands'
import { Figure } from './figure'
import { OverviewCard } from './listen'
import { LessonSteps, Slides, slidesFor } from './slides'
import { EditionStrip, SeeButton } from './adapt'
import { Mission } from './mission'
import { WorkedScenes } from './scenes'

/** Optional text that was left empty is only pointed out to authors (in the Studio preview), never to learners. */
const visible = (s: Slot, d: ModulePayload) => d.preview || !s.placeholder

/* ───────── The six stages of a module ─────────
   Each stage is one component. They read the server payload and send learner
   actions back; nothing here grades or decides anything. */

/* ───────── Stage 1: problem hook ───────── */

export function Hook({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const done = !!d.progress.done.hook
  const busy = usePlayer().busy
  const slides = slidesFor([m.hook.audio], m.hook.scenario.text)
  // a hook with a problem statement asks for a decision, and shows what each choice leads to
  const decision = m.hook.problem ? m.hook.guess : null
  const st = decision ? d.progress.items[decision.stepId] : undefined
  const decided = !decision || !!(st?.correct || st?.revealed)
  return (
    <div className="cx-flow">
      {d.edition ? (
        <Rise>
          <EditionStrip d={d} />
        </Rise>
      ) : null}
      {m.overview && !done ? (
        <Rise>
          <OverviewCard m={m} />
        </Rise>
      ) : null}
      {slides ? (
        // the slides tell the whole situation, so it is not written out above them as well
        <Rise>
          <Slides key={slides.page} set={slides} title="The situation and the problem, as narrated slides" d={d} />
        </Rise>
      ) : (
        <>
          <Rise className="cx-story">
            <Svg d={P.quote} className="cx-quote" />
            <div className="mx-labrow">
              <span className="cx-label">The situation</span>
              <NarrateButton id={m.hook.stepId} text={m.hook.say || m.hook.scenario.text} audio={m.hook.audio} label="Listen" />
            </div>
            <T s={m.hook.scenario} className="cx-lead" />
          </Rise>
          {m.hook.figure ? (
            <Rise>
              <Figure f={m.hook.figure} className="mx-hero" />
            </Rise>
          ) : null}
        </>
      )}
      {decision ? (
        <>
          <Rise className="cx-question">
            <Svg d={P.target} />
            <div>
              <span className="cx-label">The problem</span>
              <p className="cx-qtext">{m.hook.problem}</p>
            </div>
          </Rise>
          <Rise>
            <ItemCard d={d} it={decision} label="Your decision" note="Choose what you would do, and see what happens next. If it goes wrong, you can decide again." outcome />
          </Rise>
          {decided && m.hook.risk ? (
            <Rise className="cx-card cx-take">
              <span className="cx-label">If this goes wrong at work</span>
              <p>{m.hook.risk}</p>
            </Rise>
          ) : null}
        </>
      ) : null}
      {decided ? (
        <Rise className="cx-question">
          <Svg d={P.target} />
          <div>
            <span className="cx-label">The question this module answers</span>
            <T s={m.hook.question} className="cx-qtext" />
          </div>
        </Rise>
      ) : null}
      {m.hook.guess && !decision ? (
        <Rise>
          <ItemCard d={d} it={m.hook.guess} label="Your first guess" note="There is no penalty here. Guessing before you learn it is what makes the answer stick." />
        </Rise>
      ) : null}
      <Rise className="cx-row">
        {visible(m.hook.objective, d) ? (
          <p className="cx-meta">
            <span className="cx-label">Sets up</span> <T s={m.hook.objective} as="span" />
          </p>
        ) : (
          <span />
        )}
        {!done ? (
          <Btn
            disabled={busy || (!decided && !d.preview)}
            title={decided ? undefined : 'Make the right decision first'}
            onClick={async () => {
              const r = await send({ type: 'complete', stage: 'hook' })
              if (r && m.stages[1]) openStage(m.stages[1])
            }}
          >
            I’m ready, start the module <Svg d={P.arrowR} />
          </Btn>
        ) : null}
      </Rise>
    </div>
  )
}

/* ───────── Stage 2: concept (one short lesson at a time) ─────────
   A lesson is a video with captions and a transcript, or, until its video is
   made, the transcript itself as a short read. Each lesson can end with one
   check question; answering it finishes the lesson. */

export function Concept({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const mp = d.progress
  const { busy, topic, focus, back } = usePlayer()
  // lessons the learner asked to see whole, although the pre-check showed they know them
  const [whole, setWhole] = useState<string[]>([])
  const vids = m.concept.videos
  const sel = Math.min(topic, vids.length - 1)
  if (!vids.length) return <Empty text="This module has no lessons yet." />
  const list = (
    <motion.ol className="cx-topics" variants={{ center: { transition: { staggerChildren: 0.05 } } }}>
      {vids.map((v, i) => {
        const on = i === sel
        const seen = mp.videos.includes(v.stepId)
        const nextOpen = vids.findIndex((x, j) => j > i && !mp.videos.includes(x.stepId))
        const at = focus?.topic === i ? focus : null
        const tried = v.check ? mp.items[v.check.stepId] : undefined
        const missed = !!tried && tried.tries > (tried.correct ? 1 : 0)
        // a known lesson is a recap until it is opened in full, or its check is missed
        const short = v.known && !whole.includes(v.stepId) && !at && !missed
        return (
          <motion.li key={v.stepId} variants={rise} className={`cx-topic ${on ? 'on' : ''} ${seen ? 'done' : ''}`}>
            <button className="cx-tophead" onClick={() => openTopic(on ? -1 : i)} aria-expanded={on}>
              <span className="cx-topn">{seen ? <Svg d={P.check} /> : String(i + 1).padStart(2, '0')}</span>
              <span className="cx-topt">
                <span className="cx-kicker">
                  Lesson {i + 1} · {short ? 'recap · 1 min' : `${v.steps.length ? `${v.steps.length} steps` : v.src ? 'video' : 'read'} · ${v.minutes} min`}
                </span>
                <T s={v.title} as="h3" />
                {visible(v.goal, d) ? <T s={v.goal} as="span" className="cx-muted cx-topsum" /> : null}
              </span>
              <span className="cx-topchev">
                <Svg d={P.chevron} />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {on ? (
                <motion.div
                  className="cx-topbody"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="cx-topin">
                    {short ? (
                      <div className="mx-recap">
                        <span className="cx-label">The short version</span>
                        <p className="cx-muted">You got both pre-check questions on this right, so here are the main points.</p>
                        <ul>
                          {v.recap.map((r, j) => (
                            <li key={j}>
                              <Svg d={P.check} />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                        <button type="button" className="cx-link" onClick={() => setWhole((w) => [...w, v.stepId])}>
                          <Svg d={P.play} /> Take the full lesson instead ({v.minutes} min)
                        </button>
                      </div>
                    ) : v.steps.length ? (
                      <>
                        <LessonSteps key={at?.n ?? 0} title={v.title.text} start={at?.step} steps={v.steps} d={d} end={v.check ? 'That is every step. The quick check below finishes the lesson.' : 'That is every step.'} question={(q) => <ItemCard d={d} it={q} label="What do you think?" note="One go, then you see the answer." />} />
                        {visible(v.transcript, d) ? (
                          <details className="cx-transcript" open={d.prefs.transcript}>
                            <summary>
                              <Svg d={P.chevron} /> Read this lesson as text
                            </summary>
                            <T s={v.transcript} />
                          </details>
                        ) : null}
                      </>
                    ) : v.src ? (
                      <>
                        <div className="cx-screen">
                          <video src={v.src} controls preload="metadata" playsInline>
                            {v.captions ? <track kind="captions" src={v.captions} srcLang="en" label="English" default={d.prefs.captions} /> : null}
                          </video>
                        </div>
                        <details className="cx-transcript" open={d.prefs.transcript}>
                          <summary>
                            <Svg d={P.chevron} /> Transcript
                          </summary>
                          <T s={v.transcript} />
                        </details>
                      </>
                    ) : (
                      <div className="cx-read">
                        <span className="cx-label">Lesson</span>
                        <T s={v.transcript} className="cx-lead" />
                      </div>
                    )}
                    {v.concepts.length && !short ? (
                      <div className="cx-concepts">
                        <span className="cx-label">Key concepts</span>
                        <ul>
                          {v.concepts.map((c, j) => (
                            <li key={j} className="cx-chip">
                              {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    {v.check ? <ItemCard d={d} it={v.check} label="Quick check" /> : null}
                    {v.again && missed ? <ItemCard d={d} it={v.again} label="Another way to ask it" note={seen ? undefined : 'The same idea, a different question. Get this one right and the lesson is done.'} /> : null}
                    <div className="cx-row end">
                      {seen ? (
                        <>
                          <span className="cx-okpill">
                            <Svg d={P.check} /> Lesson done
                          </span>
                          {nextOpen >= 0 ? (
                            <Btn className="cx-btn ghost" onClick={() => openTopic(nextOpen)}>
                              Next lesson <Svg d={P.arrowR} />
                            </Btn>
                          ) : null}
                        </>
                      ) : v.check ? (
                        <span className="cx-muted">Answer the quick check to finish this lesson.</span>
                      ) : (
                        <Btn disabled={busy} onClick={() => send({ type: 'video', videoId: v.stepId })}>
                          {v.steps.length ? 'I’ve been through the steps' : v.src ? 'Mark as watched' : 'Mark as read'}
                        </Btn>
                      )}
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.li>
        )
      })}
    </motion.ol>
  )
  return (
    <>
      <AnimatePresence>
        {back ? (
          <motion.div className="mx-back" role="status" variants={pop} initial="hidden" animate="show" exit="hidden">
            <span>Read this step, then go back to {back.label}.</span>
            <Btn className="cx-btn sm" onClick={goBack}>
              <Svg d={P.arrowL} /> Go back to it
            </Btn>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {list}
    </>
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

/* ───────── Stage 3: worked example (acted out as scenes, or as a step timeline) ───────── */

export const Worked = ({ m, d }: { m: PublicModule; d: ModulePayload }) => (m.worked.scenes ? <WorkedScenes key={d.edition?.sector ?? ''} m={m} d={d} /> : <Timeline m={m} d={d} />)

function Timeline({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const mp = d.progress
  const busy = usePlayer().busy
  const shown = mp.workedRevealed
  const total = m.worked.steps.length
  const all = shown >= total
  const tryFirst = d.prefs.tryFirst
  return (
    <div className="cx-flow">
      <Rise className="cx-card cx-problem">
        <span className="cx-label">The problem</span>
        <T s={m.worked.problem} className="cx-lead" />
      </Rise>
      <Rise>
        <ol className="cx-timeline">
          {m.worked.steps.map((st, i) => {
            const open = i < shown
            const thought = !st.think || !!(mp.items[st.think.stepId]?.correct || mp.items[st.think.stepId]?.revealed)
            return (
              <li key={st.stepId} className={open ? 'open' : i === shown ? 'next' : 'later'}>
                <span className="cx-tnode">{open ? i + 1 : <Svg d={P.chevron} />}</span>
                {open ? (
                  <motion.div className="cx-tbody" variants={pop} initial="hidden" animate="show">
                    <div className="mx-labrow">
                      <span className="cx-kicker">Step {i + 1}</span>
                      <NarrateButton id={st.stepId} text={st.say || `${st.title.text}. ${st.body.text}`} audio={st.audio} label="Listen" />
                    </div>
                    <T s={st.title} as="h3" />
                    <T s={st.body} />
                    {st.figure ? <Figure f={st.figure} /> : null}
                  </motion.div>
                ) : i === shown ? (
                  <div className="cx-tbody cx-tnext">
                    {tryFirst && i === 0 ? <p className="cx-tryfirst">Have a go at the problem yourself first. A rough attempt is enough: it makes the steps stick.</p> : null}
                    {st.think ? <ItemCard d={d} it={st.think} label="Before you look: what would you do next?" note="Commit to a move. Then see what an expert does, and why." /> : null}
                    <Btn className="cx-btn ghost" disabled={busy || !thought} title={thought ? undefined : 'Answer the question first'} onClick={() => send({ type: 'worked-step' })}>
                      {tryFirst && i === 0 && !st.think ? 'I’ve had a go. Show step 1' : `Reveal step ${i + 1} of ${total}`}
                    </Btn>
                  </div>
                ) : (
                  <div className="cx-tbody cx-tlater">Step {i + 1}</div>
                )}
              </li>
            )
          })}
        </ol>
      </Rise>
      <AnimatePresence>
        {all && (visible(m.worked.takeaway, d) || visible(m.worked.yourTurn, d)) ? (
          <motion.div className="cx-pair" variants={pop} initial="hidden" animate="show">
            {visible(m.worked.takeaway, d) ? (
              <div className="cx-card cx-take">
                <span className="cx-label">Key takeaway</span>
                <T s={m.worked.takeaway} />
              </div>
            ) : null}
            {visible(m.worked.yourTurn, d) ? (
              <div className="cx-card">
                <span className="cx-label">Your turn</span>
                <T s={m.worked.yourTurn} />
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
      {all && !mp.done.worked ? (
        <div className="cx-row end">
          <Btn disabled={busy} onClick={() => send({ type: 'complete', stage: 'worked' })}>
            I’ve followed the example <Svg d={P.check} />
          </Btn>
        </div>
      ) : null}
    </div>
  )
}

/* ───────── Stage 4: guided practice ───────── */

export function Practice({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const mp = d.progress
  // counts "Practise again" runs, so each run gets clean task cards
  const [runs, setRuns] = useState(0)
  const busy = usePlayer().busy
  if (!m.practice.items.length) return <Empty text="This module has no practice tasks yet." />
  const finished = m.practice.items.filter((it) => mp.items[it.stepId]?.correct || mp.items[it.stepId]?.revealed).length
  return (
    <div className="cx-flow">
      <Rise className="cx-progline">
        <span>
          <b>{finished}</b> of {m.practice.items.length} tasks done
        </span>
        <Bar value={finished} max={m.practice.items.length} />
        <small>Hints and instant feedback as you go</small>
      </Rise>
      {m.practice.items.map((it, i) => (
        // "Practise again" clears a task on the server; the new key gives it a clean card here too
        <Rise key={`${it.stepId}-${runs}-${d.edition?.sector ?? ''}`}>
          {it.mission ? <Mission d={d} it={it} n={i + 1} /> : <ItemCard d={d} it={it} n={i + 1} label={`Task ${i + 1}`} />}
        </Rise>
      ))}
      {mp.done.practice ? (
        <Rise className="cx-row end">
          <span className="cx-muted">Want another run? Your finished stage stays finished.</span>
          <Btn className="cx-btn ghost" disabled={busy} onClick={() => void send({ type: 'practice-again' }).then((r) => r && setRuns((n) => n + 1))}>
            <Svg d={I.refresh} /> Practise again
          </Btn>
        </Rise>
      ) : null}
    </div>
  )
}

export function Options({ name, item, pick, setPick, disabled, state }: { name: string; item: PublicItem; pick: string | null; setPick: (id: string) => void; disabled: boolean; state?: (id: string) => string }) {
  return (
    <div className="cx-opts" role="radiogroup">
      {item.options.map((o, i) => (
        <label key={o.id} className={`cx-opt ${pick === o.id ? 'on' : ''} ${state?.(o.id) ?? ''}`}>
          <input type="radio" name={name} value={o.id} disabled={disabled} checked={pick === o.id} onChange={() => setPick(o.id)} />
          <span className="cx-letter">{String.fromCharCode(65 + i)}</span>
          <span className="cx-otext">{o.text}</span>
        </label>
      ))}
    </div>
  )
}

/**
 * One task answered on its own, with feedback, hints and a reveal: a practice
 * task, a lesson check, a prediction or a first guess. The way it is answered
 * depends on its kind; the server marks every kind.
 * `outcome`: a decision, where the feedback tells what the choice leads to.
 */
export function ItemCard({ d, it, n, label, note, outcome }: { d: ModulePayload; it: PublicItem; n?: number; label: string; note?: string; outcome?: boolean }) {
  const busy = usePlayer().busy
  const st = d.progress.items[it.stepId]
  const rv = d.reveals
  const kept = (what: string) => draftKey(d, `${it.stepId}/${what}`)
  const [lastTry, setLastTry] = useKept<ItemResult | null>(kept('result'), () => null)
  // finished items get their feedback from the server on every load; a wrong try's feedback is kept here
  const res = rv.items[it.stepId] ?? lastTry
  const hints = rv.hints[it.stepId] ?? []
  const finished = !!(st?.correct || st?.revealed)
  const kind = it.kind
  // what the learner has built so far, per kind
  const [pick, setPick] = useKept<string | null>(kept('pick'), () => null)
  const [order, setOrder] = useKept<string[]>(kept('order'), () => it.lines.map((l) => l.id))
  const [gaps, setGaps] = useKept<string[]>(kept('gaps'), () => Array.from({ length: Math.max(0, (it.gap?.parts.length ?? 1) - 1) }, () => ''))
  const [code, setCode] = useKept(kept('code'), () => it.code?.starter ?? '')
  const [placed, setPlaced] = useKept<Record<string, number>>(kept('placed'), () => ({}))
  const [text, setText] = useKept(kept('text'), () => it.write?.starter ?? '')
  const sortValue = it.lines.filter((l) => placed[l.id] !== undefined).map((l) => `${l.id}:${placed[l.id]}`)
  // the answer as one string, so "nothing changed since the last try" can be told for every kind
  const now =
    kind === 'choice' || kind === 'spot' ? (pick ?? '') : kind === 'order' ? order.join('|') : kind === 'gap' ? gaps.join('|') : kind === 'sort' ? sortValue.join('|') : kind === 'write' ? text : code
  const ready =
    kind === 'choice' || kind === 'spot'
      ? !!pick
      : kind === 'gap'
        ? gaps.every(Boolean)
        : kind === 'code'
          ? code.trim().length > 0
          : kind === 'sort'
            ? sortValue.length === it.lines.length
            : kind === 'write'
              ? text.trim().split(/\s+/).length >= 6
              : true
  const [tried, setTried] = useKept<string | null>(kept('tried'), () => null)
  const check = async () => {
    if (!ready) return
    const before = tried
    setTried(now)
    const r = await send(
      kind === 'choice' || kind === 'spot'
        ? { type: 'answer', itemId: it.stepId, optionId: pick! }
        : {
            type: 'solve',
            itemId: it.stepId,
            value: kind === 'order' ? order : kind === 'gap' ? gaps : kind === 'sort' ? sortValue : kind === 'write' ? [text] : [runChecks(code, it.code?.checks ?? []).every(Boolean) ? 'pass' : 'fail'],
          },
    )
    if (!r) {
      // it never reached the server, so the same answer can be sent again
      setTried(before)
      return
    }
    const res = r.reveals.items[it.stepId] ?? null
    setLastTry(res)
    if (res?.correct) orbi.say('That’s right. Nicely done.', 'happy', true)
    else if (it.hintCount) orbi.say('Not quite. Read the feedback, or ask me for a hint.', 'think', true)
  }
  const shownPick = finished ? (res?.answerId ?? pick) : pick
  const mark = (id: string) => (res?.answerId === id ? 'right' : !finished && tried === id && res && !res.correct ? 'wrong' : '')
  return (
    <fieldset id={it.stepId} className={`cx-item ${finished ? 'finished' : ''}`}>
      <legend>
        <span className="cx-itemn">{finished ? <Svg d={P.check} /> : (n ?? '?')}</span>
        <span>
          <span className="cx-kicker">{label}</span>
          <T s={it.prompt} as="span" className="cx-prompt" />
        </span>
      </legend>
      {note && !finished ? <p className="cx-muted mx-note">{note}</p> : null}
      {it.figure ? <Figure f={it.figure} /> : null}
      {kind === 'choice' ? <Options name={it.stepId} item={it} pick={shownPick} setPick={setPick} disabled={finished || busy} state={mark} /> : null}
      {kind === 'spot' ? <SpotInput item={it} pick={shownPick} setPick={setPick} disabled={finished || busy} state={mark} /> : null}
      {kind === 'order' ? <OrderInput item={it} value={order} onChange={setOrder} disabled={finished || busy} solution={finished ? res?.solution : undefined} /> : null}
      {kind === 'gap' ? <GapInput item={it} value={gaps} onChange={setGaps} disabled={finished || busy} solution={finished ? res?.solution : undefined} /> : null}
      {kind === 'sort' ? <SortInput item={it} value={placed} onChange={setPlaced} disabled={finished || busy} solution={finished ? res?.solution : undefined} /> : null}
      {kind === 'write' ? <WriteInput item={it} value={text} onChange={setText} disabled={finished || busy} met={res?.met} solution={finished ? res?.solution?.[0] : undefined} /> : null}
      {kind === 'code' ? <CodeInput item={it} value={code} onChange={setCode} disabled={finished || busy} solution={finished && !st?.correct ? res?.solution?.[0] : undefined} /> : null}
      <AnimatePresence mode="wait">
        {res && (finished || tried) ? (
          <motion.div
            key={`${res.correct}-${st?.revealed}-${tried}`}
            className={`cx-fb ${res.correct ? 'ok' : st?.revealed ? 'shown' : 'no'}`}
            variants={pop}
            initial="hidden"
            animate="show"
            exit="hidden"
            role="status"
          >
            {outcome ? (
              <>
                <span className="cx-label">{res.correct ? 'Good decision. What happens next' : st?.revealed ? 'The better decision, and what happens next' : 'What happens next'}</span>
                <T s={res.feedback} />
                {finished ? null : <p className="mx-retry">That did not end well. Choose again.</p>}
              </>
            ) : (
              <>
                <b>{res.correct ? 'Correct.' : st?.revealed ? 'Here’s the answer.' : 'Not quite.'}</b> <T s={res.feedback} as="span" />
              </>
            )}
            {res.see && !res.correct ? <SeeButton see={res.see} from={{ itemId: it.stepId, label: 'your question' }} /> : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
      {hints.length ? (
        <ul className="cx-hints">
          {hints.map((h, i) => (
            <motion.li key={i} variants={pop} initial="hidden" animate="show">
              <Svg d={P.hint} />
              <span>
                <small>Hint {i + 1}</small>
                <T s={h} as="span" />
              </span>
            </motion.li>
          ))}
        </ul>
      ) : null}
      {!finished ? (
        <div className="cx-itemact">
          <Btn className="cx-btn sm" disabled={!ready || busy || now === tried} onClick={check}>
            {kind === 'code' ? 'Check my page' : kind === 'write' ? 'Check my writing' : outcome ? 'See what happens' : 'Check answer'}
          </Btn>
          {hints.length < it.hintCount ? (
            st?.tries ? (
              <button className="cx-link" disabled={busy} onClick={() => send({ type: 'hint', itemId: it.stepId })}>
                <Svg d={P.hint} /> {hints.length ? 'Another hint' : 'Show a hint'}
              </button>
            ) : (
              <small className="cx-tries">Hints open after your first try</small>
            )
          ) : null}
          {(st?.tries ?? 0) >= 2 ? (
            <button className="cx-link" disabled={busy} onClick={() => send({ type: 'reveal', itemId: it.stepId })}>
              Show the answer
            </button>
          ) : null}
          {st?.tries ? (
            <small className="cx-tries">
              {st.tries} {st.tries === 1 ? 'try' : 'tries'}
            </small>
          ) : null}
        </div>
      ) : null}
    </fieldset>
  )
}

/* ───────── Stage 5: scenario lab ───────── */

export function Scenario({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const mp = d.progress
  const busy = usePlayer().busy
  const r = d.reveals.scenario ?? null
  const sc = m.scenario
  if (!sc) return null
  return (
    <div className="cx-flow">
      <Rise className="cx-story">
        <span className="cx-label">Scenario</span>
        {visible(sc.title, d) ? <T s={sc.title} as="h3" className="cx-scentitle" /> : null}
        <T s={sc.context} className="cx-lead" />
      </Rise>
      {sc.figure ? (
        <Rise>
          <Figure f={sc.figure} />
        </Rise>
      ) : null}
      <Rise className="cx-question">
        <Svg d={STAGE_ICON.scenario} />
        <div>
          <span className="cx-label">Your decision</span>
          <T s={sc.decision} className="cx-qtext" />
        </div>
      </Rise>
      <Rise className="cx-choices">
        {sc.options.map((o, i) => (
          <Btn
            key={o.id}
            className={`cx-choice ${r?.choice === o.id ? 'on' : ''} ${r && r.choice !== o.id ? 'dim' : ''}`}
            disabled={!!r || busy}
            onClick={() => send({ type: 'scenario', optionId: o.id })}
            whileHover={r ? undefined : { y: -2 }}
          >
            <span className="cx-letter">{String.fromCharCode(65 + i)}</span>
            <span>{o.text}</span>
          </Btn>
        ))}
      </Rise>
      <AnimatePresence>
        {r ? (
          <motion.div className="cx-flow" variants={pop} initial="hidden" animate="show">
            <div className={`cx-fb ${r.expert ? 'ok' : 'no'}`} role="status">
              <b>{r.expert ? 'That’s the expert call.' : 'Here’s what happens.'}</b> <T s={r.consequence} as="span" />
            </div>
            <div className="cx-card cx-take">
              <span className="cx-label">Debrief</span>
              <T s={r.debrief} />
            </div>
            {!mp.done.scenario ? (
              <div className="cx-row end">
                <Btn disabled={busy} onClick={() => send({ type: 'complete', stage: 'scenario' })}>
                  Finish the scenario <Svg d={P.check} />
                </Btn>
              </div>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}

/* ───────── Stage 6: quiz assessment ───────── */

export function Quiz({ m, d }: { m: PublicModule; d: ModulePayload }) {
  const s = usePlayer()
  const mp = d.progress
  const fresh = s.quizResult
  const [answers, setAnswers] = useKept<Record<string, string>>(draftKey(d, `quiz/${mp.quiz.length}`), () => ({}))
  const passed = !!mp.done.quiz
  const attempts = mp.quiz.length
  const best = mp.quiz.reduce((b, a) => Math.max(b, Math.round((a.score / a.total) * 100)), 0)
  const answered = m.quiz.questions.filter((q) => answers[q.stepId]).length
  const all = answered === m.quiz.questions.length

  const submit = async () => {
    const r = await send({ type: 'quiz', answers })
    if (!r) return
    setAnswers({})
    if (r.quiz?.passed) orbi.say('You passed this module’s quiz. Well done.', 'happy', true)
    else if (r.quiz) orbi.say('Not this time. Look at what you missed, then try the new set of questions.', 'think', true)
  }

  if (!m.quiz.questions.length) return <Empty text="This module has no quiz questions yet." />

  if (fresh) {
    const pct = Math.round((fresh.score / fresh.total) * 100)
    return (
      <div className="cx-flow">
        <Rise className={`cx-result ${fresh.passed ? 'ok' : 'no'}`}>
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
            <span className="cx-kicker">{fresh.passed ? 'Passed' : 'Not passed yet'}</span>
            <h3>{fresh.passed ? 'Well done. You passed this module’s quiz.' : `You scored ${pct}%. The pass mark is ${fresh.passPct}%.`}</h3>
            <p className="cx-muted">
              {fresh.passed
                ? `You needed ${fresh.passPct}%. Your pass is saved.`
                : `Review what you missed below, then try again. Your next try uses question set ${String.fromCharCode(65 + fresh.nextVariant)} of ${m.quiz.variants}.`}
            </p>
          </div>
        </Rise>
        <Rise>
          <ol className="cx-review">
            {Object.values(fresh.items).map((it, i) => (
              <li key={i} className={it.correct ? 'ok' : 'no'}>
                <span className="cx-rvn">{it.correct ? <Svg d={P.check} /> : <Svg d={P.close} />}</span>
                <span>Question {i + 1}</span>
                {it.correct ? <b>Correct</b> : it.see ? <SeeButton see={it.see} from={{ itemId: 'cx-stage', label: 'your quiz results' }} /> : <b>{`Review: ${it.review ?? 'this module'}`}</b>}
              </li>
            ))}
          </ol>
        </Rise>
        <Rise className="cx-row end">
          {!fresh.passed ? (
            <Btn onClick={() => clearQuizResult()}>
              Try again with new questions <Svg d={P.reset} />
            </Btn>
          ) : (
            <>
              <Btn className="cx-btn ghost" onClick={() => clearQuizResult()}>
                Back to the quiz
              </Btn>
              {m.cheatSheet.length && d.prefs.cheatSheet ? (
                <Btn className="cx-btn ghost" onClick={() => toggleSheet(true)}>
                  <Svg d={I.sheet} /> Open your cheat sheet
                </Btn>
              ) : null}
              <Btn onClick={() => openView('finish')}>
                Wrap up the module <Svg d={P.arrowR} />
              </Btn>
            </>
          )}
        </Rise>
      </div>
    )
  }

  return (
    <div className="cx-flow">
      <Rise className="cx-stats">
        <div>
          <b>{m.quiz.questions.length}</b>
          <small>questions</small>
        </div>
        <div>
          <b>{m.quiz.passPct}%</b>
          <small>pass mark</small>
        </div>
        <div>
          <b>{String.fromCharCode(65 + m.quiz.variant)}</b>
          <small>question set</small>
        </div>
        <div>
          <b>{attempts ? `${best}%` : '—'}</b>
          <small>{attempts ? `best of ${attempts} ${attempts === 1 ? 'try' : 'tries'}` : 'no tries yet'}</small>
        </div>
      </Rise>
      {passed ? (
        <Rise className="cx-fb ok">
          <b>Passed.</b> You can retake the quiz to practise; your pass is kept.
        </Rise>
      ) : null}
      {m.quiz.questions.map((q, i) => (
        <Rise key={q.stepId}>
          <fieldset className={`cx-item ${answers[q.stepId] ? 'answered' : ''}`}>
            <legend>
              <span className="cx-itemn">{i + 1}</span>
              <span>
                <span className="cx-kicker">Question {i + 1}</span>
                <T s={q.prompt} as="span" className="cx-prompt" />
              </span>
            </legend>
            <Options name={q.stepId} item={q} pick={answers[q.stepId] ?? null} setPick={(id) => setAnswers((a) => ({ ...a, [q.stepId]: id }))} disabled={s.busy} />
          </fieldset>
        </Rise>
      ))}
      <Rise className="cx-submit">
        <div>
          <b>
            {answered} of {m.quiz.questions.length} answered
          </b>
          <Bar value={answered} max={m.quiz.questions.length} />
        </div>
        <Btn disabled={!all || s.busy} onClick={submit}>
          Submit answers <Svg d={P.arrowR} />
        </Btn>
      </Rise>
    </div>
  )
}
