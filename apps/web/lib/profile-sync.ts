'use client'

import { store } from './store'
import { EMBED, cap } from './env'
import { go } from './actions'
import { questionsDone, type LearnerProfile } from '@knowlab/shared/learner-types'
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
    needs: s.needs,
    styles: s.styles,
    enrolled: s.enrolled,
    max: s.max,
  }
}

// skipping the questions is an answer too: someone who did comes back to their home, not to the welcome
const hasAnything = (p: LearnerProfile) => !!(questionsDone(p) || p.name || p.field || p.role || p.chips.length || p.rhythmDone || Object.keys(p.needs ?? {}).length || Object.keys(p.enrolled).length)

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
    s.needs = p.needs ?? {}
    s.styles = p.styles
    s.enrolled = p.enrolled
    // keep the header's progress segments clickable up to where they got
    s.max = Math.max(s.max, Math.min(p.max, 7))
  })
}

let started = false
/** Saves what has changed without waiting, for a page that needs the newest answers on the server. */
export let saveAnswers: () => Promise<void> = async () => {}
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
  let listening = false

  // the save on its way, so nobody reads the server before it has arrived
  let saving: Promise<void> = Promise.resolve()
  const save = () => {
    const p = profileOf(store.get())
    const key = JSON.stringify(p)
    if (key === last || !hasAnything(p)) return
    last = key
    saving = fetch('/api/learner', {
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
    listening = true
    last = saved ? JSON.stringify(profileOf(store.get())) : ''
    const soon = () => {
      clearTimeout(timer)
      timer = setTimeout(save, 600)
    }
    unsub = store.subscribe(soon)
    // what they answered before this would otherwise wait for a next change, which may never come
    if (!saved) soon()
  }

  const load = () => {
    fetch('/api/learner', { cache: 'no-store' })
      .then((r) => {
        if (!r.ok) throw new Error('not loaded')
        return r.json()
      })
      .then((d: { profile: LearnerProfile | null; name?: string }) => {
        if (stopped) return
        // only restore if the learner hasn't started answering in the meantime
        const answering = hasAnything(profileOf(store.get()))
        if (d.profile && !answering) {
          restore(d.profile)
          // someone who finished onboarding comes back to their dashboard, not to the welcome screen
          if (questionsDone(d.profile) && store.get().step === -1) go(7)
        }
        if (d.name && !answering) {
          if (!store.get().name) store.update((s) => void (s.name = d.name!))
          // they were quicker than this answer
          if (store.get().step === 0) go(1)
        }
        if (store.get().name) return listen(!answering)
        const known = JSON.stringify(profileOf(store.get()))
        // the name they signed up with, so it is not asked for twice
        return fetch('/api/auth', { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
          .then((a: { user?: { name?: string } | null } | null) => {
            // whatever they answered while this was on its way still has to be saved
            const quick = JSON.stringify(profileOf(store.get())) !== known
            const name = a?.user?.name?.trim().split(/\s+/)[0]
            if (name && !stopped && !store.get().name) store.update((s) => { s.name = cap(name).slice(0, 24) })
            listen(!answering && !quick)
            if (quick && !stopped) save()
          })
      })
      .catch(() => {
        // nothing is saved until the old answers are known, so a failed load can never overwrite them
        if (!stopped) retry = setTimeout(load, 4000)
      })
  }
  saveAnswers = () => {
    clearTimeout(timer)
    // before the old answers are known nothing may be saved (see load)
    if (listening) save()
    return saving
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
    saveAnswers = async () => {}
    clearTimeout(retry)
    flush()
    unsub()
    removeEventListener('pagehide', flush)
  }
}
