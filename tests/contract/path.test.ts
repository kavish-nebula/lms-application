import { describe, expect, inject, test } from 'vitest'
import { capstoneRecord, MODULE, testOut } from './course'
import { demoVisitor, learner, visitor } from './people'

const wanted: string[] = capstoneRecord.live.doc.milestones.flatMap((m: { moduleIds: string[] }) => m.moduleIds)

describe('GET /api/library', () => {
  test('everybody who is in sees every published module', async () => {
    // target-changes.md: the backend shows the course to people who are in, the web app to anyone
    if (inject('backend')) expect((await visitor().call('GET', '/api/library')).status).toBe(401)
    const { modules } = (await (inject('backend') ? demoVisitor() : visitor()).call('GET', '/api/library')).body
    for (const id of Object.values(MODULE)) expect(modules.find((m: { id: string }) => m.id === id)).toMatchObject({ standing: 'new', setIn: null })
  })
  test('it is set in the learner’s field', async () => {
    const p = demoVisitor()
    await p.call('PUT', '/api/learner', { body: { profile: { field: 'health' } } })
    const { modules } = (await p.call('GET', '/api/library')).body
    expect(modules.find((m: { id: string }) => m.id === MODULE.agents).setIn).toMatch(/health/i)
  })
  test('it shows what the learner has done', async () => {
    const p = await learner()
    await testOut(p, MODULE.mcp)
    const { modules } = (await p.call('GET', '/api/library')).body
    expect(modules.find((m: { id: string }) => m.id === MODULE.mcp).standing).toBe('tested_out')
  })
})

describe('GET /api/capstones', () => {
  test('goal projects come with how well they fit', async () => {
    const list = async (field: string) => {
      const p = demoVisitor()
      await p.call('PUT', '/api/learner', { body: { profile: { field } } })
      const { body } = await p.call('GET', '/api/capstones')
      return body.cards.find((c: { id: string }) => c.id === capstoneRecord.id)
    }
    expect((await list('it')).fit).toBeGreaterThan((await list('health')).fit)
  })
})

describe('/api/path', () => {
  test('is empty for a visitor', async () => {
    const { body } = await visitor().call('GET', '/api/path')
    expect(body).toMatchObject({ capstone: null, steps: [], next: null })
  })
  test('choosing a project puts its modules in order', async () => {
    const p = await learner()
    await p.call('PUT', '/api/learner', { body: { profile: { hours: 1 } } })
    const { status, body } = await p.call('POST', '/api/path', { body: { capstoneId: capstoneRecord.id } })
    expect(status).toBe(200)
    expect(body.steps.map((s: { moduleId: string }) => s.moduleId)).toEqual(wanted)
    expect(body.next).toBe(wanted[0])
    expect(body.stats).toMatchObject({ done: 0, total: wanted.length, hoursPerWeek: 1 })
    expect(body.steps.at(-1).week).toBeGreaterThan(body.steps[0].week)
    expect(body.milestones.map((m: { open: boolean }) => m.open)).toEqual([false, false, false])
  })
  test('finishing modules opens a milestone and moves "next" along', async () => {
    const p = await learner()
    await p.call('POST', '/api/path', { body: { capstoneId: capstoneRecord.id } })
    await testOut(p, wanted[0])
    await testOut(p, wanted[1])
    const { body } = await p.call('GET', '/api/path')
    expect(body.next).toBe(wanted[2])
    expect(body.milestones[0].open).toBe(true)
    expect(body.milestones[1].open).toBe(false)
  })
  test('leaving a project keeps what was learned', async () => {
    const p = await learner()
    await p.call('POST', '/api/path', { body: { capstoneId: capstoneRecord.id } })
    await testOut(p, wanted[0])
    expect((await p.call('DELETE', '/api/path')).body.capstone).toBeNull()
    expect((await p.call('POST', '/api/path', { body: { capstoneId: capstoneRecord.id } })).body.stats.done).toBe(1)
  })
  test('a project that does not exist cannot be chosen', async () => {
    expect((await (await learner()).call('POST', '/api/path', { body: { capstoneId: 'cap-0000000000' } })).status).toBe(404)
  })
})
