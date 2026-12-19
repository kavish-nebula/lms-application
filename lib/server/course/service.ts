import 'server-only'
import { createHash } from 'node:crypto'
import {
  STAGES,
  type CourseEvent,
  type CoursePayload,
  type CourseProgress,
  type EventResult,
  type ModuleProgress,
  type ModuleReveals,
  type PracticeResult,
  type PublicCourse,
  type PublicItem,
  type PublicModule,
  type QuizResult,
  type StageId,
} from '@/lib/course/types'
import { emptyModule } from '@/lib/course/rules'
import { learners, type LearnerRecord } from '@/lib/server/store'
import { ApiError } from '@/lib/server/errors'
import { courseSource } from './content'
import type { SrcCourse, SrcItem, SrcModule } from './content/types'

/* ───────── Six-stage course player: the server side ─────────
   Builds the public view of a course for one learner (no answer keys), keeps
   their progress, and enforces every rule: module and stage order, hint and
   reveal limits, quiz grading and the pass mark. The browser only ever sends
   what the learner did. */

const h = (...parts: string[]) => createHash('sha256').update(parts.join('|')).digest('hex')

/** A stable id for each block, the same for every learner and across versions (as long as the key stays). */
const step = (c: SrcCourse, m: SrcModule, ...rest: string[]) => [c.id, m.key, ...rest].join('.')

/** Option ids differ per learner, so they can't be shared as an answer list. */
const optId = (lid: string, stepId: string, key: string) => h(lid, stepId, key).slice(0, 10)

const shuffled = <T extends { key: string }>(xs: T[], seed: string) =>
  [...xs].sort((a, b) => h(seed, a.key).localeCompare(h(seed, b.key)))

const finalStep = (c: SrcCourse, it: SrcItem) => `${c.id}.final.${it.key}`

const quizVariant = (m: SrcModule, mp: ModuleProgress) => mp.quiz.length % m.quiz.variants.length

function publicItem(lid: string, stepId: string, it: SrcItem, seed: string): PublicItem {
  return {
    stepId,
    prompt: it.prompt,
    options: shuffled(it.options, `${lid}|${seed}`).map((o) => ({ id: optId(lid, stepId, o.key), text: o.text })),
    hintCount: it.hints.length,
  }
}

function publicModule(lid: string, c: SrcCourse, m: SrcModule, index: number, mp: ModuleProgress): PublicModule {
  const s = (...r: string[]) => step(c, m, ...r)
  const variant = quizVariant(m, mp)
  return {
    id: m.key,
    index,
    title: m.title,
    objectives: m.objectives,
    hook: { stepId: s('hook'), ...m.hook },
    concept: {
      stepId: s('concept'),
      videos: m.videos.map((v) => ({ stepId: s('concept', v.key), code: v.code, title: v.title, goal: v.goal, concepts: v.concepts, duration: v.duration, script: v.script, src: v.src })),
    },
    worked: {
      stepId: s('worked'),
      problem: m.worked.problem,
      steps: m.worked.steps.map((x) => ({ stepId: s('worked', x.key), title: x.title, body: x.body })),
      takeaway: m.worked.takeaway,
      yourTurn: m.worked.yourTurn,
    },
    practice: { stepId: s('practice'), items: m.practice.map((it) => publicItem(lid, s('practice', it.key), it, 'p')) },
    scenario: {
      stepId: s('scenario'),
      title: m.scenario.title,
      context: m.scenario.context,
      decision: m.scenario.decision,
      options: shuffled(m.scenario.options, `${lid}|sc`).map((o) => ({ id: optId(lid, s('scenario'), o.key), text: o.text })),
    },
    quiz: {
      stepId: s('quiz'),
      passPct: m.quiz.passPct,
      // a new attempt gets the next question set, in a fresh order
      questions: m.quiz.variants[variant].map((it) => publicItem(lid, s('quiz', it.key), it, `q${mp.quiz.length}`)),
      variant,
      variants: m.quiz.variants.length,
    },
  }
}

function newProgress(c: SrcCourse): CourseProgress {
  const now = new Date().toISOString()
  return { version: c.version, startedAt: now, updatedAt: now, lastModule: null, lastStage: null, modules: {} }
}

function progressOf(rec: LearnerRecord, c: SrcCourse): CourseProgress {
  rec.courses ??= {}
  let p = rec.courses[c.id]
  // a new version keeps progress for modules whose keys still exist (step ids are stable)
  if (!p) p = rec.courses[c.id] = newProgress(c)
  if (p.version !== c.version) {
    const keep = new Set(c.modules.map((m) => m.key))
    p.modules = Object.fromEntries(Object.entries(p.modules).filter(([k]) => keep.has(k)))
    p.version = c.version
  }
  return p
}

const findItem = (items: SrcItem[], c: SrcCourse, m: SrcModule, stage: string, stepId: string) =>
  items.find((it) => step(c, m, stage, it.key) === stepId)

function practiceResult(lid: string, c: SrcCourse, m: SrcModule, it: SrcItem, chosenKey: string | null, st: { correct: boolean; revealed: boolean }): PracticeResult {
  const stepId = step(c, m, 'practice', it.key)
  const right = it.options.find((o) => o.correct)!
  const chosen = it.options.find((o) => o.key === chosenKey)
  const open = st.correct || st.revealed
  return {
    correct: st.correct,
    feedback: st.revealed && !st.correct ? right.rationale : (chosen ?? right).rationale,
    answerId: open ? optId(lid, stepId, right.key) : undefined,
  }
}

function quizResultOf(c: SrcCourse, m: SrcModule, attempt: ModuleProgress['quiz'][number], nextVariant: number): QuizResult {
  const set = m.quiz.variants[attempt.variant] ?? []
  return {
    score: attempt.score,
    total: attempt.total,
    passed: attempt.passed,
    passPct: m.quiz.passPct,
    items: Object.fromEntries(
      set.map((it) => [step(c, m, 'quiz', it.key), attempt.items[it.key] ? { correct: true } : { correct: false, review: it.review }]),
    ),
    nextVariant,
  }
}

function revealsOf(lid: string, c: SrcCourse, p: CourseProgress): Record<string, ModuleReveals> {
  const out: Record<string, ModuleReveals> = {}
  for (const m of c.modules) {
    const mp = p.modules[m.key]
    if (!mp) continue
    const r: ModuleReveals = { hints: {}, practice: {}, scenario: null, quiz: null }
    for (const it of m.practice) {
      const stepId = step(c, m, 'practice', it.key)
      const st = mp.practice[stepId]
      if (!st) continue
      if (st.hintsUsed) r.hints[stepId] = it.hints.slice(0, st.hintsUsed)
      if (st.correct || st.revealed) r.practice[stepId] = practiceResult(lid, c, m, it, null, st)
    }
    if (mp.scenarioChoice) {
      const o = m.scenario.options.find((x) => optId(lid, step(c, m, 'scenario'), x.key) === mp.scenarioChoice)
      if (o) r.scenario = { choice: mp.scenarioChoice, consequence: o.consequence, debrief: m.scenario.debrief, expert: o.expert }
    }
    const last = mp.quiz.at(-1)
    if (last) r.quiz = quizResultOf(c, m, last, quizVariant(m, mp))
    out[m.key] = r
  }
  return out
}

function payloadFor(lid: string, c: SrcCourse, p: CourseProgress): CoursePayload {
  const course: PublicCourse = {
    id: c.id,
    version: c.version,
    title: c.title,
    template: c.template,
    modules: c.modules.map((m, i) => publicModule(lid, c, m, i, p.modules[m.key] ?? emptyModule())),
    capstone: { stepId: `${c.id}.capstone`, ...c.capstone },
    final: {
      stepId: `${c.id}.final`,
      passPct: c.final.passPct,
      questions: c.final.questions.map((it) => publicItem(lid, finalStep(c, it), it, `f${p.final?.length ?? 0}`)),
    },
  }
  return { course, progress: p, reveals: revealsOf(lid, c, p) }
}

function sourceOf(courseId: string): SrcCourse {
  const c = courseSource(courseId)
  if (!c) throw new ApiError('There is no such course.', 404)
  return c
}

export async function loadCourse(lid: string, courseId: string): Promise<CoursePayload> {
  const c = sourceOf(courseId)
  const { rec } = await learners.update(lid, (r) => void progressOf(r, c))
  return payloadFor(lid, c, rec.courses![c.id])
}

export async function resetCourse(lid: string, courseId: string): Promise<CoursePayload> {
  const c = sourceOf(courseId)
  const { rec } = await learners.update(lid, (r) => {
    r.courses ??= {}
    r.courses[c.id] = newProgress(c)
  })
  return payloadFor(lid, c, rec.courses![c.id])
}

/* ───────── Events ───────── */

const STAGE_SET = new Set<string>(STAGES)

export function parseEvent(raw: unknown): CourseEvent | null {
  if (!raw || typeof raw !== 'object') return null
  const e = raw as Record<string, unknown>
  const str = (k: string) => (typeof e[k] === 'string' && (e[k] as string).length <= 200 ? (e[k] as string) : null)
  const answersOf = () => {
    const a = e.answers
    if (!a || typeof a !== 'object' || Array.isArray(a)) return null
    const answers: Record<string, string> = {}
    for (const [k, v] of Object.entries(a as Record<string, unknown>).slice(0, 50)) if (typeof v === 'string' && v.length <= 40) answers[k.slice(0, 200)] = v
    return answers
  }
  if (e.type === 'final') {
    const answers = answersOf()
    return answers ? { type: 'final', answers } : null
  }
  const moduleId = str('moduleId')
  if (!moduleId) return null
  switch (e.type) {
    case 'visit': {
      const stage = str('stage')
      return stage && STAGE_SET.has(stage) ? { type: 'visit', moduleId, stage: stage as StageId } : null
    }
    case 'complete': {
      const stage = str('stage')
      return stage === 'hook' || stage === 'worked' || stage === 'scenario' ? { type: 'complete', moduleId, stage } : null
    }
    case 'video':
      return str('videoId') ? { type: 'video', moduleId, videoId: str('videoId')! } : null
    case 'worked-step':
      return { type: 'worked-step', moduleId }
    case 'hint':
    case 'reveal':
      return str('itemId') ? { type: e.type, moduleId, itemId: str('itemId')! } : null
    case 'practice':
      return str('itemId') && str('optionId') ? { type: 'practice', moduleId, itemId: str('itemId')!, optionId: str('optionId')! } : null
    case 'scenario':
      return str('optionId') ? { type: 'scenario', moduleId, optionId: str('optionId')! } : null
    case 'quiz': {
      const answers = answersOf()
      return answers ? { type: 'quiz', moduleId, answers } : null
    }
  }
  return null
}

const STAGE_OF: Record<CourseEvent['type'], StageId | null> = {
  visit: null,
  complete: null,
  video: 'concept',
  'worked-step': 'worked',
  hint: 'practice',
  practice: 'practice',
  reveal: 'practice',
  scenario: 'scenario',
  quiz: 'quiz',
  final: null,
}

interface Applied {
  quiz?: QuizResult
  /** the option key picked in a practice try */
  picked?: string
}

/** Grade a final assessment attempt on the server and record it. */
function applyFinal(lid: string, c: SrcCourse, p: CourseProgress, answers: Record<string, string>): Applied {
  const set = c.final.questions
  const items: Record<string, boolean> = {}
  for (const it of set) {
    const stepId = finalStep(c, it)
    const chosen = answers[stepId]
    if (!chosen) throw new ApiError('Answer every question before submitting.')
    const o = it.options.find((x) => optId(lid, stepId, x.key) === chosen)
    if (!o) throw new ApiError('One of the answers is not part of its question.')
    items[it.key] = !!o.correct
  }
  const score = Object.values(items).filter(Boolean).length
  const passed = score / set.length >= c.final.passPct / 100
  const attempt = { at: new Date().toISOString(), variant: 0, score, total: set.length, passed, items }
  ;(p.final ??= []).push(attempt)
  return {
    quiz: {
      score,
      total: set.length,
      passed,
      passPct: c.final.passPct,
      items: Object.fromEntries(set.map((it) => [finalStep(c, it), items[it.key] ? { correct: true } : { correct: false, review: it.review }])),
      nextVariant: 0,
    },
  }
}

function apply(lid: string, c: SrcCourse, p: CourseProgress, ev: CourseEvent): Applied {
  if (ev.type === 'final') return applyFinal(lid, c, p, ev.answers)
  const m = c.modules.find((x) => x.key === ev.moduleId)
  if (!m) throw new ApiError('There is no such module.', 404)
  const mp = (p.modules[m.key] ??= emptyModule())
  const stage = ev.type === 'visit' || ev.type === 'complete' ? ev.stage : STAGE_OF[ev.type]!
  const now = new Date().toISOString()
  const finish = (s: StageId) => void (mp.done[s] ??= now)
  p.lastModule = m.key
  p.lastStage = stage

  switch (ev.type) {
    case 'visit':
      return {}
    case 'complete':
      if (ev.stage === 'worked' && mp.workedRevealed < m.worked.steps.length) throw new ApiError('Go through every step of the worked example first.')
      if (ev.stage === 'scenario' && !mp.scenarioChoice) throw new ApiError('Make a decision in the scenario first.')
      finish(ev.stage)
      return {}
    case 'video': {
      const v = m.videos.find((x) => step(c, m, 'concept', x.key) === ev.videoId)
      if (!v) throw new ApiError('There is no such video.', 404)
      if (!mp.videos.includes(ev.videoId)) mp.videos.push(ev.videoId)
      if (m.videos.every((x) => mp.videos.includes(step(c, m, 'concept', x.key)))) finish('concept')
      return {}
    }
    case 'worked-step':
      mp.workedRevealed = Math.min(m.worked.steps.length, mp.workedRevealed + 1)
      return {}
    case 'hint':
    case 'practice':
    case 'reveal': {
      const it = findItem(m.practice, c, m, 'practice', ev.itemId)
      if (!it) throw new ApiError('There is no such practice item.', 404)
      const st = (mp.practice[ev.itemId] ??= { tries: 0, correct: false, revealed: false, hintsUsed: 0 })
      let picked: string | undefined
      if (ev.type === 'hint') {
        if (st.hintsUsed >= it.hints.length) throw new ApiError('No more hints for this one.')
        st.hintsUsed++
      } else if (ev.type === 'reveal') {
        if (st.tries < 2 && !st.correct) throw new ApiError('Try it twice before showing the answer.')
        st.revealed = true
      } else {
        if (st.correct || st.revealed) throw new ApiError('You have already finished this one.')
        const o = it.options.find((x) => optId(lid, ev.itemId, x.key) === ev.optionId)
        if (!o) throw new ApiError('That option is not part of this item.')
        st.tries++
        st.correct = !!o.correct
        picked = o.key
      }
      if (m.practice.every((x) => {
        const s = mp.practice[step(c, m, 'practice', x.key)]
        return s && (s.correct || s.revealed)
      })) finish('practice')
      return { picked }
    }
    case 'scenario': {
      if (mp.scenarioChoice) throw new ApiError('You have already made your decision here.')
      const o = m.scenario.options.find((x) => optId(lid, step(c, m, 'scenario'), x.key) === ev.optionId)
      if (!o) throw new ApiError('That option is not part of this scenario.')
      mp.scenarioChoice = ev.optionId
      return {}
    }
    case 'quiz': {
      const variant = quizVariant(m, mp)
      const set = m.quiz.variants[variant]
      const items: Record<string, boolean> = {}
      for (const it of set) {
        const stepId = step(c, m, 'quiz', it.key)
        const chosen = ev.answers[stepId]
        if (!chosen) throw new ApiError('Answer every question before submitting.')
        const o = it.options.find((x) => optId(lid, stepId, x.key) === chosen)
        if (!o) throw new ApiError('One of the answers is not part of its question.')
        items[it.key] = !!o.correct
      }
      const score = Object.values(items).filter(Boolean).length
      const passed = score / set.length >= m.quiz.passPct / 100
      const attempt = { at: now, variant, score, total: set.length, passed, items }
      mp.quiz.push(attempt)
      if (passed) finish('quiz')
      return { quiz: quizResultOf(c, m, attempt, quizVariant(m, mp)) }
    }
  }
}

export async function handleCourseEvent(lid: string, courseId: string, ev: CourseEvent): Promise<EventResult> {
  const c = sourceOf(courseId)
  const { rec, result } = await learners.update(lid, (r) => {
    const p = progressOf(r, c)
    const q = apply(lid, c, p, ev)
    p.updatedAt = new Date().toISOString()
    return q
  })
  const p = rec.courses![c.id]
  const out: EventResult = { ...payloadFor(lid, c, p), quiz: result.quiz }
  // a practice try: explain the option they picked (a wrong pick never reveals the answer)
  if (ev.type === 'practice' && result.picked) {
    const m = c.modules.find((x) => x.key === ev.moduleId)!
    const it = findItem(m.practice, c, m, 'practice', ev.itemId)!
    out.reveals[m.key].practice[ev.itemId] = practiceResult(lid, c, m, it, result.picked, p.modules[m.key].practice[ev.itemId])
  }
  return out
}
