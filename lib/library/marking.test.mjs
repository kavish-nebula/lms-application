import '../../scripts/ts.mjs'
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gap, order, q, sort, spot, yesNo } from '../../scripts/content/helpers.mjs'
const { markItem } = await import('./marking.ts')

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
