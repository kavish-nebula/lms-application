import { beforeAll, describe, expect, inject, test } from 'vitest'
import { operations } from './contract'
import { MODULE } from './course'
import { demoVisitor, learner, visitor, type Person } from './people'

/* Who may call what. Every operation in the contract is tried by somebody who may not use it. */

const built = operations.filter((o) => o.op['x-status'] === 'built')
const params = { id: 'mod-0000000000', moduleId: MODULE.agents, sector: 'health', n: 1 }
/** Bodies that get past the first checks, so the answer is about who is asking. */
const bodies: Record<string, unknown> = {
  'PUT /api/learner': { profile: { name: 'Nobody' } },
  'POST /api/module/{moduleId}/event': { type: 'visit', stage: 'hook' },
}
const ask = (p: Person, { method, route }: (typeof built)[number]) => p.call(method, route, { params, body: method === 'GET' || method === 'DELETE' ? undefined : (bodies[`${method} ${route}`] ?? {}) })

describe('without an account or a demo', () => {
  // target-changes.md, "For every operation": these answer 409 in the web app, and 401 in the backend
  const conflict = inject('backend') ? ['POST /api/capstone/{id}'] : ['POST /api/review', 'POST /api/capstone/{id}']
  test.each(built.filter((o) => /^(learner|admin)/.test(o.op['x-access'])).map((o) => [`${o.method} ${o.route}`, o] as const))('%s is refused', async (name, o) => {
    expect((await ask(visitor(), o)).status).toBe(conflict.includes(name) ? 409 : 401)
  })
})

describe('Studio operations', () => {
  const studio = built.filter((o) => o.op['x-access'].startsWith('admin'))
  let signedIn: Person
  beforeAll(async () => void (signedIn = await learner()))

  test('there are 25 of them for staff only', () => expect(studio.length).toBe(25))
  // target-changes.md, "For every operation": 401 today, 403 once roles exist
  test.each(studio.map((o) => [`${o.method} ${o.route}`, o] as const))('%s is refused to a learner', async (_, o) => {
    expect((await ask(signedIn, o)).status).toBe(401)
  })
  test('and to a demo visitor', async () => {
    expect((await demoVisitor().call('GET', '/api/studio/modules')).status).toBe(401)
  })
})

describe('requests from another website', () => {
  const evil = { origin: 'https://evil.example' }
  test('are refused where a body is read', async () => {
    const p = await learner()
    expect((await p.call('PUT', '/api/learner/prefs', { body: { captions: true }, headers: evil })).status).toBe(403)
    expect((await p.call('POST', '/api/path', { body: {}, headers: evil })).status).toBe(403)
  })
  test('cannot sign somebody out', async () => {
    const p = await learner()
    expect((await p.call('DELETE', '/api/auth', { headers: evil })).status).toBe(403)
  })
  // target-changes.md, "For every operation": the check is missing on other DELETE operations today
  test('are let through on DELETE /api/path without the backend', async () => {
    const p = await learner()
    expect((await p.call('DELETE', '/api/path', { headers: evil })).status).toBe(inject('backend') ? 403 : 200)
  })
})

describe('bodies that cannot be read', () => {
  test('are refused with a reason', async () => {
    const p = await learner()
    const raw = (headers: Record<string, string>, body: unknown) => p.call('PUT', '/api/learner/prefs', { headers, body })
    expect((await raw({ 'content-type': 'text/plain' }, {})).status).toBe(415)
    expect((await raw({}, { pad: 'x'.repeat(17_000) })).status).toBe(413)
  })
})
