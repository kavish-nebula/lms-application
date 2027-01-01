import 'server-only'
import { SECTORS, SECTOR_LABEL, isSector, sectorOf, type SectorId } from '@knowlab/shared/sectors'
import { coversOf, editionIssues, mergeEdition, moduleShape, sideBySide } from '@knowlab/shared/editions'
import { errorsOf } from '@knowlab/shared/rules'
import type { EditionDoc, EditionRecord, EditionRow, EditionSummary, ModuleDoc } from '@knowlab/shared/types'
import { ApiError } from '@/lib/server/errors'
import type { LearnerRecord } from '@/lib/server/store'
import { Collection } from './files'
import { cleanEditionDoc } from '@knowlab/shared/clean'
import { comparable, getModule, liveModule, mustBeSomeoneElse, type LiveModule } from './modules'

/* ───────── Editions: one module, set in different fields ─────────
   An edition is written, read next to the general version and approved by a
   person, and only then laid over the module for learners of that field. The
   approved words are kept apart from the working ones, so an edit never
   reaches learners by itself.

   An approved edition stops being served, without anyone having to notice, if
   the module it was written for changes shape: learners get the general
   version until the edition is brought up to date. */

const stored = new Collection<EditionRecord>('editions')
const FIELDS = SECTORS.filter((s) => s !== 'general')
const idOf = (moduleId: string, sector: SectorId) => `${moduleId}-${sector}`

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

async function find(moduleId: string, sector: SectorId): Promise<EditionRecord | null> {
  const rec = await stored.get(idOf(moduleId, sector))
  return rec ? { ...rec, doc: cleanEditionDoc(rec.doc), live: rec.live ? { ...rec.live, doc: cleanEditionDoc(rec.live.doc) } : null } : null
}

const all = async (moduleId: string) => (await Promise.all(FIELDS.map((s) => find(moduleId, s)))).filter((x): x is EditionRecord => !!x)

/* ───────── For learners ───────── */

type Served = Map<SectorId, ModuleDoc>

// laying an edition over a frozen version always gives the same module, so the result is kept until an edition changes
const g = globalThis as unknown as { __nklEditions?: Map<string, Promise<Served>> }
const cache = g.__nklEditions ?? (g.__nklEditions = new Map())
const forget = (moduleId: string) => {
  for (const k of cache.keys()) if (k.startsWith(`${moduleId}@`)) cache.delete(k)
}

async function build(core: LiveModule): Promise<Served> {
  const shape = moduleShape(core.doc)
  const out: Served = new Map()
  for (const e of await all(core.id)) if (e.status !== 'off' && e.live && e.live.shape === shape) out.set(e.sector, mergeEdition(core.doc, e.live.doc))
  return out
}

/** The approved versions of a live module, by field. */
export function servedEditions(core: LiveModule): Promise<Served> {
  const k = `${core.id}@${core.version}`
  let hit = cache.get(k)
  if (!hit) {
    hit = build(core)
    cache.set(k, hit)
    // a failed read must not be remembered
    hit.catch(() => cache.delete(k))
  }
  return hit
}

/** Every edition of a working draft, approved or not, for the Studio preview. Ones that no longer fit are left out. */
export async function draftEditions(moduleId: string, core: ModuleDoc): Promise<Served> {
  const shape = moduleShape(core)
  return new Map((await all(moduleId)).map((e) => [e.sector, mergeEdition(core, e.doc)] as const).filter(([, doc]) => moduleShape(doc) === shape))
}

/** The fields to try for this learner, in order: the one they chose, then the one they gave at the start. */
function wanted(rec: LearnerRecord | null | undefined): SectorId[] {
  if (rec?.sector === 'general') return []
  return [rec?.sector, sectorOf(rec?.profile)].filter((s): s is SectorId => !!s)
}

/** A live module as this learner gets it, and the field it is set in. */
export async function editionFor(m: LiveModule, rec: LearnerRecord | null | undefined): Promise<{ m: LiveModule; sector: SectorId }> {
  const tries = wanted(rec)
  const served = tries.length ? await servedEditions(m) : null
  const sector = tries.find((s) => served!.has(s))
  return sector ? { m: { ...m, doc: served!.get(sector)! }, sector } : { m, sector: 'general' }
}

/* ───────── For the Studio ───────── */

/** What editions are written against: the published module, or the draft while nothing is published yet. */
async function coreOf(moduleId: string): Promise<{ title: string; live: number; doc: ModuleDoc }> {
  const rec = await getModule(moduleId)
  const live = await liveModule(moduleId)
  return { title: rec.draft.title, live: live?.version ?? 0, doc: live?.doc ?? rec.draft }
}

function summary(core: Awaited<ReturnType<typeof coreOf>>, sector: SectorId, e: EditionRecord | undefined): EditionSummary {
  const base = { sector, label: SECTOR_LABEL[sector] }
  if (!e) return { ...base, status: null, updatedAt: null, approved: null, changed: false, serving: false, note: 'Learners in this field get the general version.', issues: [], covers: [] }
  const fits = !!e.live && e.live.shape === moduleShape(core.doc)
  const serving = e.status !== 'off' && fits && core.live > 0
  const note =
    e.status === 'off'
      ? 'Taken down. Learners in this field get the general version.'
      : e.live && !fits
        ? 'The module changed shape since this was approved, so learners get the general version until this one is updated.'
        : e.live && e.live.core !== core.live
          ? `Approved for version ${e.live.core} of the module; version ${core.live} is live now. Read it again to make sure it still says the same.`
          : !e.live
            ? 'Waiting for a person to read and approve it.'
            : ''
  return {
    ...base,
    status: e.status,
    updatedAt: e.updatedAt,
    approved: e.live ? { at: e.live.at, by: e.live.by } : null,
    changed: !!e.live && !same(e.live.doc, e.doc),
    serving,
    note,
    issues: editionIssues(core.doc, e.doc),
    covers: coversOf(core.doc, e.doc),
  }
}

export interface EditionsPayload {
  module: { id: string; title: string; live: number }
  editions: EditionSummary[]
}

export async function listEditions(moduleId: string): Promise<EditionsPayload> {
  const [core, recs] = await Promise.all([coreOf(moduleId), all(moduleId)])
  return {
    module: { id: moduleId, title: core.title, live: core.live },
    editions: FIELDS.map((s) =>
      summary(
        core,
        s,
        recs.find((r) => r.sector === s),
      ),
    ),
  }
}

const fieldOf = (v: unknown): SectorId => {
  if (!isSector(v) || v === 'general') throw new ApiError('Unknown field.', 404)
  return v
}

export async function readEdition(moduleId: string, sector: unknown): Promise<{ edition: EditionSummary; rows: EditionRow[] }> {
  const s = fieldOf(sector)
  const [core, e] = await Promise.all([coreOf(moduleId), find(moduleId, s)])
  if (!e) throw new ApiError('There is no version for this field yet.', 404)
  return { edition: summary(core, s, e), rows: sideBySide(core.doc, e.doc) }
}

/** Words that someone has approved already. */
const approvedBefore = (rec: EditionRecord, doc: EditionDoc) => !!rec.live && same(cleanEditionDoc(rec.live.doc), doc)

/** Save the working words of one edition. Learners keep the approved ones. */
export async function saveEdition(by: string, moduleId: string, sector: unknown, raw: unknown, key: string): Promise<EditionSummary> {
  const s = fieldOf(sector)
  const core = await coreOf(moduleId)
  const doc = cleanEditionDoc(raw)
  const at = new Date().toISOString()
  const entry = { at, by, action: 'saved' as const }
  const id = idOf(moduleId, s)
  if (!(await stored.get(id))) {
    await stored.create({ id, moduleId, sector: s, createdAt: at, updatedAt: at, writtenBy: by, writtenKey: key, status: 'draft', doc, live: null, history: [entry] })
  } else {
    await stored.update(id, (rec) => {
      // the same words again change nothing, unless they wait for approval and it is not known whose they are: whoever saves them now answers for them
      if (same(cleanEditionDoc(rec.doc), doc) && (comparable(rec.writtenKey, key) || approvedBefore(rec, doc))) return
      rec.doc = doc
      rec.updatedAt = at
      rec.writtenBy = by
      rec.writtenKey = key
      if (rec.status !== 'off') rec.status = 'draft'
      rec.history = [...rec.history, entry].slice(-100)
    })
  }
  forget(moduleId)
  return summary(core, s, (await find(moduleId, s))!)
}

/** `base` is the updatedAt of the words that were read: approving fails if they have changed since. */
export async function actOnEdition(by: string, moduleId: string, sector: unknown, type: unknown, base: unknown, key: string): Promise<EditionSummary> {
  const s = fieldOf(sector)
  if (type !== 'approve' && type !== 'take-down') throw new ApiError('Unknown action.')
  const core = await coreOf(moduleId)
  const done = await stored.update(idOf(moduleId, s), (rec) => {
    const at = new Date().toISOString()
    if (type === 'take-down') {
      if (!rec.live || rec.status === 'off') throw new ApiError('Learners are not getting this version.', 409)
      rec.status = 'off'
      rec.history = [...rec.history, { at, by, action: 'taken_down' as const }].slice(-100)
      return
    }
    if (!core.live) throw new ApiError('Publish the module first. A field’s version is approved against the published module.', 409)
    if (base !== rec.updatedAt) throw new ApiError('This version has changed since you opened it. Read it again, then approve it.', 409)
    const doc = cleanEditionDoc(rec.doc)
    const errors = errorsOf(editionIssues(core.doc, doc))
    if (errors.length) throw new ApiError(`Fix ${errors.length} ${errors.length === 1 ? 'problem' : 'problems'} before approving this version.`, 409)
    // words that were approved before may come back without knowing who wrote them
    if (comparable(rec.writtenKey, key) || !approvedBefore(rec, doc))
      mustBeSomeoneElse(
        rec.writtenKey,
        key,
        'A version is approved by someone other than the person who wrote it.',
        'We cannot tell who wrote this version. Save or load it again. Then someone else can approve it.',
      )
    rec.live = { at, by, core: core.live, shape: moduleShape(core.doc), doc }
    rec.status = 'live'
    rec.history = [...rec.history, { at, by, action: 'approved' as const }].slice(-100)
  })
  if (!done) throw new ApiError('There is no version for this field yet.', 404)
  forget(moduleId)
  return summary(core, s, (await find(moduleId, s))!)
}
