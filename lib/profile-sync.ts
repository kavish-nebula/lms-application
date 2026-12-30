'use client'

import { store } from './store'
import { EMBED, cap } from './env'
import { STYLE_N } from './data'
import { go } from './actions'
import { questionsDone, type LearnerProfile } from './learner-types'
import type { OnboardingState } from './types'

/* ───────── Saving the onboarding answers against the learner ─────────
   The onboarding UI is unchanged: this only listens to its store. Answers are
   saved to the server as they change (debounced), and restored when the
   learner comes back, so courses (and the dashboard) can resume. Restarting
   onboarding (?restart) skips the restore, and the new answers replace the
   old ones as they are given. Embedded mode (?embed) never saves. */

export function profileOf(s: OnboardingState): LearnerProfile {
  return {
    name: s.name,
    field: s.field,
    fieldOther: s.fieldOther,
    role: s.role,
    roleOther: s.roleOther,
    goalText: s.goalText,
    chips: s.chips,
    hours: s.hours,
    weeks: s.weeks,
    rhythmDone: s.rhythmDone,
    styles: s.styles,
    styleIdx: s.idx,
    deckDone: s.deckDone,
    tutSeen: s.tutSeen,
    enrolled: s.enrolled,
    max: s.max,
  }
}

// skipping the questions is an answer too: someone who did comes back to their home, not to the welcome
const hasAnything = (p: LearnerProfile) => !!(questionsDone(p) || p.name || p.field || p.role || p.chips.length || p.rhythmDone || p.styleIdx || Object.keys(p.enrolled).length)

function restore(p: LearnerProfile) {
  store.update((s) => {
    s.name = p.name
    s.field = p.field
    s.fieldOther = p.fieldOther
    s.role = p.role
    s.roleOther = p.roleOther
    s.goalText = p.goalText
    s.chips = p.chips
    s.chipsNonce++
    s.hours = p.hours
    s.weeks = p.weeks
    s.rhythmDone = p.rhythmDone
    s.styles = p.styles
    s.idx = p.styleIdx
    // cards added since they answered still need answering
    s.deckDone = p.deckDone && p.styleIdx >= STYLE_N
    s.tutSeen = p.tutSeen
    s.enrolled = p.enrolled
    // keep the header's progress segments clickable up to where they got
    s.max = Math.max(s.max, Math.min(p.max, 7))
  })
}

let started = false
/** Read once from the address and then taken out of it, so refreshing the page does not restart onboarding again. */
let restart: boolean | null = null

function wantsRestart() {
  if (restart !== null) return restart
  const url = new URL(location.href)
  restart = url.searchParams.has('restart')
  if (restart) {
    url.searchParams.delete('restart')
    url.searchParams.delete('theme')
    history.replaceState(history.state, '', url)
  }
  return restart
}

/** Restore saved answers, then keep saving. Returns a stop function. */
export function startProfileSync(): () => void {
  if (started || EMBED()) return () => {}
  started = true
  let stopped = false
  let last = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  let retry: ReturnType<typeof setTimeout> | undefined
  let unsub = () => {}

  const save = () => {
    const p = profileOf(store.get())
    const key = JSON.stringify(p)
    if (key === last || !hasAnything(p)) return
    last = key
    void fetch('/api/learner', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ profile: p }),
      keepalive: true,
    })
      .then((r) => {
        if (!r.ok) throw new Error('not saved')
      })
      .catch(() => {
        last = '' // try again on the next change
      })
  }

  const listen = (saved = true) => {
    if (stopped) return
    last = saved ? JSON.stringify(profileOf(store.get())) : ''
    unsub = store.subscribe(() => {
      clearTimeout(timer)
      timer = setTimeout(save, 600)
    })
  }

  const load = () => {
    fetch('/api/learner', { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error('not loaded')
        return r.json()
      })
      .then((d: { profile: LearnerProfile | null }) => {
        if (stopped) return
        // only restore if the learner hasn't started answering in the meantime
        const answering = hasAnything(profileOf(store.get()))
        if (d.profile && !answering) {
          restore(d.profile)
          // someone who finished onboarding comes back to their dashboard, not to the welcome screen
          if (questionsDone(d.profile) && store.get().step === -1) go(7)
        }
        if (store.get().name) return listen(!answering)
        // the name they signed up with, so it is not asked for twice
        return fetch('/api/auth', { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
          .then((a: { user?: { name?: string } | null } | null) => {
            const name = a?.user?.name?.trim().split(/\s+/)[0]
            if (name && !stopped && !store.get().name) store.update((s) => { s.name = cap(name).slice(0, 24) })
            listen(!answering)
          })
      })
      .catch(() => {
        // nothing is saved until the old answers are known, so a failed load can never overwrite them
        if (!stopped) retry = setTimeout(load, 4000)
      })
  }
  if (wantsRestart()) listen()
  else load()

  // leaving the page flushes a pending save
  const flush = () => {
    if (timer) {
      clearTimeout(timer)
      save()
    }
  }
  addEventListener('pagehide', flush)

  return () => {
    stopped = true
    started = false
    clearTimeout(retry)
    flush()
    unsub()
    removeEventListener('pagehide', flush)
  }
}
