import 'server-only'
import type { CapstoneDoc, CapstoneRecord, CapstoneSummary, HistoryEntry } from '@knowlab/shared/types'
import { checkCapstone, emptyCapstone, type CapstoneIssue } from '@knowlab/shared/rules'
import { ApiError } from '@/lib/server/errors'
import { Collection, newId } from './files'
import { cleanCapstoneDoc, cleanLine } from '@knowlab/shared/clean'
import { liveModules } from './modules'

/* ───────── Capstones: the goal projects learners work towards ─────────
   A capstone is a real project with milestones. Each milestone names the
   modules it needs, and that is what a learner's path is built from.
   Publishing freezes a snapshot; learners always see the latest snapshot,
   and editing a published capstone changes nothing for them until it is
   published again.

     draft ──publish──▶ published ──(any edit)──▶ draft (old snapshot stays live)
     any state ──archive──▶ archived ──restore──▶ draft or published          */

const capstones = new Collection<CapstoneRecord>('capstones')

const now = () => new Date().toISOString()
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const notFound = () => new ApiError('There is no such capstone.', 404)

function log(rec: CapstoneRecord, by: string, action: HistoryEntry['action'], note?: string) {
  rec.history.push({ at: now(), by, action, ...(note ? { note } : {}) })
  if (rec.history.length > 200) rec.history.splice(0, rec.history.length - 200)
}

async function change(id: string, fn: (rec: CapstoneRecord) => void | Promise<void>): Promise<CapstoneRecord> {
  const done = await capstones.update(id, async (rec) => {
    await fn(rec)
    rec.updatedAt = now()
  })
  if (!done) throw notFound()
  return done.rec
}

/** Ids of the modules learners can open right now. */
export async function publishedModuleIds(): Promise<Set<string>> {
  return new Set((await liveModules()).filter((m) => !m.archived).map((m) => m.id))
}

export async function getCapstone(id: string): Promise<CapstoneRecord> {
  const rec = await capstones.get(id)
  if (!rec) throw notFound()
  return rec
}

export const listCapstones = () => capstones.list()

export const capstoneIssues = async (rec: CapstoneRecord): Promise<CapstoneIssue[]> => checkCapstone(rec.draft, await publishedModuleIds())

export function summaryOf(rec: CapstoneRecord, published: Set<string>): CapstoneSummary {
  const d = rec.draft
  return {
    id: rec.id,
    title: d.title,
    status: rec.status,
    version: rec.live?.version ?? 0,
    topic: d.topic,
    level: d.level,
    milestones: d.milestones.length,
    modules: new Set(d.milestones.flatMap((m) => m.moduleIds)).size,
    updatedAt: rec.updatedAt,
    errors: checkCapstone(d, published).filter((i) => i.level === 'error').length,
  }
}

export async function createCapstone(by: string, title: unknown): Promise<CapstoneRecord> {
  const t = now()
  return capstones.create({ id: newId('cap'), createdAt: t, updatedAt: t, status: 'draft', draft: emptyCapstone(cleanLine(title, 120)), live: null, history: [{ at: t, by, action: 'created' }] })
}

/** Save the working draft. Refused (409) if someone else saved since `base`. */
export function saveCapstoneDraft(by: string, id: string, raw: unknown, base: unknown): Promise<CapstoneRecord> {
  const draft: CapstoneDoc = cleanCapstoneDoc(raw)
  return change(id, (rec) => {
    if (typeof base === 'string' && base !== rec.updatedAt) throw new ApiError('This capstone was changed somewhere else since you opened it. Reload to see the latest version.', 409)
    if (rec.status === 'archived') throw new ApiError('This capstone is archived. Restore it before editing.', 409)
    if (same(rec.draft, draft)) return
    rec.draft = draft
    if (rec.status === 'published') rec.status = 'draft'
    const last = rec.history.at(-1)
    if (!(last && last.action === 'edited' && last.by === by && Date.now() - Date.parse(last.at) < 30 * 60 * 1000)) log(rec, by, 'edited')
    else last.at = now()
  })
}

export type CapstoneAction = { type: 'publish' } | { type: 'archive' } | { type: 'restore' }

export function actOnCapstone(by: string, id: string, action: CapstoneAction): Promise<CapstoneRecord> {
  return change(id, async (rec) => {
    if (action.type === 'publish') {
      if (rec.status === 'archived') throw new ApiError('Restore this capstone before publishing it.', 409)
      if (rec.live && same(rec.live.doc, rec.draft)) throw new ApiError('Nothing has changed since the last published version.', 409)
      const errors = checkCapstone(rec.draft, await publishedModuleIds()).filter((i) => i.level === 'error')
      if (errors.length) throw new ApiError(`Fix ${errors.length} ${errors.length === 1 ? 'problem' : 'problems'} before publishing.`, 409)
      rec.live = { version: (rec.live?.version ?? 0) + 1, at: now(), by, doc: rec.draft }
      rec.status = 'published'
      log(rec, by, 'published', `Version ${rec.live.version}`)
    } else if (action.type === 'archive') {
      if (rec.status === 'archived') return
      rec.status = 'archived'
      log(rec, by, 'archived')
    } else {
      if (rec.status !== 'archived') throw new ApiError('This capstone is not archived.', 409)
      rec.status = rec.live && same(rec.live.doc, rec.draft) ? 'published' : 'draft'
      log(rec, by, 'restored')
    }
  })
}

/** A never-published draft can be deleted outright; anything learners may have chosen is archived instead. */
export async function deleteCapstone(id: string): Promise<void> {
  const rec = await getCapstone(id)
  if (rec.live) throw new ApiError('A published capstone cannot be deleted. Archive it instead.', 409)
  await capstones.remove(id)
}

/* ───────── What learners see: the published snapshot ───────── */

export interface LiveCapstone {
  id: string
  version: number
  doc: CapstoneDoc
  /** archived capstones are hidden from the goal picker, but learners already on one keep it */
  archived: boolean
}

const liveOf = (rec: CapstoneRecord): LiveCapstone | null => (rec.live ? { id: rec.id, version: rec.live.version, doc: rec.live.doc, archived: rec.status === 'archived' } : null)

export async function liveCapstone(id: string): Promise<LiveCapstone | null> {
  const rec = await capstones.get(id)
  return rec ? liveOf(rec) : null
}

export async function liveCapstones(): Promise<LiveCapstone[]> {
  return (await capstones.list()).map(liveOf).filter((c): c is LiveCapstone => !!c && !c.archived)
}
