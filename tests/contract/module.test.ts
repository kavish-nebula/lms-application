import { describe, expect, test } from 'vitest'
import { answers, editionDoc, learnAll, MODULE, open, pick, publishedDoc, send, solution, takeQuiz, testOut } from './course'
import { admin, demoVisitor, learner } from './people'
import { newModule } from './studio'

const id = MODULE.agents
const doc = publishedDoc(id)

describe('GET /api/module/{moduleId}', () => {
  test('there is no such module', async () => {
    expect((await (await learner()).call('GET', '/api/module/{moduleId}', { params: { moduleId: 'mod-0000000000' } })).status).toBe(404)
  })

  // the backend decides (project principle III): what is right must not be readable in the browser beforehand
  describe.each(Object.entries(MODULE))('%s sends no answers', (_, moduleId) => {
    test.each(['general', 'health', 'finance', 'it'])('in the %s version', async (sector) => {
      const p = demoVisitor()
      const r = await send(p, moduleId, { type: 'edition', sector })
      expect(r.body.edition.sector).toBe(sector)
      const text = JSON.stringify((await open(p, moduleId)).module)
      expect(text).not.toMatch(/"(correct|rationale|accept|target|sortKey|solution|hints|explain|any)":/)
      const from = sector === 'general' ? publishedDoc(moduleId) : editionDoc(moduleId, sector)
      const reasons = publishedDoc(moduleId).quiz.variants.flat().concat(from.practice ?? []).flatMap((it: { options: { rationale: string }[] }) => it.options.map((o) => o.rationale)).filter((r: string) => r.length > 30)
      for (const reason of reasons) expect(text).not.toContain(JSON.stringify(reason).slice(1, -1))
    })
  })

  test('the worked example hides the steps that are still closed', async () => {
    const { module } = await open(demoVisitor(), id)
    expect(module.worked.steps[0].body.text).toBe('')
  })
  test('two learners get different option ids', async () => {
    const [a, b] = await Promise.all([open(demoVisitor(), id), open(demoVisitor(), id)])
    const ids = (m: typeof a) => m.module.precheck.questions[0].options.map((o: { id: string }) => o.id).sort()
    expect(ids(a)).not.toEqual(ids(b))
  })
})

describe('POST /api/module/{moduleId}/event', () => {
  test('a whole module, from the problem to the quiz', async () => {
    const p = await learner()
    await learnAll(p, id)
    const failed = await takeQuiz(p, id, false)
    expect(failed.body.quiz).toMatchObject({ passed: false, score: 0, nextVariant: 1 })
    expect(failed.body.state.completedAt).toBeNull()
    // another try brings another set of questions
    const passed = await takeQuiz(p, id)
    expect(passed.body.quiz).toMatchObject({ passed: true, score: 5, total: 5 })
    expect(passed.body.state.completedAt).toBeTruthy()
  })

  test('hints open after one try, the answer after two', async () => {
    const p = await learner()
    const { module } = await open(p, id)
    const lesson = module.concept.videos[0]
    const item = doc.concept.videos[0].check
    const wrong = pick(lesson.check, item, false)
    const act = (type: string, more = {}) => send(p, id, { type, itemId: lesson.check.stepId, ...more })
    expect((await act('hint')).status).toBe(400)
    const first = await act('answer', { optionId: wrong })
    expect(first.body.reveals.items[lesson.check.stepId]).toMatchObject({ correct: false })
    expect(first.body.reveals.items[lesson.check.stepId].answerId).toBeUndefined()
    if (item.hints.length) expect((await act('hint')).body.reveals.hints[lesson.check.stepId]).toHaveLength(1)
    expect((await act('reveal')).status).toBe(400)
    await act('answer', { optionId: wrong })
    const shown = await act('reveal')
    expect(shown.body.reveals.items[lesson.check.stepId].answerId).toBe(pick(lesson.check, item))
    expect((await act('answer', { optionId: wrong })).status).toBe(400)
  })

  test('stages cannot be claimed without doing them', async () => {
    const p = await learner()
    const { module } = await open(p, id)
    expect((await send(p, id, { type: 'complete', stage: 'worked' })).status).toBe(400)
    expect((await send(p, id, { type: 'complete', stage: 'quiz' })).status).toBe(400)
    expect((await send(p, id, { type: 'video', videoId: module.concept.videos[0].stepId })).status).toBe(400)
    expect((await send(p, id, { type: 'practice-again' })).status).toBe(400)
    expect((await send(p, id, { type: 'quiz', answers: {} })).status).toBe(400)
    expect((await send(p, id, { type: 'scenario', optionId: 'x' })).status).toBe(404)
    expect((await send(p, id, { type: 'something-else' })).status).toBe(400)
  })

  test('visiting a stage is remembered', async () => {
    const p = await learner()
    await send(p, id, { type: 'visit', stage: 'practice' })
    expect((await open(p, id)).state.lastStage).toBe('practice')
  })

  test('practice can be done again once it is finished', async () => {
    const p = await learner()
    const { module } = await open(p, id)
    const write = module.practice.items.findIndex((x: { kind: string }) => x.kind === 'write')
    const short = await send(p, id, { type: 'solve', itemId: module.practice.items[write].stepId, value: ['too short'] })
    expect(short.status).toBe(400)
    const poor = await send(p, id, { type: 'solve', itemId: module.practice.items[write].stepId, value: ['these are simply seven words about nothing'] })
    expect(poor.body.reveals.items[module.practice.items[write].stepId]).toMatchObject({ correct: false })
    let last
    for (const [i, it] of module.practice.items.entries()) last = await send(p, id, { type: 'solve', itemId: it.stepId, value: solution(doc.practice[i]) })
    expect(last!.body.progress.done.practice).toBeTruthy()
    const again = await send(p, id, { type: 'practice-again' })
    expect(again.body.progress.items[module.practice.items[0].stepId]).toBeUndefined()
    expect(again.body.progress.done.practice).toBeTruthy()
  })

  test('the pre-check is taken once, and says only how it went', async () => {
    const p = await learner()
    const r = await testOut(p, id)
    expect(r.body.precheck).toMatchObject({ passed: true, items: {} })
    expect(r.body.state).toMatchObject({ testedOut: true, precheckTaken: true, completedAt: null })
    expect(r.body.module.precheck).toBeNull()
    expect((await send(p, id, { type: 'precheck', answers: {} })).status).toBe(400)
  })

  test('lessons known from the pre-check become recaps', async () => {
    const p = await learner()
    const { module } = await open(p, id)
    const about = doc.concept.videos[0].key
    const mixed = Object.fromEntries(module.precheck.questions.map((q: { stepId: string; options: { id: string; text: string }[] }) => {
      const it = doc.precheck.find((x: { key: string }) => q.stepId.endsWith(`.${x.key}`))
      return [q.stepId, pick(q, it, it.see.split('.')[0] === about)]
    }))
    const r = await send(p, id, { type: 'precheck', answers: mixed })
    expect(r.body.precheck.passed).toBe(false)
    expect(r.body.module.concept.videos.map((v: { known: boolean }) => v.known)).toEqual([true, false, false])
  })

  test('switching field keeps progress and goes along to other modules', async () => {
    const p = await learner()
    await send(p, id, { type: 'complete', stage: 'hook' })
    const r = await send(p, id, { type: 'edition', sector: 'finance' })
    expect(r.body.progress.done.hook).toBeTruthy()
    expect((await open(p, MODULE.mcp)).edition).toMatchObject({ sector: 'finance', from: 'chosen' })
    expect((await send(p, id, { type: 'edition', sector: 'edu' })).status).toBe(404)
  })

  test('own work is kept, unless it holds personal details', async () => {
    const p = await learner()
    const text = 'I will ask the agent to sort our open requests by urgency every morning.'
    expect((await send(p, id, { type: 'own', text })).body.state.own.text).toBe(text)
    expect((await send(p, id, { type: 'own', text: `${text} Write to sam@example.test` })).status).toBe(400)
    expect((await send(p, id, { type: 'own', text: '' })).body.state.own).toBeNull()
  })

  test('two answers sent at the same moment both count', async () => {
    const p = await learner()
    const { module } = await open(p, id)
    await Promise.all(module.practice.items.map((it: { stepId: string }, i: number) => send(p, id, { type: 'solve', itemId: it.stepId, value: solution(doc.practice[i]) })))
    expect((await open(p, id)).progress.done.practice).toBeTruthy()
  })
})

describe('DELETE /api/module/{moduleId}', () => {
  test('starts the module over, but remembers it was finished', async () => {
    const p = await learner()
    await learnAll(p, id)
    await takeQuiz(p, id)
    const r = await p.call('DELETE', '/api/module/{moduleId}', { params: { moduleId: id } })
    expect(r.body.progress.done).toEqual({})
    expect(r.body.state.completedAt).toBeTruthy()
  })
})

describe('modules that need another one first, and new versions', () => {
  test('a locked module says what to finish, and accepts no answers', async () => {
    const [author, reviewer] = [await admin(), await admin()]
    const first = await newModule(author, reviewer)
    const second = await newModule(author, reviewer, { prerequisites: [first] })
    const p = await learner()
    const seen = await open(p, second)
    expect(seen.lock.missing.map((m: { id: string }) => m.id)).toEqual([first])
    // target-changes.md: a locked module is still sent in full today
    expect(seen.module.concept.videos.length).toBeGreaterThan(0)
    expect((await send(p, second, { type: 'complete', stage: 'hook' })).status).toBe(409)
    await testOut(p, first, publishedDoc(id))
    expect((await open(p, second)).lock).toBeNull()
  })

  test('a new version restarts learners who are part-way, and nobody who finished', async () => {
    const [author, reviewer] = [await admin(), await admin()]
    const made = await newModule(author, reviewer)
    const [halfway, finished] = [await learner(), await learner()]
    await send(halfway, made, { type: 'complete', stage: 'hook' })
    await learnAll(finished, made, doc)
    await takeQuiz(finished, made, true, doc)
    await newModule(author, reviewer, { id: made, title: 'A second version' })
    const a = await open(halfway, made)
    expect(a.state.restartedFrom).toBe(1)
    expect(a.progress.done).toEqual({})
    expect((await send(halfway, made, { type: 'dismiss-restart' })).body.state.restartedFrom).toBeNull()
    expect((await open(finished, made)).state.completedAt).toBeTruthy()
  })
})

test('answers for another learner do not fit', async () => {
  const [a, b] = [await learner(), await learner()]
  const { module } = await open(a, id)
  await open(b, id)
  expect((await send(b, id, { type: 'precheck', answers: answers(module.precheck.questions, doc.precheck) })).status).toBe(400)
})
