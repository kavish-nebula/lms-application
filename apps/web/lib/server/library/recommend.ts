import 'server-only'
import { needsDone, needsGiven, recommend } from '@knowlab/shared/needs'
import type { Recommendations } from '@knowlab/shared/types'
import { learners } from '@/lib/server/store'
import { liveModules } from './modules'
import { capstoneCards } from './paths'
import { standingOf } from './player'

/** A project this poor a fit is for another field: better to say there is none yet. */
const FITS = 40

/** What this learner should take next and why, from their answers to the seven questions. */
export async function recommendationsFor(lid: string | null): Promise<Recommendations> {
  const rec = lid ? await learners.get(lid) : null
  const needs = rec?.profile?.needs ?? {}
  if (!needsGiven(needs)) return { asked: needsDone(needs), modules: [], project: null, noProject: false, allDone: false }

  const open = (await liveModules()).filter((m) => !m.archived)
  const ids = new Set(open.map((m) => m.id))
  // what they finished, already know or cannot open yet is not worth recommending
  const next = open.filter((m) => ['new', 'in_progress'].includes(standingOf(m, rec, ids)))
  const picks = recommend(
    next.map((m) => ({ id: m.id, title: m.doc.title, summary: m.doc.summary, level: m.doc.labels.level, teaches: m.doc.labels.teaches, lessons: m.doc.concept.videos.map((v) => ({ title: v.title, goal: v.goal })) })),
    needs,
  )
  const wantsProject = needs.success?.[0] === 'project' && !rec?.path
  const best = wantsProject ? (await capstoneCards(lid)).cards[0] : undefined
  const project = best && best.fit >= FITS ? { id: best.id, title: best.title } : null
  return {
    asked: true,
    modules: picks.map((p) => {
      const m = next.find((x) => x.id === p.id)!
      return { ...p, title: m.doc.title, minutes: m.doc.labels.minutes, level: m.doc.labels.level, started: standingOf(m, rec, ids) === 'in_progress' }
    }),
    project,
    noProject: wantsProject && !project,
    allDone: open.length > 0 && !next.length,
  }
}
