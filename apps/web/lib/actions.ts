'use client'

import { store } from './store'
import { orbi } from './orbi'
import { REDUCE, EMBED, $, $$, esc } from './env'
import { NEEDS, needsDone, type NeedQuestion } from '@knowlab/shared/needs'
import { FIELDS, parse } from './data'
import { getTheme } from './theme'
import type { OnboardingState } from './types'

export const LAST = 7
const ORDER = [-1, 0, 1, 2, 3, 5, 6, 7, 8]
const after = (n: number): number | undefined => ORDER[ORDER.indexOf(n) + 1]
export const before = (n: number): number | undefined => ORDER[ORDER.indexOf(n) - 1]

/* ───────── Derived state helpers ───────── */

export const F = () => FIELDS.find((f) => f.id === store.get().field)
export const RO = () => {
  const f = F()
  return f ? (f.roles.find((r) => r.id === store.get().role) ?? null) : null
}
export const fieldName = () => {
  const S = store.get()
  const f = F()
  return !f ? '' : S.field === 'other' ? S.fieldOther.trim() || 'Your field' : f.label
}
export const roleName = () => {
  const S = store.get()
  const r = RO()
  return !r ? '' : S.role === 'else' ? S.roleOther.trim() || 'Your role' : r.label
}

export const answered = (n: number): boolean => {
  const S = store.get()
  if (n === 1) return !!S.field && (S.field !== 'other' || !!S.fieldOther.trim())
  if (n === 2) return !!S.role && (S.role !== 'else' || !!S.roleOther.trim())
  if (n === 3) return S.chips.length > 0
  return true
}

export const completeness = () => {
  const S = store.get()
  const items = [S.name, answered(1), answered(2), S.chips.length > 0, S.rhythmDone, needsDone(S.needs)]
  return Math.round((items.filter(Boolean).length / items.length) * 100)
}

export const days = () => 5
export const minsPerDay = () => Math.round((store.get().hours * 60) / days())
export const goalDate = () => {
  const d = new Date()
  d.setDate(d.getDate() + store.get().weeks * 7)
  return d
}
export const fmtDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
export const paceOf = (h: number) => (h <= 3 ? 'Relaxed' : h <= 8 ? 'Steady' : h <= 14 ? 'Focused' : 'Sprint')

/* ───────── Navigation ───────── */

let autoT: ReturnType<typeof setTimeout> | undefined

export function go(n: number) {
  const S = store.get()
  if (n === S.step) return
  clearTimeout(autoT)
  const prev = S.step
  store.update((s) => {
    s.step = n
    s.max = Math.max(s.max, n)
    s.leaving = prev
  })
  document.body.dataset.step = String(n)
  scrollTo({ top: 0, behavior: REDUCE() ? 'auto' : 'smooth' })
  // the departing screen finishes its exit transition, then gets display:none
  setTimeout(() => {
    store.update((s) => {
      if (s.leaving === prev && s.step !== prev) s.leaving = null
    })
  }, 700)
  ENTER[n]?.(prev)
}

// After an edit, come back to where the learner was. On the way, revisit only
// steps the edit emptied (a new field clears the role, a new role clears the tools).
const missing = (i: number) => (i === 2 ? !store.get().role : false)

export function next(from: number) {
  const S = store.get()
  if (S.returnTo == null) {
    const n = after(from)
    if (n != null) go(n)
    return
  }
  for (let i = after(from); i != null && i < Math.min(S.returnTo, LAST); i = after(i)) {
    if (S.snap[i] && missing(i)) return go(i)
  }
  const t = S.returnTo
  store.update((s) => {
    s.returnTo = null
  })
  go(t)
}

export function edit(n: number) {
  closeDrawer()
  if (n === 2 && !store.get().field) n = 1
  if (n === store.get().step) return
  store.update((s) => {
    s.snap = { 2: !!s.role }
    s.returnTo = s.step >= 0 ? s.step : null
  })
  go(n)
}

/* ───────── Step entry effects ───────── */

const ENTER: Record<number, (prev: number) => void> = {
  '-1': () => {},
  0: () => {
    const inp = $('#nameInput') as HTMLInputElement | null
    if (inp) inp.value = store.get().name
    setTimeout(() => orbi.bigWave(), 450)
    setTimeout(() => $('#nameInput')?.focus({ preventScroll: true }), 800)
  },
  1: (prev) => {
    // from the welcome screen, when the account already has a name
    const meeting = prev === 0 || (prev === -1 && !!store.get().name)
    if (meeting) setTimeout(() => orbi.wave(), 700)
    const S = store.get()
    orbi.say(
      meeting && S.name ? `Nice to meet you, <b>${esc(S.name)}</b>! Pick your field.` : 'Pick your field.',
      meeting ? 'happy' : 'idle',
    )
  },
  2: () => orbi.say(`Now your role in <b>${esc(fieldName())}</b>.`),
  3: () => {
    const S = store.get()
    const inp = $('#goalInput') as HTMLInputElement | null
    if (inp) inp.value = S.goalText
    if (!S.chips.length) setTimeout(() => inp?.focus({ preventScroll: true }), 500)
    orbi.say(
      S.chips.length ? 'Change it any time.' : 'Got a problem? Describe it and I’ll set up a session for it.',
      'think',
    )
  },
  5: () => {
    store.update((s) => {
      s.rhythmKey++
    })
    orbi.say('Drag the sliders and watch your future move.')
  },
  6: () => {
    const done = needsDone(store.get().needs)
    // somebody who comes back to change an answer sees all of them first
    store.update((s) => {
      const open = NEEDS.findIndex((q) => !s.needs[q.id])
      s.needAt = open < 0 ? NEEDS.length : open
    })
    orbi.say(done ? 'Tap an answer to change it.' : 'Seven quick taps, and I can recommend what suits you.', 'happy')
  },
  7: () => {
    const h = new Date().getHours()
    store.update((s) => {
      s.greeting = `Good ${h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}`
    })
    const S = store.get()
    orbi.say(`Your dashboard is ready${S.name ? ', <b>' + esc(S.name) + '</b>' : ''}. Tap the pencil to change anything.`, 'happy')
    orbi.wave()
  },
  8: () => {
    const S = store.get()
    const topic = S.chips.find((c) => c.topic)
    const subj = topic ? topic.label : fieldName()
    orbi.say(
      `This is your catalog, <b>${esc(subj)}</b> first. Tap a course to see the modules and your pace.`,
      'happy',
    )
    setTimeout(() => $('#courseSearch')?.focus({ preventScroll: true }), 700)
  },
  9: () => {
    const S = store.get()
    const title = S.activeCourse ? 'your course' : 'the catalog'
    orbi.say(`Welcome to <b>${esc(title)}</b> — every module runs the same path: hook, concepts, example, practice, quiz.`, 'happy')
  },
}

/* ───────── Single-choice steps (field, role) ─────────
   Picking a card moves on by itself; "Something else" waits for the typed answer. */

export function pickField(v: string) {
  const S = store.get()
  if (v !== S.field) store.update((s) => { s.field = v; s.role = null })
  afterPick(1, v === 'other')
}

export function pickRole(v: string) {
  const S = store.get()
  if (v !== S.role) store.update((s) => { s.role = v })
  afterPick(2, v === 'else')
}

function afterPick(n: number, typed: boolean) {
  clearTimeout(autoT)
  orbi.setMood('happy')
  if (!typed) autoT = setTimeout(() => { if (store.get().step === n) next(n) }, REDUCE() ? 150 : 560)
}

/* ───────── Step 3: what they want to learn or solve ───────── */

export function addChips(list: { label: string; topic: boolean }[]) {
  store.update((s) => {
    const chips = [...s.chips]
    list.forEach((c) => {
      if (!chips.some((x) => x.label.toLowerCase() === c.label.toLowerCase())) chips.push(c)
    })
    s.chips = chips
  })
}

export function submitGoal() {
  const inp = $('#goalInput') as HTMLInputElement | null
  const v = (inp?.value ?? '').trim()
  if (!v) {
    const f = $('#goalForm')
    if (f) {
      f.classList.remove('shake')
      void (f as HTMLElement).offsetWidth // restart the shake animation
      f.classList.add('shake')
    }
    inp?.focus()
    return
  }
  store.update((s) => {
    s.goalText = v
    s.chips = parse(v)
    s.chipsNonce++
  })
  const S = store.get()
  const topics = S.chips.filter((c) => c.topic).map((c) => '<b>' + esc(c.label) + '</b>')
  orbi.say(topics.length ? `Got it: ${topics.join(' + ')}.` : 'Got it. I tagged it.', 'happy')
}

/* ───────── Step 6: seven questions about what they need ───────── */

/** Where to go after a question: the first one still open, or the closing card. */
function afterNeed() {
  store.update((s) => {
    const open = NEEDS.findIndex((q) => !s.needs[q.id])
    s.needAt = open < 0 ? NEEDS.length : open
  })
  if (needsDone(store.get().needs)) orbi.say('Got it. I know where to start you.', 'happy')
}

export function pickNeed(q: NeedQuestion, id: string) {
  clearTimeout(autoT)
  store.update((s) => {
    const had = s.needs[q.id] ?? []
    const now = q.max === 1 ? [id] : had.includes(id) ? had.filter((x) => x !== id) : [...had, id].slice(-q.max)
    s.needs = { ...s.needs }
    // taking back the only pick leaves the question open again
    if (now.length) s.needs[q.id] = now
    else delete s.needs[q.id]
  })
  orbi.setMood('happy')
  // one pick answers the question; where two are allowed the learner says when they are ready
  const at = store.get().needAt
  if (q.max === 1) autoT = setTimeout(() => { if (store.get().step === 6 && store.get().needAt === at) afterNeed() }, REDUCE() ? 150 : 480)
}

export function skipNeed(q: NeedQuestion) {
  store.update((s) => { s.needs = { ...s.needs, [q.id]: [] } })
  afterNeed()
}

export function needNext() {
  clearTimeout(autoT)
  afterNeed()
}

export function needGo(i: number) {
  clearTimeout(autoT)
  store.update((s) => { s.needAt = i })
}

export const needPrevious = () => needGo(Math.max(0, store.get().needAt - 1))

/* ───────── Step 8: course-catalog filters, shared by the page and the header Explore menu ───────── */

type CatalogPatch = Partial<OnboardingState['catalog']>

export function setCatalog(patch: CatalogPatch) {
  store.update((s) => {
    s.catalog = { ...s.catalog, ...patch }
  })
}

/** Jump straight into one category (clears the other filters so it reads clean). */
export function catalogTopic(t: string) {
  setCatalog({ topic: t, level: 'all', cert: false, fit: '', q: '', previewId: null })
}

/** Explore-by-goal shortcuts: certification prep or a lesson format. */
export function catalogGoal(kind: 'cert' | 'expert' | 'short' | 'cheat') {
  const S = store.get()
  if (kind === 'cert') setCatalog({ cert: !S.catalog.cert, fit: '', topic: 'all', level: 'all', previewId: null })
  else setCatalog({ fit: S.catalog.fit === kind ? '' : kind, cert: false, topic: 'all', level: 'all', previewId: null })
}

export function catalogPreview(id: string | null) {
  setCatalog({ previewId: id })
}

/* ───────── Step 9: the course player (fully built courses) ───────── */

/** Open (or close, with null) the course player. Passing null returns to the catalog. */
export function openCourse(id: string | null) {
  store.update((s) => {
    s.activeCourse = id
  })
  // the course catalog and its player are gone; the dashboard is the last screen
  void id
  go(7)
}

/* ───────── Dashboard drawer: reachable from the header on every step ───────── */

let lastFocus: HTMLElement | null = null

export function openDrawer() {
  const S = store.get()
  if (S.step < 0 || S.step >= LAST) return
  lastFocus = document.activeElement as HTMLElement | null
  store.update((s) => {
    s.drawerOpen = true
  })
  setTimeout(() => $('#drawerClose')?.focus({ preventScroll: true }), 50)
  orbi.say(completeness() < 100 ? 'Your dashboard fills in as you answer.' : 'All filled in. Change anything you like.')
}

export function closeDrawer() {
  if (!store.get().drawerOpen) return
  store.update((s) => {
    s.drawerOpen = false
  })
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true })
}

/* ───────── Replay ───────── */

export function replay() {
  const p = new URLSearchParams()
  p.set('theme', getTheme())
  // a restart starts from blank answers instead of restoring the saved ones
  p.set('restart', '1')
  if (EMBED()) p.set('embed', '1')
  location.search = p.toString()
}
