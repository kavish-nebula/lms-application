import { beforeAll, describe, expect, inject, test } from 'vitest'
import { capstoneRecord, MODULE, open } from './course'
import { admin, learner, type Person } from './people'
import { act, copyOf, edit, newModule, publish, read, rewrite } from './studio'

let author: Person
let reviewer: Person
beforeAll(async () => void ([author, reviewer] = [await admin(), await admin()]))
const at = (p: Person, method: 'GET' | 'DELETE', route: string, id: string) => p.call(method, route, { params: { id } })

describe('GET /api/studio/session', () => {
  test('says who is there, and hides everything from others', async () => {
    const mine = (await author.call('GET', '/api/studio/session')).body
    expect(mine.admin.name).toBe(author.name)
    expect(mine.ai.enabled).toBe(true)
    const theirs = (await (await learner()).call('GET', '/api/studio/session')).body
    expect(theirs).toEqual({ admin: null, ai: null, counts: { review: 0, submissions: 0 } })
  })
})

describe('/api/studio/modules', () => {
  test('a new module starts as an empty draft with its problems listed', async () => {
    const r = await author.call('POST', '/api/studio/modules', { body: { title: 'Something new' } })
    expect(r.status).toBe(201)
    const { modules } = (await author.call('GET', '/api/studio/modules')).body
    expect(modules.find((m: { id: string }) => m.id === r.body.id)).toMatchObject({ title: 'Something new', status: 'draft' })
    expect((await read(author, r.body.id)).issues.length).toBeGreaterThan(0)
    // it cannot be sent for review like this
    expect((await act(author, r.body.id, { type: 'submit' })).status).toBe(409)
  })
})

describe('/api/studio/modules/{id}', () => {
  test('there is no such module', async () => {
    expect((await at(author, 'GET', '/api/studio/modules/{id}', 'mod-0000000000')).status).toBe(404)
  })
  test('two people editing at once: the second is told, and nothing is overwritten', async () => {
    const id = await copyOf(author)
    const { module } = await read(author, id)
    const save = (p: Person, title: string) => p.call('PUT', '/api/studio/modules/{id}', { params: { id }, body: { draft: { ...module.draft, title }, base: module.updatedAt } })
    expect((await save(author, 'First')).status).toBe(200)
    expect((await save(reviewer, 'Second')).status).toBe(409)
    expect((await read(author, id)).module.draft.title).toBe('First')
  })
  test('a draft can be deleted, a published module cannot', async () => {
    const id = await copyOf(author)
    expect((await at(author, 'DELETE', '/api/studio/modules/{id}', id)).status).toBe(200)
    expect((await at(author, 'GET', '/api/studio/modules/{id}', id)).status).toBe(404)
    expect((await at(author, 'DELETE', '/api/studio/modules/{id}', MODULE.mcp)).status).toBe(409)
  })
})

describe('POST /api/studio/modules/{id}/action', () => {
  test('the person who sent it for review cannot publish it; somebody else can', async () => {
    const id = await copyOf(author)
    expect((await act(reviewer, id, { type: 'publish' })).status).toBe(409)
    await act(author, id, { type: 'submit', note: 'Ready' })
    const { module } = await read(author, id)
    expect(module.status).toBe('in_review')
    expect((await act(author, id, { type: 'publish', base: module.updatedAt })).status).toBe(403)
    expect((await act(reviewer, id, { type: 'publish', base: 'an older one' })).status).toBe(409)
    const done = await act(reviewer, id, { type: 'publish', base: module.updatedAt })
    expect(done.body.module).toMatchObject({ status: 'published', live: 1 })
    expect((await open(await learner(), id)).module.version).toBe(1)
  })
  test('accounts are compared, not names: a second person with the same name can publish', async () => {
    const namesake = await admin(author.name)
    const id = await copyOf(author)
    await act(author, id, { type: 'submit' })
    const { module } = await read(namesake, id)
    expect((await act(author, id, { type: 'publish', base: module.updatedAt })).status).toBe(403)
    expect((await act(namesake, id, { type: 'publish', base: module.updatedAt })).status).toBe(200)
  })
  test.skipIf(!inject('dataDir')).each([
    ['only a name, as earlier versions did', undefined],
    ['an account of another sign-in', 'backend:somebody'],
  ])('nobody publishes when the sender is unknown: history holds %s', async (_, key) => {
    const id = await copyOf(author)
    await act(author, id, { type: 'submit' })
    rewrite(`modules/${id}.json`, (rec) => void Object.assign(rec.history.findLast((h: { action: string }) => h.action === 'submitted'), { by: 'An earlier name', key }))
    const base = (await read(author, id)).module.updatedAt
    for (const p of [author, reviewer]) expect((await act(p, id, { type: 'publish', base })).status).toBe(409)
    // the way out: it is sent again, by somebody who is known
    await act(reviewer, id, { type: 'request-changes' })
    await publish(author, reviewer, id)
    expect((await read(author, id)).module.status).toBe('published')
  })
  test('while in review it cannot be edited; open comments block publishing', async () => {
    const id = await copyOf(author)
    await act(author, id, { type: 'submit' })
    const { module } = await read(author, id)
    const save = await author.call('PUT', '/api/studio/modules/{id}', { params: { id }, body: { draft: module.draft, base: module.updatedAt } })
    expect(save.status).toBe(409)
    expect((await act(reviewer, id, { type: 'comment', section: 'hook', text: '' })).status).toBe(400)
    const { comments } = (await act(reviewer, id, { type: 'comment', section: 'hook', text: 'Make this shorter' })).body.module
    expect((await act(reviewer, id, { type: 'publish', base: module.updatedAt })).status).toBe(409)
    expect((await act(author, id, { type: 'resolve', commentId: 'c-none' })).status).toBe(404)
    await act(author, id, { type: 'resolve', commentId: comments[0].id })
    expect((await act(reviewer, id, { type: 'publish', base: module.updatedAt })).status).toBe(200)
  })
  test('changes can be asked for', async () => {
    const id = await copyOf(author)
    expect((await act(reviewer, id, { type: 'request-changes' })).status).toBe(409)
    await act(author, id, { type: 'submit' })
    const r = await act(reviewer, id, { type: 'request-changes', note: 'See the comments' })
    expect(r.body.module.status).toBe('draft')
    expect(r.body.module.history.at(-1)).toMatchObject({ action: 'changes_requested', by: reviewer.name, note: 'See the comments' })
  })
  test('editing a published module leaves learners the old one until it is published again', async () => {
    const id = await newModule(author, reviewer, { title: 'The first title' })
    const { module } = await edit(author, id, (d) => void (d.title = 'The second title'))
    expect(module).toMatchObject({ status: 'draft', live: 1 })
    const p = await learner()
    expect((await open(p, id)).module.title.text).toBe('The first title')
    await publish(author, reviewer, id)
    expect((await open(p, id)).module).toMatchObject({ version: 2, title: { text: 'The second title' } })
  })
  test('modules cannot need each other in a circle', async () => {
    const first = await newModule(author, reviewer)
    const second = await newModule(author, reviewer, { prerequisites: [first] })
    const { module } = await edit(author, first, (d) => void (d.labels.prerequisites = [second]))
    expect(module.draft.labels.prerequisites).toEqual([])
  })
  test('archive and restore', async () => {
    const id = await newModule(author, reviewer)
    const started = await learner()
    await open(started, id)
    expect((await act(author, id, { type: 'archive' })).body.module.status).toBe('archived')
    // whoever had started can go on; nobody new can begin
    expect((await open(started, id)).module.id).toBe(id)
    expect((await at(await learner(), 'GET', '/api/studio/modules/{id}', id)).status).toBe(401)
    expect((await (await learner()).call('GET', '/api/module/{moduleId}', { params: { moduleId: id } })).status).toBe(404)
    expect((await act(author, id, { type: 'restore' })).body.module.status).toBe('published')
    expect((await act(author, id, { type: 'restore' })).status).toBe(409)
  })
  test('a module that a live project needs cannot be archived', async () => {
    expect((await act(author, capstoneRecord.live.doc.milestones[0].moduleIds[0], { type: 'archive' })).status).toBe(409)
  })
  test('unknown actions are refused', async () => {
    expect((await act(author, MODULE.mcp, { type: 'explode' })).status).toBe(400)
  })
})

describe('POST /api/studio/modules/{id}/ai', () => {
  const draft = (id: string, body: object) => author.call('POST', '/api/studio/modules/{id}/ai', { params: { id }, body })
  // target-changes.md: this will become a background job
  test('a drafted part stays unchecked until a person confirms it', async () => {
    const id = await copyOf(author)
    const r = await draft(id, { section: 'basics', notes: 'Keep it short' })
    expect(r.body.module.aiPending).toEqual(['basics'])
    expect(r.body.module.draft.summary).toBe('A stand-in summary written by the test AI.')
    expect((await act(author, id, { type: 'submit' })).status).toBe(409)
    expect((await act(author, id, { type: 'ai-checked', section: 'basics' })).body.module.aiPending).toEqual([])
    expect((await act(author, id, { type: 'submit' })).status).toBe(200)
  })
  test('an unknown part is refused', async () => {
    expect((await draft(MODULE.mcp, { section: 'poetry' })).status).toBe(400)
  })
  test('an answer that does not fit leaves the draft alone', async () => {
    const id = await copyOf(author)
    const before = (await read(author, id)).module
    expect((await draft(id, { section: 'quiz' })).status).toBe(502)
    expect((await read(author, id)).module).toEqual(before)
  })
})

describe('the preview', () => {
  const event = (id: string, body: object) => author.call('POST', '/api/studio/modules/{id}/preview/event', { params: { id }, body })
  test('plays the draft, and never counts as learning', async () => {
    const id = await copyOf(author)
    await edit(author, id, (d) => void (d.title = 'Only a draft'))
    const seen = (await at(author, 'GET', '/api/studio/modules/{id}/preview', id)).body
    expect(seen).toMatchObject({ preview: true, path: null, module: { version: 0, title: { text: 'Only a draft' } } })
    expect((await event(id, { type: 'complete', stage: 'hook' })).body.progress.done.hook).toBeTruthy()
    expect((await event(id, { type: 'nonsense' })).status).toBe(400)
    expect((await at(author, 'DELETE', '/api/studio/modules/{id}/preview', id)).body.progress.done).toEqual({})
  })
  test('has a working question panel', async () => {
    const r = await author.call('POST', '/api/studio/modules/{id}/preview/ask', { params: { id: MODULE.mcp }, body: { question: 'What would a stand-in say here?' } })
    expect(r.body.kind).toBe('ai')
  })
})
