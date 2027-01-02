import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, inject, test } from 'vitest'
import { learnAll, MODULE, open, pick, publishedDoc, takeQuiz } from './course'
import { database, demoVisitor, learner, visitor, type Person } from './people'

const id = MODULE.agents
const doc = publishedDoc(id)
const ask = (p: Person, question: unknown) => p.call('POST', '/api/module/{moduleId}/ask', { params: { moduleId: id }, body: { question } })

describe('POST /api/module/{moduleId}/ask', () => {
  test('a checked question gets its checked answer', async () => {
    const r = await ask(demoVisitor(), doc.adapt.ask[0].q)
    expect(r.body).toMatchObject({ kind: 'checked', text: doc.adapt.ask[0].a })
    expect(r.body.suggestions).toHaveLength(3)
  })
  // the backend has no AI until feature 009
  test.skipIf(inject('backend'))('a learner with an account gets an answer from the AI, marked as such', async () => {
    const p = await learner()
    expect((await ask(p, 'What would a stand-in say here?')).body).toMatchObject({ kind: 'ai', see: { topic: 0 } })
    expect((await ask(p, 'Tell me about a zebra please')).body.kind).toBe('none')
  })
  test('a demo visitor never reaches the AI', async () => {
    const { body } = await ask(demoVisitor(), 'What would a stand-in say here?')
    expect(body.kind).not.toBe('ai')
    expect(body.source).toBeUndefined()
  })
  test('when the AI fails, the checked answers take over', async () => {
    const r = await ask(await learner(), 'xylophone: make the model fail')
    expect(r.status).toBe(200)
    expect(r.body.kind).not.toBe('ai')
  })
  test('personal details are refused', async () => {
    expect((await ask(await learner(), 'Is sam.example@example.test allowed to do this?')).status).toBe(400)
  })
  test('an empty question is refused', async () => {
    expect((await ask(await learner(), ' ')).status).toBe(400)
  })
})

describe('/api/review', () => {
  test('a visitor has nothing to review', async () => {
    expect((await visitor().call('GET', '/api/review')).body).toEqual({ enabled: true, due: [], upcoming: [], doneCount: 0 })
  })

  // moves the clock by editing the stored progress, so it needs the app's own data
  test.skipIf(!inject('dataDir'))('a finished module comes back after one day, then after three', async () => {
    const p = demoVisitor()
    await learnAll(p, id)
    await takeQuiz(p, id)
    const before = (await p.call('GET', '/api/review')).body
    expect(before.due).toEqual([])
    expect(before.upcoming).toMatchObject([{ moduleId: id, day: 1 }])
    expect((await p.call('POST', '/api/review', { body: { type: 'done', moduleId: id, day: 1 } })).status).toBe(409)

    const yesterday = new Date(Date.now() - 25 * 3600_000).toISOString()
    if (inject('backend')) await database('update module_progress set completed_at = $1 where learner_id = $2 and module_id = $3', [yesterday, (await p.call('GET', '/api/auth')).body.learnerId, id])
    else {
      const file = path.join(inject('dataDir'), 'learners', `${p.jar.get('nkl_lid')}.json`)
      const record = JSON.parse(readFileSync(file, 'utf8'))
      record.modules[id].completedAt = yesterday
      writeFileSync(file, JSON.stringify(record))
    }

    const [due] = (await p.call('GET', '/api/review')).body.due
    expect(due).toMatchObject({ moduleId: id, day: 1 })
    expect(due.items.every((x: { stepId: string }) => !x.stepId.includes('.quiz.'))).toBe(true)
    const q = due.items[0]
    const from = doc.concept.videos.find((v: { key: string }) => q.stepId.includes(`.${v.key}.check`)).check
    const answer = (optionId: string, itemId = q.stepId) => p.call('POST', '/api/review', { body: { type: 'answer', moduleId: id, itemId, optionId } })
    const wrong = await answer(pick(q, from, false))
    expect(wrong.body.result).toMatchObject({ correct: false, answerId: pick(q, from) })
    expect((await answer('no-such-option')).status).toBe(400)
    expect((await answer(pick(q, from), `${id}.quiz.q1`)).status).toBe(409)

    const after = (await p.call('POST', '/api/review', { body: { type: 'done', moduleId: id, day: 1 } })).body
    expect(after).toMatchObject({ due: [], doneCount: 1 })
    // done a little late, so the next one is two days from now, not from the day it was due
    expect(after.upcoming[0].day).toBe(3)
    expect(Date.parse(after.upcoming[0].dueAt) - Date.now()).toBeGreaterThan(47 * 3600_000)
  })

  test('reviews can be switched off', async () => {
    const p = await learner()
    await open(p, id)
    await p.call('PUT', '/api/learner/prefs', { body: { spacedReview: false } })
    expect((await p.call('GET', '/api/review')).body.enabled).toBe(false)
  })
  test('an unknown action is refused', async () => {
    expect((await (await learner()).call('POST', '/api/review', { body: { type: 'nonsense' } })).status).toBe(400)
  })
})
