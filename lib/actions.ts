'use client'

import { store } from './store'
import { orbi } from './orbi'
import { REDUCE, EMBED, $, $$, esc } from './env'
import { FIELDS, STYLE_META, STYLE_N, styleCards, parse, TUT } from './data'
import { getTheme } from './theme'
import type { OnboardingState, SwipeDir } from './types'

export const LAST = 7
const ORDER = [-1, 0, 1, 2, 3, 5, 6, 7, 8]
const after = (n: number): number | undefined => ORDER[ORDER.indexOf(n) + 1]
export const before = (n: number): number | undefined => ORDER[ORDER.indexOf(n) - 1]

/** After the welcome: someone who gave a name when they signed up is not asked for it again. */
export const firstStep = () => (store.get().name ? 1 : 0)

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
  const items = [S.name, answered(1), answered(2), S.chips.length > 0, S.rhythmDone, S.idx >= STYLE_N]
  return Math.round((items.filter(Boolean).length / items.length) * 100)
}

export const topStyles = () => {
  const styles = store.get().styles
  return STYLE_META.filter((m) => styles[m.id] === 1).sort((a, b) => (styles[b.id] ?? 0) - (styles[a.id] ?? 0))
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
  // the cards start again, but each old answer stands until its card is answered again
  if (n === 6) store.update((s) => { s.idx = 0; s.deckDone = false })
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
    if (prev <= 0) setTimeout(() => orbi.wave(), 700)
    const S = store.get()
    orbi.say(
      prev <= 0 && S.name ? `Nice to meet you, <b>${esc(S.name)}</b>! Pick your field.` : 'Pick your field.',
      prev <= 0 ? 'happy' : 'idle',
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
    const S = store.get()
    if (S.idx >= STYLE_N) store.update((s) => { s.deckDone = true })
    const demo = S.idx === 0 && !S.tutSeen && !REDUCE()
    if (demo) setTimeout(() => void playTutorial(), 350)
    orbi.say(
      S.idx >= STYLE_N
        ? 'Your learning style is ready.'
        : demo
          ? 'Watch how it works first.'
          : 'Right for <b>yes</b>, left for <b>no</b>, up to <b>skip</b>.',
      'happy',
    )
  },
  7: () => {
    const h = new Date().getHours()
    store.update((s) => {
      s.greeting = `Good ${h < 12 ? 'morning' : h < 18 ? 'afternoon' : 'evening'}`
    })
    orbi.say('This is your next step. I’m here if you need me.', 'happy')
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

/* ───────── Step 6: learning-style swipe deck ───────── */

const FLY: Record<SwipeDir, string> = {
  yes: 'translate(140%, 30px) rotate(20deg)',
  no: 'translate(-140%, 30px) rotate(-20deg)',
  pass: 'translate(0, -140%) scale(.92)',
}

/**
 * Positions every card from the current index. Runs after each store change
 * (via a layout effect in <StyleStep/>), taking the place of the original's
 * imperative layoutDeck() calls. Past cards fly out in their own direction.
 */
export function layoutDeck() {
  const deck = $('#deck')
  if (!deck) return
  const S = store.get()
  const cards = styleCards()
  $$('.card', deck).forEach((el, k) => {
    const c = cards[k]
    if (!c) return
    const h = el as HTMLElement
    const r = k - S.idx
    if (r < 0) {
      const v = S.styles[c.id]
      const dir: SwipeDir = v === 1 ? 'yes' : v === 0 ? 'no' : 'pass'
      h.style.opacity = '0'
      h.style.pointerEvents = 'none'
      h.style.transform = FLY[dir]
      h.classList.remove('front')
      $$('.stamp', h).forEach((st) => (st as HTMLElement).style.setProperty('opacity', '0'))
      const st = h.querySelector('.s-' + dir)
      if (st) (st as HTMLElement).style.setProperty('opacity', '1')
      return
    }
    const d = Math.min(r, 2)
    h.style.zIndex = String(50 - r)
    h.style.opacity = r > 2 ? '0' : '1'
    h.style.transform = r === 0 ? 'none' : `translateY(${d * 16}px) scale(${1 - d * 0.05})`
    h.classList.toggle('front', r === 0)
    h.style.pointerEvents = r === 0 ? 'auto' : 'none'
    $$('.stamp', h).forEach((st) => (st as HTMLElement).style.setProperty('opacity', '0'))
  })
}

export function swipe(dir: SwipeDir) {
  const S = store.get()
  if (S.tutoring) return endTutorial()
  const deck = $('#deck')
  if (!deck) return
  const cardEls = $$('.card', deck)
  if (S.idx >= STYLE_N || !cardEls.length) return
  const el = cardEls[S.idx]
  const c = styleCards()[S.idx]
  if (!el || !c) return
  el.classList.remove('dragging', 'front')
  // skipped cards are remembered as unanswered (null)
  store.update((s) => {
    s.styles = { ...s.styles, [c.id]: ({ yes: 1, no: 0, pass: null } as const)[dir] }
    s.idx = s.idx + 1
  })
  if (store.get().idx >= STYLE_N) setTimeout(() => showDone(false), 420)
}

export function showDone(quiet: boolean) {
  store.update((s) => {
    s.deckDone = true
  })
  if (!quiet) orbi.say('Got it. I\u2019ll teach you your way.', 'happy')
}

// drag to swipe
let drag: { el: HTMLElement; x: number; y: number; dx: number; dy: number } | null = null

export function deckDown(e: { target: EventTarget | null; clientX: number; clientY: number; pointerId: number }) {
  const el = (e.target as Element | null)?.closest('.card.front') as HTMLElement | null
  if (!el) return
  drag = { el, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }
  el.classList.add('dragging')
  // capture keeps the drag alive if the pointer leaves the card; with an inactive
  // pointer id (e.g. a programmatically dispatched event) it throws, but the drag
  // still works through normal bubbling, so the failure is safe to ignore.
  try {
    el.setPointerCapture(e.pointerId)
  } catch {
    /* pointer not active — drag continues via bubbled pointermove/pointerup */
  }
}

export function deckMove(e: { clientX: number; clientY: number }) {
  if (!drag) return
  drag.dx = e.clientX - drag.x
  drag.dy = e.clientY - drag.y
  const { el, dx, dy } = drag
  el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 16}deg)`
  const up = -dy > Math.abs(dx)
  const yes = el.querySelector('.s-yes') as HTMLElement | null
  const no = el.querySelector('.s-no') as HTMLElement | null
  const pass = el.querySelector('.s-pass') as HTMLElement | null
  if (yes) yes.style.opacity = up ? '0' : String(Math.max(0, Math.min(1, dx / 90)))
  if (no) no.style.opacity = up ? '0' : String(Math.max(0, Math.min(1, -dx / 90)))
  if (pass) pass.style.opacity = up ? String(Math.min(1, -dy / 90)) : '0'
}

export function deckEnd() {
  if (!drag) return
  const { el, dx, dy } = drag
  drag = null
  el.classList.remove('dragging')
  const dir: SwipeDir | null =
    -dy > 110 && -dy > Math.abs(dx) ? 'pass' : dx > 110 ? 'yes' : dx < -110 ? 'no' : null
  if (dir) swipe(dir)
  else {
    el.style.transform = 'none'
    $$('.stamp', el).forEach((s) => (s as HTMLElement).style.opacity = '0')
  }
}

/* ───────── Swipe demo: dummy cards show each move once ───────── */

let tutRun = 0
const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
const ARR = (d: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`

export async function playTutorial() {
  const run = ++tutRun
  const S = store.get()
  if (S.idx >= STYLE_N) return
  const tut = $('#tut')
  if (!tut) return
  tut.innerHTML =
    TUT.map(
      (t) =>
        `<div class="tcard" style="--g1:${t.g[0]};--g2:${t.g[1]}"><div class="tc-art"></div><div class="tc-body"><i></i><i></i><i class="s"></i></div><span class="stamp s-${t.dir}">${t.word}</span></div>`,
    ).join('') + '<span class="tdot"></span><div class="tcap"></div><span class="tskip">Tap to skip</span>'
  store.update((s) => {
    s.tutoring = true
  })
  const cards = $$('.tcard', tut)
  const dot = $('.tdot', tut) as HTMLElement | null
  const cap = $('.tcap', tut) as HTMLElement | null
  if (!dot || !cap) return
  const stack = (from: number) =>
    cards.forEach((c, k) => {
      const r = k - from
      if (r < 0) return
      const d = Math.min(r, 2)
      const h = c as HTMLElement
      h.style.zIndex = String(10 - r)
      h.style.transform = r ? `translateY(${d * 16}px) scale(${1 - d * 0.05})` : 'none'
    })
  stack(0)
  await pause(600)
  const ease = 'cubic-bezier(.4,0,.2,1)'
  for (let i = 0; i < TUT.length; i++) {
    if (run !== tutRun) return
    const t = TUT[i]
    const c = cards[i] as HTMLElement
    const W = c.offsetWidth
    const H = c.offsetHeight
    cap.className = 'tcap show ' + t.dir
    cap.innerHTML = `${ARR(t.arrow)}<span>${t.how} for <b>${t.word}</b></span>`
    // a finger lands on the card...
    dot.animate(
      [
        { opacity: 0, transform: 'translate(-50%, -50%) scale(1.6)' },
        { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' },
      ],
      { duration: 280, fill: 'forwards', easing: 'ease-out' },
    )
    await pause(380)
    if (run !== tutRun) return
    // ...drags it partway, so the stamp shows...
    const mx = t.x * W * 0.42
    const my = t.y * H * 0.24
    const mid = `translate(${mx}px, ${my}px) rotate(${t.x * 9}deg)`
    c.animate([{ transform: 'none' }, { transform: mid }], { duration: 700, fill: 'forwards', easing: ease })
    dot.animate(
      [
        { transform: 'translate(-50%, -50%)' },
        { transform: `translate(calc(-50% + ${mx}px), calc(-50% + ${my}px))` },
      ],
      { duration: 700, fill: 'forwards', easing: ease },
    )
    c.querySelector('.stamp')?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 350,
      delay: 250,
      fill: 'forwards',
    })
    await pause(950)
    if (run !== tutRun) return
    // ...and lets go: the card flies off
    dot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' })
    const out = `translate(${t.x * W * 1.7}px, ${t.y ? t.y * H * 1.3 : 50}px) rotate(${t.x * 24}deg)`
    await c
      .animate([{ transform: mid, opacity: 1 }, { transform: out, opacity: 0 }], {
        duration: 420,
        fill: 'forwards',
        easing: 'ease-in',
      })
      .finished
    stack(i + 1)
    await pause(i < TUT.length - 1 ? 350 : 500)
  }
  endTutorial(run)
}

export function endTutorial(run?: number) {
  if (run !== undefined && run !== tutRun) return
  tutRun++
  const S = store.get()
  if (!S.tutoring) return
  store.update((s) => {
    s.tutoring = false
    s.tutSeen = true
  })
  const tut = $('#tut')
  if (tut) tut.innerHTML = ''
  if (S.step === 6 && S.idx < STYLE_N) {
    orbi.say('Your turn! Right for <b>yes</b>, left for <b>no</b>, up to <b>skip</b>.', 'happy')
  }
}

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
  if (S.step < 0 || S.step > LAST) return
  lastFocus = document.activeElement as HTMLElement | null
  store.update((s) => {
    s.drawerOpen = true
  })
  setTimeout(() => $('#drawerClose')?.focus({ preventScroll: true }), 50)
  orbi.say(completeness() < 100 ? 'This fills in as you answer.' : 'All filled in. Change anything you like.')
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
