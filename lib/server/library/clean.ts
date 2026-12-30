import 'server-only'
import { ITEM_KINDS, PROBE_KINDS, LEVELS, STEP_KINDS, type AskDoc, type CapstoneDoc, type EditionDoc, type GuideDoc, type ItemDoc, type ItemKind, type Level, type MissionDoc, type ModuleDoc, type PromptPart, type SceneDoc, type StepDoc, type StepKind } from '@/lib/library/types'
import { DEFAULT_PASS_PCT } from '@/lib/library/rules'
import { FIGURE_KINDS, FIGURE_VARIANTS, type FigureDoc, type FigureKind } from '@/lib/library/figure'
import { PANE_KINDS, SCENE_UIS, type PaneDoc, type PaneKind, type SceneUi } from '@/lib/library/screen'

/* ───────── Never trust what the Studio sends ─────────
   Every document that arrives from a browser is rebuilt field by field here:
   unknown fields are dropped, text is length-capped, lists are bounded and
   block keys are made unique. What comes out always has the full shape. */

type Raw = Record<string, unknown>
const obj = (v: unknown): Raw => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Raw) : {})
const arr = (v: unknown, max: number): unknown[] => (Array.isArray(v) ? v.slice(0, max) : [])
const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(CTRL, '').slice(0, max) : '')
const line = (v: unknown, max: number) => str(v, max).replace(/\s*\n\s*/g, ' ')
const num = (v: unknown, lo: number, hi: number, dflt: number, step = 1) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v / step) * step)) : dflt
const lines = (v: unknown, maxItems: number, maxLen: number) => arr(v, maxItems).map((x) => line(x, maxLen))
const tags = (v: unknown, maxItems: number, maxLen = 48) => {
  const seen = new Set<string>()
  return lines(v, maxItems * 2, maxLen)
    .map((t) => t.trim())
    .filter((t) => t && !seen.has(t.toLowerCase()) && seen.add(t.toLowerCase()))
    .slice(0, maxItems)
}
const level = (v: unknown): Level => (LEVELS.includes(v as Level) ? (v as Level) : 'beginner')
const idList = (v: unknown, max: number) => [...new Set(arr(v, max).filter((x): x is string => typeof x === 'string' && /^[a-z0-9][a-z0-9-]{1,47}$/.test(x)))]

/** Keys identify a block across versions, so they stay stable; clashes and bad keys get a fresh one. */
function keyer(prefix: string) {
  const used = new Set<string>()
  return (v: unknown) => {
    let k = typeof v === 'string' && /^[a-z0-9]{1,16}$/.test(v) && !used.has(v) ? v : ''
    for (let i = 1; !k; i++) if (!used.has(`${prefix}${i}`)) k = `${prefix}${i}`
    used.add(k)
    return k
  }
}

/** A picture written as lines; anything that is not a known kind is dropped. */
function cleanFigure(raw: unknown): FigureDoc | null {
  if (!raw) return null
  const r = obj(raw)
  if (!FIGURE_KINDS.includes(r.kind as FigureKind)) return null
  const kind = r.kind as FigureKind
  return {
    kind,
    variant: FIGURE_VARIANTS[kind].includes(r.variant as string) ? (r.variant as string) : FIGURE_VARIANTS[kind][0],
    title: line(r.title, 120),
    body: kind === 'image' ? '' : str(r.body, 3000),
    notes: lines(r.notes, 6, 300),
    src: kind === 'image' ? media(r.src) : '',
    alt: kind === 'image' ? line(r.alt, 300) : '',
  }
}

const cleanParts = (raw: unknown): PromptPart[] =>
  arr(raw, 10).map((p) => {
    const x = obj(p)
    return { label: line(x.label, 30), text: str(x.text, 400) }
  })

function cleanMission(raw: unknown): MissionDoc | null {
  if (!raw) return null
  const m = obj(raw)
  const tag = line(m.tag, 30)
  return {
    dataLabel: line(m.dataLabel, 60),
    tag: /^[a-z][a-z_]*$/.test(tag) ? tag : 'data',
    data: str(m.data, 4000),
    rough: str(m.rough, 400),
    parts: cleanParts(m.parts),
    looks: lines(m.looks, 6, 120),
    sampleRough: str(m.sampleRough, 2000),
    sampleBetter: str(m.sampleBetter, 2000),
  }
}

const sceneUi = (v: unknown): SceneUi => (SCENE_UIS.includes(v as SceneUi) ? (v as SceneUi) : 'chat')

/** A panel of a mock tool, written as lines; anything that is not a known kind is dropped. */
function cleanPane(raw: unknown): PaneDoc | null {
  if (!raw) return null
  const p = obj(raw)
  if (!PANE_KINDS.includes(p.kind as PaneKind)) return null
  return { kind: p.kind as PaneKind, title: line(p.title, 90), body: str(p.body, 1500), note: line(p.note, 240), buttons: lines(p.buttons, 4, 80), early: p.early === true }
}

/** A web address a learner is sent to: https only. */
const webLink = (v: unknown) => {
  const s = line(v, 300).trim()
  return /^https:\/\/[^\s<>"']+$/.test(s) ? s : ''
}

function cleanGuide(raw: unknown): GuideDoc | null {
  if (!raw) return null
  const g = obj(raw)
  return {
    tool: line(g.tool, 60),
    ui: sceneUi(g.ui),
    minutes: num(g.minutes, 1, 60, 15),
    need: lines(g.need, 5, 200),
    links: arr(g.links, 5)
      .map((l) => ({ label: line(obj(l).label, 60), url: webLink(obj(l).url) }))
      .filter((l) => l.label && l.url),
    steps: arr(g.steps, 8).map((s) => {
      const x = obj(s)
      const f = x.file ? obj(x.file) : null
      const name = f ? line(f.name, 60) : ''
      return {
        title: line(x.title, 90),
        body: str(x.body, 900),
        copy: str(x.copy, 1500),
        // the browser saves it under this name, so it is a plain file name with one ending, and never one a computer runs
        // when it is opened (Windows runs a .js file on a double-click)
        file: f && /^[\w-]+\.(csv|txt|md|json)$/.test(name) ? { name, text: str(f.text, 6000) } : null,
        pane: cleanPane(x.pane),
        recorded: x.recorded === true,
        stuck: str(x.stuck, 500),
      }
    }),
    sample: str(g.sample, 500),
    ask: line(g.ask, 300),
    accept: tags(g.accept, 8, 60),
    near: arr(g.near, 6).map((n) => ({ any: tags(obj(n).any, 8, 60), say: line(obj(n).say, 400) })),
  }
}

function cleanScene(raw: unknown): SceneDoc | null {
  if (!raw) return null
  const s = obj(raw)
  const parts = cleanParts(s.parts)
  const before = s.before ? obj(s.before) : null
  return {
    lead: line(s.lead, 60),
    punch: line(s.punch, 60),
    app: line(s.app, 40),
    file: line(s.file, 60),
    parts,
    fresh: num(s.fresh, 0, parts.length, parts.length),
    reply: str(s.reply, 1500),
    marks: arr(s.marks, 6).map((m) => {
      const x = obj(m)
      return { ok: x.ok === true, text: line(x.text, 80) }
    }),
    before: before ? { prompt: str(before.prompt, 400), reply: str(before.reply, 1500) } : null,
    ui: sceneUi(s.ui),
    status: line(s.status, 80),
    panes: arr(s.panes, 3)
      .map(cleanPane)
      .filter((p): p is PaneDoc => !!p),
  }
}

/** `handsOn` is false where a question must stay multiple choice (quiz, pre-check and the questions inside lessons are graded as choices). */
/** `handsOn`: every kind of task may stand here, or only the ones named. Anything else becomes multiple choice. */
function cleanItem(raw: unknown, key: string, handsOn: boolean | readonly ItemKind[] = false): ItemDoc {
  const r = obj(raw)
  const ok = keyer('o')
  const kind: ItemKind = handsOn && (handsOn === true ? ITEM_KINDS : handsOn).includes(r.kind as ItemKind) ? (r.kind as ItemKind) : 'choice'
  const rows = arr(r.lines, 12).map((l) => str(l, 300).replace(/\n/g, ' '))
  const buckets = kind === 'sort' ? arr(r.buckets, 4).map((b) => line(b, 80)) : []
  const sortKeys = arr(r.sortKey, 12)
  return {
    key,
    kind,
    lines: kind === 'order' || kind === 'spot' || kind === 'sort' ? rows : [],
    target: kind === 'spot' ? num(r.target, 0, Math.max(0, rows.length - 1), 0) : 0,
    gapText: kind === 'gap' ? str(r.gapText, 1500) : '',
    bank: kind === 'gap' ? tags(r.bank, 8, 60) : [],
    starter: kind === 'code' || kind === 'write' ? str(r.starter, 4000) : '',
    checks:
      kind === 'code'
        ? arr(r.checks, 8).map((c) => {
            const x = obj(c)
            return { label: line(x.label, 160), selector: line(x.selector, 120), contains: line(x.contains, 120) }
          })
        : [],
    solution: kind === 'code' || kind === 'write' ? str(r.solution, 4000) : '',
    buckets,
    sortKey: kind === 'sort' ? rows.map((_, i) => num(sortKeys[i], 0, Math.max(0, buckets.length - 1), 0)) : [],
    criteria:
      kind === 'write'
        ? arr(r.criteria, 6).map((c) => {
            const x = obj(c)
            return { label: line(x.label, 160), any: tags(x.any, 40, 80) }
          })
        : [],
    mission: kind === 'try' ? cleanMission(r.mission) : null,
    guide: kind === 'do' ? cleanGuide(r.guide) : null,
    figure: cleanFigure(r.figure),
    explain: kind === 'choice' ? '' : str(r.explain, 800),
    prompt: str(r.prompt, 1200),
    options: arr(r.options, 6).map((o) => {
      const x = obj(o)
      return { key: ok(x.key), text: str(x.text, 400), correct: x.correct === true, rationale: str(x.rationale, 800) }
    }),
    hints: arr(r.hints, 4).map((h) => str(h, 500)),
    review: line(r.review, 200),
    see: place(r.see),
  }
}

/** A link into the lessons: "lessonKey" or "lessonKey.stepKey". */
const place = (v: unknown) => (typeof v === 'string' && /^[a-z0-9]{1,16}(\.[a-z0-9]{1,16})?$/.test(v) ? v : '')

function cleanAsk(raw: unknown): AskDoc[] {
  const k = keyer('a')
  return arr(raw, 40).map((x) => {
    const r = obj(x)
    return { key: k(r.key), q: line(r.q, 200).trim(), a: str(r.a, 1200).trim(), words: tags(r.words, 40, 60), see: place(r.see) }
  })
}

function cleanItems(raw: unknown, max: number, prefix: string, handsOn: boolean | readonly ItemKind[] = false): ItemDoc[] {
  const k = keyer(prefix)
  return arr(raw, max).map((it) => cleanItem(it, k(obj(it).key), handsOn))
}

function cleanSteps(raw: unknown): StepDoc[] {
  const k = keyer('t')
  return arr(raw, 10).map((s) => {
    const x = obj(s)
    const kind: StepKind = STEP_KINDS.includes(x.kind as StepKind) ? (x.kind as StepKind) : 'code'
    return {
      key: k(x.key),
      caption: str(x.caption, 600),
      kind,
      code: kind === 'code' || kind === 'compare' ? str(x.code, 2500) : '',
      codeB: kind === 'compare' ? str(x.codeB, 2500) : '',
      labelA: kind === 'compare' || kind === 'code' ? line(x.labelA, 40) : '',
      labelB: kind === 'compare' ? line(x.labelB, 40) : '',
      highlight: [...new Set(arr(x.highlight, 20).filter((n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 200))],
      preview: kind === 'code' && x.preview === true,
      predict: x.predict ? cleanItem(x.predict, 'predict') : null,
      figure: kind === 'figure' ? cleanFigure(x.figure) : null,
      say: str(x.say, 1200),
      audio: media(x.audio),
    }
  })
}

/** Only our own hosted paths or https links are accepted as media sources. */
const media = (v: unknown) => {
  const s = line(v, 500).trim()
  return /^https:\/\/[^\s"'<>]+$/.test(s) || /^\/(?!\/)[a-z0-9/_.-]+$/i.test(s) ? s : ''
}

function cleanHook(raw: unknown): ModuleDoc['hook'] {
  const hook = obj(raw)
  return {
    scenario: str(hook.scenario, 3000),
    problem: str(hook.problem, 1500),
    risk: str(hook.risk, 400),
    question: str(hook.question, 400),
    objective: str(hook.objective, 400),
    guess: hook.guess ? cleanItem(hook.guess, 'guess') : null,
    figure: cleanFigure(hook.figure),
    say: str(hook.say, 1500),
    audio: media(hook.audio),
  }
}

function cleanWorked(raw: unknown): ModuleDoc['worked'] {
  const worked = obj(raw)
  const wk = keyer('s')
  return {
    problem: str(worked.problem, 2000),
    steps: arr(worked.steps, 12).map((s) => {
      const x = obj(s)
      return { key: wk(x.key), title: line(x.title, 160), body: str(x.body, 2000), figure: cleanFigure(x.figure), scene: cleanScene(x.scene), think: x.think ? cleanItem(x.think, 'think') : null, say: str(x.say, 1200), audio: media(x.audio) }
    }),
    takeaway: str(worked.takeaway, 600),
    yourTurn: str(worked.yourTurn, 600),
  }
}

function cleanScenario(raw: unknown): ModuleDoc['scenario'] {
  const scenario = obj(raw)
  const sk = keyer('c')
  return {
    enabled: scenario.enabled === true,
    title: line(scenario.title, 160),
    context: str(scenario.context, 3000),
    decision: str(scenario.decision, 400),
    figure: cleanFigure(scenario.figure),
    options: arr(scenario.options, 5).map((o) => {
      const x = obj(o)
      return { key: sk(x.key), text: str(x.text, 400), expert: x.expert === true, consequence: str(x.consequence, 800) }
    }),
    debrief: str(scenario.debrief, 1500),
  }
}

function cleanOverview(raw: unknown): ModuleDoc['overview'] {
  const overview = obj(raw)
  return {
    title: line(overview.title, 160),
    hosts: [line(arr(overview.hosts, 2)[0], 30).trim() || 'Maya', line(arr(overview.hosts, 2)[1], 30).trim() || 'Theo'],
    script: str(overview.script, 12000),
    audio: media(overview.audio),
    cues: arr(overview.cues, 400).map((c) => num(c, 0, 7200, 0, 0.01)),
  }
}

/** One field's edition: only the parts it changes, each cleaned exactly as in a module. */
export function cleanEditionDoc(raw: unknown): EditionDoc {
  const r = obj(raw)
  const lk = keyer('v')
  return {
    summary: str(r.summary, 400),
    hook: r.hook ? cleanHook(r.hook) : null,
    lessons: arr(r.lessons, 8).map((l) => {
      const x = obj(l)
      return { key: lk(x.key), transcript: str(x.transcript, 8000), steps: cleanSteps(x.steps), check: x.check ? cleanItem(x.check, 'check') : null, again: x.again ? cleanItem(x.again, 'again') : null }
    }),
    worked: r.worked ? cleanWorked(r.worked) : null,
    practice: cleanItems(r.practice, 12, 'p', true),
    scenario: r.scenario ? cleanScenario(r.scenario) : null,
    overview: r.overview ? cleanOverview(r.overview) : null,
    transfer: r.transfer ? cleanItem(r.transfer, 'transfer') : null,
    own: r.own ? cleanItem(r.own, 'own', true) : null,
    ask: cleanAsk(r.ask),
  }
}

export function cleanModuleDoc(raw: unknown): ModuleDoc {
  const r = obj(raw)
  const labels = obj(r.labels)
  const quiz = obj(r.quiz)
  const adapt = obj(r.adapt)
  const vk = keyer('v')
  const variants = arr(quiz.variants, 4).map((set, i) => cleanItems(set, 20, `q${String.fromCharCode(97 + i)}`))
  return {
    title: line(r.title, 120),
    summary: str(r.summary, 400),
    objectives: lines(r.objectives, 8, 240),
    labels: {
      topic: line(labels.topic, 60).trim(),
      level: level(labels.level),
      minutes: num(labels.minutes, 0, 600, 30),
      teaches: tags(labels.teaches, 12),
      requires: tags(labels.requires, 12),
      prerequisites: idList(labels.prerequisites, 12),
      jobs: tags(labels.jobs, 12),
    },
    hook: cleanHook(r.hook),
    concept: {
      videos: arr(obj(r.concept).videos, 8).map((v) => {
        const x = obj(v)
        return {
          key: vk(x.key),
          title: line(x.title, 120),
          goal: str(x.goal, 300),
          concepts: tags(x.concepts, 8, 60),
          minutes: num(x.minutes, 0.5, 30, 2, 0.5),
          transcript: str(x.transcript, 8000),
          src: media(x.src),
          captions: media(x.captions),
          steps: cleanSteps(x.steps),
          check: x.check ? cleanItem(x.check, 'check') : null,
          again: x.again ? cleanItem(x.again, 'again') : null,
          recap: lines(x.recap, 6, 300).filter((t) => t.trim()),
        }
      }),
    },
    worked: cleanWorked(r.worked),
    practice: cleanItems(r.practice, 12, 'p', true),
    scenario: cleanScenario(r.scenario),
    quiz: { passPct: num(quiz.passPct, 0, 100, DEFAULT_PASS_PCT), variants: variants.length ? variants : [[]] },
    precheck: cleanItems(r.precheck, 10, 'pc', PROBE_KINDS),
    cheatSheet: arr(r.cheatSheet, 12).map((p) => str(p, 300)),
    overview: cleanOverview(r.overview),
    sources: lines(r.sources, 12, 300).filter((x) => x.trim()),
    adapt: {
      transfer: adapt.transfer ? cleanItem(adapt.transfer, 'transfer') : null,
      same: str(adapt.same, 600),
      own: adapt.own ? cleanItem(adapt.own, 'own', true) : null,
      ask: cleanAsk(adapt.ask),
    },
  }
}

export function cleanCapstoneDoc(raw: unknown): CapstoneDoc {
  const r = obj(raw)
  const mk = keyer('ms')
  const dk = keyer('d')
  const rk = keyer('r')
  return {
    title: line(r.title, 120),
    summary: str(r.summary, 400),
    brief: str(r.brief, 4000),
    topic: line(r.topic, 60).trim(),
    level: level(r.level),
    fields: [...new Set(arr(r.fields, 12).filter((x): x is string => typeof x === 'string' && /^[a-z0-9-]{1,24}$/.test(x)))],
    estimateHours: num(r.estimateHours, 0, 400, 10),
    milestones: arr(r.milestones, 12).map((m) => {
      const x = obj(m)
      // 'final' names the finished project, so a milestone can never take it
      return { key: mk(x.key === 'final' ? '' : x.key), title: line(x.title, 160), detail: str(x.detail, 1500), moduleIds: idList(x.moduleIds, 12) }
    }),
    deliverables: arr(r.deliverables, 10).map((d) => {
      const x = obj(d)
      return { key: dk(x.key), title: line(x.title, 160), detail: str(x.detail, 800) }
    }),
    rubric: arr(r.rubric, 10).map((d) => {
      const x = obj(d)
      return { key: rk(x.key), criterion: str(x.criterion, 300), meets: str(x.meets, 600) }
    }),
    submission: str(r.submission, 1000),
  }
}

/** Short free text from a form (comments, notes, names). */
export const cleanText = (v: unknown, max: number) => str(v, max).trim()
export const cleanLine = (v: unknown, max: number) => line(v, max).trim()
