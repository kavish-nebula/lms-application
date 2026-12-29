// Run with: node --test lib/library/
import '../../../../scripts/ts.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'

const { betterPrompt, quotesIn, roughPrompt } = await import('./mission.ts')

const m = { tag: 'notes', data: '#1 The door won’t close.\n#2 It is cold - again.', rough: 'summarise', parts: [{ label: 'Reader', text: 'For Ana.' }, { label: 'Limit', text: 'Ten words.' }] }

test('the rough prompt comes before the data; the better one after it, with only the chosen pieces', () => {
  assert.equal(roughPrompt(m), `summarise\n\n${m.data}`)
  assert.equal(betterPrompt(m, [false, true]), `<notes>\n${m.data}\n</notes>\n\nTen words.`)
  assert.equal(betterPrompt(m, [false, false]), `<notes>\n${m.data}\n</notes>`)
})

test('real quotes are told from invented ones', () => {
  const real = (s) => quotesIn(s, m.data).map((q) => q.real)
  assert.deepEqual(real(`"The door won't close" and “It is cold – again.”`), [true, true])
  assert.deepEqual(real('"The door is always broken"'), [false])
  assert.deepEqual(real('"The door ... close."'), [true])
  assert.deepEqual(real('the "top" problem'), [], 'a quoted word is not a quote')
  assert.deepEqual(real('no quotes at all'), [])
})
