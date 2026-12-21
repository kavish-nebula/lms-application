'use client'

import { Store, useStore } from '@/lib/store'
import { modOf, nextStage } from './rules'
import { STAGES, type CourseEvent, type CoursePayload, type EventResult, type QuizResult, type SectionId, type StageId } from './types'

/* ───────── Course player client state ─────────
   The server owns progress and grading. This store holds the latest payload
   plus view state (which module and stage are open). Every learner action
   goes through send(), and the reply replaces the payload whole. */

export interface CourseUI {
  courseId: string
  status: 'loading' | 'ready' | 'error'
  error: string
  data: CoursePayload | null
  moduleId: string | null
  stage: StageId
  busy: boolean
  /** a message about the last action (errors, saves) */
  notice: { kind: 'ok' | 'error'; text: string } | null
  /** the quiz result shown right after submitting */
  quizResult: Record<string, QuizResult>
  /** 1 when the last move went forward through the course, -1 when it went back (drives the slide direction) */
  dir: 1 | -1
  /** a module stage, or one of the course-level sections after the modules */
  section: 'module' | SectionId
  /** the open subtopic in the concept stage (index into its videos) */
  topic: number
}

export const coursePlayer = new Store<CourseUI>({
  courseId: '',
  status: 'loading',
  error: '',
  data: null,
  moduleId: null,
  stage: 'hook',
  busy: false,
  notice: null,
  quizResult: {},
  dir: 1,
  section: 'module',
  topic: 0,
})

export const useCourse = () => useStore(coursePlayer)

/** where the latest final assessment result is kept in quizResult */
export const FINAL_KEY = '__final'

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api/course/${coursePlayer.get().courseId}${path}`, {
    cache: 'no-store',
    ...init,
    headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
  })
  const body = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`)
  return body
}

export async function loadCourse(courseId: string) {
  coursePlayer.update((s) => {
    s.courseId = courseId
    s.status = 'loading'
    s.error = ''
  })
  try {
    const data = await api<CoursePayload>('')
    coursePlayer.update((s) => {
      s.data = data
      s.status = 'ready'
      // resume where the learner stopped
      const p = data.progress
      const m = p.lastModule && data.course.modules.some((x) => x.id === p.lastModule) ? p.lastModule : data.course.modules[0]?.id ?? null
      s.moduleId = m
      s.stage = m && p.lastStage ? p.lastStage : m ? nextStage(modOf(p, m)) : 'hook'
    })
  } catch (e) {
    coursePlayer.update((s) => {
      s.status = 'error'
      s.error = (e as Error).message
    })
  }
}

export async function send(ev: CourseEvent): Promise<EventResult | null> {
  coursePlayer.update((s) => {
    s.busy = true
    s.notice = null
  })
  try {
    const r = await api<EventResult>('/event', { method: 'POST', body: JSON.stringify(ev) })
    coursePlayer.update((s) => {
      s.data = r
      s.busy = false
      if (r.quiz) s.quizResult = { ...s.quizResult, [ev.type === 'final' ? FINAL_KEY : ev.moduleId]: r.quiz }
    })
    return r
  } catch (e) {
    coursePlayer.update((s) => {
      s.busy = false
      s.notice = { kind: 'error', text: (e as Error).message }
    })
    return null
  }
}

export function openStage(moduleId: string, stage: StageId, topic?: number) {
  const d = coursePlayer.get().data
  if (!d) return
  coursePlayer.update((s) => {
    if (stage === 'concept') {
      const vids = d.course.modules.find((x) => x.id === moduleId)?.concept.videos ?? []
      const seen = modOf(d.progress, moduleId).videos
      s.topic = topic ?? Math.max(0, vids.findIndex((v) => !seen.includes(v.stepId)))
    }
    s.dir = orderOf(d, 'module', moduleId, stage) >= orderOf(d, s.section, s.moduleId, s.stage) ? 1 : -1
    s.section = 'module'
    s.moduleId = moduleId
    s.stage = stage
    s.notice = null
  })
  void send({ type: 'visit', moduleId, stage })
}

/** Position in the course, used to slide forward or back. */
function orderOf(d: CoursePayload, section: CourseUI['section'], m: string | null, st: StageId) {
  const n = d.course.modules.length * STAGES.length
  if (section === 'capstone') return n
  if (section === 'final') return n + 1
  return (d.course.modules.find((x) => x.id === m)?.index ?? 0) * STAGES.length + STAGES.indexOf(st)
}

/** Open one subtopic of the current module's concept stage. */
export function openTopic(i: number) {
  coursePlayer.update((s) => {
    s.topic = i
  })
}

/** Open the capstone project or the final assessment. */
export function openSection(section: SectionId) {
  const d = coursePlayer.get().data
  if (!d) return
  coursePlayer.update((s) => {
    s.dir = orderOf(d, section, null, 'hook') >= orderOf(d, s.section, s.moduleId, s.stage) ? 1 : -1
    s.section = section
    s.notice = null
  })
}

export function openModule(moduleId: string) {
  const d = coursePlayer.get().data
  if (!d) return
  openStage(moduleId, nextStage(modOf(d.progress, moduleId)))
}

export function clearQuizResult(moduleId: string) {
  coursePlayer.update((s) => {
    const { [moduleId]: _drop, ...rest } = s.quizResult
    void _drop
    s.quizResult = rest
  })
}

export async function resetCourse() {
  try {
    const data = await api<CoursePayload>('', { method: 'DELETE' })
    coursePlayer.update((s) => {
      s.data = data
      s.moduleId = data.course.modules[0]?.id ?? null
      s.stage = 'hook'
      s.section = 'module'
      s.quizResult = {}
      s.notice = { kind: 'ok', text: 'Progress cleared. You are back at the start.' }
    })
  } catch (e) {
    coursePlayer.update((s) => {
      s.notice = { kind: 'error', text: (e as Error).message }
    })
  }
}
