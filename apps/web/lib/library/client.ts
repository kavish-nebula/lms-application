'use client'

import { useEffect, useState } from 'react'
import { Store, useStore } from '@/lib/store'
import { nextStage } from '@knowlab/shared/rules'
import type { AskReply, EventResult, ItemResult, ModuleEvent, ModulePayload, PlayerPrefs, QuizResult, SeeRef, StageId } from '@knowlab/shared/types'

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
  /** every pre-check question explained, once the last one is answered */
  explained: Record<string, ItemResult> | null
  /** 1 when the last move went forward through the module, -1 when it went back (drives the slide direction) */
  dir: 1 | -1
  /** the open lesson in the concept stage (index into its videos) */
  topic: number
  /** the open screen of the stage ('' lets the stage choose where to start) */
  part: string
  /** the cheat sheet panel */
  sheet: boolean
  /** a lesson step to open on, after "see where this is explained" (n changes each time, so asking twice works) */
  focus: { topic: number; step: number; n: number } | null
  /** where the learner came from, for the way back */
  back: { stage: StageId; topic: number; part: string; label: string } | null
  /** the Ask panel, and what was said in it (gone when the page closes) */
  askOpen: boolean
  asking: boolean
  chat: { id: number; q: string; reply: AskReply | null; error?: string }[]
  /** goes up when the learner starts the module over, so every card on the page starts over too */
  resets: number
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
  explained: null,
  dir: 1,
  topic: 0,
  part: '',
  sheet: false,
  focus: null,
  back: null,
  askOpen: false,
  asking: false,
  chat: [],
  resets: 0,
})

export const usePlayer = () => useStore(player)

// what a learner has typed or picked but not finished: a card forgets it when they open another stage or a lesson, this does not
const drafts = new Map<string, unknown>()

/** State that is still there when the learner comes back to the card, until the page closes or the module is started over. */
export function useKept<T>(key: string, first: () => T) {
  const [v, setV] = useState<T>(() => (drafts.has(key) ? (drafts.get(key) as T) : first()))
  useEffect(() => {
    drafts.set(key, v)
  }, [key, v])
  return [v, setV] as const
}

/** Another person may sign in on this page next: forget what the last one had open, typed or picked. */
export function forgetLearner() {
  drafts.clear()
  // a reply still on its way belongs to the last person too
  opened++
  player.update((s) => {
    s.data = null
    s.chat = []
    s.quizResult = null
    s.precheckResult = null
  })
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith('nkl-mission-')) sessionStorage.removeItem(k)
  } catch {
    // storage is switched off, so nothing was kept there
  }
}

/** Forget what was typed or picked in one version of a module: in the given tasks, or in all of it. */
function forgetDrafts({ module: m }: ModulePayload, items?: string[]) {
  for (const k of drafts.keys()) if (k.startsWith(`${m.id}@${m.version}/`) && (!items || items.some((id) => k.includes(`/${id}/`)))) drafts.delete(k)
}

/** One card's drafts belong to one module, one version of it and one field. */
export const draftKey = (d: ModulePayload, what: string) => `${d.module.id}@${d.module.version}/${d.edition?.sector ?? ''}/${what}`

/**
 * Which screen of a stage is open. `first` picks the one to start on and is asked once, when the stage opens:
 * finishing something must not move the learner on before they have read what it says.
 */
export function usePart(first: () => string) {
  const { part } = usePlayer()
  const [start] = useState(first)
  return part || start
}

/** Which way the next screen comes in: 1 forward, -1 back. */
export function setDir(dir: 1 | -1) {
  player.update((s) => {
    s.dir = dir
  })
}

export function openPart(part: string) {
  player.update((s) => {
    s.part = part
    s.notice = null
  })
}

class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
  }
}

async function api<T>(path: string, init?: RequestInit, base = player.get().base): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    cache: 'no-store',
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  }).catch(() => {
    throw new Error('We can’t reach Nebula KnowLab. Check your connection and try again.')
  })
  const body = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new HttpError(body.error || `Request failed (${res.status})`, res.status)
  return body
}

// goes up each time a module is opened, so a reply meant for an earlier page is recognised and dropped
let opened = 0
// one change at a time: replies then always arrive in the order the learner acted
let queue: Promise<unknown> = Promise.resolve()
function inTurn<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn)
  queue = run.catch(() => {})
  return run
}

const untouched = (d: ModulePayload) => {
  const p = d.progress
  return !Object.keys(p.done).length && !p.videos.length && !p.workedRevealed && !Object.keys(p.items).length && !p.scenarioChoice && !p.quiz.length
}

const firstOpenTopic = (d: ModulePayload) => Math.max(0, d.module.concept.videos.findIndex((v) => !d.progress.videos.includes(v.stepId)))

export async function loadPlayer(base: string) {
  const mine = ++opened
  queue = Promise.resolve()
  player.update((s) => {
    s.base = base
    s.busy = false
    s.status = 'loading'
    s.error = ''
    s.data = null
    s.notice = null
    s.quizResult = null
    s.precheckResult = null
    s.explained = null
    s.sheet = false
    s.focus = null
    s.back = null
    s.askOpen = false
    s.asking = false
    s.chat = []
  })
  try {
    const data = await api<ModulePayload>('')
    if (mine !== opened) return
    // the author may have changed the tasks since the last preview, and a preview's version is always 0
    if (data.preview) forgetDrafts(data)
    player.update((s) => {
      s.data = data
      s.status = 'ready'
      // resume where the learner stopped; a fresh module may open on its pre-check
      const stages = data.module.stages
      s.stage = data.state.lastStage && stages.includes(data.state.lastStage) ? data.state.lastStage : nextStage(stages, data.progress)
      s.topic = firstOpenTopic(data)
      s.part = ''
      s.view = data.module.precheck && data.prefs.offerPrecheck && untouched(data) && !data.state.lastStage && !data.preview ? 'precheck' : 'stage'
      s.dir = 1
    })
  } catch (e) {
    if (mine !== opened) return
    player.update((s) => {
      s.status = e instanceof HttpError && e.status === 404 ? 'missing' : 'error'
      s.error = (e as Error).message
    })
  }
}

export async function send(ev: ModuleEvent, quiet = false): Promise<EventResult | null> {
  const mine = opened
  const { base } = player.get()
  if (!quiet)
    player.update((s) => {
      s.busy = true
      s.notice = null
    })
  try {
    const r = await inTurn(() => api<EventResult>('/event', { method: 'POST', body: JSON.stringify(ev) }, base))
    // the server cleared these tasks for every field's version, so nothing old may come back in them
    if (ev.type === 'practice-again') forgetDrafts(r, r.module.practice.items.map((it) => it.stepId))
    if (mine !== opened) return null
    player.update((s) => {
      // the module was republished while this page was open: start again from its first stage
      if (s.data && s.data.module.version !== r.module.version) {
        s.view = 'stage'
        s.stage = r.module.stages[0]
        s.topic = 0
        s.part = ''
        s.quizResult = null
        s.precheckResult = null
        s.explained = null
      }
      s.data = r
      if (!quiet) s.busy = false
      if (r.quiz) s.quizResult = r.quiz
      if (r.precheck) s.precheckResult = r.precheck
      if (r.explained) s.explained = r.explained
    })
    return r
  } catch (e) {
    if (!quiet && mine === opened)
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
    s.part = ''
    s.notice = null
    s.focus = null
    s.back = null
  })
  if (!d.lock) void send({ type: 'visit', stage }, true)
}

export function openView(view: 'precheck' | 'finish') {
  player.update((s) => {
    s.dir = view === 'finish' ? 1 : -1
    s.view = view
    s.part = ''
    s.notice = null
  })
}

/** Open one lesson of the concept stage. */
export function openTopic(i: number) {
  player.update((s) => {
    s.dir = i >= s.topic ? 1 : -1
    s.topic = i
    s.part = ''
    s.focus = null
    s.back = null
    s.notice = null
  })
}

/** Open the lesson step that explains something, remembering the question it was asked from. */
export function openSee(see: SeeRef, from?: { part: string; label: string }) {
  const s0 = player.get()
  const came = from && s0.view === 'stage' ? { stage: s0.stage, topic: s0.topic, ...from } : null
  if (s0.view !== 'stage' || s0.stage !== 'concept') openStage('concept', see.topic)
  player.update((s) => {
    s.topic = see.topic
    s.part = ''
    s.focus = { topic: see.topic, step: see.step, n: (s0.focus?.n ?? 0) + 1 }
    s.back = came
    s.askOpen = false
  })
}

/** Back to the question the learner came from. */
export function goBack() {
  const b = player.get().back
  if (!b) return
  if (b.stage === 'concept') openTopic(b.topic)
  else openStage(b.stage)
  player.update((s) => {
    s.part = b.part
  })
}

export function toggleAsk(open?: boolean) {
  player.update((s) => {
    s.askOpen = open ?? !s.askOpen
    if (s.askOpen) s.sheet = false
  })
}

let turns = 0
export async function ask(question: string) {
  const id = ++turns
  player.update((s) => {
    s.asking = true
    s.chat = [...s.chat, { id, q: question, reply: null }]
  })
  let done: Partial<PlayerUI['chat'][number]>
  try {
    done = { reply: await api<AskReply>('/ask', { method: 'POST', body: JSON.stringify({ question }) }) }
  } catch (e) {
    done = { error: (e as Error).message }
  }
  // the learner may have left meanwhile, or opened a module again with an empty chat
  if (!player.get().chat.some((c) => c.id === id)) return
  player.update((s) => {
    s.asking = false
    s.chat = s.chat.map((c) => (c.id === id ? { ...c, ...done } : c))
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
    if (s.sheet) s.askOpen = false
  })
}

export async function resetPlayer() {
  const mine = opened
  const { base } = player.get()
  try {
    const data = await inTurn(() => api<ModulePayload>('', { method: 'DELETE' }, base))
    if (mine !== opened) return
    drafts.clear()
    player.update((s) => {
      s.data = data
      s.resets++
      s.view = 'stage'
      s.stage = data.module.stages[0]
      s.topic = 0
      s.part = ''
      s.quizResult = null
      s.precheckResult = null
      s.explained = null
      s.notice = { kind: 'ok', text: data.preview ? 'Preview progress cleared.' : 'Progress cleared. You are back at the start of this module.' }
    })
  } catch (e) {
    if (mine !== opened) return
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
