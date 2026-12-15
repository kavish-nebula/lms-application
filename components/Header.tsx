'use client'

import { useEffect, useRef } from 'react'
import { store, useStore } from '@/lib/store'
import { go, before, LAST, completeness, closeDrawer, openDrawer } from '@/lib/actions'
import { toggleTheme } from '@/lib/theme'
import { PERSON_P, STYLE_N } from '@/lib/data'
import { Ic, css } from './Ic'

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

  const fill = [
    ((S.field ? 1 : 0) + (S.role ? 1 : 0) + (S.chips.length ? 1 : 0)) / 3 * 100,
    S.rhythmDone ? 100 : 0,
    (S.idx / STYLE_N) * 100,
  ]
  const grp = S.step >= 1 && S.step <= 3 ? 0 : S.step === 5 ? 1 : S.step === 6 ? 2 : -1
  const s = S.step

  return (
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
      </div>
    </header>
  )
}
