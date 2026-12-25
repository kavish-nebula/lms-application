// Run with: node --test lib/library/path.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { buildPath, fitScore, milestoneOpen, schedule } from './path.ts'

const mod = (id, ...prerequisites) => ({ id, prerequisites })

test('modules follow the capstone order, milestone by milestone', () => {
  const plan = buildPath(
    [
      { key: 'm1', moduleIds: ['html', 'css'] },
      { key: 'm2', moduleIds: ['js'] },
    ],
    [mod('js'), mod('css'), mod('html')],
  )
  assert.deepEqual(plan.moduleIds, ['html', 'css', 'js'])
  assert.deepEqual(plan.milestoneOf, { html: 'm1', css: 'm1', js: 'm2' })
  assert.deepEqual(plan.prerequisites, [])
})

test('a prerequisite is pulled in and placed before the module that needs it', () => {
  const plan = buildPath([{ key: 'm1', moduleIds: ['react'] }], [mod('react', 'js'), mod('js', 'html'), mod('html')])
  assert.deepEqual(plan.moduleIds, ['html', 'js', 'react'])
  assert.deepEqual(plan.prerequisites, ['html', 'js'])
  assert.equal(plan.milestoneOf.html, 'm1')
})

test('a prerequisite listed in a later milestone still comes first, and is not marked as added', () => {
  const plan = buildPath(
    [
      { key: 'm1', moduleIds: ['react'] },
      { key: 'm2', moduleIds: ['js'] },
    ],
    [mod('react', 'js'), mod('js')],
  )
  assert.deepEqual(plan.moduleIds, ['js', 'react'])
  assert.deepEqual(plan.prerequisites, [])
  assert.equal(plan.milestoneOf.js, 'm1')
})

test('a module used by two milestones appears once', () => {
  const plan = buildPath(
    [
      { key: 'm1', moduleIds: ['a', 'b'] },
      { key: 'm2', moduleIds: ['b', 'c'] },
    ],
    [mod('a'), mod('b'), mod('c')],
  )
  assert.deepEqual(plan.moduleIds, ['a', 'b', 'c'])
  assert.equal(plan.milestoneOf.b, 'm1')
})

test('unpublished modules are left out, including as prerequisites', () => {
  const plan = buildPath([{ key: 'm1', moduleIds: ['a', 'ghost'] }], [mod('a', 'missing')])
  assert.deepEqual(plan.moduleIds, ['a'])
})

test('a prerequisite loop does not hang and every module is placed once', () => {
  const plan = buildPath([{ key: 'm1', moduleIds: ['a'] }], [mod('a', 'b'), mod('b', 'a')])
  assert.deepEqual([...plan.moduleIds].sort(), ['a', 'b'])
})

test('every prerequisite is earlier than the module that needs it', () => {
  const mods = [mod('e', 'c', 'd'), mod('d', 'b'), mod('c', 'a', 'b'), mod('b', 'a'), mod('a')]
  const { moduleIds } = buildPath([{ key: 'm', moduleIds: ['e'] }], mods)
  for (const m of mods) for (const p of m.prerequisites) assert.ok(moduleIds.indexOf(p) < moduleIds.indexOf(m.id), `${p} before ${m.id}`)
})

test('the schedule fills each week with the learner’s hours', () => {
  const steps = [30, 30, 60, 45].map((minutes) => ({ minutes, done: false }))
  const s = schedule(steps, 1)
  assert.deepEqual(s.weeks, [1, 1, 2, 3])
  assert.equal(s.total, 3)
  assert.equal(s.minutesLeft, 165)
})

test('finished modules take no time and get week 0', () => {
  const s = schedule(
    [
      { minutes: 60, done: true },
      { minutes: 60, done: false },
    ],
    2,
  )
  assert.deepEqual(s.weeks, [0, 1])
  assert.equal(s.total, 1)
})

test('nothing left means no weeks', () => {
  assert.equal(schedule([{ minutes: 20, done: true }], 3).total, 0)
})

test('a project for the learner’s field fits better than one for another field', () => {
  const learner = { field: 'tech', text: 'I want to build websites' }
  const mine = fitScore({ fields: ['tech'], text: 'Build and launch a small business website' }, learner)
  const other = fitScore({ fields: ['finance'], text: 'Build a budget model' }, learner)
  const anyone = fitScore({ fields: [], text: 'Plan a project' }, learner)
  assert.ok(mine > anyone && anyone > other)
  assert.ok(mine <= 100 && other >= 0)
})

test('a milestone opens when its modules on the path are finished', () => {
  const onPath = new Set(['a', 'b'])
  assert.equal(milestoneOpen(['a', 'b'], onPath, new Set(['a'])), false)
  assert.equal(milestoneOpen(['a', 'b'], onPath, new Set(['a', 'b'])), true)
  // a module that was unpublished after the path was built does not block the milestone
  assert.equal(milestoneOpen(['a', 'gone'], onPath, new Set(['a'])), true)
})
