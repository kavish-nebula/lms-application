'use client'

import { store } from './store'
import { EMBED } from './env'
import { STYLE_N } from './data'
import { go } from './actions'
import type { LearnerProfile } from './learner-types'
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

const hasAnything = (p: LearnerProfile) => !!(p.name || p.field || p.role || p.chips.length || p.rhythmDone || p.styleIdx || Object.keys(p.enrolled).length)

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

/** Restore saved answers, then keep saving. Returns a stop function. */
export function startProfileSync(): () => void {
  if (started || EMBED()) return () => {}
  started = true
  let stopped = false
  let last = ''
  let timer: ReturnType<typeof setTimeout> | undefined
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
    }).catch(() => {
      last = '' // try again on the next change
    })
  }

  const listen = () => {
    if (stopped) return
    last = JSON.stringify(profileOf(store.get()))
    unsub = store.subscribe(() => {
      clearTimeout(timer)
      timer = setTimeout(save, 600)
    })
  }

  const restart = new URLSearchParams(location.search).has('restart')
  if (restart) listen()
  else {
    fetch('/api/learner', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { profile: LearnerProfile | null } | null) => {
        // only restore if the learner hasn't started answering in the meantime
        if (!stopped && d?.profile && !hasAnything(profileOf(store.get()))) {
          restore(d.profile)
          // someone who finished onboarding comes back to their dashboard, not to the welcome screen
          if (d.profile.max >= 7 && store.get().step === -1) go(7)
        }
      })
      .catch(() => {})
      .finally(listen)
  }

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
    flush()
    unsub()
    removeEventListener('pagehide', flush)
  }
}
