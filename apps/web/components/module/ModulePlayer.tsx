'use client'

import Link from 'next/link'
import { Fragment, useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { toggleTheme } from '@/lib/theme'
import { setMusic, useAudio } from '@/lib/library/audio'
import Orbi from '@/components/Orbi'
import { orbi } from '@/lib/orbi'
import { loadPlayer, openStage, openTopic, openView, resetPlayer, send, setPref, toggleAsk, toggleSheet, usePlayer } from '@/lib/library/client'
import { stopAll, stopVoice } from '@/lib/library/audio'
import { ListenButtons, OverviewDock, closeOverview } from './listen'
import { doneCount } from '@knowlab/shared/rules'
import { LEVEL_LABEL, PREF_LABEL, STAGE_BLURB, STAGE_LABEL, type ModulePayload, type PlayerPrefs, type PublicModule, type StageId } from '@knowlab/shared/types'
import { Bar, Btn, I, P, Ring, Rise, SPRING, STAGE_ICON, Svg, T, pop, stageV } from './kit'
import { AskPanel, EditionMenu, OwnWorkTask, Transfer } from './adapt'
import { Concept, Hook, Options, Practice, Quiz, Scenario, Worked } from './stages'

/* ───────── Module player (/module/[moduleId], and the Studio preview) ─────────
   Sidebar: the module, its stages and what it teaches. Main: the open stage
   and a sticky previous / next bar. Every stage of an unlocked module is open;
   progress is saved by the server, so a learner can close the tab and continue
   where they stopped. */

/* Orbi guides each stage. Lines are static (no learner text), so they are safe for orbi.say's innerHTML. */
const ORBI_LINE: Record<StageId, (m: PublicModule) => string> = {
  hook: () => 'Start with the problem. Think about how you’d handle it before you read on.',
  concept: (m) => `This module has ${m.concept.videos.length} short lesson${m.concept.videos.length === 1 ? '' : 's'}. Take them one at a time.`,
  worked: (m) => (m.worked.scenes ? 'Watch what happens on the screen. When it stops, the next move is yours.' : 'Reveal one step at a time. Try to guess the next move before you open it.'),
  practice: (m) =>
    m.practice.items.some((it) => it.guide)
      ? 'This one happens in the real tool. Take one step at a time, then tell me what you got.'
      : 'Have a go first. After one try I can give you a hint, and after two you can see the answer.',
  scenario: () => 'You get one choice here, so pick what you’d really do. Then read the debrief.',
  quiz: (m) => `You need ${m.quiz.passPct}% to pass. Anything you miss points you to what to review.`,
}

export interface PlayerExit {
  href: string
  label: string
}

export default function ModulePlayer({ base, exit }: { base: string; exit?: PlayerExit }) {
  const s = usePlayer()
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [settings, setSettings] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const firstView = useRef(true)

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

  // a new stage starts at the top, with focus on its heading for screen readers
  const viewKey = s.view === 'stage' ? s.stage : s.view
  useEffect(() => {
    if (s.status !== 'ready') return
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    if (firstView.current) {
      firstView.current = false
      return
    }
    const t = setTimeout(() => headRef.current?.focus({ preventScroll: true }), 220)
    return () => clearTimeout(t)
  }, [viewKey, s.status])

  // Orbi follows the pointer and closes its bubble on a click elsewhere, as on the dashboard
  useEffect(() => {
    const mv = (e: PointerEvent) => orbi.updateEyes(e.clientX, e.clientY)
    const dn = (e: PointerEvent) => orbi.onGlobalPointerDown(e)
    addEventListener('pointermove', mv)
    addEventListener('pointerdown', dn)
    return () => {
      removeEventListener('pointermove', mv)
      removeEventListener('pointerdown', dn)
    }
  }, [])

  const d = s.data
  const m = d?.module ?? null
  const locked = !!d?.lock

  // a short tip from Orbi each time a stage opens
  useEffect(() => {
    if (!m || locked || s.view !== 'stage') return
    const t = setTimeout(() => orbi.say(ORBI_LINE[s.stage](m), 'idle', true), 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey, !!m, locked])

  useEffect(() => {
    if (!drawer && !settings && !s.sheet && !s.askOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setDrawer(false)
      setSettings(false)
      toggleSheet(false)
      toggleAsk(false)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [drawer, settings, s.sheet, s.askOpen])

  // another field's version has its own recordings: the old voice must not talk over it
  const sector = d?.edition?.sector ?? 'general'
  useEffect(() => () => stopVoice(true), [sector])

  const out: PlayerExit = exit ?? (d?.path ? { href: '/path', label: 'My path' } : { href: '/library', label: 'Library' })
  const pct = d && m ? (d.state.completedAt ? 100 : Math.round((doneCount(m.stages, d.progress) / m.stages.length) * 100)) : 0
  const go = (st: StageId, topic?: number) => {
    setDrawer(false)
    openStage(st, topic)
  }
  const crumb = s.view === 'precheck' ? 'Pre-check' : s.view === 'finish' ? 'Wrap-up' : STAGE_LABEL[s.stage]

  return (
    <MotionConfig reducedMotion="user">
      <div data-stage={s.view === 'stage' ? s.stage : s.view === 'finish' ? 'final' : 'capstone'} className={`cx mx ${collapsed ? 'collapsed' : ''} ${drawer ? 'side-open' : ''}`}>
        <a href="#cx-stage" className="cx-skip">
          Skip to the lesson
        </a>

        <aside className="cx-side" aria-label="Module navigation">
          <div className="cx-side-top">
            <Link href={out.href} className="cx-home" aria-label={`Back to ${out.label}`}>
              <Svg d={P.back} />
              <span className="logo" aria-hidden="true" />
              <span>{out.label}</span>
            </Link>
            <button className="cx-icon cx-only-m" aria-label="Close the module menu" onClick={() => setDrawer(false)}>
              <Svg d={P.close} />
            </button>
          </div>

          {d && m ? (
            <>
              <div className="cx-course">
                <Ring pct={pct} />
                <div>
                  <span className="cx-kicker">{m.labels.topic || 'Module'}</span>
                  <h1>{m.title.text}</h1>
                  <small>
                    {LEVEL_LABEL[m.labels.level]} · {m.labels.minutes} min{d.state.testedOut && !d.state.completedAt ? ' · tested out' : ''}
                  </small>
                </div>
              </div>
              <Outline d={d} view={s.view} stage={s.stage} topic={s.topic} go={go} close={() => setDrawer(false)} />
            </>
          ) : (
            <div className="cx-side-skel" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
          )}
        </aside>

        <AnimatePresence>
          {drawer ? <motion.div className="cx-scrim" onClick={() => setDrawer(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} /> : null}
        </AnimatePresence>

        <div className="cx-main" ref={mainRef}>
          <header className="cx-top">
            <button className="cx-icon cx-only-m" aria-label="Open the module menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
              <Svg d={P.menu} />
            </button>
            <button className="cx-icon cx-only-d" aria-label={collapsed ? 'Show the module outline' : 'Hide the module outline'} aria-pressed={collapsed} onClick={() => setCollapsed((c) => !c)}>
              <Svg d={P.sidebar} />
            </button>
            {d && m ? (
              <nav className="cx-crumbs" aria-label="You are here">
                <span>{m.title.text}</span>
                <Svg d={P.chevron} />
                <b>{locked ? 'Locked' : crumb}</b>
              </nav>
            ) : (
              <span />
            )}
            <div className="cx-top-r">
              {d?.preview ? (
                <span className="cx-draft" title="You are looking at the working draft. Progress here is a sandbox and is never counted.">
                  <i /> Preview
                </span>
              ) : null}
              {d ? <span className="cx-pct cx-only-m">{pct}%</span> : null}
              {d && !locked ? <EditionMenu d={d} /> : null}
              {m?.ask && !locked ? (
                <button className="mx-askbtn" aria-label="Ask Orbi about this module" title="Ask Orbi about this module" aria-expanded={s.askOpen} onClick={() => toggleAsk()}>
                  <Svg d={I.comment} /> <span>Ask</span>
                </button>
              ) : null}
              {m && !locked ? <ListenButtons m={m} /> : null}
              {m?.cheatSheet.length ? (
                <button className="cx-icon" aria-label="Open the cheat sheet" title="Cheat sheet" aria-expanded={s.sheet} onClick={() => toggleSheet()}>
                  <Svg d={I.sheet} />
                </button>
              ) : null}
              {d ? (
                <div className="mx-pop-wrap">
                  <button className="cx-icon" aria-label="Player settings" title="Player settings" aria-haspopup="dialog" aria-expanded={settings} onClick={() => setSettings((x) => !x)}>
                    <Svg d={I.sliders} />
                  </button>
                  <AnimatePresence>{settings ? <Settings prefs={d.prefs} close={() => setSettings(false)} /> : null}</AnimatePresence>
                </div>
              ) : null}
              <button className="cx-icon cx-only-d" aria-label="Toggle light and dark theme" onClick={toggleTheme}>
                <Svg d={P.moon} className="i-moon" />
                <Svg d={P.sun} className="i-sun" />
              </button>
            </div>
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

          {s.status === 'ready' && d && m ? (
            locked ? (
              <div className="cx-content">
                <Locked d={d} />
              </div>
            ) : (
              <>
                <div className="cx-content">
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
                  <AnimatePresence mode="wait" custom={s.dir} initial={false}>
                    <motion.section key={viewKey} id="cx-stage" className="cx-stage" aria-labelledby="cx-stage-h" custom={s.dir} variants={stageV} initial="enter" animate="center" exit="exit">
                      {s.view === 'precheck' ? (
                        <Precheck d={d} headRef={headRef} />
                      ) : s.view === 'finish' ? (
                        <Finish d={d} headRef={headRef} exit={out} />
                      ) : (
                        // a new field's version gets clean cards and steps; what the server has saved comes back with it
                        // (the quiz is the same in every version, so answers not sent yet stay)
                        <Fragment key={`${s.stage === 'quiz' ? 'quiz' : sector}-${s.resets}`}>
                          <StageHead d={d} stage={s.stage} headRef={headRef} />
                          {s.stage === 'hook' ? <Hook m={m} d={d} /> : null}
                          {s.stage === 'concept' ? <Concept m={m} d={d} /> : null}
                          {s.stage === 'worked' ? <Worked m={m} d={d} /> : null}
                          {s.stage === 'practice' ? <Practice m={m} d={d} /> : null}
                          {s.stage === 'scenario' ? <Scenario m={m} d={d} /> : null}
                          {s.stage === 'quiz' ? <Quiz m={m} d={d} /> : null}
                        </Fragment>
                      )}
                    </motion.section>
                  </AnimatePresence>
                  <AnimatePresence>
                    {s.notice ? (
                      <motion.p key={s.notice.text} className={`cx-notice ${s.notice.kind}`} role={s.notice.kind === 'error' ? 'alert' : 'status'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        {s.notice.text}
                      </motion.p>
                    ) : null}
                  </AnimatePresence>
                </div>
                <OverviewDock key={sector} m={m} />
                {s.view === 'stage' ? <Footer d={d} stage={s.stage} go={go} /> : null}
              </>
            )
          ) : null}
        </div>

        <AnimatePresence>{s.sheet && m ? <CheatSheet m={m} /> : null}</AnimatePresence>
        <AnimatePresence>{s.askOpen && m?.ask ? <AskPanel m={m} /> : null}</AnimatePresence>
      </div>
      <Orbi />
    </MotionConfig>
  )
}

function LoadingView() {
  return (
    <div className="cx-content cx-loading" aria-busy="true" aria-label="Loading your module">
      <span className="cx-sk w30" />
      <span className="cx-sk h40 w70" />
      <span className="cx-sk h64" />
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
            <small>Already know this? {m.precheck.questions.length} questions</small>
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
              {st === 'concept' && active ? (
                <ol className="cx-subs" aria-label="Lessons">
                  {m.concept.videos.map((v, i) => {
                    const on = i === topic
                    const seen = p.videos.includes(v.stepId)
                    return (
                      <li key={v.stepId}>
                        <button
                          className={`${on ? 'on' : ''} ${seen ? 'done' : ''}`}
                          onClick={() => {
                            close()
                            openTopic(i)
                          }}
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

/* ───────── Stage heading ───────── */

function StageHead({ d, stage, headRef }: { d: ModulePayload; stage: StageId; headRef: React.RefObject<HTMLHeadingElement | null> }) {
  const m = d.module
  const done = !!d.progress.done[stage]
  const n = m.stages.indexOf(stage) + 1
  return (
    <Rise className={`cx-shead s-${stage}`}>
      <span className="cx-stile">
        <Svg d={STAGE_ICON[stage]} />
      </span>
      <div>
        <span className="cx-kicker">
          Stage {n} of {m.stages.length} · {m.title.text}
        </span>
        <h2 id="cx-stage-h" ref={headRef} tabIndex={-1}>
          {STAGE_LABEL[stage]}
        </h2>
        <p>{STAGE_BLURB[stage]}</p>
      </div>
      <AnimatePresence>
        {done ? (
          <motion.span className="cx-done-badge" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }}>
            <Svg d={P.check} /> Completed
          </motion.span>
        ) : null}
      </AnimatePresence>
    </Rise>
  )
}

function PlainHead({ icon, kicker, title, blurb, headRef }: { icon: React.ReactNode; kicker: string; title: string; blurb: string; headRef?: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <Rise className="cx-shead">
      <span className="cx-stile">
        <Svg d={icon} />
      </span>
      <div>
        <span className="cx-kicker">{kicker}</span>
        <h2 id="cx-stage-h" ref={headRef} tabIndex={-1}>
          {title}
        </h2>
        <p>{blurb}</p>
      </div>
    </Rise>
  )
}

/* ───────── Previous / next bar ───────── */

function Footer({ d, stage, go }: { d: ModulePayload; stage: StageId; go: (st: StageId) => void }) {
  const stages = d.module.stages
  const i = stages.indexOf(stage)
  const prev = stages[i - 1]
  const next = stages[i + 1]
  const done = !!d.progress.done[stage]
  const todo = stages.find((st) => !d.progress.done[st])
  const all = !todo
  return (
    <footer className="cx-foot">
      <div className="cx-foot-in">
        {prev ? (
          <Btn className="cx-btn ghost" onClick={() => go(prev)}>
            <Svg d={P.arrowL} />
            <span>
              <small>Previous</small>
              {STAGE_LABEL[prev]}
            </span>
          </Btn>
        ) : (
          <span />
        )}
        {next ? (
          <Btn className={`cx-btn next ${done ? 'ready' : ''}`} onClick={() => go(next)}>
            <span>
              <small>Next stage</small>
              {STAGE_LABEL[next]}
            </span>
            <Svg d={P.arrowR} />
          </Btn>
        ) : all ? (
          <Btn className="cx-btn next ready" onClick={() => openView('finish')}>
            <span>
              <small>Finished</small>
              Wrap up the module
            </span>
            <Svg d={P.arrowR} />
          </Btn>
        ) : done && todo ? (
          <Btn className="cx-btn next" onClick={() => go(todo)}>
            <span>
              <small>Still to do</small>
              {STAGE_LABEL[todo]}
            </span>
            <Svg d={P.arrowR} />
          </Btn>
        ) : (
          <span className="cx-end">Pass the quiz to finish the module</span>
        )}
      </div>
    </footer>
  )
}

/* ───────── Locked: a prerequisite is not finished ───────── */

function Locked({ d }: { d: ModulePayload }) {
  const missing = d.lock?.missing ?? []
  return (
    <section id="cx-stage" className="cx-stage">
      <PlainHead icon={I.lock} kicker={d.module.title.text} title="This module opens soon" blurb="It builds on something you haven’t finished yet." />
      <Rise className="cx-card mx-locked">
        <span className="cx-label">Finish {missing.length === 1 ? 'this' : 'these'} first</span>
        <ul>
          {missing.map((x) => (
            <li key={x.id}>
              <span className="cx-itemn">
                <Svg d={I.lock} />
              </span>
              <b>{x.title}</b>
              <Link href={`/module/${x.id}`} className="cx-btn sm">
                Open <Svg d={P.arrowR} />
              </Link>
            </li>
          ))}
        </ul>
        <p className="cx-muted">Already know it? Each module that has a pre-check lets you test out of it.</p>
      </Rise>
    </section>
  )
}

/* ───────── Pre-check: test out of a module you already know ───────── */

function Precheck({ d, headRef }: { d: ModulePayload; headRef: React.RefObject<HTMLHeadingElement | null> }) {
  const s = usePlayer()
  const m = d.module
  const pc = m.precheck
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [started, setStarted] = useState(false)
  const res = s.precheckResult
  const start = () => openStage(m.stages[0])

  if (res || !pc) {
    const passed = res ? res.passed : d.state.testedOut
    const pct = res ? Math.round((res.score / res.total) * 100) : 0
    return (
      <>
        <PlainHead icon={P.target} kicker={m.title.text} title="Pre-check" blurb="One try, to find the right place for you to start." headRef={headRef} />
        <div className="cx-flow">
          <Rise className={`cx-result ${passed ? 'ok' : 'no'}`}>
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
              <span className="cx-kicker">{passed ? 'You know this already' : m.concept.videos.some((v) => v.known) ? 'Your starting point' : 'Start from the beginning'}</span>
              <h3>{passed ? 'You tested out of this module.' : res ? `You scored ${pct}%. The mark to skip is ${res.passPct}%.` : 'You have used your pre-check for this module.'}</h3>
              <p className="cx-muted">
                {passed ? 'It counts as known on your path. You can still go through it whenever you like.' : m.concept.videos.some((v) => v.known) ? 'You know part of it, so those lessons are cut down to a recap.' : 'That’s what the pre-check is for. The module will take you through it step by step.'}
              </p>
            </div>
          </Rise>
          {m.plan ? (
            <Rise className="cx-card mx-plan">
              <span className="cx-label">Your lessons</span>
              <ol>
                {m.concept.videos.map((v, i) => (
                  <li key={v.stepId} className={v.known ? 'ok' : ''}>
                    <span className="cx-itemn">{v.known ? <Svg d={P.check} /> : i + 1}</span>
                    <b>{v.title.text}</b>
                    <small>{v.known ? 'You know this: a one-minute recap' : `Full lesson, ${v.minutes} min`}</small>
                  </li>
                ))}
              </ol>
            </Rise>
          ) : null}
          <Rise className="cx-row end">
            <Btn className={passed ? 'cx-btn ghost' : 'cx-btn'} onClick={start}>
              {passed ? 'Go through it anyway' : 'Start the module'} <Svg d={P.arrowR} />
            </Btn>
            {passed && d.path?.next ? (
              <Link href={`/module/${d.path.next.id}`} className="cx-btn">
                Next: {d.path.next.title} <Svg d={P.arrowR} />
              </Link>
            ) : null}
          </Rise>
        </div>
      </>
    )
  }

  const answered = pc.questions.filter((q) => answers[q.stepId]).length
  const all = answered === pc.questions.length

  if (!started) {
    return (
      <>
        <PlainHead icon={P.target} kicker={m.title.text} title="Already know this?" blurb="Take a short pre-check. Pass it and this module counts as known." headRef={headRef} />
        <div className="cx-flow">
          <Rise className="cx-stats">
            <div>
              <b>{pc.questions.length}</b>
              <small>questions</small>
            </div>
            <div>
              <b>{pc.passPct}%</b>
              <small>to skip the module</small>
            </div>
            <div>
              <b>1</b>
              <small>try</small>
            </div>
            <div>
              <b>{m.labels.minutes} min</b>
              <small>saved if you pass</small>
            </div>
          </Rise>
          <Rise className="cx-card">
            <p>
              There’s no penalty for not passing. {m.plan ? 'Lessons you already know shrink to a one-minute recap, and you get the full version of the rest.' : 'You won’t see which answers were right, because the same ideas come back in the module.'}
            </p>
          </Rise>
          <Rise className="cx-row end">
            <Btn className="cx-btn ghost" onClick={start}>
              Skip the pre-check
            </Btn>
            <Btn onClick={() => setStarted(true)}>
              Take the pre-check <Svg d={P.arrowR} />
            </Btn>
          </Rise>
        </div>
      </>
    )
  }

  return (
    <>
      <PlainHead icon={P.target} kicker={m.title.text} title="Pre-check" blurb="Answer every question, then submit. You get one try." headRef={headRef} />
      <div className="cx-flow">
        {pc.questions.map((q, i) => (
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
              {answered} of {pc.questions.length} answered
            </b>
            <Bar value={answered} max={pc.questions.length} />
          </div>
          <Btn disabled={!all || s.busy} onClick={() => send({ type: 'precheck', answers })}>
            Submit answers <Svg d={P.arrowR} />
          </Btn>
        </Rise>
      </div>
    </>
  )
}

/* ───────── Wrap-up: after the last stage ───────── */

function Finish({ d, headRef, exit }: { d: ModulePayload; headRef: React.RefObject<HTMLHeadingElement | null>; exit: PlayerExit }) {
  const m = d.module
  const best = d.progress.quiz.reduce((b, a) => Math.max(b, Math.round((a.score / a.total) * 100)), 0)
  // the quiz can be passed before the other stages; the module is finished only when all of them are
  const left = d.state.completedAt ? [] : m.stages.filter((st) => !d.progress.done[st])
  const done = !left.length
  const sector = d.edition?.sector ?? 'general'
  useEffect(() => {
    const t = setTimeout(() => orbi.say(done ? 'Module finished. Nicely done.' : 'Quiz passed. A few stages are still open.', 'happy', true), 500)
    return () => clearTimeout(t)
  }, [done])
  return (
    <>
      <PlainHead icon={I.flag} kicker={m.title.text} title={done ? 'Module finished' : 'Almost there'} blurb={done ? 'Here’s what you did, and where to go next.' : `You passed the quiz. To finish the module, complete: ${left.map((st) => STAGE_LABEL[st]).join(', ')}.`} headRef={headRef} />
      <div className="cx-flow">
        <Rise className="cx-stats">
          <div>
            <b>{done ? m.stages.length : `${m.stages.length - left.length} of ${m.stages.length}`}</b>
            <small>stages finished</small>
          </div>
          <div>
            <b>{best}%</b>
            <small>best quiz score</small>
          </div>
          <div>
            <b>{d.progress.quiz.length}</b>
            <small>{d.progress.quiz.length === 1 ? 'quiz try' : 'quiz tries'}</small>
          </div>
          <div>
            <b>{m.labels.teaches.length}</b>
            <small>{m.labels.teaches.length === 1 ? 'skill practised' : 'skills practised'}</small>
          </div>
        </Rise>
        {m.labels.teaches.length ? (
          <Rise className="cx-card">
            <span className="cx-label">Skills you practised</span>
            <ul className="mx-tags">
              {m.labels.teaches.map((t) => (
                <li key={t} className="cx-chip">
                  {t}
                </li>
              ))}
            </ul>
          </Rise>
        ) : null}
        {done ? (
          <Fragment key={sector}>
            <Transfer m={m} d={d} />
            <OwnWorkTask m={m} d={d} />
          </Fragment>
        ) : null}
        {m.sources.length ? (
          <Rise className="cx-card mx-sources">
            <span className="cx-label">Go further: the sources behind this module</span>
            <ul>
              {m.sources.map((x) => (
                <li key={x.url}>
                  <a href={x.url} target="_blank" rel="noopener noreferrer">
                    {x.title} <Svg d={I.external} />
                  </a>
                </li>
              ))}
            </ul>
          </Rise>
        ) : null}
        {!done ? (
          <Rise className="cx-row end">
            <Btn onClick={() => openStage(left[0])}>
              Go to {STAGE_LABEL[left[0]]} <Svg d={P.arrowR} />
            </Btn>
          </Rise>
        ) : null}
        {done && d.prefs.spacedReview && !d.preview ? (
          <Rise className="cx-question">
            <Svg d={I.calendar} />
            <div>
              <span className="cx-label">Keep it</span>
              <p className="cx-qtext">Short reviews come up 1, 3 and 7 days from now. They take a few minutes and aren’t scored.</p>
            </div>
          </Rise>
        ) : null}
        <Rise className="cx-row end">
          {m.cheatSheet.length ? (
            <Btn className="cx-btn ghost" onClick={() => toggleSheet(true)}>
              <Svg d={I.sheet} /> Cheat sheet
            </Btn>
          ) : null}
          {d.path?.next ? (
            <Link href={`/module/${d.path.next.id}`} className="cx-btn">
              Next: {d.path.next.title} <Svg d={P.arrowR} />
            </Link>
          ) : (
            <Link href={exit.href} className="cx-btn">
              Back to {exit.label} <Svg d={P.arrowR} />
            </Link>
          )}
        </Rise>
      </div>
    </>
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

/* ───────── Player settings: the learning-style switches ───────── */

function Settings({ prefs, close }: { prefs: PlayerPrefs; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const { music } = useAudio()
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.closest('.mx-pop-wrap')?.contains(e.target as Node)) close()
    }
    addEventListener('pointerdown', onDown)
    ref.current?.focus({ preventScroll: true })
    return () => removeEventListener('pointerdown', onDown)
  }, [close])
  return (
    <motion.div ref={ref} tabIndex={-1} className="mx-pop" role="dialog" aria-label="Player settings" variants={pop} initial="hidden" animate="show" exit="hidden">
      {/* on a small screen these two live here, so the bar has room for the rest */}
      <div className="mx-phone">
        <button type="button" className="cx-btn ghost sm" aria-pressed={music} onClick={() => setMusic(!music)}>
          <Svg d={I.music} /> {music ? 'Focus music off' : 'Focus music'}
        </button>
        <button type="button" className="cx-btn ghost sm" onClick={toggleTheme}>
          <Svg d={P.moon} /> Light or dark
        </button>
      </div>
      <span className="cx-kicker">How you learn</span>
      <p className="cx-muted">These start from your learning-style answers. Change them any time.</p>
      {(Object.keys(PREF_LABEL) as (keyof PlayerPrefs)[]).map((k) => (
        <label key={k} className="mx-switch">
          <span>
            <b>{PREF_LABEL[k][0]}</b>
            <small>{PREF_LABEL[k][1]}</small>
          </span>
          <input type="checkbox" role="switch" checked={prefs[k]} onChange={(e) => setPref(k, e.target.checked)} />
          <i aria-hidden="true" />
        </label>
      ))}
    </motion.div>
  )
}
