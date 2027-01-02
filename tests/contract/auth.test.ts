import { describe, expect, inject, test } from 'vitest'
import { MODULE, open, send } from './course'
import { admin, demoVisitor, learner, visitor } from './people'

// target-changes.md, "For single operations": password sign-in is removed when the backend takes over

describe('GET /api/auth', () => {
  test('says nobody is signed in', async () => {
    const { body } = await visitor().call('GET', '/api/auth')
    expect(body).toEqual({ user: null, demo: false, devAdminCode: null })
  })
  test('knows a demo visitor', async () => {
    expect((await demoVisitor().call('GET', '/api/auth')).body.demo).toBe(true)
  })
})

describe('POST /api/auth', () => {
  test('creates a learner and signs them in', async () => {
    const p = await learner('Asha Example')
    expect((await p.call('GET', '/api/auth')).body.user).toEqual({ name: 'Asha Example', email: p.email, role: 'learner' })
  })
  test('creates an admin only with the right code', async () => {
    expect((await (await admin()).call('GET', '/api/auth')).body.user.role).toBe('admin')
    const r = await visitor().call('POST', '/api/auth', { body: { mode: 'signup', name: 'Eve', email: 'eve@example.test', password: 'long enough', code: 'wrong' } })
    expect(r.status).toBe(400)
    expect(r.body.fields.code).toBeTruthy()
  })
  test('names each field that is wrong', async () => {
    const r = await visitor().call('POST', '/api/auth', { body: { mode: 'signup', name: 'A', email: 'not-an-email', password: 'short' } })
    expect(r.status).toBe(400)
    expect(Object.keys(r.body.fields).sort()).toEqual(['email', 'name', 'password'])
  })
  test('refuses a second account for one email', async () => {
    const p = await learner()
    const r = await visitor().call('POST', '/api/auth', { body: { mode: 'signup', name: 'Other', email: p.email.toUpperCase(), password: 'long enough' } })
    expect(r.status).toBe(400)
  })
  test('gives one answer for a wrong password and an unknown email', async () => {
    const p = await learner()
    const wrong = await visitor().call('POST', '/api/auth', { body: { email: p.email, password: 'not the password' } })
    const unknown = await visitor().call('POST', '/api/auth', { body: { email: 'nobody@example.test', password: 'not the password' } })
    expect(wrong.status).toBe(400)
    expect(unknown.body).toEqual(wrong.body)
  })
  test('stops guessing after eight tries', async () => {
    const p = await learner()
    const guesser = visitor()
    for (let i = 0; i < 8; i++) expect((await guesser.call('POST', '/api/auth', { body: { email: p.email, password: `guess ${i}` } })).status).toBe(400)
    expect((await guesser.call('POST', '/api/auth', { body: { email: p.email, password: p.password } })).status).toBe(429)
  })
  test('keeps what a demo visitor learned, and asks the first questions again', async () => {
    const p = demoVisitor()
    await p.call('PUT', '/api/learner', { body: { profile: { name: 'Demo name', field: 'health', max: 7 } } })
    await send(p, MODULE.agents, { type: 'complete', stage: 'hook' })
    await learner('Real Name', p)
    expect((await open(p, MODULE.agents)).progress.done.hook).toBeTruthy()
    const { profile } = (await p.call('GET', '/api/learner')).body
    expect(profile).toMatchObject({ name: 'Real Name', field: 'health', max: -1 })
  })
  test('an old demo cookie does not open the account made from it', async () => {
    const p = demoVisitor()
    await open(p, MODULE.agents)
    const old = p.jar.get('nkl_lid')!
    await learner('Real Name', p)
    const thief = visitor()
    thief.jar.set('nkl_lid', old)
    expect((await thief.call('GET', '/api/module/{moduleId}', { params: { moduleId: MODULE.agents } })).status).toBe(401)
  })
})

describe('DELETE /api/auth', () => {
  test('signs out, and signing in again brings everything back', async () => {
    const p = await learner()
    await send(p, MODULE.agents, { type: 'complete', stage: 'hook' })
    expect((await p.call('DELETE', '/api/auth')).status).toBe(200)
    expect((await p.call('GET', '/api/auth')).body.user).toBeNull()
    expect((await p.signIn()).status).toBe(200)
    expect((await open(p, MODULE.agents)).progress.done.hook).toBeTruthy()
  })
  // target-changes.md: a learner's copied cookie still works after signing out today, a staff member's does not
  test.each([['learner', learner, true], ['admin', admin, false]] as const)('a copied %s cookie afterwards', async (_, make, works) => {
    const p = await make()
    const copy = visitor()
    copy.jar = new Map(p.jar)
    await p.call('DELETE', '/api/auth')
    expect(!!(await copy.call('GET', '/api/auth')).body.user).toBe(works)
  })
  test('a cookie somebody made up is worth nothing', async () => {
    const p = visitor()
    p.jar.set('nkl_session', `${Buffer.from(JSON.stringify({ a: 'acc-1', v: 0, exp: 9e12 })).toString('base64url')}.AAAA`)
    expect((await p.call('GET', '/api/auth')).body.user).toBeNull()
  })
})

test('the secret admin code is never sent out', async () => {
  const text = JSON.stringify((await (await admin()).call('GET', '/api/auth')).body)
  expect(text).not.toContain(inject('adminCode'))
})
