import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { cleanModuleDoc } from '../clean.ts'
import { createLearning } from './index.ts'

/* The rules with their storage in memory. What people do in lessons is tested over HTTP in tests/contract. */

const MODULE = 'mod-597d3a0024'
const { draft } = JSON.parse(readFileSync(new URL(`../../../../deploy/content/modules/${MODULE}.json`, import.meta.url), 'utf8'))
const code = { ...draft.practice.find((x) => x.kind === 'write'), key: 'page', kind: 'code', code: { starter: '<h1></h1>', checks: [{ kind: 'text', text: 'Hi', label: 'Says hi' }], solution: '<h1>Hi</h1>' } }
const live = { id: MODULE, version: 1, doc: cleanModuleDoc({ ...draft, practice: [code] }), archived: false }

test('a code task is marked as reported by the browser, in the progress', async () => {
  const rec = { id: 'somebody', profile: null }
  const rules = createLearning({
    learners: { get: async () => rec, update: async (_, fn) => ({ rec, result: fn(rec, []) }), log: async () => {} },
    content: { liveModule: async (id) => (id === MODULE ? live : null), liveModules: async () => [live], versionOf: async () => live, servedEditions: async () => new Map(), liveCapstone: async () => null, liveCapstones: async () => [] },
    sign: (text) => createHmac('sha256', 'key').update(text).digest('hex'),
  })
  const itemId = `${MODULE}.practice.page`
  const first = await rules.handleModuleEvent('somebody', MODULE, { type: 'solve', itemId, value: ['fail'] })
  assert.deepEqual(first.progress.items[itemId], { tries: 1, correct: false, revealed: false, hintsUsed: 0, byBrowser: true })
  const { progress } = await rules.handleModuleEvent('somebody', MODULE, { type: 'solve', itemId, value: ['pass'] })
  assert.equal(progress.items[itemId].correct, true)
  // it finishes the practice, and never the module: the quiz does that
  assert.ok(progress.done.practice)
  assert.equal(rec.modules[MODULE].completedAt, null)
})
