'use client'

import Link from 'next/link'
import { Fragment, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { toggleTheme } from '@/lib/theme'
import { stopAll, stopVoice } from '@/lib/library/audio'
import { loadPlayer, openPart, openStage, openView, resetPlayer, send, setPref, toggleAsk, toggleSheet, usePart, usePlayer } from '@/lib/library/client'
import { doneCount } from '@knowlab/shared/rules'
import { LEVEL_LABEL, PREF_LABEL, STAGE_LABEL, type ItemResult, type ModulePayload, type PlayerPrefs, type PublicItem, type PublicModule, type StageId } from '@knowlab/shared/types'
import { Btn, I, P, Ring, SPRING, STAGE_ICON, Svg, T, pop } from './kit'
import { AskPanel, FieldChoices, OwnWorkTask, Transfer } from './adapt'
import { Figure } from './figure'
import { ListenButtons, OverviewDock, closeOverview } from './listen'
import { Act, Screen, ShellContext } from './screens'
import { AnswerInput, Concept, Hook, Practice, Quiz, Scenario, Worked, useAnswer } from './stages'

/* ───────── Module player (/module/[moduleId], and the Studio preview) ─────────
   One screen at a time: a thin bar with the way out, the progress and help; the
   open screen; and a bar with the way back and forward. The lesson plan stands
   beside it, and one button hides or shows it; the notes and the settings stay
   closed until someone asks for them. Every stage of an
   unlocked module is open; progress is saved by the server, so a learner can
   close the tab and continue where they stopped. */

/* The lesson plan: beside the lesson where there is room for both (shown or hidden, as the learner
   last left it), and over the lesson on a smaller screen, where it starts closed. */
const WIDE = '(min-width: 1180px)'
const PLAN_KEY = 'nkl-plan'
const planSubs = new Set<() => void>()
let planHidden: boolean | null = null
const readPlanHidden = () => {
  if (planHidden === null)
    try {
      planHidden = localStorage.getItem(PLAN_KEY) === 'hidden'
    } catch {
      planHidden = false
    }
  return planHidden
}
const setPlanHidden = (hidden: boolean) => {
  planHidden = hidden
  try {
    localStorage.setItem(PLAN_KEY, hidden ? 'hidden' : 'shown')
  } catch {
    // no storage: the choice lasts until the page is closed
  }
  planSubs.forEach((fn) => fn())
}
const onPlan = (fn: () => void) => (planSubs.add(fn), () => void planSubs.delete(fn))
const onWide = (fn: () => void) => {
  const q = matchMedia(WIDE)
  q.addEventListener('change', fn)
  return () => q.removeEventListener('change', fn)
}

export interface PlayerExit {
  href: string
  label: string
}

export default function ModulePlayer({ base, exit }: { base: string; exit?: PlayerExit }) {
  const s = usePlayer()
  const [drawer, setDrawer] = useState(false)
  const wide = useSyncExternalStore(onWide, () => matchMedia(WIDE).matches, () => false)
  const hidden = useSyncExternalStore(onPlan, readPlanHidden, () => false)
  const [menu, setMenu] = useState(false)
  const [spot, setSpot] = useState({ at: 0, of: 1 })
  // where a screen puts its buttons
  const [back, setBack] = useState<HTMLElement | null>(null)
  const [act, setAct] = useState<HTMLElement | null>(null)
  const [next, setNext] = useState<HTMLElement | null>(null)
  const over = drawer && !wide
  const planOpen = wide ? !hidden : drawer
  const togglePlan = () => (wide ? setPlanHidden(!hidden) : setDrawer(!drawer))
  const shell = useMemo(() => ({ back, act, next, report: (at: number, of: number) => setSpot((x) => (x.at === at && x.of === of ? x : { at, of })) }), [back, act, next])
  const menuBtn = useRef<HTMLButtonElement>(null)
  const sideBtn = useRef<HTMLButtonElement>(null)
  const side = useRef<HTMLElement>(null)

  useEffect(() => {
    document.body.dataset.step = 'course'
    void loadPlayer(base)
    return () => {
      delete document.body.dataset.step
      // leaving the module: no voice or music follows the learner out
      stopAll()
      closeOverview()
    }
  }, [base])

  const d = s.data
  const m = d?.module ?? null
  const locked = !!d?.lock
  const viewKey = s.view === 'stage' ? s.stage : s.view

  // the opening stage tells the story by itself: nothing else speaks there
  const onHook = viewKey === 'hook'
  useEffect(() => {
    if (onHook) closeOverview()
  }, [onHook])

  useEffect(() => {
    if (!over && !menu && !s.sheet && !s.askOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (over) sideBtn.current?.focus()
      if (menu) menuBtn.current?.focus()
      setDrawer(false)
      setMenu(false)
      toggleSheet(false)
      toggleAsk(false)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [over, menu, s.sheet, s.askOpen])

  // the plan takes the keyboard when it opens over the lesson
  useEffect(() => {
    if (over) side.current?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true })
  }, [over])

  // another field's version has its own recordings: the old voice must not talk over it
  const sector = d?.edition?.sector ?? 'general'
  useEffect(() => () => stopVoice(true), [sector])

  const out: PlayerExit = exit ?? (d?.path ? { href: '/path', label: 'My path' } : { href: '/library', label: 'Library' })
  const pct = d && m ? (d.state.completedAt ? 100 : Math.round((doneCount(m.stages, d.progress) / m.stages.length) * 100)) : 0
  const go = (st: StageId, topic?: number) => {
    setDrawer(false)
    openStage(st, topic)
  }
  const ready = s.status === 'ready' && !!d && !!m && !locked
  const here = s.view === 'precheck' ? 'Pre-check' : s.view === 'finish' ? 'Wrap-up' : STAGE_LABEL[s.stage]

  return (
    <MotionConfig reducedMotion="user">
      <ShellContext value={shell}>
        <div data-stage={s.view === 'stage' ? s.stage : s.view === 'finish' ? 'final' : 'capstone'} className={`cx mx fx ${over ? 'side-open' : ''} ${wide && planOpen ? 'plan' : ''}`}>
          <a href="#cx-stage" className="cx-skip">
            Skip to the lesson
          </a>

          <aside ref={side} id="cx-plan" className="cx-side" aria-label="Lesson plan" inert={!planOpen}>
            {d && m ? (
              <>
                {wide ? null : (
                  <button type="button" className="cx-icon fx-plan-x" aria-label="Hide the lesson plan" title="Hide the lesson plan" onClick={() => (setDrawer(false), sideBtn.current?.focus())}>
                    <Svg d={P.sidebar} />
                  </button>
                )}
                <div className="cx-course">
                  <Ring pct={pct} />
                  <div>
                    <span className="cx-kicker">{m.labels.topic || 'Module'}</span>
                    <h2>{m.title.text}</h2>
                    <small>
                      {LEVEL_LABEL[m.labels.level]} · {m.labels.minutes} min{d.state.testedOut && !d.state.completedAt ? ' · tested out' : ''}
                    </small>
                  </div>
                </div>
                <Outline d={d} view={s.view} stage={s.stage} topic={s.topic} go={go} close={() => setDrawer(false)} />
              </>
            ) : null}
          </aside>
          <AnimatePresence>
            {over ? <motion.div className="cx-scrim" onClick={() => setDrawer(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} /> : null}
          </AnimatePresence>

          <div className="cx-main">
            <header className="fx-top">
              <Link href={out.href} className="cx-icon" aria-label={`Save and go back to ${out.label}`} title={`Back to ${out.label}. Your work is saved.`}>
                <Svg d={P.close} />
              </Link>
              {d && m ? (
                <button ref={sideBtn} type="button" className="cx-icon fx-plan" aria-label={planOpen ? 'Hide the lesson plan' : 'Show the lesson plan'} title={planOpen ? 'Hide the lesson plan' : 'Show the lesson plan'} aria-expanded={planOpen} aria-controls="cx-plan" onClick={togglePlan}>
                  <Svg d={P.sidebar} />
                </button>
              ) : null}
              {ready ? (
                <div className="fx-where">
                  <span className="fx-segs" role="progressbar" aria-label="Progress in this module" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                    {(s.view === 'precheck' ? ['precheck' as const] : m.stages).map((st) => {
                      const on = st === viewKey || st === 'precheck'
                      const full = s.view === 'finish' || (st !== 'precheck' && !!d.progress.done[st] && !on)
                      return (
                        <i key={st} className={on ? 'on' : ''}>
                          <b style={{ transform: `scaleX(${full ? 1 : on ? Math.min(1, spot.at / spot.of) : 0})` }} />
                        </i>
                      )
                    })}
                  </span>
                  <span className="fx-name">
                    <b>{here}</b> <span>{m.title.text}</span>
                  </span>
                </div>
              ) : (
                <span className="fx-where" />
              )}
              {d?.preview ? (
                <span className="cx-draft" title="You are looking at the working draft. Progress here is a sandbox and is never counted.">
                  <i /> Preview
                </span>
              ) : null}
              {m?.ask && !locked ? (
                <button className="mx-askbtn" aria-label="Ask Orbi about this module" title="Ask Orbi about this module" aria-expanded={s.askOpen} onClick={() => toggleAsk()}>
                  <Svg d={I.comment} /> <span>Ask</span>
                </button>
              ) : null}
              {ready ? (
                <div className="mx-pop-wrap">
                  <button ref={menuBtn} className="cx-icon" aria-label="Notes, sound and settings" title="Notes, sound and settings" aria-haspopup="dialog" aria-expanded={menu} onClick={() => setMenu((x) => !x)}>
                    <Svg d={I.more} />
                  </button>
                  <AnimatePresence>{menu ? <Menu d={d} overview={!onHook} close={() => setMenu(false)} /> : null}</AnimatePresence>
                </div>
              ) : null}
            </header>

            {s.status === 'loading' ? <LoadingView /> : null}
            {s.status === 'error' ? (
              <div className="cx-error" role="alert">
                <h2>The module didn’t load</h2>
                <p>{s.error}</p>
                <Btn onClick={() => loadPlayer(base)}>Try again</Btn>
              </div>
            ) : null}
            {s.status === 'missing' ? (
              <div className="cx-error">
                <span className="mx-bigico">
                  <Svg d={I.search} />
                </span>
                <h2>We can’t find that module</h2>
                <p>It may have been moved or taken out of the library. Your other modules and your progress are safe.</p>
                <Link href={out.href} className="cx-btn">
                  Back to {out.label}
                </Link>
              </div>
            ) : null}
            {s.status === 'ready' && d && locked ? <Locked d={d} /> : null}

            {ready ? (
              <>
                <h1 className="sr-only">{m.title.text}</h1>
                <AnimatePresence>
                  {d.state.restartedFrom ? (
                    <motion.div className="mx-banner" role="status" variants={pop} initial="hidden" animate="show" exit="hidden">
                      <Svg d={I.refresh} />
                      <p>
                        <b>This module was updated.</b> You’re on the new version, so it starts again from the beginning. Finished modules stay finished.
                      </p>
                      <button className="cx-link" onClick={() => send({ type: 'dismiss-restart' }, true)}>
                        Got it
                      </button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
                {/* a new field's version gets clean cards and steps; what the server has saved comes back with it
                    (the quiz is the same in every version, so answers not sent yet stay) */}
                <Fragment key={`${viewKey}-${s.stage === 'quiz' ? 'quiz' : sector}-${s.resets}`}>
                  {s.view === 'precheck' ? <Precheck d={d} /> : null}
                  {s.view === 'finish' ? <Finish d={d} exit={out} /> : null}
                  {viewKey === 'hook' ? <Hook m={m} d={d} /> : null}
                  {viewKey === 'concept' ? <Concept m={m} d={d} /> : null}
                  {viewKey === 'worked' ? <Worked m={m} d={d} /> : null}
                  {viewKey === 'practice' ? <Practice m={m} d={d} /> : null}
                  {viewKey === 'scenario' ? <Scenario m={m} d={d} /> : null}
                  {viewKey === 'quiz' ? <Quiz m={m} d={d} /> : null}
                </Fragment>
                <AnimatePresence>
                  {s.notice ? (
                    <motion.p key={s.notice.text} className={`cx-notice ${s.notice.kind}`} role={s.notice.kind === 'error' ? 'alert' : 'status'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      {s.notice.text}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
                {onHook ? null : <OverviewDock key={sector} m={m} />}
              </>
            ) : null}
            <footer className="fx-foot" hidden={!ready}>
              <div ref={setBack} className="fx-l" />
              <div ref={setAct} className="fx-m" />
              <div ref={setNext} className="fx-r" />
            </footer>
          </div>

          <AnimatePresence>{s.sheet && m ? <CheatSheet m={m} /> : null}</AnimatePresence>
          <AnimatePresence>{s.askOpen && m?.ask ? <AskPanel m={m} /> : null}</AnimatePresence>
        </div>
      </ShellContext>
    </MotionConfig>
  )
}

function LoadingView() {
  return (
    <div className="cx-content cx-loading" aria-busy="true" aria-label="Loading your module">
      <span className="cx-sk w30" />
      <span className="cx-sk h40 w70" />
      <span className="cx-sk h240" />
    </div>
  )
}

/* ───────── Sidebar outline ───────── */

function Outline({ d, view, stage, topic, go, close }: { d: ModulePayload; view: 'stage' | 'precheck' | 'finish'; stage: StageId; topic: number; go: (st: StageId, topic?: number) => void; close: () => void }) {
  const m = d.module
  const p = d.progress
  const [confirm, setConfirm] = useState(false)
  const locked = !!d.lock
  const all = m.stages.every((st) => p.done[st])
  return (
    <nav className="cx-outline" aria-label="Stages">
      {m.precheck && !locked ? (
        <button
          className={`cx-fin mx-pre ${view === 'precheck' ? 'on' : ''}`}
          onClick={() => {
            close()
            openView('precheck')
          }}
          aria-current={view === 'precheck' ? 'true' : undefined}
        >
          <span className="cx-fico">
            <Svg d={P.target} />
          </span>
          <span className="cx-modt">
            <b>Pre-check</b>
            <small>What do you know already? {m.precheck.questions.length} questions</small>
          </span>
        </button>
      ) : null}
      <ol className="cx-stages mx-stages">
        {m.stages.map((st) => {
          const active = view === 'stage' && st === stage && !locked
          return (
            <li key={st}>
              <button onClick={() => go(st)} disabled={locked} className={`${active ? 'on' : ''} ${p.done[st] ? 'done' : ''}`} aria-current={active ? 'step' : undefined}>
                {active ? <motion.span layoutId="mx-side-active" className="cx-side-active" transition={SPRING} /> : null}
                <span className="cx-sico">
                  <Svg d={locked ? I.lock : STAGE_ICON[st]} />
                </span>
                <span className="cx-sl">{STAGE_LABEL[st]}</span>
                {p.done[st] ? (
                  <span className="cx-sdone">
                    <Svg d={P.check} />
                    <span className="sr-only">done</span>
                  </span>
                ) : null}
              </button>
              {st === 'concept' && !locked && m.concept.videos.length ? (
                <ol className="cx-subs" aria-label="Lessons">
                  {m.concept.videos.map((v, i) => {
                    const on = active && i === topic
                    const seen = p.videos.includes(v.stepId)
                    return (
                      <li key={v.stepId}>
                        <button
                          className={`${on ? 'on' : ''} ${seen ? 'done' : ''}`}
                          onClick={() => go('concept', i)}
                          aria-current={on ? 'true' : undefined}
                        >
                          <span className="cx-subn">{seen ? <Svg d={P.check} /> : i + 1}</span>
                          <span className={v.title.placeholder ? 'cx-ph-inline' : ''}>{v.title.text}</span>
                        </button>
                      </li>
                    )
                  })}
                </ol>
              ) : null}
            </li>
          )
        })}
      </ol>
      {all && !locked ? (
        <button
          className={`cx-fin mx-pre ${view === 'finish' ? 'on' : ''}`}
          onClick={() => {
            close()
            openView('finish')
          }}
          aria-current={view === 'finish' ? 'true' : undefined}
        >
          <span className="cx-fico">
            <Svg d={I.flag} />
          </span>
          <span className="cx-modt">
            <b>Wrap-up</b>
            <small>What you finished and what comes next</small>
          </span>
        </button>
      ) : null}

      {!locked ? (
        <div className="cx-reset">
          <AnimatePresence mode="wait" initial={false}>
            {confirm ? (
              <motion.div key="c" className="cx-confirm" variants={pop} initial="hidden" animate="show" exit="hidden">
                <span>{d.preview ? 'Clear the preview progress?' : 'Clear your work in this module?'}</span>
                <div>
                  <button
                    className="cx-link danger"
                    onClick={() => {
                      setConfirm(false)
                      void resetPlayer()
                    }}
                  >
                    Yes, start over
                  </button>
                  <button className="cx-link" onClick={() => setConfirm(false)}>
                    Cancel
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.button key="r" className="cx-link" onClick={() => setConfirm(true)} variants={pop} initial="hidden" animate="show" exit="hidden">
                <Svg d={P.reset} /> Start this module over
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      ) : null}
    </nav>
  )
}

/* ───────── Locked: a prerequisite is not finished ───────── */

function Locked({ d }: { d: ModulePayload }) {
  const missing = d.lock?.missing ?? []
  return (
    <Screen k="locked" label="This module is locked">
      <div className="fx-point">
        <span className="cx-label">Locked for now</span>
        <h2>Finish {missing.length === 1 ? 'this module' : 'these modules'} first</h2>
        <p>{d.module.title.text} builds on {missing.length === 1 ? 'it' : 'them'}. Already know it? Take its pre-check to skip ahead.</p>
      </div>
      <div className="mx-locked">
        <ul>
          {missing.map((x) => (
            <li key={x.id}>
              <b>{x.title}</b>
              <Link href={`/module/${x.id}`} className="cx-btn sm">
                Open <Svg d={P.arrowR} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Screen>
  )
}

/* ───────── Pre-check: find out where to start ─────────
   One question on a screen, in several forms. Each answer is marked and
   explained at once, then the next question opens. The server keeps every
   answer, so someone who stops half-way goes on where they were. */

function Precheck({ d }: { d: ModulePayload }) {
  const s = usePlayer()
  const m = d.module
  // the server stops sending the questions once the last one is answered, and that one still has to be explained
  const [pc] = useState(m.precheck)
  const qs = pc?.questions ?? []
  const given = m.precheck?.answered
  const res = s.precheckResult
  const open = qs.filter((q) => !(q.stepId in (pc?.answered ?? {}))).length
  const part = usePart(() => {
    if (!pc) return 'result'
    const first = qs.findIndex((q) => !(q.stepId in pc.answered))
    return first > 0 ? `q${first}` : 'intro'
  })
  const start = () => openStage(m.stages[0])
  const n = qs.length

  if (part === 'intro' && pc)
    return (
      <Screen size="slide" k="intro" label="Pre-check" of={n + 1} next={{ label: 'Start', onGo: () => openPart('q0') }}>
        <div className="fx-point">
          <span className="cx-label">{m.title.text}</span>
          <h2>What do you know already?</h2>
          <p>
            {open < n ? `${open} of the ${n} questions ${open === 1 ? 'is' : 'are'} new or changed. Your other answers still count.` : `${n} quick questions, about ${Math.max(2, Math.round(n / 2))} minutes.`} You see the answers and the reasons at the end. {m.plan ? 'Lessons you know become a short recap.' : ''} Get {pc.passPct}% right and you can skip the module.
          </p>
        </div>
        <Act>
          <button type="button" className="cx-link" onClick={start}>
            Skip the pre-check
          </button>
        </Act>
      </Screen>
    )

  if (part.startsWith('q') && pc) {
    const i = Math.min(n - 1, Number(part.slice(1)) || 0)
    // questions that kept their answer from an older version are passed over
    const onward = () => {
      const after = qs.findIndex((q, x) => x > i && !(q.stepId in (given ?? {})))
      openPart(given && after > 0 ? `q${after}` : 'result')
    }
    return <Probe key={qs[i].stepId} d={d} it={qs[i]} i={i} n={n} before={given?.[qs[i].stepId]} onward={onward} />
  }

  if (part.startsWith('a') && s.explained) {
    const i = Math.min(n - 1, Number(part.slice(1)) || 0)
    return <Explained key={qs[i].stepId} d={d} it={qs[i]} i={i} n={n} res={s.explained[qs[i].stepId]} back={() => openPart(i ? `a${i - 1}` : 'result')} onward={() => openPart(i + 1 < n ? `a${i + 1}` : 'result')} />
  }

  const passed = res ? res.passed : d.state.testedOut
  const known = m.concept.videos.filter((v) => v.known).length
  const pct = res ? Math.round((res.score / res.total) * 100) : 0
  return (
    <Screen size="slide" k="result" label="Your pre-check result" at={1} of={1} next={{ label: passed ? 'Go through it anyway' : 'Start the module', onGo: start, quiet: passed && !!d.path?.next }}>
      <div className={`cx-result fx-result ${passed ? 'ok' : 'no'}`}>
        {res ? (
          <Ring
            pct={pct}
            size={112}
            stroke={9}
            label={
              <>
                <b>{res.score}</b>/{res.total}
              </>
            }
          />
        ) : null}
        <div role="status">
          <h2>{passed ? 'You know this already.' : known ? 'Now we know where to start.' : 'We’ll start from the beginning.'}</h2>
          <p className="cx-muted">{passed ? 'This module counts as known on your path.' : known ? `You know ${known} of the ${m.concept.videos.length} lessons, so ${known === 1 ? 'it is' : 'they are'} cut down to a recap.` : 'The module takes you through it step by step.'}</p>
        </div>
      </div>
      {m.plan ? (
        <div className="mx-plan">
          <ol>
            {m.concept.videos.map((v, i) => (
              <li key={v.stepId} className={v.known ? 'ok' : ''}>
                <span className="cx-itemn">{v.known ? <Svg d={P.check} /> : i + 1}</span>
                <b>{v.title.text}</b>
                <small>{v.known ? 'Short recap' : `Full lesson, ${v.minutes} min`}</small>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      {s.explained || (passed && d.path?.next) ? (
        <Act>
          {s.explained ? (
            <button type="button" className="cx-link" onClick={() => openPart('a0')}>
              See the answers
            </button>
          ) : null}
          {passed && d.path?.next ? (
            <Link href={`/module/${d.path.next.id}`} className="cx-btn">
              Next: {d.path.next.title} <Svg d={P.arrowR} />
            </Link>
          ) : null}
        </Act>
      ) : null}
    </Screen>
  )
}

const HOW: Partial<Record<PublicItem['kind'], string>> = { spot: 'Tap the line', order: 'Put these in order', gap: 'Fill the gaps', sort: 'Sort the cards' }

/** One question of the pre-check: one go, then whether it was right. The answers come at the end. */
function Probe({ d, it, i, n, before, onward }: { d: ModulePayload; it: PublicItem; i: number; n: number; before: boolean | undefined; onward: () => void }) {
  const busy = usePlayer().busy
  const a = useAnswer(d, it)
  const [res, setRes] = useState<{ correct: boolean } | null>(null)
  const [chose, setChose] = useState<string | null>(null)
  const done = !!res || before !== undefined
  const answer = async (value: string[]) => {
    if (done || busy) return
    setChose(value[0] ?? null)
    const r = await send({ type: 'precheck', itemId: it.stepId, value })
    if (!r?.probe) return setChose(null)
    setRes(r.probe)
    // kept, so the answers at the end show what they chose
    if (a.one && value[0]) a.setPick(value[0])
  }
  const mark = (id: string) => (res && chose === id ? (res.correct ? 'right' : 'wrong') : '')
  const kind = it.kind === 'choice' && it.options.length === 2 ? 'True or false?' : HOW[it.kind]
  return (
    <Screen size="slide" page={[i, n]} k={it.stepId} label={`Question ${i + 1} of ${n}`} kicker={`Question ${i + 1} of ${n}${kind ? ` · ${kind}` : ''}`} at={i + (done ? 1 : 0)} of={n + 1} next={done ? { onGo: onward, auto: res ? 1800 : 0 } : null}>
      <fieldset id={it.stepId} className={`cx-item ${done ? 'answered' : ''}`}>
        <legend>
          <T s={it.prompt} as="span" className="cx-prompt" />
        </legend>
        {it.figure ? <Figure f={it.figure} /> : null}
        <AnswerInput a={a} locked={done || busy} finished={done} res={null} state={mark} onTap={(id) => void answer([id])} />
        <div role="status">
          {res ? (
            <motion.div className={`cx-fb ${res.correct ? 'ok' : 'no'}`} variants={pop} initial="hidden" animate="show">
              <p>
                <b>{res.correct ? 'Correct.' : chose === null ? 'No problem.' : 'Not quite.'}</b>
                {res.correct ? null : ' You’ll see the answer at the end.'}
              </p>
            </motion.div>
          ) : done ? (
            <p className="cx-fb shown">You have answered this one already.</p>
          ) : null}
        </div>
      </fieldset>
      {done ? null : (
        <Act>
          <button type="button" className="cx-link" disabled={busy} onClick={() => void answer([])}>
            I don’t know yet
          </button>
          <Btn type="button" className="cx-btn" disabled={!a.ready || busy} onClick={() => void answer(a.value())}>
            Check
          </Btn>
        </Act>
      )}
    </Screen>
  )
}

/** One question after the pre-check is over: the right answer and the reason. */
function Explained({ d, it, i, n, res, back, onward }: { d: ModulePayload; it: PublicItem; i: number; n: number; res: ItemResult; back: () => void; onward: () => void }) {
  const a = useAnswer(d, it)
  return (
    <Screen size="slide" page={[i, n]} k={`a-${it.stepId}`} label={`Answer ${i + 1} of ${n}`} kicker={`Answer ${i + 1} of ${n}`} at={i + 1} of={n + 1} back={back} next={{ label: i + 1 < n ? 'Next answer' : 'Back to your result', onGo: onward }}>
      <fieldset className="cx-item answered">
        <legend>
          <T s={it.prompt} as="span" className="cx-prompt" />
        </legend>
        {it.figure ? <Figure f={it.figure} /> : null}
        <AnswerInput a={a} locked finished res={res} state={(id) => (res.answerId === id ? 'right' : a.pick === id && !res.correct ? 'wrong' : '')} />
        <p className={`cx-fb ${res.correct ? 'ok' : 'no'}`}>
          <b>{res.correct ? 'You got this right.' : 'You missed this one.'}</b> <T s={res.feedback} as="span" />
        </p>
      </fieldset>
    </Screen>
  )
}

/* ───────── Wrap-up: after the last stage ───────── */

function Finish({ d, exit }: { d: ModulePayload; exit: PlayerExit }) {
  const m = d.module
  const best = d.progress.quiz.reduce((b, a) => Math.max(b, Math.round((a.score / a.total) * 100)), 0)
  // the quiz can be passed before the other stages; the module is finished only when all of them are
  const left = d.state.completedAt ? [] : m.stages.filter((st) => !d.progress.done[st])
  const parts = ['done', ...(m.transfer ? ['transfer'] : []), ...(m.own ? ['own'] : [])]
  const at = Math.max(0, parts.indexOf(usePart(() => 'done')))
  const place = { at, of: parts.length, back: at ? () => openPart(parts[at - 1]) : null }

  if (left.length)
    return (
      <Screen k="left" label="Almost there" next={{ label: `Go to ${STAGE_LABEL[left[0]]}`, onGo: () => openStage(left[0]) }}>
        <div className="fx-point">
          <span className="cx-label">{m.title.text}</span>
          <h2>{d.progress.done.quiz ? 'You passed the quiz. Almost there.' : 'Almost there.'}</h2>
          <p>Still to do: {left.map((st) => STAGE_LABEL[st]).join(', ')}.</p>
        </div>
      </Screen>
    )

  const last = at === parts.length - 1
  const leave = d.path?.next ? (
    <Link href={`/module/${d.path.next.id}`} className="cx-btn">
      Next: {d.path.next.title} <Svg d={P.arrowR} />
    </Link>
  ) : (
    <Link href={exit.href} className="cx-btn">
      Back to {exit.label} <Svg d={P.arrowR} />
    </Link>
  )
  const more = last ? null : { label: at ? 'Next' : 'Two optional extras', onGo: () => openPart(parts[at + 1]), quiet: true }

  if (parts[at] === 'transfer')
    return (
      <Screen k="transfer" label="The same idea, somewhere else" {...place} next={more}>
        <Transfer m={m} d={d} />
        {last ? <Act>{leave}</Act> : null}
      </Screen>
    )
  if (parts[at] === 'own')
    return (
      <Screen k="own" label="Use it on your own work" {...place}>
        <OwnWorkTask m={m} d={d} />
        <Act>{leave}</Act>
      </Screen>
    )
  return (
    <Screen k="done" label="Module finished" {...place} next={more && { ...more, label: parts.length > 2 ? 'Two optional extras' : 'One optional extra' }}>
      <div className="cx-result fx-result ok">
        <Ring pct={best || 100} size={112} stroke={9} label={best ? undefined : <Svg d={P.check} />} />
        <div>
          <h2>Module finished.</h2>
          <p className="cx-muted">
            {m.title.text}. {best ? `Best quiz score ${best}%.` : ''}
            {d.prefs.spacedReview && !d.preview ? ' Short reviews come up in 1, 3 and 7 days, so it stays with you.' : ''}
          </p>
        </div>
      </div>
      {m.labels.teaches.length ? (
        <div>
          <span className="cx-label">You can now</span>
          <ul className="mx-tags">
            {m.labels.teaches.map((t) => (
              <li key={t} className="cx-chip">
                {t}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {m.cheatSheet.length ? (
        <button type="button" className="cx-link fx-other" onClick={() => toggleSheet(true)}>
          <Svg d={I.sheet} /> Cheat sheet and sources
        </button>
      ) : null}
      <Act>{leave}</Act>
    </Screen>
  )
}

/* ───────── Cheat sheet: one page of key points, printable ───────── */

function CheatSheet({ m }: { m: PublicModule }) {
  return (
    <>
      <motion.div className="mx-scrim" onClick={() => toggleSheet(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside className="mx-sheet" role="dialog" aria-modal="true" aria-label="Cheat sheet" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 40, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
        <header>
          <div>
            <span className="cx-kicker">Cheat sheet</span>
            <h3>{m.title.text}</h3>
          </div>
          <button className="cx-icon" aria-label="Close the cheat sheet" onClick={() => toggleSheet(false)} autoFocus>
            <Svg d={P.close} />
          </button>
        </header>
        <ol>
          {m.cheatSheet.map((p, i) => (
            <li key={i}>
              <span>{i + 1}</span>
              <p>{p}</p>
            </li>
          ))}
        </ol>
        {m.sources.length ? (
          <div className="mx-sources">
            <span className="cx-label">Sources and further reading</span>
            <ul>
              {m.sources.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer">
                    {x.title} <Svg d={I.external} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <footer>
          <button className="cx-link" onClick={() => print()}>
            <Svg d={I.download} /> Print or save as PDF
          </button>
        </footer>
      </motion.aside>
    </>
  )
}

/* ───────── The menu: everything that is not the lesson itself ───────── */

function Menu({ d, overview, close }: { d: ModulePayload; overview: boolean; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const m = d.module
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.closest('.mx-pop-wrap')?.contains(e.target as Node)) close()
    }
    addEventListener('pointerdown', onDown)
    ref.current?.focus({ preventScroll: true })
    return () => removeEventListener('pointerdown', onDown)
  }, [close])
  return (
    <motion.div ref={ref} tabIndex={-1} className="mx-pop fx-menu" role="dialog" aria-label="Notes, sound and settings" variants={pop} initial="hidden" animate="show" exit="hidden">
      {m.cheatSheet.length ? (
        <button
          type="button"
          className="fx-item"
          onClick={() => {
            close()
            toggleSheet(true)
          }}
        >
          <Svg d={I.sheet} /> Cheat sheet
        </button>
      ) : null}
      <ListenButtons m={m} overview={overview} close={close} />
      <button type="button" className="fx-item" onClick={toggleTheme}>
        <Svg d={P.moon} /> Light or dark
      </button>
      {d.edition ? (
        <>
          <span className="cx-kicker">Examples from</span>
          <FieldChoices d={d} onPick={close} />
        </>
      ) : null}
      <details>
        <summary>How you learn</summary>
        {(Object.keys(PREF_LABEL) as (keyof PlayerPrefs)[]).map((k) => (
          <label key={k} className="mx-switch">
            <span>
              <b>{PREF_LABEL[k][0]}</b>
              <small>{PREF_LABEL[k][1]}</small>
            </span>
            <input type="checkbox" role="switch" checked={d.prefs[k]} onChange={(e) => setPref(k, e.target.checked)} />
            <i aria-hidden="true" />
          </label>
        ))}
      </details>
    </motion.div>
  )
}
