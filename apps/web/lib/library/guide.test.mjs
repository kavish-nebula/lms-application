import '../../../../scripts/ts.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'

const { judge, saysOne } = await import('./guide.ts')
const { callsOf, linesOf, paneLines, paneText, turnOf } = await import('./screen.ts')

test('a number is compared by its value, and must be the only one', () => {
  for (const said of ['2952', '2,952', '2 952', '2952.00', 'It shows 2952 in total']) assert.ok(saysOne(said, ['2952']), said)
  for (const said of ['29520', '952', '13 or 2952', 'none', '']) assert.ok(!saysOne(said, ['2952']), said)
  assert.ok(saysOne('5,557.00', ['5557.00']))
  assert.ok(saysOne('45', ['45']) && !saysOne('4.5', ['45']))
})

test('a name is compared by its words', () => {
  for (const said of ['microsoft_docs_search', 'Microsoft Docs Search', 'mcp__microsoft-learn__microsoft_docs_search']) assert.ok(saysOne(said, ['microsoft_docs_search']), said)
  assert.ok(!saysOne('docs', ['microsoft_docs_search']))
  assert.ok(!saysOne('nothingness', ['nothing']))
})

test('a near miss says what it means, a right answer never does', () => {
  const g = { accept: ['4'], near: [{ any: ['8'], say: 'You counted the touching ones.' }] }
  assert.deepEqual(judge('4 clashes', g), { right: true })
  assert.deepEqual(judge('8', g), { right: false, say: 'You counted the touching ones.' })
  assert.deepEqual(judge('5', g), { right: false, say: undefined })
})

test('a reply is read as tool calls with their results, and an empty line ends them', () => {
  const calls = callsOf('~ Round 2, act: write_cell("F2")\nOne cell changed\n\n= Done')
  assert.equal(calls.length, 2)
  assert.deepEqual(turnOf(calls[0].call), { n: 2, phase: 'act', call: 'write_cell("F2")' })
  assert.equal(calls[1].call, '')
  assert.equal(calls[1].lines[0].tone, 'good')
  assert.equal(linesOf('! wrong')[0].tone, 'bad')
})

test('a panel can be read aloud', () => {
  const p = { kind: 'ask', title: 'Allow it?', body: 'git push', note: '', buttons: ['Yes', '*No'], early: false }
  const said = paneText(p)
  assert.match(said, /Allow it\?/)
  assert.match(said, /git push/)
  assert.ok(!said.includes('*'), said)
  assert.equal(paneLines({ ...p, kind: 'diff', body: '!+ row.push(name)' })[0].tone, 'bad')
})
