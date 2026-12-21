'use client'

import { Component, useEffect, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { ZONES, TOTAL_CLUES } from '@/lib/lab/data'
import {
  answer,
  closePuzzle,
  cycleZone,
  focusZone,
  lab,
  loadSaved,
  persist,
  restoreProgress,
  saveView,
  setMode,
  setQuality,
  useLab,
} from '@/lib/lab/state'
import { check3D } from '@/lib/lab/capability'
import { toggleTheme } from '@/lib/theme'
import { ZoneDock, SidePanel, PuzzleDialog } from './Panels'
import Lab2D from './Lab2D'
import LabLabels from './LabLabels'

// Three.js, React Three Fiber and Drei are only downloaded once the device
// has passed check3D(); the 2D Lab never loads them.
const LabScene = dynamic(() => import('./three/LabScene'), {
  ssr: false,
  loading: () => <div className="lab-loading">Building the Lab…</div>,
})

/** Anything that throws inside the 3D scene (or fails to load it) drops to 2D. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

const fail = (why: string) => setMode('2d', why)

function useLabKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t?.matches?.('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) return
      const s = lab.get()
      if (s.puzzle) {
        if (e.key === 'Escape') closePuzzle()
        else if (/^[1-3]$/.test(e.key)) answer(+e.key - 1)
        return
      }
      if (e.key === 't' || e.key === 'T') return toggleTheme()
      if (/^[1-6]$/.test(e.key)) return focusZone(ZONES[+e.key - 1].id)
      if (e.key === '0') return focusZone(null)
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        // arrows still scroll lists and move sliders when one of those has focus
        if (t?.closest?.('.lab-panel, .lab-dock')) return
        e.preventDefault()
        return cycleZone(e.key === 'ArrowRight' ? 1 : -1)
      }
      if (e.key === 'Escape') {
        if (s.selected) lab.update((x) => { x.selected = null })
        else if (s.focus) focusZone(null)
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [])
}

export default function DiscoveryLab() {
  const s = useLab()
  useLabKeys()

  // pick the view, restore saved progress, then keep saving it
  useEffect(() => {
    const saved = loadSaved()
    restoreProgress(saved)
    const forced = new URLSearchParams(location.search).get('lab')
    const cap = check3D()
    if (saved.view === '2d' && forced !== '3d') setMode('2d')
    else if (cap.ok) {
      setQuality(cap.quality)
      setMode('3d')
    } else setMode('2d', cap.why)
    return persist()
  }, [])

  const toggleView = () => {
    if (s.mode === '3d') {
      setMode('2d')
      saveView('2d')
      return
    }
    const cap = check3D(true)
    if (!cap.ok) {
      setMode('2d', cap.why || 'The 3D view isn’t available on this device.')
      return
    }
    setQuality(cap.quality)
    setMode('3d')
    saveView('3d')
  }

  const solvedN = Object.keys(s.solved).length
  const foundN = Object.keys(s.found).length

  return (
    <div className={`lab mode-${s.mode}`}>
      <header className="lab-top">
        <Link href="/" className="lab-back" aria-label="Back to Nebula KnowLab">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <span className="logo mini" aria-hidden="true" />
          <span className="lab-brand">Nebula KnowLab</span>
        </Link>
        <h1 className="lab-title">Discovery Lab</h1>
        <div className="lab-actions">
          <span className="lab-prog" title={`${foundN} of ${TOTAL_CLUES} clues found`}>
            <b>{solvedN}</b>/{ZONES.length} zones
          </span>
          {s.mode !== 'checking' ? (
            <button className="lab-view" onClick={toggleView} aria-label={s.mode === '3d' ? 'Switch to the 2D view' : 'Switch to the 3D view'}>
              {s.mode === '3d' ? '2D view' : '3D view'}
            </button>
          ) : null}
          <button className="icon-btn" aria-label="Toggle light and dark theme" title="Toggle theme (T)" onClick={toggleTheme}>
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

      <div className="lab-body">
        <main className="lab-stage" aria-label={s.mode === '3d' ? 'Discovery Lab, 3D view' : 'Discovery Lab map'}>
          {s.mode === '3d' ? (
            <SceneBoundary onError={() => fail('The 3D view ran into a problem, so the Lab switched to 2D. Your progress is kept.')}>
              <LabScene onFail={fail} />
              <LabLabels />
            </SceneBoundary>
          ) : s.mode === '2d' ? (
            <Lab2D />
          ) : (
            <div className="lab-loading">Checking your device…</div>
          )}
          {s.mode === '2d' && s.why ? (
            <div className="lab-note" role="status">
              {s.why}
              <button className="link sm" onClick={() => setMode('2d')}>
                Dismiss
              </button>
            </div>
          ) : null}
        </main>
        <ZoneDock />
        <SidePanel />
      </div>

      <PuzzleDialog />
      <div className="sr" aria-live="polite">
        {s.announce}
      </div>
    </div>
  )
}
