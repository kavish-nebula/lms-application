import { beforeAll, describe, expect, inject, test } from 'vitest'
import { capstoneRecord, editionDoc, MODULE, open, publishedDoc, send } from './course'
import { admin, learner, visitor, type Person } from './people'
import { copyOf, edit, newModule, publish, rewrite } from './studio'

let author: Person
let reviewer: Person
beforeAll(async () => void ([author, reviewer] = [await admin(), await admin()]))

describe('field versions', () => {
  const route = '/api/studio/modules/{id}/editions/{sector}'
  const words = editionDoc(MODULE.agents, 'health')
  const save = (p: Person, id: string, doc: unknown = words, sector = 'edu') => p.call('PUT', route, { params: { id, sector }, body: { doc } })
  const decide = (p: Person, id: string, body: object, sector = 'edu') => p.call('POST', route, { params: { id, sector }, body })

  test('the list shows every field, written or not', async () => {
    const { module, editions } = (await author.call('GET', '/api/studio/modules/{id}/editions', { params: { id: MODULE.agents } })).body
    expect(module.id).toBe(MODULE.agents)
    expect(editions.filter((e: { serving: boolean }) => e.serving).map((e: { sector: string }) => e.sector).sort()).toEqual(['finance', 'health', 'it'])
    expect(editions).toHaveLength(7)
  })
  test('one can be read beside the general version', async () => {
    const r = await author.call('GET', route, { params: { id: MODULE.agents, sector: 'health' } })
    expect(r.body.rows.length).toBeGreaterThan(0)
    expect((await author.call('GET', route, { params: { id: MODULE.agents, sector: 'edu' } })).status).toBe(404)
    expect((await author.call('GET', route, { params: { id: MODULE.agents, sector: 'general' } })).status).toBe(404)
  })
  test('written, approved by somebody else, served, and taken down', async () => {
    const id = await newModule(author, reviewer)
    const { edition } = (await save(author, id)).body
    expect(edition).toMatchObject({ status: 'draft', serving: false })
    const p = await learner()
    expect((await send(p, id, { type: 'edition', sector: 'edu' })).status).toBe(404)
    expect((await decide(author, id, { type: 'approve', base: edition.updatedAt })).status).toBe(403)
    expect((await decide(reviewer, id, { type: 'approve', base: 'an older one' })).status).toBe(409)
    expect((await decide(reviewer, id, { type: 'approve', base: edition.updatedAt })).body.edition).toMatchObject({ status: 'live', serving: true })

    const seen = (await send(p, id, { type: 'edition', sector: 'edu' })).body.module
    expect(seen.hook.scenario.text).toBe(words.hook.scenario)
    // the core stays the same for everyone
    expect(seen.objectives).toEqual(publishedDoc(MODULE.agents).objectives)

    expect((await decide(reviewer, id, { type: 'take-down' })).body.edition).toMatchObject({ status: 'off', serving: false })
    // only the general version is left, so there is nothing to choose between
    expect((await open(p, id)).edition).toBeNull()
    expect((await decide(reviewer, id, { type: 'nonsense' })).status).toBe(400)
  })
  test.skipIf(!inject('dataDir'))('nobody approves one when its writer is unknown, until it is saved again', async () => {
    const id = await newModule(author, reviewer)
    await save(author, id)
    const forget = () => rewrite(`editions/${id}-edu.json`, (rec) => void Object.assign(rec, { writtenBy: 'An earlier name', writtenKey: undefined }))
    forget()
    const base = async () => (await author.call('GET', route, { params: { id, sector: 'edu' } })).body.edition.updatedAt
    for (const p of [author, reviewer]) expect((await decide(p, id, { type: 'approve', base: await base() })).status).toBe(409)
    await save(author, id)
    expect((await decide(author, id, { type: 'approve', base: await base() })).status).toBe(403)
    expect((await decide(reviewer, id, { type: 'approve', base: await base() })).status).toBe(200)
    // words that were approved once can be taken down and put back, as with the course that comes with the app
    forget()
    expect((await save(author, id)).body.edition.status).toBe('live')
    await decide(reviewer, id, { type: 'take-down' })
    expect((await decide(reviewer, id, { type: 'approve', base: await base() })).status).toBe(200)
  })
  test('it stops being served when the module changes shape', async () => {
    const id = await newModule(author, reviewer)
    const { edition } = (await save(author, id)).body
    await decide(reviewer, id, { type: 'approve', base: edition.updatedAt })
    const p = await learner()
    await send(p, id, { type: 'edition', sector: 'edu' })
    await edit(author, id, (d) => void d.worked.steps.pop())
    await publish(author, reviewer, id)
    // only the general version is left, so there is nothing to choose between
    expect((await open(p, id)).edition).toBeNull()
  })
  test('a module that is not published has nothing to approve against', async () => {
    const id = await copyOf(author)
    const { edition } = (await save(author, id)).body
    expect((await decide(reviewer, id, { type: 'approve', base: edition.updatedAt })).status).toBe(409)
  })
})

describe('goal projects', () => {
  const one = '/api/studio/capstones/{id}'
  const act = (p: Person, id: string, type: string) => p.call('POST', '/api/studio/capstones/{id}/action', { params: { id }, body: { type } })
  const create = async () => (await author.call('POST', '/api/studio/capstones', { body: { title: 'A test project' } })).body.id as string
  const fill = async (id: string, base?: string) => {
    const draft = { ...capstoneRecord.live.doc, title: `Test project ${id}` }
    return author.call('PUT', one, { params: { id }, body: { draft, base } })
  }

  test('an empty one cannot be published, and can be deleted', async () => {
    const id = await create()
    expect((await author.call('GET', '/api/studio/capstones')).body.capstones.find((c: { id: string }) => c.id === id)).toMatchObject({ status: 'draft', version: 0 })
    expect((await act(author, id, 'publish')).status).toBe(409)
    expect((await author.call('DELETE', one, { params: { id } })).status).toBe(200)
    expect((await author.call('GET', one, { params: { id } })).status).toBe(404)
  })
  // target-changes.md: the author can publish alone today; a second person will be needed
  test('written, published, archived and restored', async () => {
    const id = await create()
    const { capstone } = (await author.call('GET', one, { params: { id } })).body
    expect((await fill(id, 'an older one')).status).toBe(409)
    expect((await fill(id, capstone.updatedAt)).body.issues.filter((i: { level: string }) => i.level === 'error')).toEqual([])
    expect((await act(author, id, 'publish')).body.capstone).toMatchObject({ status: 'published', live: { version: 1 } })
    expect((await act(author, id, 'publish')).status).toBe(409)
    expect((await author.call('DELETE', one, { params: { id } })).status).toBe(409)
    const p = await learner()
    expect((await p.call('POST', '/api/path', { body: { capstoneId: id } })).status).toBe(200)

    expect((await act(author, id, 'archive')).body.capstone.status).toBe('archived')
    expect((await visitor().call('GET', '/api/capstone/{id}', { params: { id } })).status).toBe(404)
    // the learner who chose it keeps it
    expect((await p.call('GET', '/api/path')).body.capstone.id).toBe(id)
    expect((await act(author, id, 'restore')).body.capstone.status).toBe('published')
    expect((await act(author, id, 'nonsense')).status).toBe(400)
  })
})

describe('GET /api/studio/insights', () => {
  test('counts learners and never names them', async () => {
    const p = await learner('Findable Fatima')
    await send(p, MODULE.antigravity, { type: 'complete', stage: 'hook' })
    const r = await author.call('GET', '/api/studio/insights')
    expect(r.status).toBe(200)
    const text = JSON.stringify(r.body)
    for (const secret of [p.name, p.email]) expect(text).not.toContain(secret)
  })
})
