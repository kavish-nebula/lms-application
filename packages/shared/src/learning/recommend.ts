import { type Needs, needsDone, needsGiven, recommend } from '../needs.ts'
import type { Recommendations } from '../types.ts'
import type { Paths } from './paths.ts'
import { standingOf } from './player.ts'
import type { Ports } from './ports.ts'

/** A project this poor a fit is for another field: better to say there is none yet. */
const FITS = 40

/** For somebody who has not answered yet. */
export const nothingToRecommend = (needs: Needs): Recommendations => ({ asked: needsDone(needs), modules: [], project: null, noProject: false, allDone: false })

export function createRecommender({ learners, content }: Ports, { capstoneCards }: Paths) {
  /** What this learner should take next and why, from their answers to the seven questions. */
  async function recommendationsFor(lid: string | null): Promise<Recommendations> {
    const rec = lid ? await learners.get(lid) : null
    const needs = rec?.profile?.needs ?? {}
    if (!needsGiven(needs)) return nothingToRecommend(needs)

    const open = (await content.liveModules()).filter((m) => !m.archived)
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

  return { recommendationsFor }
}
