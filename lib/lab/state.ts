'use client'

import { useSyncExternalStore } from 'react'
import { Store, useStore, store as onboarding } from '@/lib/store'
import { rankCourses } from '@/lib/data'
import { EMBED } from '@/lib/env'
import { ZONES, OBJECTS, zoneById, objectById } from './data'

export type LabMode = 'checking' | '3d' | '2d'
export type LabQuality = 'high' | 'low'

export interface LabState {
  /** zone the camera and the side panel are on; null = overview */
  focus: string | null
  /** object whose clue is open in the panel */
  selected: string | null
  /** object under the pointer in 3D (drives the tooltip and highlight) */
  hovered: string | null
  found: Record<string, true>
  solved: Record<string, true>
  /** wrong answers per zone, so the hint can get more direct */
  tries: Record<string, number>
  /** zone whose puzzle dialog is open */
  puzzle: string | null
  /** last answer given in the open puzzle */
  verdict: { pick: number; ok: boolean } | null
  mode: LabMode
  quality: LabQuality
  /** why the Lab is in 2D, shown in the banner (empty when the learner chose it) */
  why: string
  /** a short line for the screen-reader live region */
  announce: string
}

export const lab = new Store<LabState>({
  focus: null,
  selected: null,
  hovered: null,
  found: {},
  solved: {},
  tries: {},
  puzzle: null,
  verdict: null,
  mode: 'checking',
  quality: 'high',
  why: '',
  announce: '',
})

export const useLab = () => useStore(lab)

/**
 * Subscribe to one derived value. The 3D scene uses this so a hover or a found
 * clue re-renders only the objects it touches, not the whole scene graph.
 * The selector must return a primitive (or a stable reference).
 */
export function useLabSelect<T>(select: (s: LabState) => T): T {
  return useSyncExternalStore(lab.subscribe, () => select(lab.get()), () => select(lab.get()))
}

/* ───────── Derived ───────── */

export const zoneFound = (s: LabState, zoneId: string) =>
  OBJECTS.filter((o) => o.zone === zoneId && s.found[o.id]).length

export const zoneReady = (s: LabState, zoneId: string) => zoneFound(s, zoneId) === 3

/** The zone that matches the learner's onboarding answers best, if they gave any. */
export function suggestedZone(): string | null {
  const S = onboarding.get()
  const top = rankCourses(S.chips, S.field, S.styles).find((c) => c.score > 0)
  if (!top) return null
  return ZONES.find((z) => z.topics.includes(top.topic))?.id ?? null
}

/* ───────── Actions ───────── */

export function focusZone(id: string | null) {
  lab.update((s) => {
    s.focus = id
    if (!id || objectById(s.selected)?.zone !== id) s.selected = null
  })
}

export function cycleZone(dir: 1 | -1) {
  const cur = ZONES.findIndex((z) => z.id === lab.get().focus)
  const n = cur < 0 ? (dir === 1 ? 0 : ZONES.length - 1) : (cur + dir + ZONES.length) % ZONES.length
  focusZone(ZONES[n].id)
}

/** Inspect an object: fly to its zone, open its clue, and record it as found. */
export function discover(objectId: string) {
  const o = objectById(objectId)
  if (!o) return
  const fresh = !lab.get().found[o.id]
  lab.update((s) => {
    s.focus = o.zone
    s.selected = o.id
    if (fresh) {
      s.found = { ...s.found, [o.id]: true }
      const n = zoneFound(s, o.zone)
      s.announce = `Clue found: ${o.name}. ${n} of 3 in ${zoneById(o.zone)?.name}.${n === 3 ? ' The puzzle is open.' : ''}`
    } else {
      s.announce = `${o.name}: ${o.clue}`
    }
  })
}

export function setHovered(id: string | null) {
  if (lab.get().hovered !== id) lab.update((s) => { s.hovered = id })
}

export function openPuzzle(zoneId: string) {
  if (!zoneReady(lab.get(), zoneId)) return
  lab.update((s) => {
    s.focus = zoneId
    s.puzzle = zoneId
    s.verdict = null
  })
}

export function closePuzzle() {
  lab.update((s) => {
    s.puzzle = null
    s.verdict = null
  })
}

export function answer(pick: number) {
  const s0 = lab.get()
  const z = zoneById(s0.puzzle)
  if (!z || s0.solved[z.id]) return
  const ok = pick === z.puzzle.answer
  lab.update((s) => {
    s.verdict = { pick, ok }
    if (ok) {
      s.solved = { ...s.solved, [z.id]: true }
      const n = Object.keys(s.solved).length
      s.announce = `${z.name} solved. ${n} of ${ZONES.length} zones complete.`
    } else {
      s.tries = { ...s.tries, [z.id]: (s.tries[z.id] ?? 0) + 1 }
      s.announce = 'Not quite. Try another answer.'
    }
  })
}

export function setMode(mode: LabMode, why = '') {
  lab.update((s) => {
    s.mode = mode
    s.why = why
    s.hovered = null
  })
}

export function setQuality(q: LabQuality) {
  if (lab.get().quality !== q) lab.update((s) => { s.quality = q })
}

export function resetLab() {
  lab.update((s) => {
    s.found = {}
    s.solved = {}
    s.tries = {}
    s.focus = null
    s.selected = null
    s.puzzle = null
    s.verdict = null
    s.announce = 'Lab progress cleared.'
  })
}

/* ───────── Persistence: progress and the chosen view survive a reload ───────── */

const KEY = 'nkl-lab'

interface Saved {
  found?: Record<string, true>
  solved?: Record<string, true>
  view?: '2d' | '3d'
}

const valid = (ids: string[]) => (rec: unknown): Record<string, true> => {
  const out: Record<string, true> = {}
  if (rec && typeof rec === 'object') for (const k of Object.keys(rec)) if (ids.includes(k)) out[k] = true
  return out
}

export function loadSaved(): Saved {
  if (EMBED()) return {}
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Saved
    return {
      found: valid(OBJECTS.map((o) => o.id))(raw.found),
      solved: valid(ZONES.map((z) => z.id))(raw.solved),
      view: raw.view === '2d' || raw.view === '3d' ? raw.view : undefined,
    }
  } catch {
    return {}
  }
}

export function restoreProgress(saved: Saved) {
  lab.update((s) => {
    s.found = saved.found ?? {}
    // a zone only counts as solved if its clues are there too
    s.solved = Object.fromEntries(
      Object.keys(saved.solved ?? {}).filter((z) => zoneReady(s, z)).map((z) => [z, true as const]),
    )
  })
}

/** Saves progress whenever it changes; returns the unsubscribe. */
export function persist(): () => void {
  if (EMBED()) return () => {}
  let last = ''
  const write = () => {
    const s = lab.get()
    const key = JSON.stringify([s.found, s.solved])
    if (key === last) return
    last = key
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...loadSaved(), found: s.found, solved: s.solved }))
    } catch {
      /* storage full or blocked: progress just won't survive a reload */
    }
  }
  write()
  return lab.subscribe(write)
}

export function saveView(view: '2d' | '3d') {
  if (EMBED()) return
  try {
    const prev = loadSaved()
    localStorage.setItem(KEY, JSON.stringify({ ...prev, view }))
  } catch {
    /* ignore */
  }
}
