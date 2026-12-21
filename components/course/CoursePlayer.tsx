'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, type Variants } from 'motion/react'
import { toggleTheme } from '@/lib/theme'
import Orbi from '@/components/Orbi'
import { orbi } from '@/lib/orbi'
import { FINAL_KEY, clearQuizResult, loadCourse, openModule, openSection, openStage, openTopic, resetCourse, send, useCourse } from '@/lib/course/client'
import { courseStats, modOf } from '@/lib/course/rules'
import { SECTION_BLURB, SECTION_LABEL, STAGES, STAGE_BLURB, STAGE_LABEL, type CoursePayload, type SectionId, type PracticeResult, type PublicItem, type PublicModule, type Slot, type StageId } from '@/lib/course/types'

/* ───────── Six-stage course player (/course/[courseId]) ─────────
   Sidebar: the course, its modules and the open module's six stages.
   After the modules: a capstone project and a final assessment.
   Main: the current stage or section and a sticky
   previous / next bar. Every stage is open; progress is saved by the server,
   so a learner can close the tab and continue where they stopped. */

/* ───────── Icons (one stroke family, 24px grid) ───────── */

const P = {
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrowR: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowL: <path d="M19 12H5M11 6l-6 6 6 6" />,
  back: <path d="M15 18l-6-6 6-6" />,
  chevron: <path d="M9 6l6 6-6 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h10" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  sidebar: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M9.5 4.5v15" />
    </>
  ),
  play: <path d="M9 6.5v11l9-5.5z" />,
  hint: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z" />
    </>
  ),
  quote: <path d="M7 17c-2 0-3-1.6-3-4 0-3 2-5.5 5-6.5M17 17c-2 0-3-1.6-3-4 0-3 2-5.5 5-6.5" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  reset: <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
}

const STAGE_ICON: Record<StageId, React.ReactNode> = {
  hook: <path d="M12 3c.5 3-2.5 4.5-2.5 8a2.5 2.5 0 0 0 5 0c0-1-.4-1.8-1-2.5 2.5.8 4.5 3.3 4.5 6A6 6 0 0 1 6 14.5C6 9.5 10 7.5 12 3z" />,
  concept: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M10.5 9.5v5l4-2.5z" />
    </>
  ),
  worked: (
    <>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4 5.5l1-.5v3M4 11.5h2l-2 2.5h2M4 17h1.5a1 1 0 0 1 0 2H4" />
    </>
  ),
  practice: (
    <>
      <path d="M14.5 5.5l4 4L8 20H4v-4z" />
      <path d="M12.5 7.5l4 4" />
    </>
  ),
  scenario: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>
  ),
  quiz: (
    <>
      <path d="M12 3l2.2 1.6 2.7-.1.8 2.6 2.2 1.6-.9 2.6.9 2.6-2.2 1.6-.8 2.6-2.7-.1L12 21l-2.2-1.6-2.7.1-.8-2.6-2.2-1.6.9-2.6-.9-2.6 2.2-1.6.8-2.6 2.7.1z" />
      <path d="M8.8 12.2l2.2 2.2 4.2-4.4" />
    </>
  ),
}

const SECTION_ICON: Record<SectionId, React.ReactNode> = {
  capstone: (
    <>
      <path d="M5 21V4" />
      <path d="M5 4h11l-2 4 2 4H5" />
    </>
  ),
  final: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
      <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4" />
    </>
  ),
}

const Svg = ({ d, className }: { d: React.ReactNode; className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)

/* ───────── Orbi, the platform mascot, guides each stage ─────────
   Lines are static (no learner text), so they are safe for orbi.say's innerHTML. */

const ORBI_LINE: Record<StageId, (m: PublicModule) => string> = {
  hook: () => 'Start with the problem. Think about how you’d handle it before you read on.',
  concept: (m) => `This module has ${m.concept.videos.length} subtopic${m.concept.videos.length === 1 ? '' : 's'}. Open each one, watch its lesson, then mark it reviewed.`,
  worked: () => 'Reveal one step at a time. Try to guess the next move before you open it.',
  practice: () => 'Stuck? Ask me for a hint. After two tries you can see the answer.',
  scenario: () => 'You get one choice here, so pick what you’d really do. Then read the debrief.',
  quiz: (m) => `You need ${m.quiz.passPct}% to pass. Anything you miss points you to what to review.`,
}

const ORBI_SECTION: Record<SectionId, string> = {
  capstone: 'This is where it all comes together. Read the brief first, then work through one milestone per module.',
  final: 'Questions from across the whole course. Answer every one, then submit when you’re ready.',
}

/* ───────── Motion ───────── */

const SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 } as const

const stageV: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 32 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.05, delayChildren: 0.04 } },
  exit: (dir: number) => ({ opacity: 0, x: dir * -24, transition: { duration: 0.16, ease: [0.4, 0, 1, 1] } }),
}

const rise: Variants = {
  enter: { opacity: 0, y: 14 },
  center: { opacity: 1, y: 0, transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] } },
}

const pop: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.98 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] } },
}

/** A block that rises in with the stage. */
const Rise = ({ className, children }: { className?: string; children: React.ReactNode }) => (
  <motion.div className={className} variants={rise}>
    {children}
  </motion.div>
)

const Btn = ({ className = 'cx-btn', ...p }: React.ComponentProps<typeof motion.button>) => (
  <motion.button className={className} whileTap={{ scale: 0.97 }} transition={SPRING} {...p} />
)

/** Text that may still be a placeholder: placeholders are styled and labelled as such. */
function T({ s, as: As = 'p', className = '' }: { s: Slot; as?: 'p' | 'span' | 'h3' | 'h2'; className?: string }) {
  return (
    <As className={`${className} ${s.placeholder ? 'cx-ph' : ''}`.trim()}>
      {s.placeholder ? <span className="cx-phtag">Placeholder</span> : null}
      {s.text}
    </As>
  )
}

/** Circular progress, animated from empty. */
function Ring({ pct, size = 56, stroke = 5, label }: { pct: number; size?: number; stroke?: number; label?: React.ReactNode }) {
  const r = (size - stroke) / 2
  return (
    <span className="cx-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} className="cx-ring-track" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="cx-ring-fill"
          strokeWidth={stroke}
          initial={{ pathLength: 0 }}
          animate={{ pathLength: Math.max(0.001, pct / 100) }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className="cx-ring-label">{label ?? `${pct}%`}</span>
    </span>
  )
}

/** Thin linear progress bar. */
const Bar = ({ value, max }: { value: number; max: number }) => (
  <span className="cx-bar" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
    <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: max ? value / max : 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
  </span>
)

/* ───────── Player shell ───────── */

export default function CoursePlayer({ courseId }: { courseId: string }) {
  const s = useCourse()
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const mainRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)
  const firstView = useRef(true)

  useEffect(() => {
    document.body.dataset.step = 'course'
    void loadCourse(courseId)
    return () => {
      delete document.body.dataset.step
    }
  }, [courseId])

  // a new stage starts at the top, with focus on its heading for screen readers
  const viewKey = s.section === 'module' ? `${s.moduleId}-${s.stage}` : s.section
  useEffect(() => {
    if (!s.moduleId) return
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
    if (firstView.current) {
      firstView.current = false
      return
    }
    const t = setTimeout(() => headRef.current?.focus({ preventScroll: true }), 220)
    return () => clearTimeout(t)
  }, [viewKey, s.moduleId])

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

  // a short tip from Orbi each time a stage opens
  const tipFor = s.data?.course.modules.find((m) => m.id === s.moduleId)
  useEffect(() => {
    if (!tipFor) return
    const line = s.section === 'module' ? ORBI_LINE[s.stage](tipFor) : ORBI_SECTION[s.section]
    const t = setTimeout(() => orbi.say(line, 'idle', true), 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewKey, !!tipFor])

  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [drawer])

  const d = s.data
  const stats = d ? courseStats(d.course, d.progress) : null
  const mod = d?.course.modules.find((m) => m.id === s.moduleId) ?? null
  const go = (m: string, st: StageId) => {
    setDrawer(false)
    openStage(m, st)
  }
  const goTopic = (m: string, i: number) => {
    setDrawer(false)
    if (s.section === 'module' && s.moduleId === m && s.stage === 'concept') openTopic(i)
    else openStage(m, 'concept', i)
  }
  const goSection = (sec: SectionId) => {
    setDrawer(false)
    openSection(sec)
  }
  const where: Where = s.section === 'module' ? { kind: 'stage', m: s.moduleId ?? '', st: s.stage } : { kind: s.section }

  return (
    <MotionConfig reducedMotion="user">
      <div data-stage={s.section === 'module' ? s.stage : s.section} className={`cx ${collapsed ? 'collapsed' : ''} ${drawer ? 'drawer' : ''}`}>
        <a href="#cx-stage" className="cx-skip">Skip to the lesson</a>

        <aside className="cx-side" aria-label="Course navigation">
          <div className="cx-side-top">
            <Link href="/" className="cx-home" aria-label="Back to your Nebula KnowLab dashboard">
              <Svg d={P.back} />
              <span className="logo" aria-hidden="true" />
              <span>Nebula KnowLab</span>
            </Link>
            <button className="cx-icon cx-only-m" aria-label="Close the course menu" onClick={() => setDrawer(false)}>
              <Svg d={P.close} />
            </button>
          </div>

          {d && stats ? (
            <>
              <div className="cx-course">
                <Ring pct={stats.pct} />
                <div>
                  <span className="cx-kicker">Your course</span>
                  <h1>{d.course.title}</h1>
                  <small>
                    {stats.passed} of {d.course.modules.length} module quizzes passed
                  </small>
                </div>
              </div>
              <Outline d={d} where={where} go={go} goSection={goSection} topic={s.topic} goTopic={goTopic} />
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
          {drawer ? (
            <motion.div className="cx-scrim" onClick={() => setDrawer(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} />
          ) : null}
        </AnimatePresence>

        <div className="cx-main" ref={mainRef}>
          <header className="cx-top">
            <button className="cx-icon cx-only-m" aria-label="Open the course menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
              <Svg d={P.menu} />
            </button>
            <button className="cx-icon cx-only-d" aria-label={collapsed ? 'Show the course outline' : 'Hide the course outline'} aria-pressed={collapsed} onClick={() => setCollapsed((c) => !c)}>
              <Svg d={P.sidebar} />
            </button>
            {d && mod ? (
              <nav className="cx-crumbs" aria-label="You are here">
                <span>{s.section === 'module' ? `Module ${mod.index + 1}` : 'Finish the course'}</span>
                <Svg d={P.chevron} />
                <b>{s.section === 'module' ? STAGE_LABEL[s.stage] : SECTION_LABEL[s.section]}</b>
              </nav>
            ) : (
              <span />
            )}
            <div className="cx-top-r">
              {d?.course.template ? (
                <span className="cx-draft" title="Slots tagged Placeholder show where each stage’s content goes and what it should contain.">
                  <i /> Draft content
                </span>
              ) : null}
              {stats ? <span className="cx-pct cx-only-m">{stats.pct}%</span> : null}
              <button className="cx-icon" aria-label="Toggle light and dark theme" onClick={toggleTheme}>
                <Svg d={P.moon} className="i-moon" />
                <Svg d={P.sun} className="i-sun" />
              </button>
            </div>
          </header>

          {s.status === 'loading' && !d ? <LoadingView /> : null}
          {s.status === 'error' ? (
            <div className="cx-error" role="alert">
              <h2>The course didn’t load</h2>
              <p>{s.error}</p>
              <Btn onClick={() => loadCourse(courseId)}>Try again</Btn>
            </div>
          ) : null}

          {d && mod ? (
            <>
              <div className="cx-content">
                <AnimatePresence mode="wait" custom={s.dir} initial={false}>
                  <motion.section
                    key={viewKey}
                    id="cx-stage"
                    className="cx-stage"
                    aria-labelledby="cx-stage-h"
                    custom={s.dir}
                    variants={stageV}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    {s.section === 'capstone' ? (
                      <>
                        <SectionHead section="capstone" headRef={headRef} />
                        <Capstone d={d} />
                      </>
                    ) : s.section === 'final' ? (
                      <>
                        <SectionHead section="final" headRef={headRef} />
                        <FinalAssessment d={d} />
                      </>
                    ) : (
                      <>
                        <StageHead d={d} m={mod} stage={s.stage} headRef={headRef} />
                        {s.stage === 'hook' ? <Hook m={mod} d={d} /> : null}
                        {s.stage === 'concept' ? <Concept m={mod} d={d} /> : null}
                        {s.stage === 'worked' ? <Worked m={mod} d={d} /> : null}
                        {s.stage === 'practice' ? <Practice m={mod} d={d} /> : null}
                        {s.stage === 'scenario' ? <Scenario m={mod} d={d} /> : null}
                        {s.stage === 'quiz' ? <Quiz m={mod} d={d} /> : null}
                      </>
                    )}
                  </motion.section>
                </AnimatePresence>
                <AnimatePresence>
                  {s.notice ? (
                    <motion.p
                      key={s.notice.text}
                      className={`cx-notice ${s.notice.kind}`}
                      role={s.notice.kind === 'error' ? 'alert' : 'status'}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      {s.notice.text}
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </div>
              <Footer d={d} where={where} go={go} goSection={goSection} />
            </>
          ) : null}
        </div>
      </div>
      <Orbi />
    </MotionConfig>
  )
}

function LoadingView() {
  return (
    <div className="cx-content cx-loading" aria-busy="true" aria-label="Loading your course">
      <span className="cx-sk w30" />
      <span className="cx-sk h40 w70" />
      <span className="cx-sk h64" />
      <span className="cx-sk h240" />
    </div>
  )
}

/* ───────── Sidebar outline ───────── */

type Where = { kind: 'stage'; m: string; st: StageId } | { kind: SectionId }
type Nav = { go: (m: string, st: StageId) => void; goSection: (s: SectionId) => void }

function Outline({ d, where, go, goSection, topic, goTopic }: { d: CoursePayload; where: Where; topic: number; goTopic: (m: string, i: number) => void } & Nav) {
  const current = where.kind === 'stage' ? where.m : null
  const stage = where.kind === 'stage' ? where.st : null
  const [confirm, setConfirm] = useState(false)
  return (
    <nav className="cx-outline" aria-label="Modules">
      <ol>
        {d.course.modules.map((m) => {
          const mp = modOf(d.progress, m.id)
          const on = m.id === current
          return (
            <li key={m.id} className={on ? 'on' : ''}>
              <button className="cx-mod" onClick={() => (on ? undefined : openModule(m.id))} aria-current={on ? 'true' : undefined} aria-expanded={on}>
                <span className="cx-modn">{String(m.index + 1).padStart(2, '0')}</span>
                <span className="cx-modt">
                  <b>{m.title.text}</b>
                </span>
              </button>
              <AnimatePresence initial={false}>
                {on ? (
                  <motion.ol
                    className="cx-stages"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {STAGES.map((st) => {
                      const active = st === stage
                      return (
                        <li key={st}>
                          <button onClick={() => go(m.id, st)} className={`${active ? 'on' : ''} ${mp.done[st] ? 'done' : ''}`} aria-current={active ? 'step' : undefined}>
                            {active ? <motion.span layoutId="cx-side-active" className="cx-side-active" transition={SPRING} /> : null}
                            <span className="cx-sico">
                              <Svg d={STAGE_ICON[st]} />
                            </span>
                            <span className="cx-sl">{STAGE_LABEL[st]}</span>
                            {mp.done[st] ? (
                              <span className="cx-sdone">
                                <Svg d={P.check} />
                                <span className="sr-only">done</span>
                              </span>
                            ) : null}
                          </button>
                          {st === 'concept' && active ? (
                            <ol className="cx-subs" aria-label="Subtopics">
                              {m.concept.videos.map((v, i) => {
                                const on = i === topic
                                const seen = mp.videos.includes(v.stepId)
                                return (
                                  <li key={v.stepId}>
                                    <button className={`${on ? 'on' : ''} ${seen ? 'done' : ''}`} onClick={() => goTopic(m.id, i)} aria-current={on ? 'true' : undefined}>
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
                  </motion.ol>
                ) : null}
              </AnimatePresence>
            </li>
          )
        })}
      </ol>
      <div className="cx-finish">
        <span className="cx-kicker">Finish the course</span>
        <ol>
          {(['capstone', 'final'] as const).map((sec) => {
            const on = where.kind === sec
            return (
              <li key={sec}>
                <button className={`cx-fin ${on ? 'on' : ''}`} onClick={() => goSection(sec)} aria-current={on ? 'true' : undefined}>
                  <span className="cx-fico">
                    <Svg d={SECTION_ICON[sec]} />
                  </span>
                  <span className="cx-modt">
                    <b>{SECTION_LABEL[sec]}</b>
                    <small>{sec === 'capstone' ? `${d.course.capstone.milestones.length} milestones · ${d.course.capstone.estimate}` : `${d.course.final.questions.length} questions · pass mark ${d.course.final.passPct}%`}</small>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <div className="cx-reset">
        <AnimatePresence mode="wait" initial={false}>
          {confirm ? (
            <motion.div key="c" className="cx-confirm" variants={pop} initial="hidden" animate="show" exit="hidden">
              <span>Clear all progress in this course?</span>
              <div>
                <button
                  className="cx-link danger"
                  onClick={() => {
                    setConfirm(false)
                    void resetCourse()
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
              <Svg d={P.reset} /> Start this course over
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}

/* ───────── Stage and section headings ───────── */

function StageHead({ d, m, stage, headRef }: { d: CoursePayload; m: PublicModule; stage: StageId; headRef: React.RefObject<HTMLHeadingElement | null> }) {
  const done = !!modOf(d.progress, m.id).done[stage]
  return (
    <Rise className={`cx-shead s-${stage}`}>
      <span className="cx-stile">
        <Svg d={STAGE_ICON[stage]} />
      </span>
      <div>
        <span className="cx-kicker">
          Module {m.index + 1} · {m.title.text}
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

function SectionHead({ section, headRef }: { section: SectionId; headRef: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <Rise className={`cx-shead s-${section}`}>
      <span className="cx-stile">
        <Svg d={SECTION_ICON[section]} />
      </span>
      <div>
        <span className="cx-kicker">Finish the course</span>
        <h2 id="cx-stage-h" ref={headRef} tabIndex={-1}>
          {SECTION_LABEL[section]}
        </h2>
        <p>{SECTION_BLURB[section]}</p>
      </div>
    </Rise>
  )
}

/* ───────── Previous / next bar ───────── */

function Footer({ d, where, go, goSection }: { d: CoursePayload; where: Where } & Nav) {
  type Stop = { kind: 'stage'; m: PublicModule; st: StageId } | { kind: SectionId }
  const flat: Stop[] = [...d.course.modules.flatMap((m) => STAGES.map((st) => ({ kind: 'stage' as const, m, st }))), { kind: 'capstone' }, { kind: 'final' }]
  const same = (x: Stop) => (x.kind === 'stage' ? where.kind === 'stage' && x.m.id === where.m && x.st === where.st : x.kind === where.kind)
  const i = flat.findIndex(same)
  const prev = flat[i - 1]
  const next = flat[i + 1]
  const cur = flat[i]
  const done = cur?.kind === 'stage' && !!modOf(d.progress, cur.m.id).done[cur.st]
  const open = (x: Stop) => (x.kind === 'stage' ? go(x.m.id, x.st) : goSection(x.kind))
  const label = (x: Stop) =>
    x.kind !== 'stage'
      ? SECTION_LABEL[x.kind]
      : cur?.kind === 'stage'
        ? cur.m.id === x.m.id
          ? STAGE_LABEL[x.st]
          : `Module ${x.m.index + 1}: ${x.m.title.text}`
        : `Module ${x.m.index + 1}: ${STAGE_LABEL[x.st]}`
  const kicker = (x: Stop) => (x.kind !== 'stage' ? 'Next' : cur?.kind === 'stage' && cur.m.id === x.m.id ? 'Next stage' : 'Next module')
  return (
    <footer className="cx-foot">
      <div className="cx-foot-in">
        {prev ? (
          <Btn className="cx-btn ghost" onClick={() => open(prev)}>
            <Svg d={P.arrowL} />
            <span>
              <small>Previous</small>
              {label(prev)}
            </span>
          </Btn>
        ) : (
          <span />
        )}
        {next ? (
          <Btn className={`cx-btn next ${done ? 'ready' : ''}`} onClick={() => open(next)}>
            <span>
              <small>{kicker(next)}</small>
              {label(next)}
            </span>
            <Svg d={P.arrowR} />
          </Btn>
        ) : (
          <span className="cx-end">
            <Svg d={P.check} /> End of the course
          </span>
        )}
      </div>
    </footer>
  )
}

/* ───────── Stage 1: problem hook ───────── */

function Hook({ m, d }: { m: PublicModule; d: CoursePayload }) {
  const done = !!modOf(d.progress, m.id).done.hook
  const busy = useCourse().busy
  return (
    <div className="cx-flow">
      <Rise className="cx-story">
        <Svg d={P.quote} className="cx-quote" />
        <span className="cx-label">The situation</span>
        <T s={m.hook.scenario} className="cx-lead" />
      </Rise>
      <Rise className="cx-question">
        <Svg d={P.target} />
        <div>
          <span className="cx-label">The question this module answers</span>
          <T s={m.hook.question} className="cx-qtext" />
        </div>
      </Rise>
      <Rise className="cx-row">
        <p className="cx-meta">
          <span className="cx-label">Sets up</span> <T s={m.hook.objective} as="span" />
        </p>
        {!done ? (
          <Btn disabled={busy} onClick={() => send({ type: 'complete', moduleId: m.id, stage: 'hook' })}>
            I’m ready, start the module <Svg d={P.arrowR} />
          </Btn>
        ) : null}
      </Rise>
    </div>
  )
}

/* ───────── Stage 2: concept videos (player + playlist) ───────── */

function Concept({ m, d }: { m: PublicModule; d: CoursePayload }) {
  const mp = modOf(d.progress, m.id)
  const { busy, topic } = useCourse()
  const vids = m.concept.videos
  const sel = Math.min(topic, vids.length - 1)
  const mark = async (i: number) => {
    const r = await send({ type: 'video', moduleId: m.id, videoId: vids[i].stepId })
    if (r && i < vids.length - 1 && !mp.videos.includes(vids[i + 1].stepId)) openTopic(i + 1)
  }
  return (
    <motion.ol className="cx-topics" variants={{ center: { transition: { staggerChildren: 0.05 } } }}>
      {vids.map((v, i) => {
        const on = i === sel
        const seen = mp.videos.includes(v.stepId)
        return (
          <motion.li key={v.stepId} variants={rise} className={`cx-topic ${on ? 'on' : ''} ${seen ? 'done' : ''}`}>
            <button className="cx-tophead" onClick={() => openTopic(on ? -1 : i)} aria-expanded={on}>
              <span className="cx-topn">{seen ? <Svg d={P.check} /> : String(i + 1).padStart(2, '0')}</span>
              <span className="cx-topt">
                <span className="cx-kicker">
                  Subtopic {i + 1}
                  {v.code ? ` · ${v.code}` : ''}
                  {v.duration ? ` · ${v.duration}` : ''}
                </span>
                <T s={v.title} as="h3" />
                <T s={v.goal} as="span" className="cx-muted cx-topsum" />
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
                    <div className="cx-screen">
                      {v.src ? (
                        <video src={v.src} controls preload="metadata" onEnded={() => !seen && mark(i)} />
                      ) : (
                        <div className="cx-poster" aria-label="Lesson video coming soon">
                          <span className="cx-playbtn">
                            <Svg d={P.play} />
                          </span>
                          <b>Lesson video coming soon</b>
                          <small>{v.title.placeholder ? `Subtopic ${i + 1}` : v.title.text}</small>
                        </div>
                      )}
                    </div>
                    {v.concepts.length ? (
                      <div className="cx-concepts">
                        <span className="cx-label">Key concepts</span>
                        <ul>
                          {v.concepts.map((c, j) => (
                            <li key={j} className={`cx-chip ${c.placeholder ? 'ph' : ''}`}>
                              {c.text}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <details className="cx-transcript">
                      <summary>
                        <Svg d={P.chevron} /> Script and transcript
                      </summary>
                      <T s={v.script} />
                    </details>
                    <div className="cx-row end">
                      {seen ? (
                        <span className="cx-okpill">
                          <Svg d={P.check} /> Reviewed
                        </span>
                      ) : (
                        <Btn disabled={busy} onClick={() => mark(i)}>
                          {v.src ? 'Mark as watched' : 'Mark as reviewed'}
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
}

/* ───────── Stage 3: worked example (step timeline) ───────── */

function Worked({ m, d }: { m: PublicModule; d: CoursePayload }) {
  const mp = modOf(d.progress, m.id)
  const busy = useCourse().busy
  const shown = mp.workedRevealed
  const total = m.worked.steps.length
  const all = shown >= total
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
            return (
              <li key={st.stepId} className={open ? 'open' : i === shown ? 'next' : 'later'}>
                <span className="cx-tnode">{open ? i + 1 : <Svg d={P.chevron} />}</span>
                {open ? (
                  <motion.div className="cx-tbody" variants={pop} initial="hidden" animate="show">
                    <span className="cx-kicker">Step {i + 1}</span>
                    <T s={st.title} as="h3" />
                    <T s={st.body} />
                  </motion.div>
                ) : i === shown ? (
                  <div className="cx-tbody cx-tnext">
                    <Btn className="cx-btn ghost" disabled={busy} onClick={() => send({ type: 'worked-step', moduleId: m.id })}>
                      Reveal step {i + 1} of {total}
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
        {all ? (
          <motion.div className="cx-pair" variants={pop} initial="hidden" animate="show">
            <div className="cx-card cx-take">
              <span className="cx-label">Key takeaway</span>
              <T s={m.worked.takeaway} />
            </div>
            <div className="cx-card">
              <span className="cx-label">Your turn</span>
              <T s={m.worked.yourTurn} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {all && !mp.done.worked ? (
        <div className="cx-row end">
          <Btn disabled={busy} onClick={() => send({ type: 'complete', moduleId: m.id, stage: 'worked' })}>
            I’ve followed the example <Svg d={P.check} />
          </Btn>
        </div>
      ) : null}
    </div>
  )
}

/* ───────── Stage 4: guided practice ───────── */

function Practice({ m, d }: { m: PublicModule; d: CoursePayload }) {
  const mp = modOf(d.progress, m.id)
  const finished = m.practice.items.filter((it) => mp.practice[it.stepId]?.correct || mp.practice[it.stepId]?.revealed).length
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
        <Rise key={it.stepId}>
          <PracticeItem m={m} d={d} it={it} n={i + 1} />
        </Rise>
      ))}
    </div>
  )
}

function Options({ name, item, pick, setPick, disabled, state }: { name: string; item: PublicItem; pick: string | null; setPick: (id: string) => void; disabled: boolean; state?: (id: string) => string }) {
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

function PracticeItem({ m, d, it, n }: { m: PublicModule; d: CoursePayload; it: PublicItem; n: number }) {
  const busy = useCourse().busy
  const st = modOf(d.progress, m.id).practice[it.stepId]
  const rv = d.reveals[m.id]
  const [lastTry, setLastTry] = useState<PracticeResult | null>(null)
  // finished items get their feedback from the server on every load; a wrong try's feedback is kept here
  const res = rv?.practice[it.stepId] ?? lastTry
  const hints = rv?.hints[it.stepId] ?? []
  const finished = !!(st?.correct || st?.revealed)
  const [pick, setPick] = useState<string | null>(null)
  const [triedPick, setTriedPick] = useState<string | null>(null)
  const check = async () => {
    if (!pick) return
    setTriedPick(pick)
    const r = await send({ type: 'practice', moduleId: m.id, itemId: it.stepId, optionId: pick })
    if (!r) return
    const res = r.reveals[m.id]?.practice[it.stepId] ?? null
    setLastTry(res)
    if (res?.correct) orbi.say('That’s right. Nicely done.', 'happy', true)
    else orbi.say('Not quite. Read the feedback, or ask me for a hint.', 'think', true)
  }
  const shownPick = finished ? (res?.answerId ?? pick) : pick
  return (
    <fieldset className={`cx-item ${finished ? 'finished' : ''}`}>
      <legend>
        <span className="cx-itemn">{finished ? <Svg d={P.check} /> : n}</span>
        <span>
          <span className="cx-kicker">Task {n}</span>
          <T s={it.prompt} as="span" className="cx-prompt" />
        </span>
      </legend>
      <Options
        name={it.stepId}
        item={it}
        pick={shownPick}
        setPick={setPick}
        disabled={finished || busy}
        state={(id) => (res?.answerId === id ? 'right' : !finished && triedPick === id && res && !res.correct ? 'wrong' : '')}
      />
      <AnimatePresence mode="wait">
        {res && (finished || triedPick) ? (
          <motion.div
            key={`${res.correct}-${st?.revealed}-${triedPick}`}
            className={`cx-fb ${res.correct ? 'ok' : st?.revealed ? 'shown' : 'no'}`}
            variants={pop}
            initial="hidden"
            animate="show"
            exit="hidden"
            role="status"
          >
            <b>{res.correct ? 'Correct.' : st?.revealed ? 'Here’s the answer.' : 'Not quite.'}</b> <T s={res.feedback} as="span" />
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
          <Btn className="cx-btn sm" disabled={!pick || busy || pick === triedPick} onClick={check}>
            Check answer
          </Btn>
          {hints.length < it.hintCount ? (
            <button className="cx-link" disabled={busy} onClick={() => send({ type: 'hint', moduleId: m.id, itemId: it.stepId })}>
              <Svg d={P.hint} /> {hints.length ? 'Another hint' : 'Show a hint'}
            </button>
          ) : null}
          {(st?.tries ?? 0) >= 2 ? (
            <button className="cx-link" disabled={busy} onClick={() => send({ type: 'reveal', moduleId: m.id, itemId: it.stepId })}>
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

function Scenario({ m, d }: { m: PublicModule; d: CoursePayload }) {
  const mp = modOf(d.progress, m.id)
  const busy = useCourse().busy
  const r = d.reveals[m.id]?.scenario ?? null
  return (
    <div className="cx-flow">
      <Rise className="cx-story">
        <span className="cx-label">Scenario</span>
        <T s={m.scenario.title} as="h3" className="cx-scentitle" />
        <T s={m.scenario.context} className="cx-lead" />
      </Rise>
      <Rise className="cx-question">
        <Svg d={STAGE_ICON.scenario} />
        <div>
          <span className="cx-label">Your decision</span>
          <T s={m.scenario.decision} className="cx-qtext" />
        </div>
      </Rise>
      <Rise className="cx-choices">
        {m.scenario.options.map((o, i) => (
          <Btn
            key={o.id}
            className={`cx-choice ${r?.choice === o.id ? 'on' : ''} ${r && r.choice !== o.id ? 'dim' : ''}`}
            disabled={!!r || busy}
            onClick={() => send({ type: 'scenario', moduleId: m.id, optionId: o.id })}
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
                <Btn disabled={busy} onClick={() => send({ type: 'complete', moduleId: m.id, stage: 'scenario' })}>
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

function Quiz({ m, d }: { m: PublicModule; d: CoursePayload }) {
  const s = useCourse()
  const mp = modOf(d.progress, m.id)
  const fresh = s.quizResult[m.id]
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const passed = !!mp.done.quiz
  const attempts = mp.quiz.length
  const best = mp.quiz.reduce((b, a) => Math.max(b, Math.round((a.score / a.total) * 100)), 0)
  const answered = m.quiz.questions.filter((q) => answers[q.stepId]).length
  const all = answered === m.quiz.questions.length

  const submit = async () => {
    const r = await send({ type: 'quiz', moduleId: m.id, answers })
    if (!r) return
    setAnswers({})
    if (r.quiz?.passed) orbi.say('You passed this module’s quiz. Well done.', 'happy', true)
    else if (r.quiz) orbi.say('Not this time. Look at what you missed, then try the new set of questions.', 'think', true)
  }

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
                <b>{it.correct ? 'Correct' : `Review: ${it.review ?? 'this module'}`}</b>
              </li>
            ))}
          </ol>
        </Rise>
        <Rise className="cx-row end">
          {!fresh.passed ? (
            <Btn onClick={() => clearQuizResult(m.id)}>
              Try again with new questions <Svg d={P.reset} />
            </Btn>
          ) : (
            <Btn className="cx-btn ghost" onClick={() => clearQuizResult(m.id)}>
              Back to the quiz
            </Btn>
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

/* ───────── After the modules: capstone project ───────── */

function Capstone({ d }: { d: CoursePayload }) {
  const c = d.course.capstone
  const modTitle = (id: string) => d.course.modules.find((m) => m.id === id)
  return (
    <div className="cx-flow">
      <Rise className="cx-story cx-cap-brief">
        <span className="cx-label">The brief</span>
        <T s={c.title} as="h3" className="cx-scentitle" />
        <T s={c.summary} className="cx-lead" />
        <div className="cx-cap-scen">
          <T s={c.scenario} />
        </div>
      </Rise>

      <Rise className="cx-stats">
        <div>
          <b>{c.milestones.length}</b>
          <small>milestones, one per module</small>
        </div>
        <div>
          <b>{c.deliverables.length}</b>
          <small>deliverables</small>
        </div>
        <div>
          <b>{c.estimate}</b>
          <small>planned effort</small>
        </div>
        <div>
          <b>{c.rubric.length}</b>
          <small>rubric criteria</small>
        </div>
      </Rise>

      <Rise className="cx-block">
        <h3 className="cx-bhead">Milestones</h3>
        <ol className="cx-timeline all">
          {c.milestones.map((ms, i) => {
            const m = modTitle(ms.moduleId)
            return (
              <li key={ms.key} className="open">
                <span className="cx-tnode">{i + 1}</span>
                <div className="cx-tbody">
                  <span className="cx-kicker">{m ? `Uses module ${m.index + 1}` : `Milestone ${i + 1}`}</span>
                  <T s={ms.title} as="h3" />
                  <T s={ms.detail} />
                </div>
              </li>
            )
          })}
        </ol>
      </Rise>

      <Rise className="cx-block">
        <h3 className="cx-bhead">What you hand in</h3>
        <div className="cx-deliv">
          {c.deliverables.map((x, i) => (
            <div key={x.key} className="cx-card">
              <span className="cx-dn">{String(i + 1).padStart(2, '0')}</span>
              <T s={x.title} as="h3" />
              <T s={x.detail} className="cx-muted" />
            </div>
          ))}
        </div>
      </Rise>

      <Rise className="cx-block">
        <h3 className="cx-bhead">How it’s assessed</h3>
        <div className="cx-rubric" role="table" aria-label="Capstone rubric">
          <div className="cx-rrow head" role="row">
            <span role="columnheader">Criterion</span>
            <span role="columnheader">Weight</span>
            <span role="columnheader">What excellent looks like</span>
          </div>
          {c.rubric.map((r) => (
            <div key={r.key} className="cx-rrow" role="row">
              <span role="cell">
                <T s={r.criterion} as="span" />
              </span>
              <span role="cell" className="cx-weight">
                <b>{r.weight}%</b>
                <i style={{ width: `${r.weight * 2}%` }} />
              </span>
              <span role="cell" className="cx-muted">
                <T s={r.excellent} as="span" />
              </span>
            </div>
          ))}
        </div>
      </Rise>

      <Rise className="cx-submitbox">
        <span className="cx-fico big">
          <Svg d={SECTION_ICON.capstone} />
        </span>
        <div>
          <h3>Submit your project</h3>
          <T s={c.submission} className="cx-muted" />
          <p className="cx-note">Submissions open when the capstone brief is published.</p>
        </div>
        <Btn disabled>Submit project</Btn>
      </Rise>
    </div>
  )
}

/* ───────── After the capstone: final assessment ───────── */

function FinalAssessment({ d }: { d: CoursePayload }) {
  const s = useCourse()
  const f = d.course.final
  const fresh = s.quizResult[FINAL_KEY]
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const answered = f.questions.filter((q) => answers[q.stepId]).length
  const all = answered === f.questions.length

  const submit = async () => {
    const r = await send({ type: 'final', answers })
    if (!r) return
    setAnswers({})
    if (r.quiz?.passed) orbi.say('You passed the final assessment. Congratulations!', 'happy', true)
    else if (r.quiz) orbi.say('Not this time. Review the modules it points to, then try again.', 'think', true)
  }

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
            <h3>{fresh.passed ? 'You passed the final assessment.' : `You scored ${pct}%. The pass mark is ${fresh.passPct}%.`}</h3>
            <p className="cx-muted">{fresh.passed ? 'Your result is saved.' : 'Each missed question below points to the module to review.'}</p>
          </div>
        </Rise>
        <Rise>
          <ol className="cx-review">
            {Object.values(fresh.items).map((it, i) => (
              <li key={i} className={it.correct ? 'ok' : 'no'}>
                <span className="cx-rvn">{it.correct ? <Svg d={P.check} /> : <Svg d={P.close} />}</span>
                <span>Question {i + 1}</span>
                <b>{it.correct ? 'Correct' : `Review ${it.review ?? 'the course'}`}</b>
              </li>
            ))}
          </ol>
        </Rise>
        <Rise className="cx-row end">
          <Btn className={fresh.passed ? 'cx-btn ghost' : 'cx-btn'} onClick={() => clearQuizResult(FINAL_KEY)}>
            {fresh.passed ? 'Back to the assessment' : 'Try again'} {fresh.passed ? null : <Svg d={P.reset} />}
          </Btn>
        </Rise>
      </div>
    )
  }

  return (
    <div className="cx-flow">
      {f.questions.map((q, i) => (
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
            {answered} of {f.questions.length} answered
          </b>
          <Bar value={answered} max={f.questions.length} />
        </div>
        <Btn disabled={!all || s.busy} onClick={submit}>
          Submit answers <Svg d={P.arrowR} />
        </Btn>
      </Rise>
    </div>
  )
}
