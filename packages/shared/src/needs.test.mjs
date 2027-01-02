// Run with: npm run test:unit. Uses the published course, so a change to it that spoils a recommendation is noticed.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { cleanNeeds, NEEDS, needsDone, recommend } from './needs.ts'

const DIR = join(import.meta.dirname, '../../../deploy/content/modules')
const MODULES = readdirSync(DIR).map((f) => {
  const { id, draft: d } = JSON.parse(readFileSync(join(DIR, f), 'utf8'))
  return { id, title: d.title, summary: d.summary, level: d.labels.level, teaches: d.labels.teaches, lessons: d.concept.videos.map((v) => ({ title: v.title, goal: v.goal })) }
})
const short = { 'mod-38cf269810': 'prompts', 'mod-597d3a0024': 'agents', 'mod-6730a04900': 'antigravity', 'mod-9060255ad2': 'mcp', 'mod-eadb5d1a7b': 'claude-code' }
const got = (needs) => recommend(MODULES, needs).map((s) => short[s.id])

test('a nurse who has tried AI a few times and gets wrong answers starts with prompts, then agents', () => {
  const needs = { experience: ['few'], aim: ['write'], trouble: ['wrong'], technical: ['avoid'], tool: ['none'], data: ['people'], success: ['daily'] }
  const [first, second, ...rest] = recommend(MODULES, needs)
  assert.deepEqual(rest, [], 'nothing technical just to fill the list')
  assert.deepEqual([short[first.id], short[second.id]], ['prompts', 'agents'])
  assert.deepEqual(first.reasons, ['You want help with writing and summarising', 'It helps when answers are wrong or made up'])
  assert.equal(first.lesson, 'Test a prompt and reduce made-up answers')
  assert.ok(second.reasons.includes('You work with people’s details, and it covers safe use'))
})

test('a developer who wants to build gets the coding modules first', () => {
  assert.deepEqual(got({ experience: ['build'], aim: ['build'], technical: ['coder'] }).slice(0, 2).sort(), ['antigravity', 'claude-code'])
})

test('connecting AI to files and systems leads to MCP', () => {
  assert.equal(got({ experience: ['weekly'], aim: ['connect'], technical: ['some'] })[0], 'mcp')
})

test('automating repeated work leads to agents', () => {
  assert.equal(got({ experience: ['few'], aim: ['automate'], technical: ['steps'] })[0], 'agents')
})

test('somebody who avoids technical tools never gets a coding module, even when they want to build', () => {
  for (const aim of NEEDS[1].options.map((o) => o.id)) {
    const list = got({ experience: ['build'], aim: [aim, 'build'], technical: ['avoid'] })
    assert.ok(!list.includes('claude-code') && !list.includes('antigravity'), `${aim}: ${list}`)
  }
})

test('every single answer that is about modules leads somewhere, with a reason', () => {
  for (const q of NEEDS.filter((x) => ['aim', 'trouble', 'experience'].includes(x.id)))
    for (const o of q.options) {
      const list = recommend(MODULES, { [q.id]: [o.id] })
      assert.ok(list.length && list.every((s) => s.reasons.length), `${q.id}/${o.id}`)
    }
})

test('a reason is never claimed for a module that only shares a word', () => {
  // MCP has "prompts" too, but they are not about writing
  const mcp = recommend(MODULES, { aim: ['write', 'connect'], technical: ['some'] }, 9).find((s) => short[s.id] === 'mcp')
  assert.deepEqual(mcp.reasons, ['You want AI to reach your files and systems'])
})

test('no answers, or only skipped ones, recommend nothing', () => {
  assert.deepEqual(recommend(MODULES, {}), [])
  assert.deepEqual(recommend(MODULES, { aim: [], experience: [] }), [])
})

test('what a browser sends is cleaned', () => {
  assert.deepEqual(cleanNeeds({ aim: ['build', 'write', 'connect'], tool: ['toaster'], experience: 'never', extra: ['x'], data: [] }), { aim: ['write', 'connect'], tool: [], data: [] })
  assert.deepEqual(cleanNeeds(null), {})
  assert.equal(needsDone(cleanNeeds(Object.fromEntries(NEEDS.map((q) => [q.id, []])))), true)
})
