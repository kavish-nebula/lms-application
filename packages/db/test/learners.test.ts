import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { optionId } from '@knowlab/shared/learning/player'
import type { LearnerState } from '@knowlab/shared/learning/ports'
import { cleanProfile } from '@knowlab/shared/learning/profile'
import type { LearnerModule, QuizAttempt } from '@knowlab/shared/types'
import { asSession, connect, type Database } from '../src/client.ts'
import { emptyShelf } from '../src/content.ts'
import { copyProgress } from '../src/copy-progress.ts'
import { importContent } from '../src/import.ts'
import { learnerStore } from '../src/learners.ts'
import { learningIn, optionKey } from '../src/learning.ts'
import { ownDatabase } from './session.ts'

/* A learner's record in the database, with the real course. What people do in lessons is tested through the backend
   (tests/contract); these are about how it is kept. */

const REAL = path.resolve(import.meta.dirname, '../../../deploy/content')
const MODULE = 'mod-597d3a0024', OTHER = 'mod-38cf269810', PROJECT = 'cap-d9fd995e48'
const liveOf = (id: string): number => JSON.parse(readFileSync(path.join(REAL, `modules/${id}.json`), 'utf8')).live
const docOf = (id: string) => JSON.parse(readFileSync(path.join(REAL, `versions/${id}/${liveOf(id)}.json`), 'utf8')).doc

let db: Awaited<ReturnType<typeof ownDatabase>>
let api: Database
beforeAll(async () => {
  db = await ownDatabase()
  await importContent(db.owner, REAL)
  api = connect(db.url('DATABASE_URL'), 5)
})
afterAll(async () => {
  await api.close()
  await db.drop()
})

/** A visitor on the demo, signed in. */
async function visitor() {
  const learner = randomUUID(), session = randomUUID()
  await db.admin.query(`insert into learners (id, demo_expires_at) values ($1, now() + interval '7 days')`, [learner])
  await db.admin.query(`insert into sessions (id, kind, learner_id, expires_at) values ($1, 'demo', $2, now() + interval '7 days')`, [session, learner])
  return { learner, session }
}
type Visitor = Awaited<ReturnType<typeof visitor>>
const update = (v: Visitor, fn: Parameters<ReturnType<typeof learnerStore>['update']>[1]) => asSession(api, v.session, (tx) => learnerStore(tx, 'demo').update(v.learner, fn))
const get = (v: Visitor, id = v.learner) => asSession(api, v.session, (tx) => learnerStore(tx, 'demo').get(id))
const rows = async (text: string, ...values: unknown[]) => (await db.admin.query(text, values)).rows

const attempt = (n: number, passed: boolean): QuizAttempt => ({ at: `2026-12-0${n}T10:00:00.000Z`, variant: 0, score: passed ? 4 : 1, total: 4, passed, items: { a: passed } })
const started = (more: Partial<LearnerModule> = {}): LearnerModule => ({
  version: liveOf(MODULE), startedAt: '2026-12-01T09:00:00.000Z', updatedAt: '2026-12-02T09:00:00.000Z', lastStage: 'concept',
  progress: { done: { hook: '2026-12-01T09:05:00.000Z' }, videos: ['v1'], workedRevealed: 2, items: { i1: { tries: 1, correct: true, revealed: false, hintsUsed: 0 } }, scenarioChoice: null, quiz: [] },
  completedAt: null, completedVersion: null, precheck: null, restartedFrom: null, ...more,
})
const full = (id: string): LearnerState => ({
  id,
  profile: cleanProfile({ name: 'Asha', field: 'health', goalText: 'less waiting', chips: [{ label: 'waiting time', topic: true }], hours: 3, weeks: 10, rhythmDone: true, needs: { experience: ['new'] }, styles: { practice: 1 }, max: 7 }),
  prefs: { captions: false },
  sector: 'finance',
  modules: {
    [OTHER]: { ...started({ version: liveOf(OTHER), probe: { q1: true }, known: ['l1'], own: { text: 'Mine', met: [true], at: '2026-12-01T09:00:00.000Z' } }), startedAt: '2026-11-30T09:00:00.000Z' },
    [MODULE]: started({ progress: { ...started().progress, quiz: [attempt(1, false), attempt(2, true)] }, precheck: attempt(1, false), completedAt: '2026-12-02T10:00:00.000Z', completedVersion: 1 }),
  },
  path: { capstoneId: PROJECT, capstoneVersion: 1, createdAt: '2026-12-01T08:00:00.000Z', moduleIds: [OTHER, MODULE], milestoneOf: { [MODULE]: 'm1' }, prerequisites: [OTHER] },
  reviews: { [MODULE]: { done: [1], lastAt: '2026-12-04T10:00:00.000Z' } },
})

describe('a learner in the database', () => {
  test('comes back exactly as it was saved', async () => {
    const v = await visitor()
    expect(await get(v)).toBeNull()
    await update(v, (r) => void Object.assign(r, full(v.learner)))
    expect(await get(v)).toEqual(full(v.learner))
  })

  test('the next review is counted from the day the last one was done', async () => {
    const v = await visitor()
    await update(v, (r) => void Object.assign(r, full(v.learner)))
    const due = await rows('select day, due_at, completed_at is not null as done from review_progress where learner_id = $1 order by day', v.learner)
    // finished on the 2nd; the first review was a day late, on the 4th, so the next one moves with it
    expect(due.map((r) => [r.day, r.done, r.due_at.toISOString().slice(0, 10)])).toEqual([[1, true, '2026-12-03'], [3, false, '2026-12-06'], [7, false, '2026-12-09']])
  })

  test('settings alone are not answers', async () => {
    const v = await visitor()
    await update(v, (r) => void (r.prefs = { autoNext: true }))
    expect(await get(v)).toEqual({ id: v.learner, profile: null, prefs: { autoNext: true } })
  })

  test('starting over keeps the old tries as history, and counts from none again', async () => {
    const v = await visitor()
    await update(v, (r) => void Object.assign(r, full(v.learner)))
    await update(v, (r) => void (r.modules![MODULE].progress = { ...started().progress, quiz: [] }))
    expect((await get(v))!.modules![MODULE]).toMatchObject({ progress: { quiz: [] }, precheck: attempt(1, false) })
    await update(v, (r) => void r.modules![MODULE].progress.quiz.push(attempt(3, true)))
    expect((await get(v))!.modules![MODULE].progress.quiz).toEqual([attempt(3, true)])
    expect(await rows(`select a.cycle, a.kind, count(*)::int n from quiz_attempts a join module_progress p on p.id = a.progress_id where p.learner_id = $1 group by 1, 2 order by 2, 1`, v.learner)).toEqual([
      { cycle: 1, kind: 'precheck', n: 1 }, { cycle: 1, kind: 'quiz', n: 2 }, { cycle: 2, kind: 'quiz', n: 1 },
    ])
  })

  test('changing the goal ends the old one; there is never more than one', async () => {
    const v = await visitor()
    const path = full(v.learner).path!
    await update(v, (r) => void (r.path = path))
    await update(v, (r) => void (r.path = { ...path, createdAt: '2026-12-09T08:00:00.000Z', moduleIds: [MODULE], prerequisites: [] }))
    expect((await get(v))!.path!.moduleIds).toEqual([MODULE])
    await update(v, (r) => void (r.path = null))
    expect(await get(v)).toBeNull()
    expect((await rows('select active, ended_at is not null as ended from learning_paths where learner_id = $1', v.learner))).toEqual([{ active: false, ended: true }, { active: false, ended: true }])
  })

  test('two saves at the same moment both count, also on the very first visit', async () => {
    const v = await visitor()
    await Promise.all([
      ...[1, 2, 3, 4, 5].map((n) => update(v, (r) => void ((r.modules ??= {})[MODULE] ??= started({ progress: { ...started().progress, items: {} } })).progress.videos.push(`lesson ${n}`))),
      update(v, (r) => void (r.prefs = { captions: false })),
    ])
    const rec = (await get(v))!
    expect(rec.modules![MODULE].progress.videos).toHaveLength(6)
    expect(rec.prefs).toEqual({ captions: false })
  })

  test('progress and its event are saved together, or not at all', async () => {
    const v = await visitor()
    const event = (verb: string) => ({ actor: v.learner, verb: verb as 'launched', object: { type: 'module' as const, id: MODULE }, context: { moduleId: MODULE, version: 1, edition: 'health' as const } })
    await expect(update(v, (r, events) => {
      r.modules = { [MODULE]: started() }
      events.push(event('launched'), event('no such verb'))
    })).rejects.toThrow()
    expect(await get(v)).toBeNull()
    expect(await rows('select from learning_events where learner_id = $1', v.learner)).toHaveLength(0)

    await update(v, (r, events) => {
      r.modules = { [MODULE]: started() }
      events.push(event('launched'))
    })
    expect(await rows('select audience, verb, module_id, sector from learning_events where learner_id = $1', v.learner)).toEqual([{ audience: 'demo', verb: 'launched', module_id: MODULE, sector: 'health' }])
    expect((await rows('select sector from module_progress where learner_id = $1', v.learner))[0].sector).toBe('health')
  })

  test('texts that PostgreSQL cannot store are mended, not refused', async () => {
    const v = await visitor()
    await update(v, (r) => void (r.profile = cleanProfile({ goalText: 'a\u0000b', chips: [{ label: 'x'.repeat(47) + '😀', topic: false }] })))
    const { profile } = (await get(v))!
    expect(profile!.goalText).toBe('ab')
    expect(profile!.chips[0].label).toBe('x'.repeat(47) + '\uFFFD')
  })

  test('somebody else’s record cannot be read or changed', async () => {
    const [a, b] = [await visitor(), await visitor()]
    await update(a, (r) => void Object.assign(r, full(a.learner)))
    expect(await get(b, a.learner)).toBeNull()
    await expect(asSession(api, b.session, (tx) => learnerStore(tx, 'demo').update(a.learner, (r) => void (r.prefs = { captions: true })))).rejects.toThrow()
    expect(await get(a)).toEqual(full(a.learner))
  })
})

describe('the course, as learners read it', () => {
  const rules = <T>(v: Visitor, shelf: ReturnType<typeof emptyShelf>, work: (r: ReturnType<typeof learningIn>) => Promise<T>) => asSession(api, v.session, (tx) => work(learningIn(tx, { shelf, audience: 'demo', sign: (t) => createHmac('sha256', 'k').update(t).digest('hex') })))

  test('a new version is seen at once, though documents are kept between requests', async () => {
    const own = await ownDatabase()
    try {
      const dir = mkdtempSync(path.join(tmpdir(), 'knowlab-course-'))
      cpSync(REAL, dir, { recursive: true })
      await importContent(own.owner, dir)
      const other = connect(own.url('DATABASE_URL'), 2)
      const learner = randomUUID(), session = randomUUID()
      await own.admin.query(`insert into learners (id, demo_expires_at) values ($1, now() + interval '1 day')`, [learner])
      await own.admin.query(`insert into sessions (id, kind, learner_id, expires_at) values ($1, 'demo', $2, now() + interval '1 day')`, [session, learner])
      const shelf = emptyShelf()
      const title = () => asSession(other, session, async (tx) => (await learningIn(tx, { shelf, audience: 'demo', sign: (t) => t }).loadModule(learner, MODULE)).module.title.text)
      expect(await title()).toBe(docOf(MODULE).title)

      const n = liveOf(MODULE) + 1
      const file = path.join(dir, `modules/${MODULE}.json`)
      const m = JSON.parse(readFileSync(file, 'utf8'))
      Object.assign(m, { live: n, draft: { ...m.draft, title: 'A newer title' } })
      writeFileSync(file, JSON.stringify(m))
      writeFileSync(path.join(dir, `versions/${MODULE}/${n}.json`), JSON.stringify({ moduleId: MODULE, version: n, publishedAt: '2027-01-01T00:00:00.000Z', publishedBy: 'Asha', doc: m.draft }))
      await importContent(own.owner, dir)
      expect(await title()).toBe('A newer title')
      await other.close()
      rmSync(dir, { recursive: true, force: true })
    } finally {
      await own.drop()
    }
  })

  test('an address with odd characters finds nothing, and breaks nothing', async () => {
    const v = await visitor()
    for (const id of ['mod-none', 'a\u0000b', "'; drop table learners; --"]) await expect(rules(v, emptyShelf(), (r) => r.loadModule(v.learner, id))).rejects.toMatchObject({ status: 404 })
  })
})

describe('the one-time copy of old progress', () => {
  const SECRET = 'the-code-secret', OLD = randomBytes(32).toString('hex')
  const folders: string[] = []
  afterAll(() => folders.forEach((f) => rmSync(f, { recursive: true, force: true })))

  function files(people: (Partial<LearnerState> & { id: string; demo?: boolean })[], { accounts = [] as { email: string; learnerId: string }[], events = '' } = {}) {
    const dir = mkdtempSync(path.join(tmpdir(), 'knowlab-old-'))
    folders.push(dir)
    for (const d of ['learners', 'library/accounts', 'library/events']) mkdirSync(path.join(dir, d), { recursive: true })
    for (const p of people) writeFileSync(path.join(dir, `learners/${p.id}.json`), JSON.stringify({ createdAt: '', updatedAt: '', courses: {}, ...p }))
    accounts.forEach((a, i) => writeFileSync(path.join(dir, `library/accounts/acc-${i}.json`), JSON.stringify(a)))
    writeFileSync(path.join(dir, 'library/events/2026-12-01.jsonl'), events)
    writeFileSync(path.join(dir, 'library/secret'), OLD)
    return dir
  }
  const sign = (key: string) => (t: string) => createHmac('sha256', key).update(t).digest('hex')
  const everyFile = (dir: string): string => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => f.name + readFileSync(path.join(f.parentPath, f.name), 'utf8')).join()
  async function account(email: string) {
    const user = randomUUID(), learner = randomUUID()
    await db.admin.query('insert into users (id, email, name) values ($1, $2, $3)', [user, email, 'Asha'])
    await db.admin.query('insert into learners (id, user_id) values ($1, $2)', [learner, user])
    return learner
  }

  test('everything arrives, once, and the files stay as they are', async () => {
    const v = await visitor()
    const old = full(v.learner)
    const option = docOf(MODULE).scenario.options[1].key
    old.modules![MODULE].progress.scenarioChoice = optionId(sign(OLD), v.learner, `${MODULE}.scenario`, option)
    const line = (actor: string) => JSON.stringify({ timestamp: '2026-12-01T09:00:00.000Z', actor, verb: 'launched', object: { type: 'module', id: MODULE }, context: { moduleId: MODULE, version: 1 } })
    const dir = files([old, { id: randomUUID(), profile: null }], { events: `${line(v.learner)}\n${line(randomUUID())}\n{"cut of` })
    const before = everyFile(dir)

    const plan = await copyProgress(db.owner, dir, SECRET, { check: true })
    expect(plan.copied).toEqual([{ learner: v.learner, answers: true, goal: true, modules: 2, events: 1 }])
    expect(await get(v)).toBeNull()

    expect(await copyProgress(db.owner, dir, SECRET)).toEqual(plan)
    const now = (await get(v))!
    // the same option, under the number this learner has on the new platform
    expect(now.modules![MODULE].progress.scenarioChoice).toBe(optionId(sign(optionKey(SECRET)), v.learner, `${MODULE}.scenario`, option))
    old.modules![MODULE].progress.scenarioChoice = now.modules![MODULE].progress.scenarioChoice
    expect(now).toEqual(old)
    expect((await rows('select at from learning_events where learner_id = $1', v.learner)).map((r) => r.at.toISOString())).toEqual(['2026-12-01T09:00:00.000Z'])
    expect(plan.unknown).toBe(1)

    // what they do afterwards is never undone by running it again
    await update(v, (r) => void (r.prefs = { captions: true }))
    expect(await copyProgress(db.owner, dir, SECRET)).toMatchObject({ copied: [], kept: [v.learner] })
    expect((await get(v))!.prefs).toEqual({ captions: true })
    expect(everyFile(dir)).toBe(before)
  })

  test('an old account with the same email fills a gap, and never replaces the newer record', async () => {
    const [empty, busy] = [await account('asha@example.test'), await account('ben@example.test')]
    const [oldA, oldB] = [randomUUID(), randomUUID()]
    const dir = files([{ ...full(oldA), id: oldA }, { ...full(oldB), id: oldB }, { id: busy, profile: null, prefs: { captions: true } }], { accounts: [{ email: 'Asha@example.test', learnerId: oldA }, { email: 'ben@example.test', learnerId: oldB }] })
    const r = await copyProgress(db.owner, dir, SECRET)
    expect(r.copied.map((c) => [c.learner, c.modules]).sort()).toEqual([[empty, 2], [busy, 0]].sort())
    expect(r.unknown).toBe(1)
  })

  test('progress in a version the database does not have is named, and the rest arrives', async () => {
    const v = await visitor()
    const old = full(v.learner)
    old.modules![OTHER].version = 999
    const r = await copyProgress(db.owner, files([old]), SECRET)
    expect(r.notes).toEqual([expect.stringContaining(`${OTHER} version 999`)])
    expect(Object.keys((await get(v))!.modules!)).toEqual([MODULE])
  })

  test('an account that answered in the demo is asked again', async () => {
    const id = await account('cara@example.test')
    await copyProgress(db.owner, files([{ ...full(id), demo: true }]), SECRET)
    expect((await rows('select onboarding_step, chosen_sector, field from learner_profiles where learner_id = $1', id))[0]).toEqual({ onboarding_step: -1, chosen_sector: null, field: 'health' })
  })
})
