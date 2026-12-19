'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { store, useStore } from '@/lib/store'
import { go, before, LAST, completeness, closeDrawer, openDrawer, edit, fieldName, roleName, replay, setCatalog, catalogTopic, catalogGoal } from '@/lib/actions'
import { toggleTheme } from '@/lib/theme'
import { PERSON_P, STYLE_N, CLOCK_P, BOOK_P, NEBULA_COURSES, CATALOG_TOPICS, CHECK_P, SEARCH_P } from '@/lib/data'
import { Ic, css } from './Ic'

const GOALS: Array<{ id: 'cert' | 'expert' | 'short' | 'cheat'; label: string }> = [
  { id: 'cert', label: 'Prepare for a certification' },
  { id: 'short', label: 'Learn in short lessons' },
  { id: 'expert', label: 'Get expert answers' },
  { id: 'cheat', label: 'Keep cheat sheets' },
]

const GROUPS = [
  { n: 1, label: 'About you' },
  { n: 5, label: 'Your week' },
  { n: 6, label: 'Style' },
]

export default function Header() {
  const S = useStore(store)
  const pct = completeness()
  const prevPct = useRef(pct)
  const dashBtn = useRef<HTMLButtonElement>(null)
  const profileBtn = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const [pop, setPop] = useState(false)
  const [exp, setExp] = useState(false)
  const [hovT, setHovT] = useState<string>(CATALOG_TOPICS[0])
  const expClose = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // the Explore mega-menu: opens on hover or click, closes on leave, outside tap or Escape
  const openExp = () => {
    clearTimeout(expClose.current)
    setExp(true)
  }
  const scheduleExpClose = () => {
    clearTimeout(expClose.current)
    expClose.current = setTimeout(() => setExp(false), 260)
  }
  useEffect(() => {
    if (!exp) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (!t?.closest?.('#exploreWrap')) setExp(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExp(false)
    }
    addEventListener('pointerdown', onDown)
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('pointerdown', onDown)
      removeEventListener('keydown', onKey)
      clearTimeout(expClose.current)
    }
  }, [exp])

  // bump the avatar ring whenever the profile just grew
  useEffect(() => {
    if (prevPct.current < pct) {
      const b = dashBtn.current
      if (b) {
        b.classList.remove('bump')
        void b.offsetWidth
        b.classList.add('bump')
      }
    }
    prevPct.current = pct
  }, [pct])

  // the profile popover: close on outside tap or Escape, keep focus tidy
  useEffect(() => {
    if (!pop) return
    popRef.current?.focus({ preventScroll: true })
    const onDown = (e: PointerEvent) => {
      const t = e.target as Element | null
      if (!t?.closest?.('#profileBtn, #profilePop')) setPop(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPop(false)
        profileBtn.current?.focus({ preventScroll: true })
      }
    }
    addEventListener('pointerdown', onDown)
    addEventListener('keydown', onKey)
    return () => {
      removeEventListener('pointerdown', onDown)
      removeEventListener('keydown', onKey)
    }
  }, [pop])

  const fill = [
    ((S.field ? 1 : 0) + (S.role ? 1 : 0) + (S.chips.length ? 1 : 0)) / 3 * 100,
    S.rhythmDone ? 100 : 0,
    (S.idx / STYLE_N) * 100,
  ]
  const grp = S.step >= 1 && S.step <= 3 ? 0 : S.step === 5 ? 1 : S.step === 6 ? 2 : -1
  const s = S.step

  const cat = S.catalog
  return (
    <>
      <header className="top">
        <div className="top-left">
          <button
            className="icon-btn"
            id="backBtn"
            aria-label="Back"
            onClick={() => {
              const st = store.get()
              if (st.step > -1 && st.step < LAST) {
                store.update((x) => { x.returnTo = null })
                const b = before(st.step)
                if (b != null) go(b)
              }
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <div className="brand-mini">
            <span className="logo mini" aria-hidden="true" />
            <span>Nebula KnowLab</span>
          </div>
          {S.step === 8 ? (
            <div className="explore-wrap" id="exploreWrap" onMouseEnter={openExp} onMouseLeave={scheduleExpClose}>
              <button
                className="explore-btn"
                id="exploreBtn"
                aria-haspopup="true"
                aria-expanded={exp}
                onClick={() => (exp ? setExp(false) : openExp())}
              >
                <Ic paths='<path d="M4 6h16M4 12h16M4 18h10"/>' /> Explore
                <Ic paths='<path d="M6 9l6 6 6-6"/>' className="chev" />
              </button>
              {exp ? (
                <div className="mmenu" role="dialog" aria-label="Explore the catalog">
                  <div className="mm-col">
                    <div className="mm-h">Explore by goal</div>
                    {GOALS.map((g0) => {
                      const on = g0.id === 'cert' ? cat.cert : cat.fit === g0.id
                      return (
                        <button
                          key={g0.id}
                          className={'mm-link' + (on ? ' on' : '')}
                          onClick={() => { catalogGoal(g0.id); setExp(false) }}
                        >
                          <span>{g0.label}</span>
                          {on ? <Ic paths={CHECK_P} className="mm-ok" /> : null}
                        </button>
                      )
                    })}
                    <div className="mm-h">Categories</div>
                    {CATALOG_TOPICS.map((t) => (
                      <button
                        key={t}
                        className={'mm-link cat' + (cat.topic === t ? ' on' : '')}
                        onMouseEnter={() => setHovT(t)}
                        onFocus={() => setHovT(t)}
                        onClick={() => { catalogTopic(t); setExp(false) }}
                      >
                        <span>{t}</span>
                        <Ic paths='<path d="M9 6l6 6-6 6"/>' className="chev-r" />
                      </button>
                    ))}
                  </div>
                  <div className="mm-col mm-right">
                    <div className="mm-h">
                      {hovT} · {NEBULA_COURSES.filter((c) => c.topic === hovT).length}{' '}
                      {NEBULA_COURSES.filter((c) => c.topic === hovT).length === 1 ? 'course' : 'courses'}
                    </div>
                    {NEBULA_COURSES.filter((c) => c.topic === hovT).map((c) => (
                      <button
                        key={c.id}
                        className="mm-course"
                        onClick={() => { setCatalog({ topic: hovT, previewId: c.id }); setExp(false) }}
                      >
                        <span className="mm-c-t">{c.title}</span>
                        <span className="mm-c-m">{c.level}{c.hrs ? ` · ${c.hrs} hrs` : ''}{c.cert ? ' · certificate' : ''}</span>
                      </button>
                    ))}
                    <button
                      className="mm-link see-all"
                      onClick={() => { catalogTopic(hovT); setExp(false) }}
                    >
                      See all {hovT} courses
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
          {S.step === 8 ? (
            <label className="csearch inline">
              <Ic paths={SEARCH_P} />
              <input
                id="courseSearch"
                type="search"
                placeholder="Search courses…"
                aria-label="Search courses"
                value={cat.q}
                onChange={(e) => setCatalog({ q: e.target.value })}
              />
            </label>
          ) : null}
        </div>
      <nav className="progress" id="progress" aria-label="Onboarding progress">
        {GROUPS.map((g, i) => (
          <button
            key={g.n}
            data-go={g.n}
            className={`${grp === i ? 'on' : ''}${g.n <= S.max && grp !== i && s < LAST ? ' can' : ''}`}
            onClick={() => {
              const st = store.get()
              if (g.n <= st.max && st.step < LAST) {
                store.update((x) => { x.returnTo = null })
                go(g.n)
              }
            }}
          >
            <i style={css({ '--p': Math.max(fill[i], grp === i ? 6 : 0) + '%' })} />
            <span>{g.label}</span>
          </button>
        ))}
      </nav>
      <div className="top-right">
        <button
          className="dash-btn"
          id="dashBtn"
          ref={dashBtn}
          aria-label="Open your dashboard"
          title={`Your dashboard · ${pct}% complete (D)`}
          onClick={() => (store.get().drawerOpen ? closeDrawer() : openDrawer())}
        >
          <span className="av" id="avatar" style={css({ '--pct': pct })}>
            <span>{S.name ? S.name[0].toUpperCase() : <Ic paths={PERSON_P} />}</span>
          </span>
          <span className="dl">Dashboard</span>
        </button>
        <button
          className="icon-btn"
          id="themeBtn"
          aria-label="Toggle light and dark theme"
          title="Toggle theme (T)"
          onClick={toggleTheme}
        >
          <svg className="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
          </svg>
          <svg className="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
          </svg>
        </button>
        <button
          className="profile-btn"
          id="profileBtn"
          ref={profileBtn}
          aria-haspopup="true"
          aria-expanded={pop}
          aria-label="Your profile"
          title="Your profile"
          onClick={() => setPop(!pop)}
        >
          <span className="av" style={css({ '--pct': pct })}>
            <span>{S.name ? S.name[0].toUpperCase() : <Ic paths={PERSON_P} />}</span>
          </span>
          <span className="pl">{S.name || 'Learner'}</span>
          <Ic paths='<path d="M6 9l6 6 6-6"/>' className="chev" />
        </button>
        {pop ? (
          <div className="ppop" id="profilePop" role="dialog" aria-label="Your profile" ref={popRef} tabIndex={-1}>
            <div className="ppop-head">
              <span className="av lg" style={css({ '--pct': pct })}>
                <span>{S.name ? S.name[0].toUpperCase() : <Ic paths={PERSON_P} />}</span>
              </span>
              <div>
                <b>{S.name || 'Learner'}</b>
                <small>{pct}% profile complete</small>
              </div>
            </div>
            <div className="ppop-rows">
              <div className="ppop-row">
                <span>Field</span>
                <b>{fieldName() || 'Not set'}</b>
              </div>
              <div className="ppop-row">
                <span>Role</span>
                <b>{roleName() || 'Not set'}</b>
              </div>
              <div className="ppop-row">
                <span>
                  <Ic paths={CLOCK_P} /> Weekly time
                </span>
                <b>{S.hours} hrs</b>
              </div>
              <div className="ppop-row">
                <span>
                  <Ic paths={BOOK_P} /> My courses
                </span>
                <b>{Object.keys(S.enrolled).length}</b>
              </div>
            </div>
            <div className="ppop-actions">
              <button className="ppop-btn" onClick={() => { setPop(false); edit(1) }}>
                Edit my answers
              </button>
              <button className="ppop-btn" onClick={() => { setPop(false); go(7) }}>
                My dashboard
              </button>
              <Link className="ppop-btn" href="/lab" onClick={() => setPop(false)}>
                Discovery Lab
              </Link>
              {S.enrolled.ai ? (
                <Link className="ppop-btn" href="/course/ai" onClick={() => setPop(false)}>
                  Continue the AI course
                </Link>
              ) : null}
              {S.enrolled['course-template'] ? (
                <Link className="ppop-btn" href="/course/course-template" onClick={() => setPop(false)}>
                  Course template: six-stage modules
                </Link>
              ) : null}
              <button className="ppop-btn" onClick={replay} title="Reloads the onboarding with your theme">
                Restart onboarding
              </button>
            </div>
          </div>
        ) : null}
      </div>
      </header>
      {S.step === 8 ? (
        <nav className="catbar" aria-label="Course categories">
          <button className={'cat-link' + (cat.topic === 'all' ? ' on' : '')} onClick={() => catalogTopic('all')}>
            All topics
          </button>
          {CATALOG_TOPICS.map((t) => (
            <button key={t} className={'cat-link' + (cat.topic === t ? ' on' : '')} onClick={() => catalogTopic(t)}>
              {t}
            </button>
          ))}
        </nav>
      ) : null}
    </>
  )
}
