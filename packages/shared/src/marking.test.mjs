import '../../../scripts/ts.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gap, order, q, sort, spot, yesNo } from '../../../scripts/content/helpers.mjs'
const { carryOver, markItem } = await import('./marking.ts')

const ids = { lineId: (n) => `line${n}`, optId: (k) => `opt-${k}` }
const mark = (it, value) => markItem(it, value, ids)

test('one right option', () => {
  const it = q('?', ['yes', 'because'], [['no', 'not that'], ['maybe', 'nor that']])
  assert.equal(mark(it, ['opt-r']).right, true)
  const miss = mark(it, ['opt-w1'])
  assert.equal(miss.right, false)
  assert.equal(miss.picked, 'w1')
  assert.equal(mark(it, ['someone else']).ok, false)
})

test('true or false', () => {
  const it = yesNo('The sky is green.', false, 'It is blue.')
  assert.equal(mark(it, ['opt-f']).right, true)
  assert.equal(mark(it, ['opt-t']).right, false)
})

test('spot the line', () => {
  const it = spot('?', ['a', 'b', 'c'], 2)
  assert.equal(mark(it, ['line2']).right, true)
  assert.equal(mark(it, ['line0']).right, false)
  assert.equal(mark(it, ['line9']).ok, false)
})

test('lines in order', () => {
  const it = order('?', ['a', 'b', 'c'])
  assert.equal(mark(it, ['line0', 'line1', 'line2']).right, true)
  assert.equal(mark(it, ['line1', 'line0', 'line2']).right, false)
  assert.equal(mark(it, ['line0', 'line1']).right, false)
})

test('blanks take any accepted word, in any case', () => {
  const it = gap('?', 'A [[host|app]] and a [[server]].', ['model'])
  assert.equal(mark(it, ['Host', 'server']).right, true)
  assert.equal(mark(it, [' app ', 'server']).right, true)
  assert.equal(mark(it, ['server', 'host']).right, false)
})

test('every card must be in a group, and the note counts the right ones', () => {
  const it = sort('?', ['one', 'two'], [['a', 0], ['b', 1], ['c', 1], ['d', 0]])
  assert.equal(mark(it, ['line0:0', 'line1:1', 'line2:1', 'line3:0']).right, true)
  const miss = mark(it, ['line0:1', 'line1:1', 'line2:1', 'line3:0'])
  assert.equal(miss.right, false)
  assert.match(miss.note, /3 of 4/)
  assert.equal(mark(it, ['line0:0']).ok, false)
})

/* a pre-check answered in one version, read in the next */
const keyed = (...items) => items.map((it, i) => ({ ...it, key: `pc${i + 1}` }))
const one = () => q('One?', ['yes', 'because'], [['no', 'not that']])
const two = () => gap('Fill it.', 'A [[model|LLM]] reads text.', ['tool'], 'why')

test('unchanged questions keep their result, right or wrong', () => {
  assert.deepEqual(carryOver(keyed(one(), two()), keyed(one(), two()), { pc1: true, pc2: false }), { pc1: true, pc2: false })
  assert.deepEqual(carryOver(keyed(one(), two()), keyed(one(), two()), { pc2: false }), { pc2: false })
})

test('a new reason or another order of the options is not a new question', () => {
  const was = keyed(one())
  const now = keyed({ ...one(), options: one().options.map((o) => ({ ...o, rationale: 'said better' })).reverse() })
  assert.deepEqual(carryOver(was, now, { pc1: false }), { pc1: false })
})

test('an edited question opens again', () => {
  const was = keyed(one(), two())
  for (const now of [
    keyed({ ...one(), prompt: 'Which one?' }, two()),
    keyed(q('One?', ['yes', 'because'], [['never', 'not that']]), two()),
    keyed({ ...one(), options: one().options.map((o) => ({ ...o, correct: !o.correct })) }, two()),
  ])
    assert.deepEqual(carryOver(was, now, { pc1: true, pc2: true }), { pc2: true })
  assert.deepEqual(carryOver(was, keyed(one(), { ...two(), gapText: 'A [[tool]] reads text.' }), { pc1: true, pc2: true }), { pc1: true })
})

test('a question keeps its result when it moves, and a reused key does not pass it on', () => {
  assert.deepEqual(carryOver(keyed(one(), two()), keyed(two(), yesNo('New.', true, 'It is.')), { pc1: true, pc2: false }), { pc1: false })
})
