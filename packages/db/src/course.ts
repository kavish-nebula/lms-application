import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { cleanCapstoneDoc, cleanEditionDoc, cleanModuleDoc } from '@knowlab/shared/clean'
import { moduleShape } from '@knowlab/shared/editions'
import type { CapstoneRecord, EditionRecord, HistoryEntry, ModuleRecord, ModuleVersion } from '@knowlab/shared/types'

/* Reads a folder of course files (modules, versions, editions, capstones) and says what the database should hold for each.
   Only reads. Accounts, learners, hand-ins and events in the same folder are never opened. */

type Row = Record<string, unknown>
/** One module, field version or goal project, as rows. The names are those of the columns in schema.ts. */
export interface Thing {
  type: 'module' | 'edition' | 'capstone'
  id: string
  record: Row & { liveVersion: number | null }
  /** a field version's number is not in the files: the import gives it one */
  versions: (Row & { version: number })[]
  history: { at: Date; actorName: string; action: string; note: string | null }[]
}
export interface Course {
  things: Thing[]
  /** what the person who runs the import should know */
  notes: string[]
}

const isObject = (v: unknown): v is Row => !!v && typeof v === 'object' && !Array.isArray(v)
const day = (v: string) => new Date(v)

/** The folder with the course in it: the one given, or the `library` inside it. */
function libraryIn(folder: string) {
  const found = [folder, path.join(folder, 'library')].find((d) => existsSync(path.join(d, 'modules')))
  if (!found) throw new Error(`There is no course in ${folder}: it has no folder "modules".`)
  return found
}

/** Whether a cleaned document has lost words of the original. New empty fields do not count. */
function loses(original: unknown, clean: unknown): boolean {
  if (typeof original === 'string') return original.trim() !== '' && (typeof clean !== 'string' || clean.trim() !== original.trim())
  if (!original || typeof original !== 'object') return false
  return Object.entries(original).some(([k, v]) => loses(v, (clean as Row | null | undefined)?.[k]))
}

export function readCourse(folder: string): Course {
  const root = libraryIn(folder)
  const names = (dir: string) => (existsSync(path.join(root, dir)) ? readdirSync(path.join(root, dir)).sort() : [])

  /** A file's content. Anything that is not what it should be stops the import, with the file's name. */
  function read<T>(file: string, isRight: (v: Row) => boolean, docs: (v: Row) => unknown[]): T {
    let v: unknown
    try {
      v = JSON.parse(readFileSync(path.join(root, file), 'utf8'))
    } catch (e) {
      throw new Error((e as { code?: string }).code === 'ENOENT' ? `${file} is missing.` : `${file} is damaged: ${(e as Error).message}`, { cause: e })
    }
    if (!isObject(v) || !isRight(v)) throw new Error(`${file} holds another item than its name says.`)
    if (!docs(v).every(isObject)) throw new Error(`${file} has no content.`)
    return v as T
  }
  const records = <T extends { id: string }>(dir: string, docs: (v: Row) => unknown[]) =>
    names(dir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => read<T>(`${dir}/${f}`, (v) => v.id === f.slice(0, -5) && Array.isArray(v.history), docs))
  const live = (v: Row) => (v.live ? [(v.live as Row).doc] : [])

  const notes: string[] = []
  const shortened: string[] = []
  const check = (label: string, doc: unknown, clean: unknown) => void (loses(doc, clean) && shortened.push(label))
  const history = (list: Pick<HistoryEntry, 'at' | 'by' | 'note'>[] | EditionRecord['history']) =>
    (list as HistoryEntry[]).map((h) => ({ at: day(h.at), actorName: h.by, action: h.action as string, note: h.note ?? null }))
  /** a review needs to know who wrote the draft, and the files only have names: it is asked for again */
  const status = (id: string, s: string) => {
    if (s !== 'in_review') return s
    notes.push(`${id} was waiting for a review. It is a draft now: send it for review again.`)
    return 'draft'
  }
  const archivedAt = (r: { status: string; updatedAt: string; history: HistoryEntry[] }) =>
    r.status === 'archived' ? day(r.history.findLast((h) => h.action === 'archived')?.at ?? r.updatedAt) : null

  const shapes = new Map<string, string>()
  const modules = records<ModuleRecord>('modules', (v) => [v.draft]).map((m): Thing => {
    const numbers = names(`versions/${m.id}`).filter((f) => /^\d+\.json$/.test(f)).map((f) => parseInt(f)).sort((a, b) => a - b)
    if (m.live && !numbers.includes(m.live)) numbers.push(m.live)
    check(`${m.id} draft`, m.draft, cleanModuleDoc(m.draft))
    const versions = numbers.map((n) => {
      const v = read<ModuleVersion>(`versions/${m.id}/${n}.json`, (x) => x.moduleId === m.id && x.version === n, (x) => [x.doc])
      const clean = cleanModuleDoc(v.doc)
      check(`${m.id} version ${n}`, v.doc, clean)
      const shape = moduleShape(clean)
      if (n === m.live) shapes.set(m.id, shape)
      return { moduleId: m.id, version: n, content: v.doc, shape, title: clean.title, minutes: clean.labels.minutes, publishedAt: day(v.publishedAt) }
    })
    const { title, labels } = cleanModuleDoc(m.draft)
    // the files keep who commented as a name, not as an account, so comments become part of the history
    const comments = m.comments.map((c) => ({ at: c.at, by: c.by, action: 'commented', note: `${c.section}: ${c.text}` }) as unknown as HistoryEntry)
    return {
      type: 'module',
      id: m.id,
      record: {
        id: m.id, title, topic: labels.topic, level: labels.level, minutes: labels.minutes, status: status(m.id, m.status), liveVersion: m.live || null, draft: m.draft, aiPending: m.aiPending,
        createdAt: day(m.createdAt), updatedAt: day(m.updatedAt), publishedAt: m.publishedAt ? day(m.publishedAt) : null, archivedAt: archivedAt(m),
      },
      versions,
      history: history([...m.history, ...comments].sort((a, b) => a.at.localeCompare(b.at))),
    }
  })
  const known = new Set(modules.map((m) => m.id))
  for (const id of names('versions')) if (!known.has(id)) throw new Error(`versions/${id} belongs to no module: modules/${id}.json is missing.`)

  const editions = records<EditionRecord>('editions', (v) => [v.doc, ...live(v)]).map((e): Thing => {
    if (!known.has(e.moduleId)) throw new Error(`editions/${e.id}.json belongs to no module: modules/${e.moduleId}.json is missing.`)
    check(e.id, e.doc, cleanEditionDoc(e.doc))
    if (e.live) check(`${e.id} approved copy`, e.live.doc, cleanEditionDoc(e.live.doc))
    if (e.status === 'live' && e.live?.shape !== shapes.get(e.moduleId)) notes.push(`${e.id} was approved for another version of its module, so learners get the general version.`)
    return {
      type: 'edition',
      id: e.id,
      record: { id: e.id, moduleId: e.moduleId, sector: e.sector, status: e.status, liveVersion: e.live ? 1 : null, draft: e.doc, createdAt: day(e.createdAt), updatedAt: day(e.updatedAt) },
      versions: e.live ? [{ editionId: e.id, version: 1, content: e.live.doc, coreVersion: e.live.core, coreShape: e.live.shape, approvedAt: day(e.live.at) }] : [],
      history: history(e.history),
    }
  })

  const capstones = records<CapstoneRecord>('capstones', (v) => [v.draft, ...live(v)]).map((c): Thing => {
    check(`${c.id} draft`, c.draft, cleanCapstoneDoc(c.draft))
    if (c.live) check(`${c.id} version ${c.live.version}`, c.live.doc, cleanCapstoneDoc(c.live.doc))
    return {
      type: 'capstone',
      id: c.id,
      record: {
        id: c.id, title: cleanCapstoneDoc(c.draft).title, status: c.status, liveVersion: c.live?.version ?? null, draft: c.draft,
        createdAt: day(c.createdAt), updatedAt: day(c.updatedAt), publishedAt: c.live ? day(c.live.at) : null, archivedAt: archivedAt(c),
      },
      versions: c.live ? [{ capstoneId: c.id, version: c.live.version, content: c.live.doc, title: cleanCapstoneDoc(c.live.doc).title, publishedAt: day(c.live.at) }] : [],
      history: history(c.history),
    }
  })

  if (shortened.length)
    notes.push(`This copy of the app does not know some parts of these items. They are stored whole, but use the newer app to show or edit them: ${shortened.join(', ')}.`)
  return { things: [...modules, ...editions, ...capstones], notes }
}
