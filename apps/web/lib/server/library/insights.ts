import 'server-only'
import { STAGES, type InsightsPayload, type LogEvent, type StageId } from '@knowlab/shared/types'
import { SECTORS, SECTOR_LABEL, type SectorId } from '@knowlab/shared/sectors'
import { listModules } from './modules'
import { recentEvents } from './log'

/* ───────── Insights: what the event log says about the library ─────────
   Worked out from the last 90 days of events. Learners are counted, never
   named: the Studio sees how a module performs, not how a person did. */

const DAYS = 90
const WEEK = 7 * 86_400_000

interface Mod {
  started: Set<string>
  completed: Set<string>
  testedOut: Set<string>
  /** per learner: the furthest stage they finished */
  furthest: Map<string, number>
  quizTries: Map<string, number>
  quizPassed: Set<string>
  /** per field's version: who opened it, finished it, tried and passed its quiz */
  /** the one version each person counts under: the one they finished in, or else the last one they used */
  editions: Map<string, { sector: SectorId; completed: boolean }>
}

interface Item {
  moduleId: string
  tries: number
  /** per learner: was the first answer right */
  first: Map<string, boolean>
  hints: number
}

export async function insights(): Promise<InsightsPayload> {
  const [events, records] = await Promise.all([recentEvents(DAYS), listModules()])
  const titles = new Map(records.map((m) => [m.id, m.draft.title || 'Untitled module']))
  const mods = new Map<string, Mod>()
  const items = new Map<string, Item>()
  const learners = new Set<string>()
  const active = new Set<string>()
  const perDay = new Map<string, number>()
  let submissions = 0
  let certificates = 0
  const now = Date.now()

  const mod = (id: string): Mod => {
    let m = mods.get(id)
    if (!m) mods.set(id, (m = { started: new Set(), completed: new Set(), testedOut: new Set(), furthest: new Map(), quizTries: new Map(), quizPassed: new Set(), editions: new Map() }))
    return m
  }

  for (const e of events as LogEvent[]) {
    // a line that is not an event (hand-edited, or damaged) is skipped
    if (!e || typeof e.actor !== 'string' || typeof e.timestamp !== 'string' || !e.object || typeof e.object.id !== 'string') continue
    learners.add(e.actor)
    if (now - Date.parse(e.timestamp) < WEEK) active.add(e.actor)
    const d = e.timestamp.slice(0, 10)
    perDay.set(d, (perDay.get(d) ?? 0) + 1)

    if (e.verb === 'submitted') submissions++
    if (e.verb === 'earned') certificates++

    const mid = e.context?.moduleId ?? (e.object.type === 'module' ? e.object.id : undefined)
    if (!mid || e.object.type === 'review') continue
    const m = mod(mid)
    m.started.add(e.actor)
    const sector = e.context?.edition
    if (sector && SECTORS.includes(sector)) {
      if (!m.editions.get(e.actor)?.completed) m.editions.set(e.actor, { sector, completed: e.object.type === 'module' && e.verb === 'completed' })
    }
    if (e.object.type === 'module' && e.verb === 'completed') m.completed.add(e.actor)
    if (e.verb === 'tested-out') m.testedOut.add(e.actor)
    if (e.object.type === 'stage' && e.verb === 'completed' && e.context?.stage) {
      const at = STAGES.indexOf(e.context.stage)
      m.furthest.set(e.actor, Math.max(m.furthest.get(e.actor) ?? -1, at))
    }
    if (e.object.type === 'quiz' && (e.verb === 'passed' || e.verb === 'failed')) {
      m.quizTries.set(e.actor, (m.quizTries.get(e.actor) ?? 0) + 1)
      if (e.verb === 'passed') m.quizPassed.add(e.actor)
    }
    if (e.object.type === 'item') {
      let it = items.get(e.object.id)
      if (!it) items.set(e.object.id, (it = { moduleId: mid, tries: 0, first: new Map(), hints: 0 }))
      if (e.verb === 'answered') {
        it.tries++
        if (!it.first.has(e.actor)) it.first.set(e.actor, e.result?.success === true && (e.result.tries ?? 1) === 1)
      }
      if (e.verb === 'asked-hint') it.hints++
    }
  }

  const round = (n: number) => Math.round(n * 10) / 10
  const modules: InsightsPayload['modules'] = [...mods.entries()]
    .filter(([id]) => titles.has(id))
    .map(([id, m]) => {
      const stoppedAt: Partial<Record<StageId | 'start', number>> = {}
      for (const who of m.started) {
        if (m.completed.has(who) || m.testedOut.has(who)) continue
        const at = m.furthest.get(who) ?? -1
        const key = at < 0 ? 'start' : STAGES[at]
        stoppedAt[key] = (stoppedAt[key] ?? 0) + 1
      }
      const tried = m.quizTries.size
      return {
        id,
        title: titles.get(id)!,
        started: m.started.size,
        completed: m.completed.size,
        testedOut: m.testedOut.size,
        quizPassRate: tried ? Math.round((m.quizPassed.size / tried) * 100) : null,
        avgQuizTries: tried ? round([...m.quizTries.values()].reduce((a, b) => a + b, 0) / tried) : null,
        stoppedAt,
        editions:
          [...m.editions.values()].some((x) => x.sector !== 'general')
            ? SECTORS.map((s) => {
                const who = [...m.editions].filter(([, x]) => x.sector === s)
                const tries = who.filter(([a]) => m.quizTries.has(a))
                return {
                  sector: s,
                  label: SECTOR_LABEL[s],
                  started: who.length,
                  completed: who.filter(([, x]) => x.completed).length,
                  quizPassRate: tries.length ? Math.round((tries.filter(([a]) => m.quizPassed.has(a)).length / tries.length) * 100) : null,
                }
              }).filter((x) => x.started)
            : [],
      }
    })
    .sort((a, b) => b.started - a.started)

  const hardItems: InsightsPayload['hardItems'] = [...items.entries()]
    .filter(([, it]) => it.first.size >= 3 && titles.has(it.moduleId))
    .map(([itemId, it]) => ({
      moduleId: it.moduleId,
      moduleTitle: titles.get(it.moduleId)!,
      itemId,
      tries: it.tries,
      firstTryRate: Math.round(([...it.first.values()].filter(Boolean).length / it.first.size) * 100),
      hints: it.hints,
    }))
    .filter((x) => x.firstTryRate < 60)
    .sort((a, b) => a.firstTryRate - b.firstTryRate)
    .slice(0, 12)

  const activity: InsightsPayload['activity'] = []
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now - i * 86_400_000).toISOString().slice(0, 10)
    activity.push({ day: d, events: perDay.get(d) ?? 0 })
  }

  return {
    generatedAt: new Date().toISOString(),
    totals: {
      learners: learners.size,
      activeWeek: active.size,
      started: modules.reduce((n, m) => n + m.started, 0),
      completed: [...mods.entries()].filter(([id]) => titles.has(id)).reduce((n, [, m]) => n + new Set([...m.completed, ...m.testedOut]).size, 0),
      submissions,
      certificates,
    },
    modules,
    hardItems,
    activity,
  }
}
