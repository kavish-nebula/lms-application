'use client'

import { useEffect, type ReactNode } from 'react'
import Link from 'next/link'
import { store, useStore } from '@/lib/store'
import { go, swipe, openDrawer, closeDrawer, replay } from '@/lib/actions'
import { toggleTheme } from '@/lib/theme'
import { EMBED, $, $$ } from '@/lib/env'
import { orbi } from '@/lib/orbi'
import { pointer } from '@/lib/pointer'
import { loaderActive } from '@/components/loader/boot'
import { startProfileSync } from '@/lib/profile-sync'
import Sky from './Sky'
import Header from './Header'
import Orbi from './Orbi'
import Drawer from './Drawer'
import Welcome from './screens/Welcome'
import MeetOrbi from './screens/MeetOrbi'
import FieldStep from './screens/FieldStep'
import RoleStep from './screens/RoleStep'
import GoalStep from './screens/GoalStep'
import RhythmStep from './screens/RhythmStep'
import StyleStep from './screens/StyleStep'
import DashboardStep from './screens/DashboardStep'
import CoursesStep from './screens/CoursesStep'
import CourseStep from './screens/CourseStep'

const SCREENS: Array<{ step: number; label: string; children: ReactNode }> = [
  { step: -1, label: 'Welcome', children: <Welcome /> },
  { step: 0, label: 'Meet Orbi', children: <MeetOrbi /> },
  { step: 1, label: 'Your field', children: <FieldStep /> },
  { step: 2, label: 'Your role', children: <RoleStep /> },
  { step: 3, label: 'A problem you want to solve', children: <GoalStep /> },
  { step: 5, label: 'Your week', children: <RhythmStep /> },
  { step: 6, label: 'Learning style', children: <StyleStep /> },
  { step: 7, label: 'Your dashboard', children: <DashboardStep /> },
  { step: 8, label: 'Choose your courses', children: <CoursesStep /> },
  { step: 9, label: 'Your course', children: <CourseStep /> },
]

/** One onboarding screen: active, animating out, or hidden. */
function Screen({ step, label, children }: { step: number; label: string; children: ReactNode }) {
  const S = useStore(store)
  const cls = `screen${S.step === step ? ' active' : ''}${S.step !== step && S.leaving !== step ? ' gone' : ''}`
  return (
    <section className={cls} data-step={step} aria-label={label}>
      {children}
    </section>
  )
}

export default function Onboarding() {
  const S = useStore(store)
  // global listeners: keyboard shortcuts, pointer tracking for sky + Orbi's eyes
  useEffect(() => {
    document.body.dataset.step = String(store.get().step)
    if (EMBED()) document.body.classList.add('embed')
    // answers are saved against the learner and restored on return (no UI change)
    const stopSync = startProfileSync()

    // keyboard: T theme · D dashboard · numbers pick a card · arrows swipe
    const onKey = (e: KeyboardEvent) => {
      if (loaderActive()) return
      const S = store.get()
      if (S.step === -1 && e.key === 'Enter' && !(e.target as HTMLElement).closest?.('button')) go(0)
      if (e.key === 'Escape' && S.drawerOpen) {
        closeDrawer()
        return
      }
      const t = e.target as HTMLElement | null
      if ((t?.matches && t.matches('input, textarea')) || e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === 't' || e.key === 'T') {
        toggleTheme()
        return
      }
      if (e.key === 'd' || e.key === 'D') {
        if (S.drawerOpen) closeDrawer()
        else openDrawer()
        return
      }
      if (S.drawerOpen) return
      const grid = ({ 1: '#fieldGrid', 2: '#roleGrid' } as Record<number, string>)[S.step]
      if (grid && /^[1-9]$/.test(e.key)) {
        const b = $$('.ocard', $(grid) ?? document)[+e.key - 1]
        if (b) {
          b.focus({ preventScroll: true })
          b.click()
        }
        return
      }
      if (S.step === 6) {
        const m = ({ ArrowRight: 'yes', ArrowLeft: 'no', ArrowUp: 'pass' } as Record<string, 'yes' | 'no' | 'pass'>)[e.key]
        if (m) {
          e.preventDefault()
          swipe(m)
        }
      }
    }
    const onMove = (e: PointerEvent) => {
      pointer.mx = e.clientX / innerWidth
      pointer.my = e.clientY / innerHeight
      orbi.updateEyes(e.clientX, e.clientY)
    }
    const onDown = (e: PointerEvent) => orbi.onGlobalPointerDown(e)

    addEventListener('keydown', onKey)
    addEventListener('pointermove', onMove)
    addEventListener('pointerdown', onDown)
    return () => {
      stopSync()
      removeEventListener('keydown', onKey)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerdown', onDown)
    }
  }, [])

  // the browser tab title follows the current screen, like any real site
  useEffect(() => {
    document.title = `${SCREENS.find((s) => s.step === S.step)?.label ?? 'Welcome'} · Nebula KnowLab`
  }, [S.step])

  return (
    <>
      <Sky />
      <div className="app">
        <Header />
        <main>{SCREENS.map((s) => (
          <Screen key={s.step} step={s.step} label={s.label}>
            {s.children}
          </Screen>
        ))}</main>
        {S.step === 8 ? (
          <footer className="sfoot">
            <div className="sf-brand">
              <span className="logo mini" aria-hidden="true" />
              <span>© 2026 Nebula KnowLab — learning that orbits around you.</span>
            </div>
            <div className="sfoot-links">
              <button className="slink" onClick={() => go(7)}>Dashboard</button>
              <button className="slink" onClick={() => go(8)}>Courses</button>
              <Link className="slink" href="/lab">Discovery Lab</Link>
              <button className="slink" onClick={replay}>Restart onboarding</button>
            </div>
          </footer>
        ) : null}
        <Orbi />
      </div>
      <Drawer />
    </>
  )
}
