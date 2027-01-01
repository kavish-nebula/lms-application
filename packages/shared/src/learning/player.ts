import {
  STAGES,
  type CatalogModule,
  type EventResult,
  type GuideDoc,
  type ItemDoc,
  type ItemResult,
  type ItemState,
  type LearnerModule,
  type ModuleDoc,
  type ModuleEvent,
  type ModuleLock,
  type ModulePayload,
  type ModuleProgress,
  type ModuleReveals,
  type ModuleStanding,
  type PlayerPrefs,
  type PublicItem,
  type PublicModule,
  type QuizAttempt,
  type QuizResult,
  type SectorId,
  type SeeRef,
  type Slot,
  type StageId,
} from '../types.ts'
import { allDone, criteriaMet, doneCount, emptyDoc, emptyProgress, finishedOrKnown, gapsOf, overviewLines, prefsFromAnswers, stagesOf } from '../rules.ts'
import { judge } from '../guide.ts'
import { carryOver, markItem } from '../marking.ts'
import { withoutNotes } from '../figure.ts'
import { SECTORS, SECTOR_LABEL, isSector, sectorOf } from '../sectors.ts'
import { looksPrivate } from '../private.ts'
import { ApiError } from './error.ts'
import { editionFor } from './edition.ts'
import type { LearnerState, LiveModule, NewEvent, Ports } from './ports.ts'

/* ───────── The module player: the server side ─────────
   Builds one learner's view of a published module (no answer keys), keeps
   their progress, and enforces every rule: prerequisites, hint and reveal
   limits, quiz grading, the pass mark and the one-try pre-check. The browser
   only ever sends what the learner did.

   The same code runs the Studio preview, against the working draft and a
   sandbox copy of progress that is never logged or counted. */

interface Src {
  id: string
  version: number
  /** the module as this learner gets it: the core, or the core with their field's edition laid over it */
  doc: ModuleDoc
  /** the field `doc` is set in, the general version, and every other field's version */
  sector: SectorId
  core: ModuleDoc
  editions: Map<SectorId, ModuleDoc>
  /** the version this learner last answered pre-check questions in, when it is an older one */
  was?: { version: number; precheck: ItemDoc[] }
}

export const prefsOf = (rec: LearnerState): PlayerPrefs => ({ ...prefsFromAnswers(rec.profile?.styles, rec.profile?.needs), ...(rec.prefs ?? {}) })

const touched = (p: ModuleProgress) => Object.keys(p.done).length > 0 || p.videos.length > 0 || p.workedRevealed > 0 || Object.keys(p.items).length > 0 || !!p.scenarioChoice || p.quiz.length > 0

export function standingOf(m: LiveModule, rec: LearnerState | null, liveIds: Set<string>): ModuleStanding {
  const lm = rec?.modules?.[m.id]
  if (lm?.completedAt) return 'done'
  if (lm?.precheck?.passed) return 'tested_out'
  const locked = m.doc.labels.prerequisites.some((p) => p !== m.id && liveIds.has(p) && !finishedOrKnown(rec?.modules?.[p]))
  if (locked) return 'locked'
  return lm && lm.version === m.version && touched(lm.progress) ? 'in_progress' : 'new'
}

export function progressOf(m: LiveModule, rec: LearnerState | null) {
  const stages = stagesOf(m.doc)
  const lm = rec?.modules?.[m.id]
  if (lm?.completedAt) return { done: stages.length, total: stages.length }
  return { done: lm && lm.version === m.version ? doneCount(stages, lm.progress) : 0, total: stages.length }
}

const STAGE_SET = new Set<string>(STAGES)

export function parseEvent(raw: unknown): ModuleEvent | null {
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
  switch (e.type) {
    case 'visit': {
      const stage = str('stage')
      return stage && STAGE_SET.has(stage) ? { type: 'visit', stage: stage as StageId } : null
    }
    case 'complete': {
      const stage = str('stage')
      return stage === 'hook' || stage === 'worked' || stage === 'scenario' ? { type: 'complete', stage } : null
    }
    case 'video':
      return str('videoId') ? { type: 'video', videoId: str('videoId')! } : null
    case 'worked-step':
    case 'practice-again':
    case 'dismiss-restart':
      return { type: e.type }
    case 'hint':
    case 'reveal':
      return str('itemId') ? { type: e.type, itemId: str('itemId')! } : null
    case 'answer':
      return str('itemId') && str('optionId') ? { type: 'answer', itemId: str('itemId')!, optionId: str('optionId')! } : null
    case 'solve': {
      const v = e.value
      // a written answer is one longer text; everything else is a list of short ids or words
      const long = Array.isArray(v) && v.length === 1
      if (!str('itemId') || !Array.isArray(v) || v.length > 20 || !v.every((x) => typeof x === 'string' && x.length <= (long ? 4000 : 120))) return null
      return { type: 'solve', itemId: str('itemId')!, value: v as string[] }
    }
    case 'scenario':
      return str('optionId') ? { type: 'scenario', optionId: str('optionId')! } : null
    case 'quiz': {
      const answers = answersOf()
      return answers ? { type: 'quiz', answers } : null
    }
    case 'precheck': {
      const v = e.value
      if (!str('itemId') || !Array.isArray(v) || v.length > 20 || !v.every((x) => typeof x === 'string' && x.length <= 120)) return null
      return { type: 'precheck', itemId: str('itemId')!, value: v as string[] }
    }
    case 'own':
      return typeof e.text === 'string' && e.text.length <= 4000 ? { type: 'own', text: e.text } : null
    case 'edition':
      return isSector(e.sector) ? { type: 'edition', sector: e.sector } : null
  }
  return null
}

/** The id one learner's browser has for one option of a question. */
export const optionId = (sign: Ports['sign'], lid: string, stepId: string, key: string) => sign([lid, stepId, key].join('|')).slice(0, 10)

export function createPlayer({ learners, content, sign }: Ports) {
  type Bucket = 'modules' | 'previews'

  const h = (...parts: string[]) => sign(parts.join('|'))

  /** A stable id for each block: the same for every learner and across versions, as long as its key stays. */
  const step = (src: Pick<Src, 'id'>, ...rest: string[]) => [src.id, ...rest].join('.')

  /** Option ids differ per learner, so they can't be shared as an answer list. */
  const optId = (lid: string, stepId: string, key: string) => optionId(sign, lid, stepId, key)

  const shuffled = <T extends { key: string }>(xs: T[], seed: string) => [...xs].sort((a, b) => h(seed, a.key).localeCompare(h(seed, b.key)))

  /** Published text is always written; in the Studio preview an empty slot says what belongs there. */
  const slot = (text: string, missing: string): Slot => (text.trim() ? { text, placeholder: false } : { text: missing, placeholder: true })

  const hintsOf = (it: ItemDoc) => it.hints.filter((x) => x.trim())

  const quizVariant = (doc: ModuleDoc, p: ModuleProgress) => p.quiz.length % Math.max(1, doc.quiz.variants.length)

  /** The id a learner's browser uses for line n of an order or spot task (never its position). */
  const lineId = (lid: string, stepId: string, n: number) => optId(lid, stepId, `line${n}`)

  const idsFor = (lid: string, stepId: string) => ({ lineId: (n: number) => lineId(lid, stepId, n), optId: (key: string) => optId(lid, stepId, key) })

  function withoutAnswers({ tool, ui, minutes, need, links, steps, sample, ask }: GuideDoc): NonNullable<PublicItem['guide']> {
    return { tool, ui, minutes, need, links, steps, sample, ask }
  }

  /** "True" always comes before "False"; every other question is shuffled. */
  const trueFalse = (it: ItemDoc) => it.options.length === 2 && it.options[0].text === 'True' && it.options[1].text === 'False'

  function publicItem(lid: string, stepId: string, it: ItemDoc, seed: string): PublicItem {
    const kind = it.kind ?? 'choice'
    const rows = (it.lines ?? []).map((text, n) => ({ key: String(n), id: lineId(lid, stepId, n), text }))
    const gap = kind === 'gap' ? gapsOf(it.gapText) : null
    return {
      stepId,
      kind,
      prompt: slot(it.prompt, 'Question not written yet.'),
      options: kind === 'choice' ? (trueFalse(it) ? it.options : shuffled(it.options, `${lid}|${seed}|${stepId}`)).map((o) => ({ id: optId(lid, stepId, o.key), text: o.text.trim() || 'Answer option not written yet' })) : [],
      // order and sort tasks arrive shuffled; spot tasks keep their order (the position is the point)
      lines: kind === 'order' || kind === 'sort' ? shuffled(rows, `${lid}|${seed}|${stepId}`).map(({ id, text }) => ({ id, text })) : kind === 'spot' ? rows.map(({ id, text }) => ({ id, text })) : [],
      // the words on offer: every accepted first answer plus the distractors, mixed
      gap: gap ? { parts: gap.parts, bank: shuffled([...new Set([...gap.answers.map((a) => a[0]), ...it.bank])].map((w) => ({ key: w })), `${lid}|${seed}|${stepId}`).map((w) => w.key) } : null,
      code: kind === 'code' ? { starter: it.starter, checks: it.checks } : null,
      sort: kind === 'sort' ? { buckets: it.buckets } : null,
      // the learner sees what is checked, never the phrases that are looked for
      write: kind === 'write' ? { starter: it.starter, criteria: it.criteria.map((c) => c.label) } : null,
      mission: kind === 'try' ? (it.mission ?? null) : null,
      // the task travels without what is accepted, so the page cannot give the answer away
      guide: kind === 'do' && it.guide ? withoutAnswers(it.guide) : null,
      figure: it.figure ?? null,
      hintCount: hintsOf(it).length,
    }
  }

  /** A quiz or pre-check question: its picture comes without the notes that explain it. */
  const testItem = (it: ItemDoc): ItemDoc => (it.figure ? { ...it, figure: withoutNotes(it.figure) } : it)

  /** "Title, https://address" (or just the address) as a link. */
  function sourceOf(line: string): { title: string; url: string } | null {
    const m = /^(.*?)[\s,;:–-]*(https?:\/\/[^\s<>"']+)\s*$/.exec(line.trim())
    return m ? { title: m[1].trim() || m[2], url: m[2] } : null
  }

  /** Where in the lessons something is taught, from an item's link. */
  function seeOf(doc: ModuleDoc, see: string | undefined): SeeRef | undefined {
    if (!see) return undefined
    const [lesson, stepKey] = see.split('.')
    const topic = doc.concept.videos.findIndex((v) => v.key === lesson)
    if (topic < 0) return undefined
    const v = doc.concept.videos[topic]
    return { topic, step: stepKey ? Math.max(0, v.steps.findIndex((x) => x.key === stepKey)) : 0, title: v.title }
  }

  /* The field whose story closes the module. A field far from the learner's own shows best that the idea travels. */
  const CONTRAST: Partial<Record<SectorId, SectorId[]>> = { health: ['finance', 'it'], finance: ['health', 'it'], it: ['health', 'finance'], general: ['health', 'finance'] }

  function transferOf(src: Src): { sector: SectorId; doc: ModuleDoc; question: ItemDoc } | null {
    if (!src.editions.size) return null
    const order = [...(CONTRAST[src.sector] ?? []), ...SECTORS.filter((s) => s !== 'general'), 'general' as const]
    for (const sector of order) {
      const doc = sector === 'general' ? src.core : src.editions.get(sector)
      if (sector !== src.sector && doc?.adapt.transfer) return { sector, doc, question: doc.adapt.transfer }
    }
    return null
  }

  /** The pre-check questions about one lesson. */
  const aboutLesson = (doc: ModuleDoc, key: string) => doc.precheck.filter((it) => it.see.split('.')[0] === key)

  function publicModule(lid: string, src: Src, lm: LearnerModule, goal: string): PublicModule {
    const { doc } = src
    const s = (...r: string[]) => step(src, ...r)
    const variant = quizVariant(doc, lm.progress)
    const precheckOpen = doc.precheck.length > 0 && !lm.precheck && !lm.completedAt
    return {
      id: src.id,
      version: src.version,
      title: slot(doc.title, 'Untitled module'),
      summary: slot(doc.summary, 'Summary not written yet.'),
      objectives: doc.objectives.filter((o) => o.trim()),
      labels: { topic: doc.labels.topic, level: doc.labels.level, minutes: doc.labels.minutes, teaches: doc.labels.teaches },
      stages: stagesOf(doc),
      hook: {
        stepId: s('hook'),
        scenario: slot(doc.hook.scenario, 'The real-world problem that opens the module goes here.'),
        problem: doc.hook.problem ?? '',
        risk: doc.hook.risk ?? '',
        question: slot(doc.hook.question, 'The question this module answers goes here.'),
        objective: slot(doc.hook.objective, 'The objective this hook sets up goes here.'),
        guess: doc.hook.guess ? publicItem(lid, s('hook', 'guess'), doc.hook.guess, 'g') : null,
        figure: doc.hook.figure ?? null,
        say: doc.hook.say ?? '',
        audio: doc.hook.audio ?? '',
      },
      concept: {
        stepId: s('concept'),
        videos: doc.concept.videos.map((v, i) => ({
          stepId: s('concept', v.key),
          title: slot(v.title, `Lesson ${i + 1}`),
          goal: slot(v.goal, 'What the learner can do after this lesson goes here.'),
          concepts: v.concepts,
          minutes: v.minutes,
          transcript: slot(v.transcript, 'The lesson transcript goes here.'),
          src: v.src,
          captions: v.captions,
          steps: (v.steps ?? []).map((x, j) => ({
            stepId: s('concept', v.key, 'step', x.key),
            caption: slot(x.caption, `Step ${j + 1}`),
            kind: x.kind,
            code: x.code,
            codeB: x.codeB,
            labelA: x.labelA,
            labelB: x.labelB,
            highlight: x.highlight,
            preview: x.preview,
            predict: x.predict ? publicItem(lid, s('concept', v.key, 'step', x.key, 'predict'), x.predict, 'pr') : null,
            figure: x.figure ?? null,
            say: x.say ?? '',
            audio: x.audio ?? '',
          })),
          check: v.check ? publicItem(lid, s('concept', v.key, 'check'), v.check, 'c') : null,
          again: v.again ? publicItem(lid, s('concept', v.key, 'again'), v.again, 'c2') : null,
          recap: v.recap,
          known: v.recap.length > 0 && !!lm.known?.includes(v.key),
        })),
      },
      worked: {
        stepId: s('worked'),
        problem: slot(doc.worked.problem, 'The problem this example solves goes here.'),
        scenes: doc.worked.steps.length > 0 && doc.worked.steps.every((x) => x.scene),
        ui: doc.worked.steps[0]?.scene?.ui ?? 'chat',
        // a step not yet revealed travels as its number and its question only: its body is the answer to "what would you do next?"
        steps: doc.worked.steps.map((x, i) => {
          const think = x.think ? publicItem(lid, s('worked', x.key, 'think'), x.think, 'th') : null
          if (i >= lm.progress.workedRevealed) return { stepId: s('worked', x.key), title: { text: `Step ${i + 1}`, placeholder: false }, body: { text: '', placeholder: false }, figure: null, scene: null, think, say: '', audio: '' }
          return {
            stepId: s('worked', x.key),
            title: slot(x.title, `Step ${i + 1}`),
            body: slot(x.body, 'The explanation for this step goes here.'),
            figure: x.figure ?? null,
            scene: x.scene ?? null,
            think,
            say: x.say ?? '',
            audio: x.audio ?? '',
          }
        }),
        takeaway: slot(doc.worked.takeaway, 'The key takeaway goes here.'),
        yourTurn: slot(doc.worked.yourTurn, 'A similar problem for the learner to try goes here.'),
      },
      practice: { stepId: s('practice'), items: doc.practice.map((it) => publicItem(lid, s('practice', it.key), it, 'p')) },
      scenario: doc.scenario.enabled
        ? {
            stepId: s('scenario'),
            title: slot(doc.scenario.title, 'Scenario title'),
            context: slot(doc.scenario.context, 'The situation goes here.'),
            decision: slot(doc.scenario.decision, 'The decision the learner makes goes here.'),
            figure: doc.scenario.figure ?? null,
            options: shuffled(doc.scenario.options, `${lid}|sc`).map((o) => ({ id: optId(lid, s('scenario'), o.key), text: o.text.trim() || 'Choice not written yet' })),
          }
        : null,
      quiz: {
        stepId: s('quiz'),
        passPct: doc.quiz.passPct,
        // a new attempt gets the next question set, in a fresh order
        questions: (doc.quiz.variants[variant] ?? []).map((it) => publicItem(lid, s('quiz', it.key), testItem(it), `q${lm.progress.quiz.length}`)),
        variant,
        variants: Math.max(1, doc.quiz.variants.length),
      },
      plan: doc.concept.videos.length > 0 && doc.concept.videos.every((v) => v.recap.length > 0 && aboutLesson(doc, v.key).length >= 2),
      precheck: precheckOpen ? { stepId: s('precheck'), passPct: doc.quiz.passPct, questions: doc.precheck.map((it) => publicItem(lid, s('precheck', it.key), testItem(it), 'pc')), answered: Object.fromEntries(doc.precheck.filter((it) => lm.probe && it.key in lm.probe).map((it) => [s('precheck', it.key), lm.probe![it.key]])) } : null,
      cheatSheet: doc.cheatSheet.filter((p) => p.trim()),
      overview: (() => {
        const ov = doc.overview
        const ls = ov ? overviewLines(ov.script) : []
        if (!ls.length) return null
        // the cues belong to the recording; a script changed since then gets none, so nothing follows along wrongly
        const cued = ov.cues.length === ls.length
        return { title: ov.title || 'Audio overview', hosts: ov.hosts, lines: ls.map((l, i) => ({ ...l, at: cued ? ov.cues[i] : -1 })), audio: ov.audio }
      })(),
      sources: (doc.sources ?? []).map(sourceOf).filter((x): x is { title: string; url: string } => !!x),
      transfer: (() => {
        const t = transferOf(src)
        if (!t) return null
        return { sector: SECTOR_LABEL[t.sector], scenario: slot([t.doc.hook.scenario, t.doc.hook.problem].filter(Boolean).join('\n\n'), 'The story goes here.'), figure: t.doc.hook.figure, question: publicItem(lid, s('transfer', t.sector), t.question, 'tr'), same: finished(lm.progress.items[s('transfer', t.sector)]) ? doc.adapt.same : '' }
      })(),
      own: doc.adapt.own
        ? { stepId: s('own'), prompt: slot(doc.adapt.own.prompt, 'The task goes here.'), starter: doc.adapt.own.starter, criteria: doc.adapt.own.criteria.map((c) => c.label), example: doc.adapt.own.solution, goal }
        : null,
      ask: doc.adapt.ask.length ? { suggestions: doc.adapt.ask.slice(0, 4).map((a) => a.q) } : null,
    }
  }

  /* ───────── Items a learner answers one at a time: practice tasks and lesson checks ───────── */

  interface Found {
    item: ItemDoc
    /** a `guess` (before the lessons), a `predict` (inside a lesson) and a `think` (inside the worked example) are answered once and then explained */
    kind: 'practice' | 'check' | 'again' | 'predict' | 'guess' | 'think' | 'transfer'
    /** the lesson a check belongs to */
    videoId?: string
  }

  function findItem(src: Src, stepId: string): Found | null {
    for (const it of src.doc.practice) if (step(src, 'practice', it.key) === stepId) return { item: it, kind: 'practice' }
    for (const v of src.doc.concept.videos) {
      if (v.check && step(src, 'concept', v.key, 'check') === stepId) return { item: v.check, kind: 'check', videoId: step(src, 'concept', v.key) }
      if (v.again && step(src, 'concept', v.key, 'again') === stepId) return { item: v.again, kind: 'again', videoId: step(src, 'concept', v.key) }
      for (const x of v.steps ?? []) if (x.predict && step(src, 'concept', v.key, 'step', x.key, 'predict') === stepId) return { item: x.predict, kind: 'predict' }
    }
    if (src.doc.hook.guess && step(src, 'hook', 'guess') === stepId) return { item: src.doc.hook.guess, kind: 'guess' }
    for (const x of src.doc.worked.steps) if (x.think && step(src, 'worked', x.key, 'think') === stepId) return { item: x.think, kind: 'think' }
    const t = transferOf(src)
    if (t && step(src, 'transfer', t.sector) === stepId) return { item: t.question, kind: 'transfer' }
    return null
  }

  const finished = (st: ItemState | undefined) => !!st && (st.correct || st.revealed)

  function itemResult(lid: string, src: Src, stepId: string, it: ItemDoc, chosenKey: string | null, st: ItemState): ItemResult {
    const see = st.correct ? undefined : seeOf(src.doc, it.see)
    if ((it.kind ?? 'choice') !== 'choice') {
      const done = finished(st)
      return {
        see,
        correct: st.correct,
        // until it is finished, a miss says nothing about the answer
        feedback: done ? slot(it.explain, st.correct ? 'That’s right.' : 'Here is how it goes.') : { text: 'Not yet. Look again, or ask for a hint.', placeholder: false },
        answerId: done && it.kind === 'spot' ? lineId(lid, stepId, it.target) : undefined,
        solution: !done
          ? undefined
          : it.kind === 'order'
            ? it.lines.map((_, n) => lineId(lid, stepId, n))
            : it.kind === 'gap'
              ? gapsOf(it.gapText).answers.map((a) => a[0])
              : it.kind === 'code' || it.kind === 'write'
                ? [it.solution]
                : it.kind === 'sort'
                  ? it.lines.map((_, n) => `${lineId(lid, stepId, n)}:${it.sortKey[n] ?? 0}`)
                  : it.kind === 'do'
                    ? it.guide?.accept.slice(0, 1)
                    : undefined,
        met: it.kind === 'write' && st.correct ? it.criteria.map(() => true) : undefined,
      }
    }
    const right = it.options.find((o) => o.correct) ?? it.options[0]
    const chosen = it.options.find((o) => o.key === chosenKey)
    const from = st.revealed && !st.correct ? right : (chosen ?? right)
    return {
      see,
      correct: st.correct,
      feedback: slot(from?.rationale ?? '', 'Feedback not written yet.'),
      answerId: finished(st) && right ? optId(lid, stepId, right.key) : undefined,
    }
  }

  /** A pre-check question once the whole pre-check is done: the right answer and the reason. */
  function probeResult(lid: string, src: Src, it: ItemDoc, right: boolean): ItemResult {
    const r = itemResult(lid, src, step(src, 'precheck', it.key), it, null, { tries: 1, correct: right, revealed: !right, hintsUsed: 0 })
    // the module teaches it next, so there is no link away from the pre-check
    return { ...r, see: undefined }
  }

  /** Closes the pre-check once every question has its one answer: the score, the pass, and the lessons already known. */
  function settlePrecheck(src: Src, lm: LearnerModule, results: Record<string, boolean>): QuizAttempt {
    const { doc } = src
    const items = Object.fromEntries(doc.precheck.map((x) => [x.key, results[x.key]]))
    const score = Object.values(items).filter(Boolean).length
    const attempt: QuizAttempt = { at: new Date().toISOString(), variant: 0, score, total: doc.precheck.length, passed: score / doc.precheck.length >= doc.quiz.passPct / 100, items }
    lm.precheck = attempt
    delete lm.probe
    // a lesson counts as known when every question about it was right, and there were at least two (one could be a lucky guess)
    lm.known = doc.concept.videos
      .map((v) => v.key)
      .filter((k) => {
        const about = aboutLesson(doc, k)
        return about.length >= 2 && about.every((it) => items[it.key])
      })
    return attempt
  }

  const precheckLine = (lid: string, src: Src, a: QuizAttempt): NewEvent => ({ actor: lid, verb: a.passed ? 'tested-out' : 'failed', object: { type: 'precheck', id: step(src, 'precheck') }, result: { success: a.passed, score: a.score, max: a.total }, context: { moduleId: src.id, version: src.version, edition: src.sector } })

  function quizResultOf(src: Src, attempt: QuizAttempt, nextVariant: number): QuizResult {
    const set = src.doc.quiz.variants[attempt.variant] ?? []
    return {
      score: attempt.score,
      total: attempt.total,
      passed: attempt.passed,
      passPct: src.doc.quiz.passPct,
      items: Object.fromEntries(set.map((it) => [step(src, 'quiz', it.key), attempt.items[it.key] ? { correct: true } : { correct: false, review: it.review || undefined, see: seeOf(src.doc, it.see) }])),
      nextVariant,
    }
  }

  function revealsOf(lid: string, src: Src, p: ModuleProgress): ModuleReveals {
    const r: ModuleReveals = { hints: {}, items: {}, scenario: null, quiz: null }
    const one = (stepId: string, it: ItemDoc) => {
      const st = p.items[stepId]
      if (!st) return
      if (st.hintsUsed) r.hints[stepId] = hintsOf(it).slice(0, st.hintsUsed).map((x) => ({ text: x, placeholder: false }))
      if (finished(st)) r.items[stepId] = itemResult(lid, src, stepId, it, null, st)
    }
    for (const it of src.doc.practice) one(step(src, 'practice', it.key), it)
    for (const v of src.doc.concept.videos) {
      if (v.check) one(step(src, 'concept', v.key, 'check'), v.check)
      if (v.again) one(step(src, 'concept', v.key, 'again'), v.again)
      for (const x of v.steps ?? []) if (x.predict) one(step(src, 'concept', v.key, 'step', x.key, 'predict'), x.predict)
    }
    if (src.doc.hook.guess) one(step(src, 'hook', 'guess'), src.doc.hook.guess)
    for (const x of src.doc.worked.steps) if (x.think) one(step(src, 'worked', x.key, 'think'), x.think)
    const t = transferOf(src)
    if (t) one(step(src, 'transfer', t.sector), t.question)
    if (p.scenarioChoice && src.doc.scenario.enabled) {
      const o = src.doc.scenario.options.find((x) => optId(lid, step(src, 'scenario'), x.key) === p.scenarioChoice)
      if (o) r.scenario = { choice: p.scenarioChoice, consequence: slot(o.consequence, 'What happens next is not written yet.'), debrief: slot(src.doc.scenario.debrief, 'The debrief is not written yet.'), expert: o.expert }
    }
    const last = p.quiz.at(-1)
    if (last) r.quiz = quizResultOf(src, last, quizVariant(src.doc, p))
    return r
  }

  /* ───────── One learner's record for one module ───────── */

  const fresh = (version: number): LearnerModule => {
    const now = new Date().toISOString()
    return { version, startedAt: now, updatedAt: now, lastStage: null, progress: emptyProgress(), completedAt: null, completedVersion: null, precheck: null, restartedFrom: null }
  }

  /**
   * The learner's progress in this module, created on first open. When a new
   * version has been published since they were last here, the module starts
   * again from the beginning on the new version (a finished module stays finished).
   */
  function moduleFor(rec: LearnerState, src: Src, bucket: Bucket, out: NewEvent[]): LearnerModule {
    const all = (rec[bucket] ??= {})
    let lm = all[src.id]
    if (!lm) {
      lm = all[src.id] = fresh(src.version)
      out.push({ actor: rec.id, verb: 'launched', object: { type: 'module', id: src.id }, context: { moduleId: src.id, version: src.version, edition: src.sector } })
    } else if (lm.version !== src.version) {
      const midway = touched(lm.progress) && !lm.completedAt
      const from = lm.version
      lm.progress = emptyProgress()
      lm.version = src.version
      lm.lastStage = null
      lm.restartedFrom = midway ? from : null
      out.push({ actor: rec.id, verb: 'restarted', object: { type: 'module', id: src.id }, context: { moduleId: src.id, version: src.version } })
      // each pre-check question has one answer: only the questions that changed can be answered again
      const results = lm.precheck ? (lm.precheck.passed ? null : lm.precheck.items) : lm.probe
      if (results) {
        const kept = src.was?.version === from ? carryOver(src.was.precheck, src.doc.precheck, results) : {}
        const failed = !!lm.precheck
        lm.precheck = null
        delete lm.known
        delete lm.probe
        if (src.doc.precheck.length && src.doc.precheck.every((it) => it.key in kept)) {
          const attempt = settlePrecheck(src, lm, kept)
          // the same failed result again is not news
          if (attempt.passed || !failed) out.push(precheckLine(rec.id, src, attempt))
        } else if (Object.keys(kept).length) lm.probe = kept
      }
    }
    return lm
  }

  /** Prerequisites that are published and not yet finished by this learner. A module they already finished never locks again. */
  function lockOf(rec: LearnerState, prereqs: LiveModule[], id: string): ModuleLock | null {
    if (finishedOrKnown(rec.modules?.[id])) return null
    const missing = prereqs.filter((p) => !finishedOrKnown(rec.modules?.[p.id])).map((p) => ({ id: p.id, title: p.doc.title }))
    return missing.length ? { missing } : null
  }

  function mustBeOpen(lock: ModuleLock | null) {
    if (lock) throw new ApiError(`Finish ${lock.missing.map((m) => `“${m.title}”`).join(' and ')} first.`, 409)
  }

  /** What a learner may see of a module that is still locked: what it is about, and none of its lessons. */
  function closed(lid: string, src: Src, lm: LearnerModule): PublicModule {
    const { title, summary, objectives, labels } = src.doc
    const doc = { ...emptyDoc(title), summary, objectives, labels }
    return { ...publicModule(lid, { ...src, doc, core: doc, editions: new Map() }, lm, ''), stages: stagesOf(src.doc) }
  }

  async function prereqsOf(src: Src): Promise<LiveModule[]> {
    const found = await Promise.all(src.doc.labels.prerequisites.filter((id) => id !== src.id).map((id) => content.liveModule(id)))
    return found.filter((m): m is LiveModule => !!m && !m.archived)
  }

  async function pathNav(rec: LearnerState, moduleId: string): Promise<ModulePayload['path']> {
    const path = rec.path
    const i = path ? path.moduleIds.indexOf(moduleId) : -1
    if (!path || i < 0) return null
    const brief = async (id: string | undefined) => {
      const m = id ? await content.liveModule(id) : null
      return m ? { id: m.id, title: m.doc.title } : null
    }
    return { capstoneId: path.capstoneId, prev: await brief(path.moduleIds[i - 1]), next: await brief(path.moduleIds[i + 1]) }
  }

  function editionOf(src: Src, rec: LearnerState, bucket: Bucket): ModulePayload['edition'] {
    if (!src.editions.size) return null
    // a preview shows the version the author picked, whatever field the author works in
    const preview = bucket === 'previews'
    const own = sectorOf(rec.profile)
    const typed = rec.profile?.field === 'other' ? rec.profile.fieldOther.trim() : ''
    return {
      sector: src.sector,
      label: SECTOR_LABEL[src.sector],
      options: SECTORS.filter((s) => s === 'general' || src.editions.has(s)).map((id) => ({ id, label: SECTOR_LABEL[id] })),
      from: preview || rec.sector === src.sector ? 'chosen' : own ? 'field' : 'none',
      missing: preview ? null : own ? (src.editions.has(own) ? null : SECTOR_LABEL[own]) : typed || null,
    }
  }

  /** Their own-work text, ticked against the version on screen: another field looks for other words. */
  const ownOf = (lm: LearnerModule, doc: ModuleDoc) => (lm.own && doc.adapt.own ? { ...lm.own, met: criteriaMet(lm.own.text, doc.adapt.own.criteria) } : null)

  async function payloadFor(lid: string, src: Src, rec: LearnerState, bucket: Bucket, lock: ModuleLock | null): Promise<ModulePayload> {
    const lm = rec[bucket]![src.id]
    return {
      module: lock ? closed(lid, src, lm) : publicModule(lid, src, lm, rec.profile?.goalText?.trim() ?? ''),
      progress: lm.progress,
      reveals: lock ? { hints: {}, items: {}, scenario: null, quiz: null } : revealsOf(lid, src, lm.progress),
      state: { completedAt: lm.completedAt, testedOut: !!lm.precheck?.passed, precheckTaken: !!lm.precheck, restartedFrom: lm.restartedFrom, lastStage: lm.lastStage, own: ownOf(lm, src.doc) },
      edition: editionOf(src, rec, bucket),
      lock,
      prefs: prefsOf(rec),
      tool: rec.profile?.needs?.tool?.[0] ?? null,
      preview: bucket === 'previews',
      path: bucket === 'modules' ? await pathNav(rec, src.id) : null,
    }
  }

  /* ───────── Events ───────── */

  interface Applied {
    quiz?: QuizResult
    probe?: { correct: boolean }
    precheck?: QuizResult
    explained?: Record<string, ItemResult>
    /** the option key picked in an item try */
    picked?: string
    /** a hands-on try: what to say about it, without giving the answer away */
    tryNote?: { text?: string; met?: boolean[] }
  }

  /** Grade one full question set against the learner's answers. */
  function grade(lid: string, set: ItemDoc[], stepOf: (it: ItemDoc) => string, answers: Record<string, string>, passPct: number, variant: number): QuizAttempt {
    if (!set.length) throw new ApiError('There are no questions here yet.')
    const items: Record<string, boolean> = {}
    for (const it of set) {
      const stepId = stepOf(it)
      const chosen = answers[stepId]
      if (!chosen) throw new ApiError('Answer every question before submitting.')
      const o = it.options.find((x) => optId(lid, stepId, x.key) === chosen)
      if (!o) throw new ApiError('One of the answers is not part of its question.')
      items[it.key] = !!o.correct
    }
    const score = Object.values(items).filter(Boolean).length
    return { at: new Date().toISOString(), variant, score, total: set.length, passed: score / set.length >= passPct / 100, items }
  }

  function apply(lid: string, src: Src, lm: LearnerModule, ev: ModuleEvent, out: NewEvent[]): Applied {
    const { doc } = src
    const p = lm.progress
    const stages = stagesOf(doc)
    const now = new Date().toISOString()
    const ctx = { moduleId: src.id, version: src.version, edition: src.sector }
    const finish = (s: StageId) => {
      if (p.done[s]) return
      p.done[s] = now
      out.push({ actor: lid, verb: 'completed', object: { type: 'stage', id: step(src, s) }, context: { ...ctx, stage: s } })
    }
    const seeVideo = (videoId: string) => {
      if (!p.videos.includes(videoId)) p.videos.push(videoId)
      if (doc.concept.videos.length && doc.concept.videos.every((x) => p.videos.includes(step(src, 'concept', x.key)))) finish('concept')
    }

    switch (ev.type) {
      // changing the field is about the learner, not this module: handle() does it before anything is applied
      case 'edition':
        return {}
      case 'visit':
        if (!stages.includes(ev.stage)) throw new ApiError('This module has no such stage.', 404)
        // one line per move to a stage, not one per reload
        if (lm.lastStage !== ev.stage) out.push({ actor: lid, verb: 'experienced', object: { type: 'stage', id: step(src, ev.stage) }, context: { ...ctx, stage: ev.stage } })
        lm.lastStage = ev.stage
        return {}
      case 'dismiss-restart':
        lm.restartedFrom = null
        return {}
      case 'complete':
        if (!stages.includes(ev.stage)) throw new ApiError('This module has no such stage.', 404)
        if (ev.stage === 'worked' && p.workedRevealed < doc.worked.steps.length) throw new ApiError('Go through every step of the worked example first.')
        if (ev.stage === 'scenario' && !p.scenarioChoice) throw new ApiError('Make a decision in the scenario first.')
        lm.lastStage = ev.stage
        finish(ev.stage)
        return {}
      case 'video': {
        const v = doc.concept.videos.find((x) => step(src, 'concept', x.key) === ev.videoId)
        if (!v) throw new ApiError('There is no such lesson.', 404)
        if (v.check && !finished(p.items[step(src, 'concept', v.key, 'check')]) && !p.items[step(src, 'concept', v.key, 'again')]?.correct) throw new ApiError('Answer the check question to finish this lesson.')
        // a lesson in steps is finished by going through them: every "what happens next?" answered
        // (unless the learner knew it already and read the recap)
        const recapped = v.recap.length > 0 && !!lm.known?.includes(v.key)
        if (!recapped && (v.steps ?? []).some((x) => x.predict && !finished(p.items[step(src, 'concept', v.key, 'step', x.key, 'predict')]))) throw new ApiError('Go through the steps and answer each question first.')
        lm.lastStage = 'concept'
        seeVideo(ev.videoId)
        return {}
      }
      case 'worked-step': {
        lm.lastStage = 'worked'
        // a step that asks "what would you do next?" opens once that question is answered
        const nextStep = doc.worked.steps[p.workedRevealed]
        if (nextStep?.think && !finished(p.items[step(src, 'worked', nextStep.key, 'think')])) throw new ApiError('Answer the question first: what would you do next?')
        p.workedRevealed = Math.min(doc.worked.steps.length, p.workedRevealed + 1)
        return {}
      }
      case 'hint':
      case 'answer':
      case 'solve':
      case 'reveal': {
        const f = findItem(src, ev.itemId)
        if (!f) throw new ApiError('There is no such question.', 404)
        const kind = f.item.kind ?? 'choice'
        // the second question is for someone who missed the first
        if (f.kind === 'again' && !p.items[ev.itemId.replace(/again$/, 'check')]?.tries) throw new ApiError('Try the quick check first.')
        if (f.kind !== 'transfer') lm.lastStage = f.kind === 'practice' ? 'practice' : f.kind === 'guess' ? 'hook' : f.kind === 'think' ? 'worked' : 'concept'
        let tryNote: Applied['tryNote']
        const st = (p.items[ev.itemId] ??= { tries: 0, correct: false, revealed: false, hintsUsed: 0 })
        const object = { type: 'item' as const, id: ev.itemId }
        let picked: string | undefined
        if (ev.type === 'hint') {
          // productive struggle: one real attempt comes before the first hint
          if (st.tries < 1) throw new ApiError('Have a go first. Hints open after your first try.')
          if (st.hintsUsed >= hintsOf(f.item).length) throw new ApiError('No more hints for this one.')
          st.hintsUsed++
          out.push({ actor: lid, verb: 'asked-hint', object, result: { tries: st.tries }, context: ctx })
        } else if (ev.type === 'reveal') {
          if (st.tries < 2 && !st.correct) throw new ApiError('Try it twice before showing the answer.')
          st.revealed = true
          out.push({ actor: lid, verb: 'revealed', object, result: { tries: st.tries }, context: ctx })
        } else if (ev.type === 'solve') {
          // hands-on tasks: the browser sends what the learner built, the server decides
          if (finished(st)) throw new ApiError('You have already finished this one.')
          let right: boolean
          if (kind === 'order' || kind === 'gap' || kind === 'sort') {
            const m = markItem(f.item, ev.value, idsFor(lid, ev.itemId))
            if (!m.ok) throw new ApiError(m.error)
            right = m.right
            if (m.note) tryNote = { text: m.note }
          }
          // the playground runs its checks on the learner's page in the browser and reports the result
          else if (kind === 'code') {
            right = ev.value[0] === 'pass'
            st.byBrowser = true
          } else if (kind === 'try') {
            // done outside the app: what arrives is which reply showed what ("rough:0", "better:2"), never the replies
            const looks = f.item.mission?.looks.length ?? 0
            const [source, ...seen] = ev.value
            const known = (x: string) => {
              const m = /^(rough|better):(\d+)$/.exec(x)
              return !!m && Number(m[2]) < looks
            }
            if ((source !== 'own' && source !== 'sample') || !seen.every(known)) throw new ApiError('Run both prompts and compare the replies first.')
            right = true
          } else if (kind === 'do') {
            // done outside the app: what arrives is how it was done, and one thing the tool showed
            const [way, said = ''] = ev.value
            if ((way !== 'own' && way !== 'sample') || !said.trim() || !f.item.guide) throw new ApiError('Do the steps first, then type what the tool showed.')
            const verdict = judge(said, f.item.guide)
            right = verdict.right
            if (verdict.say) tryNote = { text: verdict.say }
          } else if (kind === 'write') {
            const text = ev.value[0] ?? ''
            if (text.trim().split(/\s+/).filter(Boolean).length < 6) throw new ApiError('Write a little more first: a few full sentences or lines.')
            const met = criteriaMet(text, f.item.criteria)
            right = met.every(Boolean)
            tryNote = { met, text: right ? undefined : `${met.filter(Boolean).length} of ${met.length} checks met so far. The list shows what is still missing.` }
          } else throw new ApiError('That is not how this question is answered.')
          st.tries++
          st.correct = right
          out.push({ actor: lid, verb: 'answered', object, result: { success: st.correct, tries: st.tries }, context: ctx })
        } else {
          if (finished(st)) throw new ApiError('You have already finished this one.')
          if (kind !== 'spot' && kind !== 'choice') throw new ApiError('That is not how this question is answered.')
          const m = markItem(f.item, [ev.optionId], idsFor(lid, ev.itemId))
          if (!m.ok) throw new ApiError(m.error)
          st.tries++
          st.correct = m.right
          picked = m.picked
          // a first guess, a prediction or a "what next?" is answered once: right or wrong, the explanation follows.
          // a hook's decision stays open after a wrong choice: its consequence is shown, and the learner decides again
          if ((f.kind === 'guess' && !doc.hook.problem) || f.kind === 'predict' || f.kind === 'think' || f.kind === 'transfer') st.revealed = true
          out.push({ actor: lid, verb: 'answered', object, result: { success: st.correct, tries: st.tries }, context: ctx })
        }
        if ((f.kind === 'check' || f.kind === 'again') && finished(st)) seeVideo(f.videoId!)
        if (f.kind === 'practice' && doc.practice.every((x) => finished(p.items[step(src, 'practice', x.key)]))) finish('practice')
        return { picked, tryNote }
      }
      case 'practice-again': {
        if (!p.done.practice) throw new ApiError('Finish the practice once before starting it again.')
        for (const it of doc.practice) delete p.items[step(src, 'practice', it.key)]
        lm.lastStage = 'practice'
        return {}
      }
      case 'scenario': {
        if (!doc.scenario.enabled) throw new ApiError('This module has no scenario lab.', 404)
        if (p.scenarioChoice) throw new ApiError('You have already made your decision here.')
        const o = doc.scenario.options.find((x) => optId(lid, step(src, 'scenario'), x.key) === ev.optionId)
        if (!o) throw new ApiError('That option is not part of this scenario.')
        lm.lastStage = 'scenario'
        p.scenarioChoice = ev.optionId
        return {}
      }
      case 'quiz': {
        const variant = quizVariant(doc, p)
        const attempt = grade(lid, doc.quiz.variants[variant] ?? [], (it) => step(src, 'quiz', it.key), ev.answers, doc.quiz.passPct, variant)
        lm.lastStage = 'quiz'
        p.quiz.push(attempt)
        // one line per question too, so Insights can show which quiz questions are missed most
        for (const it of doc.quiz.variants[variant] ?? []) out.push({ actor: lid, verb: 'answered', object: { type: 'item', id: step(src, 'quiz', it.key) }, result: { success: !!attempt.items[it.key], tries: p.quiz.filter((a) => a.variant === variant).length }, context: ctx })
        out.push({ actor: lid, verb: attempt.passed ? 'passed' : 'failed', object: { type: 'quiz', id: step(src, 'quiz') }, result: { success: attempt.passed, score: attempt.score, max: attempt.total, tries: p.quiz.length }, context: ctx })
        if (attempt.passed) finish('quiz')
        return { quiz: quizResultOf(src, attempt, quizVariant(doc, p)) }
      }
      case 'precheck': {
        if (lm.precheck) throw new ApiError('You have already taken the pre-check for this module.')
        if (lm.completedAt) throw new ApiError('You have already finished this module.')
        const it = doc.precheck.find((x) => step(src, 'precheck', x.key) === ev.itemId)
        if (!it) throw new ApiError('There is no such question.', 404)
        const so = (lm.probe ??= {})
        if (it.key in so) throw new ApiError('You have already answered this one.')
        // one go at each question: nothing sent means "I don't know yet", which counts as a miss
        const m = ev.value.length ? markItem(it, ev.value, idsFor(lid, ev.itemId)) : { ok: true as const, right: false, picked: undefined }
        if (!m.ok) throw new ApiError(m.error)
        so[it.key] = m.right
        // the answers stay hidden until the last question: seen earlier, they could be used to pass
        const probe = { correct: m.right }
        if (!doc.precheck.every((x) => x.key in so)) return { probe }
        // that was the last one
        const attempt = settlePrecheck(src, lm, so)
        out.push(precheckLine(lid, src, attempt))
        return {
          probe,
          precheck: {
            score: attempt.score,
            total: attempt.total,
            passed: attempt.passed,
            passPct: doc.quiz.passPct,
            items: {},
            nextVariant: 0,
          },
          explained: Object.fromEntries(doc.precheck.map((x) => [step(src, 'precheck', x.key), probeResult(lid, src, x, attempt.items[x.key])])),
        }
      }
      case 'own': {
        const task = doc.adapt.own
        if (!task) throw new ApiError('This module has no own-work task.', 404)
        const text = ev.text.trim()
        // an empty text takes back what was saved
        if (!text) {
          delete lm.own
          return {}
        }
        if (text.split(/\s+/).filter(Boolean).length < 6) throw new ApiError('Write a little more first: a few full sentences or lines.')
        const priv = looksPrivate(text)
        if (priv) throw new ApiError(`This seems to hold ${priv}. Take it out first, then save.`)
        const met = criteriaMet(text, task.criteria)
        lm.own = { text, met, at: now }
        out.push({ actor: lid, verb: 'answered', object: { type: 'item', id: step(src, 'own') }, result: { success: met.every(Boolean) }, context: ctx })
        return {}
      }
    }
  }

  /* ───────── Entry points ───────── */

  async function srcFor(lid: string, moduleId: string, bucket: Bucket): Promise<Src> {
    if (bucket === 'previews') {
      if (!content.draft) throw new ApiError('There is no such module.', 404)
      const { editions, ...rec } = await content.draft(moduleId)
      const want = (await learners.get(lid))?.previewSector ?? 'general'
      const doc = editions.get(want)
      return { id: rec.id, version: 0, doc: doc ?? rec.doc, sector: doc ? want : 'general', core: rec.doc, editions }
    }
    const live = await content.liveModule(moduleId)
    if (!live) throw new ApiError('There is no such module.', 404)
    const rec = await learners.get(lid)
    // an archived module stays open to learners who already started it
    if (live.archived && !rec?.modules?.[moduleId]) throw new ApiError('This module is no longer available.', 404)
    const lm = rec?.modules?.[moduleId]
    const older = lm && lm.version !== live.version && (lm.probe || (lm.precheck && !lm.precheck.passed)) ? lm.version : 0
    const [{ m, sector }, editions, before] = await Promise.all([editionFor(content, live, rec), content.servedEditions(live), older ? content.versionOf(live.id, older) : null])
    return { id: live.id, version: live.version, doc: m.doc, sector, core: live.doc, editions, was: before ? { version: older, precheck: before.doc.precheck } : undefined }
  }

  /** Changes the learner, and saves what happened with it. A preview is not learning, so nothing is logged for it. */
  const change = <T>(lid: string, bucket: Bucket, fn: (rec: LearnerState, out: NewEvent[]) => T) => learners.update(lid, (rec, events) => fn(rec, bucket === 'modules' ? events : []))

  async function load(lid: string, moduleId: string, bucket: Bucket): Promise<ModulePayload> {
    const src = await srcFor(lid, moduleId, bucket)
    const prereqs = bucket === 'modules' ? await prereqsOf(src) : []
    const { rec } = await change(lid, bucket, (r, out) => void moduleFor(r, src, bucket, out))
    return payloadFor(lid, src, rec, bucket, lockOf(rec, prereqs, src.id))
  }

  async function handle(lid: string, moduleId: string, bucket: Bucket, ev: ModuleEvent): Promise<EventResult> {
    const src = await srcFor(lid, moduleId, bucket)
    if (ev.type === 'edition') {
      if (ev.sector !== 'general' && !src.editions.has(ev.sector)) throw new ApiError('This module has no version for that field yet.', 404)
      // the choice goes with the learner to every module; what they have done here stays done
      await change(lid, bucket, (r, out) => {
        if (bucket === 'previews') r.previewSector = ev.sector
        else r.sector = ev.sector
        if (ev.sector !== src.sector) out.push({ actor: lid, verb: 'experienced', object: { type: 'module', id: src.id }, context: { moduleId: src.id, version: src.version, edition: ev.sector } })
      })
      return load(lid, moduleId, bucket)
    }
    const prereqs = bucket === 'modules' ? await prereqsOf(src) : []
    const { rec, result } = await change(lid, bucket, (r, out) => {
      const was = r[bucket]?.[src.id]?.version
      const lm = moduleFor(r, src, bucket, out)
      // a new version was published since this learner's page loaded: the module restarts, and what they
      // just sent belonged to the old version, so it is not applied to the new one
      if (was !== undefined && was !== lm.version && ev.type !== 'dismiss-restart') return {} as Applied
      if (ev.type !== 'dismiss-restart') mustBeOpen(lockOf(r, prereqs, src.id))
      const applied = apply(lid, src, lm, ev, out)
      lm.updatedAt = new Date().toISOString()
      if (!lm.completedAt && allDone(stagesOf(src.doc), lm.progress)) {
        lm.completedAt = lm.updatedAt
        lm.completedVersion = src.version
        out.push({ actor: lid, verb: 'completed', object: { type: 'module', id: src.id }, context: { moduleId: src.id, version: src.version, edition: src.sector } })
      }
      return applied
    })
    const payload: EventResult = { ...(await payloadFor(lid, src, rec, bucket, lockOf(rec, prereqs, src.id))), quiz: result.quiz, probe: result.probe, precheck: result.precheck, explained: result.explained }
    // an item try: explain the option they picked (a wrong pick never reveals the answer)
    if ((ev.type === 'answer' || ev.type === 'solve') && !payload.reveals.items[ev.itemId]) {
      // a miss on a hands-on task: say so, without the answer
      const f = findItem(src, ev.itemId)
      const st = rec[bucket]![src.id].progress.items[ev.itemId]
      if (f && st && (f.item.kind ?? 'choice') !== 'choice') payload.reveals.items[ev.itemId] = itemResult(lid, src, ev.itemId, f.item, null, st)
    }
    // what this try got right, said without the answer: how many cards are placed well, which criteria are met
    const tn = result.tryNote
    const shown = payload.reveals.items[(ev as { itemId?: string }).itemId ?? '']
    if (tn && shown) {
      if (tn.met) shown.met = tn.met
      if (tn.text && !shown.correct) shown.feedback = { text: tn.text, placeholder: false }
    }
    if (ev.type === 'answer' && result.picked && !finished(rec[bucket]![src.id].progress.items[ev.itemId])) {
      const f = findItem(src, ev.itemId)!
      payload.reveals.items[ev.itemId] = itemResult(lid, src, ev.itemId, f.item, result.picked, rec[bucket]![src.id].progress.items[ev.itemId])
    }
    return payload
  }

  async function reset(lid: string, moduleId: string, bucket: Bucket): Promise<ModulePayload> {
    const src = await srcFor(lid, moduleId, bucket)
    const prereqs = bucket === 'modules' ? await prereqsOf(src) : []
    const { rec } = await change(lid, bucket, (r, out) => {
      mustBeOpen(lockOf(r, prereqs, src.id))
      const all = (r[bucket] ??= {})
      // what is kept below must belong to the version on screen
      const old = all[src.id] && moduleFor(r, src, bucket, out)
      const next = fresh(src.version)
      // starting over clears the work, not the record that the module was finished or tested out of
      if (old && bucket === 'modules') Object.assign(next, { completedAt: old.completedAt, completedVersion: old.completedVersion, precheck: old.precheck, startedAt: old.startedAt, known: old.known, probe: old.probe, own: old.own })
      all[src.id] = next
    })
    return payloadFor(lid, src, rec, bucket, lockOf(rec, prereqs, src.id))
  }

  const loadModule = (lid: string, moduleId: string) => load(lid, moduleId, 'modules')
  const handleModuleEvent = (lid: string, moduleId: string, ev: ModuleEvent) => handle(lid, moduleId, 'modules', ev)
  const resetModule = (lid: string, moduleId: string) => reset(lid, moduleId, 'modules')

  const loadPreview = (lid: string, moduleId: string) => load(lid, moduleId, 'previews')
  const handlePreviewEvent = (lid: string, moduleId: string, ev: ModuleEvent) => handle(lid, moduleId, 'previews', ev)
  const resetPreview = (lid: string, moduleId: string) => reset(lid, moduleId, 'previews')

  /* ───────── Catalogue and standing ───────── */

  /** Every published module, with where this learner stands in each. */
  async function catalogFor(lid: string | null): Promise<CatalogModule[]> {
    const [all, rec] = await Promise.all([content.liveModules(), lid ? learners.get(lid) : null])
    const open = all.filter((m) => !m.archived)
    const ids = new Set(open.map((m) => m.id))
    const mine = await Promise.all(open.map((m) => editionFor(content, m, rec)))
    return open
      .map((m, i) => ({
        id: m.id,
        title: m.doc.title,
        summary: mine[i].m.doc.summary,
        setIn: mine[i].sector === 'general' ? null : SECTOR_LABEL[mine[i].sector],
        topic: m.doc.labels.topic,
        level: m.doc.labels.level,
        minutes: m.doc.labels.minutes,
        teaches: m.doc.labels.teaches,
        standing: standingOf(m, rec, ids),
        progress: progressOf(m, rec),
      }))
      .sort((a, b) => a.topic.localeCompare(b.topic) || a.title.localeCompare(b.title))
  }

  /* ───────── Spaced review: the same questions, asked again days later ─────────
     Drawn only from practice tasks and lesson checks (never the quiz), unscored,
     with the answer and the reason shown straight after each try. */

  /** Every question of a module that can come back in a review, in a stable order. */
  function reviewPool(m: LiveModule): { stepId: string; item: ItemDoc }[] {
    return [
      ...m.doc.concept.videos.filter((v) => v.check).map((v) => ({ stepId: step(m, 'concept', v.key, 'check'), item: v.check! })),
      // reviews are quick multiple-choice questions, so hands-on practice tasks stay out of them
      ...m.doc.practice.filter((it) => (it.kind ?? 'choice') === 'choice').map((it) => ({ stepId: step(m, 'practice', it.key), item: it })),
    ]
  }

  const reviewItem = (lid: string, stepId: string, item: ItemDoc, seed: string): PublicItem => ({ ...publicItem(lid, stepId, item, seed), hintCount: 0 })

  /** Grade one review answer. Always says which option was right and why. */
  function reviewAnswer(lid: string, m: LiveModule, stepId: string, optionId: string): ItemResult {
    const found = reviewPool(m).find((x) => x.stepId === stepId)
    if (!found) throw new ApiError('There is no such question.', 404)
    const chosen = found.item.options.find((o) => optId(lid, stepId, o.key) === optionId)
    if (!chosen) throw new ApiError('That is not one of the options.')
    const right = found.item.options.find((o) => o.correct) ?? found.item.options[0]
    return { correct: chosen.correct, feedback: slot(chosen.rationale, chosen.correct ? 'That’s right.' : 'Not quite.'), answerId: optId(lid, stepId, right.key) }
  }

  /* ───────── For the Ask panel ───────── */

  /** The module exactly as this learner has it open. */
  async function sourceForLearner(lid: string, moduleId: string, preview: boolean) {
    const src = await srcFor(lid, moduleId, preview ? 'previews' : 'modules')
    // a question is no way around the lock
    if (!preview) mustBeOpen(lockOf((await learners.get(lid)) ?? { id: lid, profile: null }, await prereqsOf(src), src.id))
    return src
  }
  const placeIn = seeOf

  return { loadModule, handleModuleEvent, resetModule, loadPreview, handlePreviewEvent, resetPreview, catalogFor, reviewPool, reviewItem, reviewAnswer, sourceForLearner, placeIn }
}

export type Player = ReturnType<typeof createPlayer>
