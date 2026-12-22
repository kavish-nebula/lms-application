'use client'

import { Store, useStore } from '@/lib/store'
import { nextStage } from './rules'
import type { EventResult, ModuleEvent, ModulePayload, PlayerPrefs, QuizResult, StageId } from './types'

/* ───────── Module player client state ─────────
   The server owns progress and grading. This store holds the latest payload
   plus view state (which stage is open). Every learner action goes through
   send(), and the reply replaces the payload whole. The same store drives the
   Studio preview, pointed at the preview API. */

export interface PlayerUI {
  /** the API this player talks to: /api/module/<id> or the Studio preview */
  base: string
  status: 'loading' | 'ready' | 'error' | 'missing'
  error: string
  data: ModulePayload | null
  /** what the main column shows: a stage, the pre-check, or the wrap-up after the last stage */
  view: 'stage' | 'precheck' | 'finish'
  stage: StageId
  busy: boolean
  /** a message about the last action (errors, saves) */
  notice: { kind: 'ok' | 'error'; text: string } | null
  /** the quiz result shown right after submitting */
  quizResult: QuizResult | null
  precheckResult: QuizResult | null
  /** 1 when the last move went forward through the module, -1 when it went back (drives the slide direction) */
  dir: 1 | -1
  /** the open lesson in the concept stage (index into its videos; -1 when all are closed) */
  topic: number
  /** the cheat sheet panel */
  sheet: boolean
}

export const player = new Store<PlayerUI>({
  base: '',
  status: 'loading',
  error: '',
  data: null,
  view: 'stage',
  stage: 'hook',
  busy: false,
  notice: null,
  quizResult: null,
  precheckResult: null,
  dir: 1,
  topic: 0,
  sheet: false,
})

export const usePlayer = () => useStore(player)

class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
  }
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${player.get().base}${path}`, {
    cache: 'no-store',
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  })
  const body = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new HttpError(body.error || `Request failed (${res.status})`, res.status)
  return body
}

const untouched = (d: ModulePayload) => {
  const p = d.progress
  return !Object.keys(p.done).length && !p.videos.length && !p.workedRevealed && !Object.keys(p.items).length && !p.scenarioChoice && !p.quiz.length
}

const firstOpenTopic = (d: ModulePayload) => Math.max(0, d.module.concept.videos.findIndex((v) => !d.progress.videos.includes(v.stepId)))

export async function loadPlayer(base: string) {
  player.update((s) => {
    s.base = base
    s.status = 'loading'
    s.error = ''
    s.data = null
    s.notice = null
    s.quizResult = null
    s.precheckResult = null
    s.sheet = false
  })
  try {
    const data = await api<ModulePayload>('')
    if (player.get().base !== base) return
    player.update((s) => {
      s.data = data
      s.status = 'ready'
      // resume where the learner stopped; a fresh module may open on its pre-check
      const stages = data.module.stages
      s.stage = data.state.lastStage && stages.includes(data.state.lastStage) ? data.state.lastStage : nextStage(stages, data.progress)
      s.topic = firstOpenTopic(data)
      s.view = data.module.precheck && data.prefs.offerPrecheck && untouched(data) && !data.state.lastStage && !data.preview ? 'precheck' : 'stage'
      s.dir = 1
    })
  } catch (e) {
    player.update((s) => {
      s.status = e instanceof HttpError && e.status === 404 ? 'missing' : 'error'
      s.error = (e as Error).message
    })
  }
}

export async function send(ev: ModuleEvent, quiet = false): Promise<EventResult | null> {
  if (!quiet)
    player.update((s) => {
      s.busy = true
      s.notice = null
    })
  try {
    const r = await api<EventResult>('/event', { method: 'POST', body: JSON.stringify(ev) })
    player.update((s) => {
      // the module was republished while this page was open: start again from its first stage
      if (s.data && s.data.module.version !== r.module.version) {
        s.view = 'stage'
        s.stage = r.module.stages[0]
        s.topic = 0
        s.quizResult = null
        s.precheckResult = null
      }
      s.data = r
      if (!quiet) s.busy = false
      if (r.quiz) s.quizResult = r.quiz
      if (r.precheck) s.precheckResult = r.precheck
    })
    return r
  } catch (e) {
    if (!quiet)
      player.update((s) => {
        s.busy = false
        s.notice = { kind: 'error', text: (e as Error).message }
      })
    return null
  }
}

export function openStage(stage: StageId, topic?: number) {
  const d = player.get().data
  if (!d || !d.module.stages.includes(stage)) return
  const order = (v: PlayerUI['view'], st: StageId) => (v === 'precheck' ? -1 : v === 'finish' ? 99 : d.module.stages.indexOf(st))
  player.update((s) => {
    if (stage === 'concept') s.topic = topic ?? firstOpenTopic(d)
    s.dir = order('stage', stage) >= order(s.view, s.stage) ? 1 : -1
    s.view = 'stage'
    s.stage = stage
    s.notice = null
  })
  if (!d.lock) void send({ type: 'visit', stage }, true)
}

export function openView(view: 'precheck' | 'finish') {
  player.update((s) => {
    s.dir = view === 'finish' ? 1 : -1
    s.view = view
    s.notice = null
  })
}

/** Open one lesson of the concept stage (-1 closes them all). */
export function openTopic(i: number) {
  player.update((s) => {
    s.topic = i
  })
}

export function clearQuizResult() {
  player.update((s) => {
    s.quizResult = null
  })
}

export function toggleSheet(open?: boolean) {
  player.update((s) => {
    s.sheet = open ?? !s.sheet
  })
}

export async function resetPlayer() {
  try {
    const data = await api<ModulePayload>('', { method: 'DELETE' })
    player.update((s) => {
      s.data = data
      s.view = 'stage'
      s.stage = data.module.stages[0]
      s.topic = 0
      s.quizResult = null
      s.precheckResult = null
      s.notice = { kind: 'ok', text: data.preview ? 'Preview progress cleared.' : 'Progress cleared. You are back at the start of this module.' }
    })
  } catch (e) {
    player.update((s) => {
      s.notice = { kind: 'error', text: (e as Error).message }
    })
  }
}

/** Flip a player switch. The change shows at once and is saved against the learner. */
export async function setPref(key: keyof PlayerPrefs, value: boolean) {
  const before = player.get().data?.prefs
  if (!before) return
  player.update((s) => {
    if (s.data) s.data = { ...s.data, prefs: { ...s.data.prefs, [key]: value } }
  })
  try {
    const res = await fetch('/api/learner/prefs', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ [key]: value }) })
    if (!res.ok) throw new Error('Your setting could not be saved.')
  } catch (e) {
    player.update((s) => {
      if (s.data) s.data = { ...s.data, prefs: before }
      s.notice = { kind: 'error', text: (e as Error).message }
    })
  }
}
