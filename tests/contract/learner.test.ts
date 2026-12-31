import { describe, expect, test } from 'vitest'
import { demoVisitor, learner, visitor } from './people'

describe('GET and PUT /api/learner', () => {
  test('a visitor has no profile', async () => {
    expect((await visitor().call('GET', '/api/learner')).body).toEqual({ profile: null })
  })
  test('the first answers are saved, and come back on another device', async () => {
    const p = await learner()
    const profile = { name: 'Asha', field: 'health', role: null, goalText: 'patients wait too long', chips: [{ label: 'waiting time', topic: true }], hours: 3, weeks: 10, styles: { testout: 0, practice: 1 }, max: 7 }
    expect((await p.call('PUT', '/api/learner', { body: { profile } })).body).toEqual({ ok: true })
    const other = visitor()
    Object.assign(other, { email: p.email, password: p.password })
    await other.signIn()
    expect((await other.call('GET', '/api/learner')).body.profile).toMatchObject({ ...profile, styles: { testout: 0, practice: 1 } })
  })
  test('values that make no sense are corrected', async () => {
    const p = demoVisitor()
    await p.call('PUT', '/api/learner', { body: { profile: { name: 'x'.repeat(90), field: 'no-such-field', hours: 999, weeks: 1, max: 99, goalText: 'g'.repeat(400) } } })
    const { profile } = (await p.call('GET', '/api/learner')).body
    expect(profile).toMatchObject({ field: null, hours: 20, weeks: 4, max: 8 })
    expect([profile.name.length, profile.goalText.length]).toEqual([40, 300])
  })
  test('a missing profile is refused', async () => {
    expect((await (await learner()).call('PUT', '/api/learner', { body: {} })).status).toBe(400)
  })
})

describe('GET and PUT /api/learner/prefs', () => {
  test('a visitor gets the usual settings', async () => {
    const { prefs } = (await visitor().call('GET', '/api/learner/prefs')).body
    expect(Object.values(prefs).every((v) => typeof v === 'boolean')).toBe(true)
  })
  test('a switch stays where it was put; unknown ones are ignored', async () => {
    const p = await learner()
    const before = (await p.call('GET', '/api/learner/prefs')).body.prefs
    const after = (await p.call('PUT', '/api/learner/prefs', { body: { cheatSheet: false, nonsense: true, captions: 'yes' } })).body.prefs
    expect(after).toEqual({ ...before, cheatSheet: false })
  })
  test('answering a style card again wins over an older hand-set switch', async () => {
    const p = await learner()
    await p.call('PUT', '/api/learner/prefs', { body: { spacedReview: true } })
    await p.call('PUT', '/api/learner', { body: { profile: { name: 'Asha', styles: { spaced: 0 } } } })
    expect((await p.call('GET', '/api/learner/prefs')).body.prefs.spacedReview).toBe(false)
  })
})
