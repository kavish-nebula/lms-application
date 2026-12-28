// node --test scripts/load-content.test.mjs
// Runs deploy/load-content.mjs itself on small made-up data folders.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const BY = 'Content Admin'
const ID = 'mod-0000000001'
const doc = (n) => ({ title: 'Agents', text: `words of version ${n}` })
const edition = (n, sector = 'health') => {
  const d = { summary: `${sector} ${n}` }
  return { id: `${ID}-${sector}`, moduleId: ID, sector, createdAt: `made ${n}`, updatedAt: `t${n}`, writtenBy: BY, status: 'live', doc: d, live: { at: `t${n}`, by: BY, core: n, shape: `s${n}`, doc: d }, history: [{ at: `t${n}`, by: BY, action: 'approved' }] }
}
const course = (n) => ({
  [`modules/${ID}.json`]: { id: ID, createdAt: `made ${n}`, updatedAt: `t${n}`, status: 'published', live: n, publishedAt: `t${n}`, draft: doc(n), aiPending: [], comments: [], history: [{ at: `t${n}`, by: BY, action: 'published', note: `Version ${n}` }] },
  [`versions/${ID}/${n}.json`]: { moduleId: ID, version: n, publishedAt: `t${n}`, publishedBy: BY, doc: doc(n) },
  [`editions/${ID}-health.json`]: edition(n),
  'capstones/cap-1.json': { id: 'cap-1', createdAt: 't', updatedAt: 't', status: 'published', draft: { title: 'Goal' }, live: { version: 1, at: 't', by: BY, doc: { title: 'Goal' } }, history: [{ at: 't', by: BY, action: 'published' }] },
})
const PEOPLE = { 'library/accounts/acc-1.json': { email: 'a@example.test' }, 'learners/l-1.json': { modules: { [ID]: { version: 1, completedAt: 'yes' } } }, 'learners/l-2.json': { modules: {} }, 'library/secret.json': { s: 'x' } }

/** A host: the script beside its content, and a data folder. */
function host() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nkl-load-'))
  const at = (...p) => path.join(root, ...p)
  const put = (f, v) => (fs.mkdirSync(path.dirname(at(f)), { recursive: true }), fs.writeFileSync(at(f), typeof v === 'string' ? v : JSON.stringify(v)))
  fs.mkdirSync(at('app'), { recursive: true })
  fs.copyFileSync(path.join(import.meta.dirname, '..', 'deploy', 'load-content.mjs'), at('app/load-content.mjs'))
  return {
    put,
    has: (f) => fs.existsSync(at(f)),
    get: (f) => JSON.parse(fs.readFileSync(at(f), 'utf8')),
    list: (d) => (fs.existsSync(at(d)) ? fs.readdirSync(at(d)) : []),
    lock: (f) => fs.mkdirSync(at(f), { recursive: true }),
    ship: (files) => (fs.rmSync(at('app/content'), { recursive: true, force: true }), Object.entries(files).forEach(([f, v]) => put(`app/content/${f}`, v))),
    start(env = {}) {
      const r = spawnSync(process.execPath, [at('app/load-content.mjs')], { encoding: 'utf8', env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, LEARNER_STORE_DIR: at('data'), STUDIO_PASSCODE: 'x', ...env } })
      return { code: r.status, out: r.stdout + r.stderr }
    },
    done: () => fs.rmSync(root, { recursive: true, force: true }),
  }
}
/** A host that has run the first version for a while and has people on it. */
function running(t) {
  const h = host()
  t.after(h.done)
  h.ship(course(1))
  assert.match(h.start().out, /Course loaded: 4 files/)
  h.put('data/library/content-loaded', '2026-12-28T10:00:00.000Z') // what the first release of the script wrote
  for (const [f, v] of Object.entries(PEOPLE)) h.put(`data/${f}`, v)
  return h
}
const M = `data/library/modules/${ID}.json`
const peopleAsBefore = (h) => Object.entries(PEOPLE).forEach(([f, v]) => assert.deepEqual(h.get(`data/${f}`), v))

test('newer content updates the course, and people stay exactly as they were', (t) => {
  const h = running(t)
  h.ship({ ...course(2), [`editions/${ID}-it.json`]: edition(2, 'it') })
  const r = h.start()
  assert.equal(r.code, 0)
  assert.match(r.out, /version 1 to 2/)
  assert.match(r.out, /Not touched: 1 accounts, 2 learner records/)
  assert.equal(h.get(M).live, 2)
  assert.equal(h.get(M).createdAt, 'made 1')
  assert.equal(h.get(M).history.length, 2)
  assert.equal(h.get(`data/library/editions/${ID}-health.json`).live.core, 2)
  assert.ok(h.has(`data/library/editions/${ID}-it.json`))
  assert.ok(h.has(`data/library/versions/${ID}/1.json`), 'the old version stays')
  peopleAsBefore(h)
  const [b] = h.list('data/backups')
  assert.equal(h.get(`data/backups/${b}/library/modules/${ID}.json`).live, 1)
  assert.deepEqual(h.get(`data/backups/${b}/learners/l-1.json`), PEOPLE['learners/l-1.json'])
  assert.match(h.start().out, /already loaded/)
  assert.equal(h.list('data/backups').length, 1)
})

test('a second update works too, and only three backups are kept', (t) => {
  const h = running(t)
  h.put('data/backups/mine/note.json', {})
  for (let n = 2; n <= 6; n++) {
    h.ship(course(n))
    assert.match(h.start().out, new RegExp(`version ${n - 1} to ${n}`))
  }
  assert.equal(h.list('data/backups').filter((x) => x !== 'mine').length, 3)
  assert.ok(h.has('data/backups/mine/note.json'))
  peopleAsBefore(h)
})

test('the same content changes nothing and makes no backup', (t) => {
  const h = running(t)
  assert.match(h.start().out, /already up to date/)
  assert.match(h.start().out, /already loaded/)
  assert.deepEqual(h.list('data/backups'), [])
})

for (const [what, change] of Object.entries({
  'an unpublished edit': (h) => h.put(M, { ...h.get(M), status: 'draft', draft: doc('mine') }),
  'an archived module': (h) => h.put(M, { ...h.get(M), status: 'archived' }),
  'a version published by a person': (h) => {
    h.put(`data/library/versions/${ID}/2.json`, { moduleId: ID, version: 2, publishedBy: 'Person A', doc: doc('mine') })
    h.put(M, { ...h.get(M), live: 2, draft: doc('mine'), history: [...h.get(M).history, { at: 't', by: 'Person A', action: 'published' }] })
  },
  'an edited field version': (h) => {
    const f = `data/library/editions/${ID}-health.json`
    h.put(f, { ...h.get(f), status: 'draft', doc: { summary: 'mine' } })
  },
}))
  test(`${what} is never overwritten`, (t) => {
    const h = running(t)
    change(h)
    const before = [h.get(M), h.get(`data/library/editions/${ID}-health.json`)]
    h.ship(course(3))
    const r = h.start()
    assert.equal(r.code, 0)
    assert.match(r.out, /was left as it is/)
    assert.deepEqual([h.get(M), h.get(`data/library/editions/${ID}-health.json`)], before)
    peopleAsBefore(h)
  })

test('when writing fails, the old course is put back and the app still starts', (t) => {
  const h = running(t)
  const before = [h.get(M), h.get(`data/library/editions/${ID}-health.json`)]
  h.lock(`${M}.tmp`) // the module file, written last, cannot be written
  h.ship(course(2))
  const r = h.start()
  assert.equal(r.code, 0)
  assert.match(r.out, /was not updated. The app starts with the old one/)
  assert.doesNotMatch(r.out, /could not be put back/)
  assert.deepEqual([h.get(M), h.get(`data/library/editions/${ID}-health.json`)], before)
  assert.ok(!h.has(`data/library/versions/${ID}/2.json`))
  peopleAsBefore(h)
})

test('after a failure the next start tries again', (t) => {
  const h = running(t)
  h.lock(`${M}.tmp`)
  h.ship(course(2))
  assert.match(h.start().out, /was not updated/)
  assert.match(h.start().out, /version 1 to 2/) // the block went away with the clean-up
})

test('no backup, no update', (t) => {
  const h = running(t)
  h.put('data/backups', 'a file where the folder should be')
  h.ship(course(2))
  const r = h.start()
  assert.equal(r.code, 0)
  assert.match(r.out, /was not updated/)
  assert.equal(h.get(M).live, 1)
})

test('an update that was cut off is finished at the next start', (t) => {
  const h = running(t)
  h.ship(course(2))
  h.put(`data/library/versions/${ID}/2.json`, course(2)[`versions/${ID}/2.json`])
  h.put(`data/library/editions/${ID}-health.json`, edition(2))
  assert.match(h.start().out, /version 1 to 2/)
  assert.equal(h.get(M).live, 2)
})

test('without a volume on Railway it refuses to start', (t) => {
  const h = running(t)
  assert.equal(h.start({ RAILWAY_PROJECT_ID: 'x' }).code, 1)
})
