// Run with: node --test lib/landing.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { landing } from './landing.ts'
import { questionsDone } from '@knowlab/shared/learner-types'

test('a learner goes back to the page they came for once the first questions are answered', () => {
  assert.equal(landing('/path', 'learner', true), '/path')
  assert.equal(landing('', 'learner', true), '/')
})

test('a learner who has not answered them starts there, whatever page they came for', () => {
  for (const from of ['/path', '/library', '/module/mod-1?x=1', '/capstone/cap-1', '']) assert.equal(landing(from, 'learner', false), '/')
})

test('an admin is never held up by the questions, and a learner never lands in the Studio', () => {
  assert.equal(landing('/studio/review', 'admin', false), '/studio/review')
  assert.equal(landing('', 'admin', false), '/studio')
  assert.equal(landing('/studio', 'learner', true), '/')
})

test('only pages of this site', () => {
  for (const from of ['//evil.test', '/\\evil.test', 'https://evil.test', null]) assert.equal(landing(from, 'learner', true), '/')
})

test('the questions count as answered at the dashboard, not before', () => {
  assert.equal(questionsDone(null), false)
  assert.equal(questionsDone({ max: -1 }), false)
  assert.equal(questionsDone({ max: 6 }), false)
  assert.equal(questionsDone({ max: 7 }), true)
})
