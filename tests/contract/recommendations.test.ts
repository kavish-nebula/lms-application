import { describe, expect, test } from 'vitest'
import { capstoneRecord, MODULE, open, testOut } from './course'
import { demoVisitor, learner, visitor, type Person } from './people'

const nurse = { experience: ['few'], aim: ['write'], trouble: ['wrong'], technical: ['avoid'], tool: ['none'], data: ['people'], success: ['project'] }
const answer = (p: Person, needs: object, more = {}) => p.call('PUT', '/api/learner', { body: { profile: { name: 'Asha', field: 'health', ...more, needs } } })
const list = async (p: Person) => (await p.call('GET', '/api/recommendations')).body

describe('GET /api/recommendations', () => {
  test('is empty until something is answered', async () => {
    const nothing = { asked: false, modules: [], project: null, noProject: false, allDone: false }
    expect(await list(visitor())).toEqual(nothing)
    const p = await learner()
    await answer(p, { aim: [] })
    expect(await list(p)).toEqual(nothing)
  })

  test('names modules with reasons, and no coding module for somebody who avoids technical tools', async () => {
    const p = demoVisitor()
    await answer(p, nurse)
    const { modules, project, noProject } = await list(p)
    // Only the first is certain here: other tests publish copies of the agents module meanwhile, which suit this person just as
    // well. The whole order is checked on the course alone, in packages/shared/src/needs.test.mjs
    expect(modules[0]).toMatchObject({ id: MODULE.prompts, lesson: 'Test a prompt and reduce made-up answers', started: false })
    for (const m of modules) expect(m.reasons.length).toBeGreaterThan(0)
    expect(modules.map((m: { id: string }) => m.id)).not.toContain(MODULE.claudeCode)
    // the only project is made for IT: say so instead of suggesting it
    expect([project, noProject]).toEqual([null, true])
  })

  test('suggests a project to somebody in its field, until they have one', async () => {
    const p = await learner()
    await answer(p, { ...nurse, technical: ['coder'] }, { field: 'it' })
    expect((await list(p)).project).toMatchObject({ id: capstoneRecord.id })
    await p.call('POST', '/api/path', { body: { capstoneId: capstoneRecord.id } })
    expect((await list(p)).project).toBeNull()
  })

  test('leaves out what is already known', async () => {
    const p = await learner()
    await answer(p, nurse)
    await testOut(p, MODULE.prompts)
    expect((await list(p)).modules.map((m: { id: string }) => m.id)).not.toContain(MODULE.prompts)
    for (const id of Object.values(MODULE).filter((x) => x !== MODULE.prompts)) await testOut(p, id)
    const rest = await list(p)
    // other tests publish modules of their own meanwhile, so only the course itself is checked
    expect(rest.modules.filter((m: { id: string }) => Object.values(MODULE).includes(m.id))).toEqual([])
  })
})

describe('the seven answers', () => {
  test('are cleaned and saved', async () => {
    const p = await learner()
    await answer(p, { aim: ['write', 'analyse', 'build'], tool: ['toaster'], extra: ['x'] })
    expect((await p.call('GET', '/api/learner')).body.profile.needs).toEqual({ aim: ['write', 'analyse'], tool: [] })
  })

  test('set how a module opens, unless the learner chose otherwise since', async () => {
    const p = await learner()
    const prefs = async () => (await p.call('GET', '/api/learner/prefs')).body.prefs
    await answer(p, { experience: ['never'] })
    expect(await prefs()).toMatchObject({ offerPrecheck: false, tryFirst: false })
    await p.call('PUT', '/api/learner/prefs', { body: { offerPrecheck: true } })
    expect((await prefs()).offerPrecheck).toBe(true)
    await answer(p, { experience: ['build'] })
    expect(await prefs()).toMatchObject({ offerPrecheck: true, tryFirst: true })
  })

  test('tell the practice which tool to offer', async () => {
    const p = await learner()
    expect((await open(p, MODULE.agents)).tool).toBeNull()
    await answer(p, { tool: ['gemini'] })
    expect((await open(p, MODULE.agents)).tool).toBe('gemini')
  })

  test('learners from before keep what their old cards switched off', async () => {
    const p = await learner()
    await p.call('PUT', '/api/learner', { body: { profile: { name: 'Asha', styles: { cheat: 0 }, needs: nurse } } })
    expect((await p.call('GET', '/api/learner/prefs')).body.prefs.cheatSheet).toBe(false)
  })
})
