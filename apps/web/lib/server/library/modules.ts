import 'server-only'
import { DOC_SECTIONS, LEVELS, type DocSection, type Level, type HistoryEntry, type Issue, type ModuleDoc, type ModuleRecord, type ModuleSummary, type ModuleVersion } from '@knowlab/shared/types'
import { checkModule, emptyDoc, errorsOf } from '@knowlab/shared/rules'
import { ApiError } from '@/lib/server/errors'
import { Collection, newId, readVersion, writeVersion } from './files'
import { cleanLine, cleanModuleDoc, cleanText } from '@knowlab/shared/clean'

/* ───────── The module library ─────────
   One record per module: its working draft, where that draft is in the review
   flow, and the number of the version learners see. Publishing freezes the
   draft as a new version; versions are never edited.

     draft ──submit──▶ in_review ──publish──▶ published
       ▲                   │                      │ (any edit)
       └──request changes──┘◀─────────────────────┘
     any state ──archive──▶ archived ──restore──▶ draft or published          */

const stored = new Collection<ModuleRecord>('modules')

/* Records written before a field existed are brought up to the current shape as
   they are read (the cleaner fills every missing part), so the rest of the code
   never meets a half-shaped module. */
const current = (rec: ModuleRecord): ModuleRecord => ({ ...rec, draft: cleanModuleDoc(rec.draft) })
const modules = {
  get: async (id: string) => {
    const rec = await stored.get(id)
    return rec ? current(rec) : null
  },
  list: async () => (await stored.list()).map(current),
  create: (rec: ModuleRecord) => stored.create(rec),
  update: <R>(id: string, fn: (rec: ModuleRecord) => R | Promise<R>) =>
    stored.update(id, (rec) => {
      rec.draft = cleanModuleDoc(rec.draft)
      return fn(rec)
    }),
  remove: (id: string) => stored.remove(id),
}

const now = () => new Date().toISOString()
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

function log(rec: ModuleRecord, by: string, action: HistoryEntry['action'], note?: string, key?: string) {
  rec.history.push({ at: now(), by, action, ...(key ? { key } : {}), ...(note ? { note } : {}) })
  if (rec.history.length > 200) rec.history.splice(0, rec.history.length - 200)
}

const notFound = () => new ApiError('There is no such module.', 404)

export async function getModule(id: string): Promise<ModuleRecord> {
  const rec = await modules.get(id)
  if (!rec) throw notFound()
  return rec
}

export const listModules = () => modules.list()

export const summaryOf = (rec: ModuleRecord): ModuleSummary => ({
  id: rec.id,
  title: rec.draft.title,
  status: rec.status,
  live: rec.live,
  topic: rec.draft.labels.topic,
  level: rec.draft.labels.level,
  minutes: rec.draft.labels.minutes,
  updatedAt: rec.updatedAt,
  aiPending: rec.aiPending.length,
  openComments: rec.comments.filter((c) => !c.resolved).length,
  errors: errorsOf(checkModule(rec.draft)).length,
  submitted: rec.status === 'in_review' ? (([...rec.history].reverse().find((h) => h.action === 'submitted') ?? null) as ModuleSummary['submitted']) : null,
})

export async function createModule(by: string, title: unknown, level?: unknown): Promise<ModuleRecord> {
  const t = now()
  const draft = emptyDoc(cleanLine(title, 120))
  if (LEVELS.includes(level as Level)) draft.labels.level = level as Level
  const rec: ModuleRecord = {
    id: newId('mod'),
    createdAt: t,
    updatedAt: t,
    status: 'draft',
    live: 0,
    publishedAt: null,
    draft,
    aiPending: [],
    comments: [],
    history: [{ at: t, by, action: 'created' }],
  }
  return modules.create(rec)
}

/** A copy of a module's draft as a new, unpublished module. */
export async function duplicateModule(by: string, id: string): Promise<ModuleRecord> {
  const src = await getModule(id)
  const t = now()
  const draft = cleanModuleDoc(src.draft)
  draft.title = `${draft.title || 'Untitled module'} (copy)`.slice(0, 120)
  return modules.create({
    id: newId('mod'),
    createdAt: t,
    updatedAt: t,
    status: 'draft',
    live: 0,
    publishedAt: null,
    draft,
    aiPending: [...src.aiPending],
    comments: [],
    history: [{ at: t, by, action: 'created', note: `Copied from "${src.draft.title || 'Untitled module'}"` }],
  })
}

/** Does `from` need `id`, directly or through others? */
function reaches(from: string, id: string, needs: Map<string, string[]>, seen = new Set<string>()): boolean {
  if (from === id) return true
  if (seen.has(from)) return false
  seen.add(from)
  return (needs.get(from) ?? []).some((n) => reaches(n, id, needs, seen))
}

/** What every published module needs, as learners have it now. */
const liveNeeds = async () => new Map((await liveModules()).map((m) => [m.id, m.doc.labels.prerequisites]))

async function change<R>(id: string, fn: (rec: ModuleRecord) => R | Promise<R>, touch = true): Promise<{ rec: ModuleRecord; result: R }> {
  const out = await modules.update(id, async (rec) => {
    const r = await fn(rec)
    // `updatedAt` is what an open editor compares against; notes around the draft leave it alone
    if (touch) rec.updatedAt = now()
    return r
  })
  if (!out) throw notFound()
  return out
}

/**
 * Save the working draft. `base` is the updatedAt the editor loaded; if someone
 * else saved in between, the save is refused so no one's work is overwritten.
 */
export async function saveDraft(by: string, id: string, raw: unknown, base: unknown): Promise<ModuleRecord> {
  const draft = cleanModuleDoc(raw)
  const { rec } = await change(id, async (rec) => {
    if (typeof base === 'string' && base !== rec.updatedAt) throw new ApiError('This module was changed somewhere else since you opened it. Reload to see the latest version.', 409)
    if (rec.status === 'archived') throw new ApiError('This module is archived. Restore it before editing.', 409)
    if (rec.status === 'in_review') throw new ApiError('This module is in review. Return it to draft to edit it.', 409)
    if (same(rec.draft, draft)) return
    // prerequisites must be real modules, and never the module itself
    const all = await modules.list()
    const known = new Set(all.map((m) => m.id))
    // …and never one that (directly or through others) needs this module: a loop would lock them all for good
    // both what the drafts say and what learners have now count
    const live = await liveNeeds()
    const needs = new Map(all.map((m) => [m.id, [...m.draft.labels.prerequisites, ...(live.get(m.id) ?? [])]]))
    draft.labels.prerequisites = draft.labels.prerequisites.filter((p) => p !== id && known.has(p) && !reaches(p, id, needs))
    rec.draft = draft
    if (rec.status === 'published') rec.status = 'draft'
    const last = rec.history.at(-1)
    // one "edited" entry per editing session, not one per autosave
    if (!(last && last.action === 'edited' && last.by === by && Date.now() - Date.parse(last.at) < 30 * 60 * 1000)) log(rec, by, 'edited')
    else last.at = now()
  })
  return rec
}

export type ModuleAction =
  | { type: 'submit'; note?: unknown }
  | { type: 'request-changes'; note?: unknown }
  | { type: 'publish'; base?: unknown }
  | { type: 'archive' }
  | { type: 'restore' }
  | { type: 'comment'; section: unknown; text: unknown }
  | { type: 'resolve'; commentId: unknown; resolved?: unknown }
  | { type: 'ai-checked'; section: unknown }

const sectionOf = (v: unknown): DocSection => {
  if (!DOC_SECTIONS.includes(v as DocSection)) throw new ApiError('Unknown section.')
  return v as DocSection
}

/** Reviewing your own work defeats the review; allowed only on a developer machine or when switched on. */
export const selfReviewAllowed = () => process.env.NODE_ENV !== 'production' || process.env.STUDIO_SELF_REVIEW === '1'

/** Whether two account keys can be compared: both are there, and both come from the same sign-in. Names prove nothing, they can be changed. */
export const comparable = (was: string | undefined, now: string) => !!was && was.split(':')[0] === now.split(':')[0]

/** Stops people from approving their own work, and stops everybody when it is not certain whose work it is. */
export function mustBeSomeoneElse(was: string | undefined, now: string, own: string, unknown: string) {
  if (selfReviewAllowed()) return
  if (!comparable(was, now)) throw new ApiError(unknown, 409)
  if (was === now) throw new ApiError(own, 403)
}

/** `by` is the name that history shows, `key` the account behind it. */
export async function actOnModule(by: string, id: string, action: ModuleAction, key: string): Promise<ModuleRecord> {
  const { rec } = await change(id, async (rec) => {
    switch (action.type) {
      case 'submit': {
        if (rec.status !== 'draft') throw new ApiError('Only a draft can be sent for review.', 409)
        const errors = errorsOf(checkModule(rec.draft))
        if (errors.length) throw new ApiError(`Fix ${errors.length} ${errors.length === 1 ? 'problem' : 'problems'} before sending this for review.`, 409)
        // the author reads their own AI drafts first; the reviewer should not be the first person to
        if (rec.aiPending.length) throw new ApiError('Check the AI-drafted sections yourself before sending this for review.', 409)
        rec.status = 'in_review'
        log(rec, by, 'submitted', cleanText(action.note, 500) || undefined, key)
        return
      }
      case 'request-changes': {
        if (rec.status !== 'in_review') throw new ApiError('This module is not in review.', 409)
        rec.status = 'draft'
        log(rec, by, 'changes_requested', cleanText(action.note, 500) || undefined)
        return
      }
      case 'publish': {
        if (rec.status !== 'in_review') throw new ApiError('Send the module for review before publishing it.', 409)
        // the reviewer publishes the words they read, not a draft sent again since they opened it
        if (action.base !== rec.updatedAt) throw new ApiError('This module has changed since you opened it. Reload the page and read it again, then publish it.', 409)
        const errors = errorsOf(checkModule(rec.draft))
        if (errors.length) throw new ApiError('This module still has problems that block publishing.', 409)
        if (rec.aiPending.length) throw new ApiError('AI-drafted sections must be checked by a person before publishing.', 409)
        if (rec.comments.some((c) => !c.resolved)) throw new ApiError('Resolve the open review comments before publishing.', 409)
        const submitted = [...rec.history].reverse().find((h) => h.action === 'submitted')
        mustBeSomeoneElse(
          submitted?.key,
          key,
          'A module is published by someone other than the person who sent it for review.',
          'We cannot tell who sent this module for review. Return it to draft and send it for review again. Then someone else can publish it.',
        )
        const needs = await liveNeeds()
        if (rec.draft.labels.prerequisites.some((p) => reaches(p, id, needs))) throw new ApiError('This module needs a published module that itself needs this one, so neither would open. Remove one of the two under “Modules to finish first”.', 409)
        const version: ModuleVersion = { moduleId: rec.id, version: rec.live + 1, publishedAt: now(), publishedBy: by, doc: rec.draft }
        await writeVersion(rec.id, version.version, version, true)
        rec.live = version.version
        rec.publishedAt = version.publishedAt
        rec.status = 'published'
        log(rec, by, 'approved')
        log(rec, by, 'published', `Version ${version.version}`)
        forget(rec.id)
        return
      }
      case 'archive': {
        if (rec.status === 'archived') return
        rec.status = 'archived'
        log(rec, by, 'archived')
        return
      }
      case 'restore': {
        if (rec.status !== 'archived') throw new ApiError('This module is not archived.', 409)
        const live = rec.live ? await readVersion<ModuleVersion>(rec.id, rec.live) : null
        rec.status = live && same(cleanModuleDoc(live.doc), rec.draft) ? 'published' : 'draft'
        log(rec, by, 'restored')
        return
      }
      case 'comment': {
        const text = cleanText(action.text, 1000)
        if (!text) throw new ApiError('Write a comment first.')
        if (rec.comments.length >= 300) throw new ApiError('This module has too many comments. Resolve and clear some first.')
        rec.comments.push({ id: newId('c'), section: sectionOf(action.section), by, at: now(), text, resolved: false })
        return
      }
      case 'resolve': {
        const c = rec.comments.find((x) => x.id === action.commentId)
        if (!c) throw new ApiError('There is no such comment.', 404)
        c.resolved = action.resolved !== false
        return
      }
      case 'ai-checked': {
        const s = sectionOf(action.section)
        rec.aiPending = rec.aiPending.filter((x) => x !== s)
        return
      }
    }
  }, !(action.type === 'comment' || action.type === 'resolve' || action.type === 'ai-checked'))
  return rec
}

/** Replace one section of the draft with AI-drafted content and flag it as unchecked. */
export async function applyAiDraft(by: string, id: string, section: DocSection, patch: (doc: ModuleDoc) => void, source: string): Promise<ModuleRecord> {
  const { rec } = await change(id, (rec) => {
    if (rec.status === 'archived' || rec.status === 'in_review') throw new ApiError('Return this module to draft before drafting with AI.', 409)
    const next = cleanModuleDoc(rec.draft)
    patch(next)
    rec.draft = cleanModuleDoc(next)
    if (rec.status === 'published') rec.status = 'draft'
    if (!rec.aiPending.includes(section)) rec.aiPending.push(section)
    log(rec, by, 'ai_draft', `${section} · ${source}`)
  })
  return rec
}

/** A never-published draft can be deleted outright; anything learners may have seen is archived instead. */
export async function deleteModule(id: string): Promise<void> {
  const rec = await getModule(id)
  if (rec.live > 0) throw new ApiError('A published module cannot be deleted. Archive it instead.', 409)
  await modules.remove(id)
}

export const issuesOf = (rec: ModuleRecord): Issue[] => checkModule(rec.draft)

/* ───────── What learners see: the live version ───────── */

export interface LiveModule {
  id: string
  version: number
  doc: ModuleDoc
  archived: boolean
}

// versions are frozen, so they are cached for the life of the process (keyed by id and version)
const g = globalThis as unknown as { __nklLive?: Map<string, ModuleVersion> }
const cache = g.__nklLive ?? (g.__nklLive = new Map())
const forget = (id: string) => {
  for (const k of cache.keys()) if (k.startsWith(`${id}@`)) cache.delete(k)
}

/** One frozen version of a module, or null when there is no such version. */
export async function versionOf(id: string, n: number): Promise<ModuleVersion | null> {
  const k = `${id}@${n}`
  const hit = cache.get(k)
  if (hit) return hit
  const raw = await readVersion<ModuleVersion>(id, n)
  // a version frozen before a field existed gets the current shape too (its content is untouched)
  const v = raw ? { ...raw, doc: cleanModuleDoc(raw.doc) } : null
  if (v) cache.set(k, v)
  return v
}

/** The published version of one module, or null when it has never been published. */
export async function liveModule(id: string): Promise<LiveModule | null> {
  const rec = await modules.get(id)
  if (!rec || !rec.live) return null
  const v = await versionOf(rec.id, rec.live)
  return v ? { id: rec.id, version: v.version, doc: v.doc, archived: rec.status === 'archived' } : null
}

/** Every module that has a published version (archived ones included, flagged). */
export async function liveModules(): Promise<LiveModule[]> {
  const recs = (await modules.list()).filter((r) => r.live > 0)
  const out = await Promise.all(
    recs.map(async (r) => {
      const v = await versionOf(r.id, r.live)
      return v ? { id: r.id, version: v.version, doc: v.doc, archived: r.status === 'archived' } : null
    }),
  )
  return out.filter((x): x is LiveModule => !!x)
}
