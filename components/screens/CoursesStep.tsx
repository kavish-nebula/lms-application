'use client'

import { useEffect, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { store, useStore } from '@/lib/store'
import { go, before, fieldName, setCatalog, catalogGoal, catalogPreview } from '@/lib/actions'
import {
  rankCourses,
  TOPIC_IC,
  TOPIC_G,
  ARROW_P,
  CHECK_P,
  CLOCK_P,
  BARS_P,
  type PickedCourse,
} from '@/lib/data'
import { orbi } from '@/lib/orbi'
import { esc, $ } from '@/lib/env'
import { openBrainGames } from '@/components/loader/boot'
import { openCourse } from '@/lib/actions'
import { BUILT_COURSES } from '@/lib/courseContent'
import { Ic, css } from '@/components/Ic'

/** Finish date for a course at the learner's weekly pace. */
function finishLine(hrs: number, weekHours: number): string {
  const weeks = Math.max(1, Math.ceil(hrs / Math.max(1, weekHours)))
  const d = new Date()
  d.setDate(d.getDate() + weeks * 7)
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  return `About ${weeks} ${weeks === 1 ? 'week' : 'weeks'} at ${weekHours} hrs/week · done around ${date}`
}

const LEVELS = ['all', 'Beginner', 'Intermediate', 'Advanced'] as const

export default function CoursesStep() {
  const S = useStore(store)
  const C = S.catalog
  // rankCourses reads the learner's answers; it re-runs when they (or enrolment) change
  const ranked = useMemo(
    () => rankCourses(S.chips, S.field, S.styles),
    [S.chips, S.field, S.styles],
  )

  const query = C.q.trim().toLowerCase()
  const shown = ranked.filter((c) => {
    if (C.topic !== 'all' && c.topic !== C.topic) return false
    if (C.level !== 'all' && c.level !== C.level) return false
    if (C.cert && !c.cert) return false
    if (C.fit && !c.fits.includes(C.fit)) return false
    if (!query) return true
    return c.title.toLowerCase().includes(query) || c.blurb.toLowerCase().includes(query)
  })

  const open: PickedCourse | null = C.previewId ? (ranked.find((c) => c.id === C.previewId) ?? null) : null
  const backTo = useRef<HTMLElement | null>(null)

  // focus and scroll management for the preview overlay (keyed on the preview id)
  useEffect(() => {
    if (!C.previewId) return
    backTo.current = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') catalogPreview(null)
    }
    addEventListener('keydown', onKey)
    setTimeout(() => $('#sheetClose')?.focus({ preventScroll: true }), 60)
    return () => {
      document.body.style.overflow = ''
      removeEventListener('keydown', onKey)
      backTo.current?.focus({ preventScroll: true })
    }
  }, [C.previewId])

  // leaving the page closes any open preview
  useEffect(() => {
    if (S.step !== 8 && C.previewId) catalogPreview(null)
  }, [S.step]) // eslint-disable-line react-hooks/exhaustive-deps

  const router = useRouter()
  const start = (c: PickedCourse) => {
    // six-stage module courses open in the course player route
    if (c.player) {
      store.update((s) => {
        s.enrolled = { ...s.enrolled, [c.id]: true }
      })
      router.push(`/course/${c.id}`)
      return
    }
    const built = !!BUILT_COURSES[c.id]
    // a course already on the path opens right away — no repeat warm-up
    if (S.enrolled[c.id]) {
      if (built) openCourse(c.id)
      return
    }
    // first start: the brain games warm up the wait, then the course opens.
    // courses without a built player are marked on the path and stay in the catalog.
    openBrainGames({
      label: `Starting ${c.title}`,
      onDone: () => {
        store.update((s) => {
          s.enrolled[c.id] = true
        })
        if (built) openCourse(c.id)
        else orbi.say(`<b>${esc(c.title)}</b> is on your path now — paced around your week.`, 'happy')
      },
    })
  }

  const subject = S.chips.find((c) => c.topic)?.label || fieldName() || 'you'
  const matchedN = ranked.filter((c) => c.score > 0).length

  return (
    <div className="courses">
      <div className="eyebrow">Keep going</div>
      <h2 className="title">
        Courses matched to <em>{subject}</em>
      </h2>
      <p className="sub">
        The Nebula KnowLab catalog, ranked for {S.name ? `${S.name}, ` : ''}your field, your goal and how
        you like to learn. Everything runs here — no other platforms, nothing to install.
      </p>

      {/* search lives in the header, right next to Explore */}
      <div className="ctoolbar">
        <div className="cfilters" role="group" aria-label="Filter by level">
          {LEVELS.map((l) => (
            <button
              key={l}
              className="tchip slim"
              aria-pressed={C.level === l}
              onClick={() => setCatalog({ level: l })}
            >
              {l === 'all' ? 'All levels' : l}
            </button>
          ))}
          <button className={'tchip slim' + (C.cert ? ' on' : '')} aria-pressed={C.cert} onClick={() => catalogGoal('cert')}>
            {C.cert ? <Ic paths={CHECK_P} /> : null} Certificate prep
          </button>
          <button className={'tchip slim' + (C.fit === 'short' ? ' on' : '')} aria-pressed={C.fit === 'short'} onClick={() => catalogGoal('short')}>
            Short lessons
          </button>
          <button className={'tchip slim' + (C.fit === 'expert' ? ' on' : '')} aria-pressed={C.fit === 'expert'} onClick={() => catalogGoal('expert')}>
            Expert answers
          </button>
        </div>
        <div className="ccount" aria-live="polite">
          Showing {shown.length} of {ranked.length} courses
          {matchedN > 0 ? ` · ${matchedN} matched to your answers` : ''}
          {Object.keys(S.enrolled).length ? ` · ${Object.keys(S.enrolled).length} enrolled` : ''}
        </div>
      </div>

      {shown.length ? (
        <div className="cgrid">
          {shown.map((c, i) => {
            const g = TOPIC_G[c.topic]
            const done = !!S.enrolled[c.id]
            return (
              <article
                key={c.id}
                className={`ccard${c.score > 0 ? ' hit' : ''}`}
                style={css({ '--i': i, '--g1': g[0], '--g2': g[1] })}
              >
                <div className="ctop">
                  <span className="cart" aria-hidden="true">
                    <Ic paths={TOPIC_IC[c.topic]} />
                  </span>
                  <span className="ctag">{c.topic}</span>
                  {done ? (
                    <span className="cflat done">
                      <Ic paths={CHECK_P} /> Enrolled
                    </span>
                  ) : null}
                </div>
                <h3>{c.title}</h3>
                <p className="cblurb">{c.blurb}</p>
                <div className="cmeta">
                  {c.hrs ? (
                    <span>
                      <Ic paths={CLOCK_P} /> {c.hrs} hrs
                    </span>
                  ) : null}
                  <span>
                    <Ic paths={BARS_P} /> {c.level}
                  </span>
                  <span>{c.modules.reduce((n, m) => n + m.lessons, 0)} lessons</span>
                </div>
                {c.why.length ? (
                  <div className="cwhy">
                    {c.why.map((w) => (
                      <span key={w} className="tagchip">
                        {w}
                      </span>
                    ))}
                  </div>
                ) : null}
                <button className="btn sm copen" onClick={() => catalogPreview(c.id)}>
                  Preview course <Ic paths={ARROW_P} strokeWidth={2} />
                </button>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-box cempty">
          <span>Nothing matches those filters.</span>
          <button
            className="edit ans"
            onClick={() => setCatalog({ q: '', topic: 'all', level: 'all', cert: false, fit: '' })}
          >
            Clear filters
          </button>
        </div>
      )}

      <div className="cfoot">
        <button
          className="btn ghost"
          onClick={() => {
            store.update((s) => { s.returnTo = null })
            go(before(8) ?? 7)
          }}
        >
          <Ic paths={ARROW_P} className="flip" strokeWidth={2} /> Back to dashboard
        </button>
        <span className="chint">
          Courses run inside Nebula KnowLab · press <kbd>T</kbd> for theme
        </span>
      </div>

      {open ? (
        <div className="cscrim" onClick={() => catalogPreview(null)}>
          <div
            className="csheet"
            role="dialog"
            aria-modal="true"
            aria-label={open.title}
            style={css({ '--g1': TOPIC_G[open.topic][0], '--g2': TOPIC_G[open.topic][1] })}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="csheet-art">
              <span className="cart lg" aria-hidden="true">
                <Ic paths={TOPIC_IC[open.topic]} />
              </span>
              <div>
                <div className="k">{open.topic} · {open.level}</div>
                <h3>{open.title}</h3>
              </div>
              <button className="icon-btn sheet-x" id="sheetClose" aria-label="Close course preview" onClick={() => catalogPreview(null)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <div className="csheet-body">
              <p className="cblurb">{open.blurb}</p>
              <div className="cpace">
                <Ic paths={CLOCK_P} />
                <span>{open.hrs ? finishLine(open.hrs, S.hours) : `Paced around your ${S.hours} hrs/week`}</span>
              </div>
              <div className="cmods">
                {open.modules.map((m, i) => (
                  <div className="cmod" key={m.title}>
                    <span className="cnum">{i + 1}</span>
                    <span className="cmod-t">{m.title}</span>
                    <span className="cmod-m">
                      {m.lessons} {m.lessons === 1 ? 'lesson' : 'lessons'}{m.mins ? ` · ${m.mins} min` : ''}
                    </span>
                  </div>
                ))}
              </div>
              <div className="cmeta wide">
                {open.hrs ? (
                  <span>
                    <Ic paths={CLOCK_P} /> {open.hrs} hrs total
                  </span>
                ) : null}
                <span>{open.modules.reduce((n, m) => n + m.lessons, 0)} lessons</span>
                {open.cert ? (
                  <span className="ok">
                    <Ic paths={CHECK_P} /> Certificate
                  </span>
                ) : null}
              </div>
              <div className="cstart">
                <button className="btn" onClick={() => start(open)}>
                  {S.enrolled[open.id] ? 'Continue course' : 'Start course'} <Ic paths={ARROW_P} strokeWidth={2} />
                </button>
                <span className="chint">
                  {open.player
                    ? S.enrolled[open.id]
                      ? 'Picks up at the stage where you stopped.'
                      : 'Opens module 1 at the problem hook. Every module and stage is open, and each module ends with a quiz.'
                    : S.enrolled[open.id]
                      ? 'You are enrolled — pick up any time.'
                      : 'Starts inside Nebula KnowLab — your pace, your plan.'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
