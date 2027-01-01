import '../../../scripts/ts.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'

const { emptyFigure, withoutNotes } = await import('./figure.ts')

test('the picture of a test question comes without the notes that give the answer away', () => {
  const f = { ...emptyFigure(), title: 'What the agent did', body: '> Fix it.\n= Done. {1}\nfoo({2}) {3}', notes: ['Nothing was checked.', 'b', 'c'] }
  assert.deepEqual(withoutNotes(f), { ...f, body: '> Fix it.\n= Done.\nfoo()', notes: [] })
  assert.equal(f.notes.length, 3)
})
