import { createHash } from 'node:crypto'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, beforeEach, afterEach, expect, test } from 'vitest'
import { checkContent, importContent } from '../src/import.ts'
import { ownDatabase } from './session.ts'

/* Moving the course into the database, tried with the real published set in deploy/content: 5 modules, 15 field versions, 1 project. */

const REAL = path.resolve(import.meta.dirname, '../../../deploy/content')
const PROMPTS = 'mod-38cf269810', PROJECT = 'cap-d9fd995e48'
// the newest version, whichever it is when the lessons change
const LIVE: number = JSON.parse(readFileSync(path.join(REAL, `modules/${PROMPTS}.json`), 'utf8')).live
type Json = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any

const folders: string[] = []
/** A copy of the real course that a test may change. */
function course() {
  const dir = mkdtempSync(path.join(tmpdir(), 'knowlab-course-'))
  folders.push(dir)
  cpSync(REAL, dir, { recursive: true })
  const file = (f: string) => path.join(dir, `${f}.json`)
  const read = (f: string): Json => JSON.parse(readFileSync(file(f), 'utf8'))
  const write = (f: string, value: unknown) => {
    mkdirSync(path.dirname(file(f)), { recursive: true })
    writeFileSync(file(f), JSON.stringify(value))
  }
  return { dir, file, read, write, change: (f: string, how: (x: Json) => void) => { const x = read(f); how(x); write(f, x) } }
}
/** The next version of the prompt module, as the Studio would publish it. */
function publishNext(c: ReturnType<typeof course>) {
  c.change(`modules/${PROMPTS}`, (m) => {
    m.live = LIVE + 1
    m.draft.summary = 'New words.'
    c.write(`versions/${PROMPTS}/${LIVE + 1}`, { moduleId: PROMPTS, version: LIVE + 1, publishedAt: '2026-12-31T00:00:00.000Z', publishedBy: 'Asha', doc: m.draft })
  })
}

let db: Awaited<ReturnType<typeof ownDatabase>>
beforeEach(async () => void (db = await ownDatabase()))
afterEach(() => db.drop())
afterAll(() => folders.forEach((f) => rmSync(f, { recursive: true, force: true })))

const TABLES = ['modules', 'module_versions', 'editions', 'edition_versions', 'capstones', 'capstone_versions', 'content_history']
/** Everything the import wrote, to see whether a second run changed anything. */
async function everything() {
  const out: Json = {}
  for (const t of TABLES) out[t] = (await db.admin.query(`select md5(string_agg(x::text, '|' order by x::text)) h, count(*)::int n from ${t} x`)).rows[0]
  return out
}
const count = async (t: string) => (await db.admin.query(`select from ${t}`)).rowCount

test('brings the whole course across, with the same ids and identical content', async () => {
  const r = await importContent(db.owner, REAL)
  expect(r.differences).toEqual([])
  expect(r.counts).toMatchObject({ Modules: [5, 5], 'Published module versions': [5, 5], 'Field versions': [15, 15], 'Goal projects': [1, 1] })
  const source = JSON.parse(readFileSync(path.join(REAL, `versions/${PROMPTS}/${LIVE}.json`), 'utf8'))
  const [row] = (await db.admin.query(`select content, title, published_at from module_versions where module_id = $1`, [PROMPTS])).rows
  expect(row.content).toEqual(source.doc)
  expect(row.published_at.toISOString()).toBe(source.publishedAt)
  expect((await db.admin.query(`select live_version, topic, level, minutes from modules where id = $1`, [PROMPTS])).rows[0]).toEqual({ live_version: LIVE, topic: source.doc.labels.topic, level: source.doc.labels.level, minutes: source.doc.labels.minutes })
  // a field version is shown only while its shape is that of the live module
  expect((await db.admin.query(`select from editions e join edition_versions v on v.edition_id = e.id and v.version = e.live_version join modules m on m.id = e.module_id
    join module_versions w on w.module_id = m.id and w.version = m.live_version where v.core_shape = w.shape`)).rowCount).toBe(15)
})

test('a second import changes nothing', async () => {
  await importContent(db.owner, REAL)
  const before = await everything()
  const r = await importContent(db.owner, REAL)
  expect(r).toMatchObject({ written: 0, differences: [] })
  expect(await everything()).toEqual(before)
})

test('two imports at the same moment give one course', async () => {
  const both = await Promise.all([importContent(db.owner, REAL), importContent(db.owner, REAL)])
  expect(both.map((r) => r.written === 0).sort()).toEqual([false, true])
  expect(await count('modules')).toBe(5)
})

test('changes nothing in the source, and leaves accounts where they are', async () => {
  const c = course()
  c.write('accounts/acc-1', { email: 'a@example.test' })
  const print = () => createHash('sha256').update(readdirSync(c.dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name)).sort().map((f) => f + readFileSync(f, 'utf8')).join()).digest('hex')
  const before = print()
  await importContent(db.owner, c.dir)
  expect(print()).toBe(before)
  expect(await count('users')).toBe(0)
})

test('finds the course in the data folder that holds it', async () => {
  const c = course()
  const data = mkdtempSync(path.join(tmpdir(), 'knowlab-data-'))
  folders.push(data)
  cpSync(c.dir, path.join(data, 'library'), { recursive: true })
  expect((await importContent(db.owner, data)).counts.Modules).toEqual([5, 5])
  await expect(importContent(db.owner, path.join(data, 'library/modules'))).rejects.toThrow('no course')
})

const BROKEN: [string, string, (c: ReturnType<typeof course>) => void][] = [
  ['is not JSON', `modules/${PROMPTS}.json`, (c) => writeFileSync(c.file(`modules/${PROMPTS}`), '{"id": "mod')],
  ['names another item', `modules/${PROMPTS}.json`, (c) => c.change(`modules/${PROMPTS}`, (m) => (m.id = 'mod-other'))],
  ['has no content', `versions/${PROMPTS}/${LIVE}.json`, (c) => c.change(`versions/${PROMPTS}/${LIVE}`, (v) => delete v.doc)],
  ['is missing', `versions/${PROMPTS}/${LIVE}.json`, (c) => rmSync(c.file(`versions/${PROMPTS}/${LIVE}`))],
  ['holds text the database cannot keep', PROMPTS, (c) => c.change(`modules/${PROMPTS}`, (m) => (m.draft.summary = 'a\u0000b'))],
  // the last thing written: everything before it must go too
  ['has a status that does not exist', PROJECT, (c) => c.change(`capstones/${PROJECT}`, (p) => (p.status = 'lost'))],
]
test.each(BROKEN)('stops when a file %s, names it, and keeps nothing', async (_what, named, spoil) => {
  const c = course()
  spoil(c)
  await expect(importContent(db.owner, c.dir)).rejects.toThrow(named)
  expect(await count('modules')).toBe(0)
  // and the next run, with good files, is complete
  expect(await importContent(db.owner, REAL)).toMatchObject({ differences: [] })
})

test('the comparison names what differs, down to one character, and writes nothing', async () => {
  await importContent(db.owner, REAL)
  const before = await everything()
  const c = course()
  c.change(`versions/${PROMPTS}/${LIVE}`, (v) => (v.doc.hook.scenario += '.'))
  const r = await checkContent(db.owner, c.dir)
  expect(r.differences).toEqual([expect.stringMatching(new RegExp(`${PROMPTS} version ${LIVE}: content.hook.scenario`))])
  expect(await everything()).toEqual(before)
})

test('the comparison names what is only on one side', async () => {
  const c = course()
  rmSync(c.file(`capstones/${PROJECT}`))
  await importContent(db.owner, c.dir)
  expect((await checkContent(db.owner, REAL)).differences).toEqual([expect.stringContaining(`${PROJECT}: is not in the database`), expect.stringContaining(`${PROJECT} version 1: is not in the database`)])
  await importContent(db.owner, REAL)
  expect((await checkContent(db.owner, c.dir)).onlyInDatabase).toEqual([PROJECT])
})

test('a published version is never overwritten', async () => {
  await importContent(db.owner, REAL)
  const before = await everything()
  const c = course()
  c.change(`versions/${PROMPTS}/${LIVE}`, (v) => (v.doc.title = 'Other'))
  await expect(importContent(db.owner, c.dir)).rejects.toThrow(`${PROMPTS} version ${LIVE} is already published with other content`)
  expect(await everything()).toEqual(before)
})

test('newer content is added beside the old', async () => {
  await importContent(db.owner, REAL)
  const c = course()
  publishNext(c)
  c.change(`editions/${PROMPTS}-it`, (e) => {
    e.live.core = LIVE + 1
    e.live.at = '2026-12-31T00:00:00.000Z'
    e.doc.summary = e.live.doc.summary = 'For IT.'
  })
  expect(await importContent(db.owner, c.dir)).toMatchObject({ differences: [] })
  expect((await db.admin.query(`select version from module_versions where module_id = $1 order by 1`, [PROMPTS])).rows.map((r) => r.version)).toEqual([LIVE, LIVE + 1])
  expect((await db.admin.query(`select live_version from modules where id = $1`, [PROMPTS])).rows[0].live_version).toBe(LIVE + 1)
  expect((await db.admin.query(`select e.live_version, v.version, v.core_version from editions e join edition_versions v on v.edition_id = e.id where e.id = $1 order by 2`, [`${PROMPTS}-it`])).rows).toEqual([
    { live_version: 2, version: 1, core_version: LIVE },
    { live_version: 2, version: 2, core_version: LIVE + 1 },
  ])
  // the older course does not take it back
  await expect(importContent(db.owner, REAL)).rejects.toThrow(`${PROMPTS} is older`)
})

test('something people changed on the platform is not overwritten', async () => {
  await importContent(db.owner, REAL)
  await db.admin.query(`update modules set revision = 2 where id = $1`, [PROMPTS])
  const c = course()
  publishNext(c)
  await expect(importContent(db.owner, c.dir)).rejects.toThrow(`${PROMPTS} was changed on the platform`)
})

test('drafts and what people did are kept, and a review has to be asked for again', async () => {
  const c = course()
  c.change(`modules/${PROMPTS}`, (m) => {
    Object.assign(m, { id: 'mod-new', live: 0, publishedAt: null, status: 'in_review', aiPending: ['quiz'] })
    m.comments = [{ id: 'c1', section: 'quiz', by: 'Ravi', at: '2026-12-02T00:00:00.000Z', text: 'Too long', resolved: false }]
    m.history = [{ at: '2026-12-01T00:00:00.000Z', by: 'Asha', action: 'created' }, { at: '2026-12-03T00:00:00.000Z', by: 'Asha', action: 'submitted', note: 'Ready' }]
    c.write('modules/mod-new', m)
  })
  const back = JSON.parse(readFileSync(path.join(REAL, `modules/${PROMPTS}.json`), 'utf8'))
  c.write(`modules/${PROMPTS}`, back)
  const r = await importContent(db.owner, c.dir)
  expect(r.differences).toEqual([])
  expect(r.notes.join()).toContain('mod-new was waiting for a review')
  expect((await db.admin.query(`select status, live_version, ai_pending from modules where id = 'mod-new'`)).rows[0]).toEqual({ status: 'draft', live_version: null, ai_pending: ['quiz'] })
  expect((await db.admin.query(`select actor_name, action, note from content_history where entity_id = 'mod-new' order by id`)).rows).toEqual([
    { actor_name: 'Asha', action: 'created', note: null },
    { actor_name: 'Ravi', action: 'commented', note: 'quiz: Too long' },
    { actor_name: 'Asha', action: 'submitted', note: 'Ready' },
  ])
})

test('content this copy of the app does not know is stored whole, and named', async () => {
  const c = course()
  for (const f of [`modules/${PROMPTS}`, `versions/${PROMPTS}/${LIVE}`]) c.change(f, (x) => ((x.draft ?? x.doc).hook.newPart = 'Words from a newer app'))
  const r = await importContent(db.owner, c.dir)
  expect(r.differences).toEqual([])
  expect(r.notes.join()).toContain(`${PROMPTS} version ${LIVE}`)
  expect((await db.admin.query(`select content->'hook'->>'newPart' p from module_versions where module_id = $1`, [PROMPTS])).rows[0].p).toBe('Words from a newer app')
})
