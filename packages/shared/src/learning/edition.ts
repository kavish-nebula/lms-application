import { sectorOf } from '../sectors.ts'
import type { SectorId } from '../types.ts'
import type { ContentStore, LearnerState, LiveModule } from './ports.ts'

/** The fields to try for this learner, in order: the one they chose, then the one they gave at the start. */
function wanted(rec: LearnerState | null | undefined): SectorId[] {
  if (rec?.sector === 'general') return []
  return [rec?.sector, sectorOf(rec?.profile)].filter((s): s is SectorId => !!s)
}

/** A live module as this learner gets it, and the field it is set in. */
export async function editionFor(content: ContentStore, m: LiveModule, rec: LearnerState | null | undefined): Promise<{ m: LiveModule; sector: SectorId }> {
  const tries = wanted(rec)
  const served = tries.length ? await content.servedEditions(m) : null
  const sector = tries.find((s) => served!.has(s))
  return sector ? { m: { ...m, doc: served!.get(sector)! }, sector } : { m, sector: 'general' }
}
