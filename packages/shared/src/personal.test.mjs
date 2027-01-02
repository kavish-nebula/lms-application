// Run with: node --test lib/library/
// Personalised modules: matching a field, laying an edition over a module, private details, and the Ask panel.
import '../../../scripts/ts.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { bindEdition } from '../../../scripts/content/helpers.mjs'
import { editionsFor } from '../../../scripts/content/check.mjs'

const { sectorOf, sectorFromText } = await import('./sectors.ts')
const { looksPrivate } = await import('./private.ts')
const { findAnswer } = await import('./ask.ts')
const { mergeEdition, moduleShape, editionIssues, sideBySide } = await import('./editions.ts')

/* Every module that has versions by field. MODULE=mcp limits the run to one of them. */
const AI = join(import.meta.dirname, '../../../scripts/content/ai')
const MODULES = []
for (const file of readdirSync(AI).filter((f) => f.endsWith('.mjs') && (!process.env.MODULE || f === `${process.env.MODULE}.mjs`))) {
  const slug = file.slice(0, -4)
  const list = await editionsFor(join(AI, file))
  if (!list.length) continue
  const core = (await import(`../../../scripts/content/ai/${file}`)).default
  MODULES.push({ slug, core, eds: Object.fromEntries(list.map(([f, e]) => [f, bindEdition(e, core)])), asked: (await import(`../../../scripts/content/asked/${file}`)).default })
}

const errors = (core, ed) => editionIssues(core, ed).filter((i) => i.level === 'error')
const clone = (x) => structuredClone(x)

test('a field on the list is used; a typed one is matched by its words', () => {
  const p = (field, fieldOther = '', roleOther = '') => ({ field, fieldOther, roleOther })
  assert.equal(sectorOf(p('health')), 'health')
  assert.equal(sectorOf(p('other', 'I am a doctor')), 'health')
  assert.equal(sectorOf(p('other', 'Chartered accountant')), 'finance')
  assert.equal(sectorOf(p('other', '', 'nurse')), 'health')
  assert.equal(sectorOf(p('other', 'beekeeping')), null)
  assert.equal(sectorOf(p(null)), null)
  assert.equal(sectorOf(null), null)
  for (const [said, want] of Object.entries({ Hospitality: null, 'Plant nursery': null, 'Nursery school teacher': 'edu', 'Investigative journalism': null, 'Private investigator': null, 'Programme management': null, 'Machine learning': 'it', Hospital: 'health', 'Nursing student': 'health', 'I work in a bank': 'finance', Accountancy: 'finance', 'Investment banking': 'finance', 'machine operator': 'mfg', 'medical school': 'health', 'school nurse': 'health' })) assert.equal(sectorFromText(said), want, said)
  assert.equal(sectorFromText('Software developer'), 'it')
  assert.equal(sectorFromText('primary school teacher'), 'edu')
})

test('every edition keeps the shape of the module and has no errors', () => {
  assert.ok(MODULES.length)
  for (const { slug, core, eds } of MODULES)
    for (const [f, ed] of Object.entries(eds)) {
      assert.deepEqual(errors(core, ed), [], `${slug} ${f}`)
      assert.equal(moduleShape(mergeEdition(core, ed)), moduleShape(core), `${slug} ${f}`)
    }
})

test('an edition changes the setting and leaves the shared parts alone', () => {
  for (const [core, ed] of MODULES.flatMap((m) => Object.values(m.eds).map((e) => [m.core, e]))) {
    const m = mergeEdition(core, ed)
    for (const part of ['title', 'objectives', 'labels', 'quiz', 'precheck', 'cheatSheet', 'sources']) assert.deepEqual(m[part], core[part], part)
    assert.equal(m.hook.question, core.hook.question)
    assert.notEqual(m.hook.scenario, core.hook.scenario)
    m.concept.videos.forEach((v, i) => {
      assert.equal(v.title, core.concept.videos[i].title)
      assert.deepEqual(v.recap, core.concept.videos[i].recap)
      assert.equal(v.check.see, core.concept.videos[i].check.see)
    })
    assert.ok(sideBySide(core, ed).length > 20)
  }
})

test('an edition that moves the right answer, or adds a step, is refused', () => {
  const { core, eds } = MODULES[0]
  const moved = clone(eds.health)
  moved.hook.guess.options.reverse()
  assert.ok(errors(core, moved).some((i) => i.text.startsWith('The first guess')))
  const longer = clone(eds.finance)
  longer.worked.steps.push(clone(longer.worked.steps[0]))
  assert.ok(errors(core, longer).length)
  const stray = clone(eds.it)
  stray.lessons[0].steps[0].key = 'gone'
  assert.ok(errors(core, stray).length)
})

test('private details are spotted, ordinary numbers are not', () => {
  assert.ok(looksPrivate('write to ana@example.com'))
  assert.ok(looksPrivate('call 555 123 4567'))
  assert.ok(looksPrivate('record 004519283'))
  for (const no of ['(555) 123-4567', '+44 20 7946 0958', '07700 900123', 'patient 943 476 5919', 'account 12345678', 'NHS 9434765919']) assert.ok(looksPrivate(no), no)
  for (const ok of ['due 2026-12-22', 'by 22.12.2026', '22/12/2026', 'budget for 2024-2025', 'the 2025/26 year', 'EUR 1 250 000', '1500000 units', 'a total of 48,120 and 1,250,000', 'between 9,999 and 10,001', '30 days overdue on 22 December 2026', 'Compare row 12, 40, 57 and 88']) assert.equal(looksPrivate(ok), null, ok)
})

test('an untouched answer box earns no ticks', async () => {
  const { criteriaMet } = await import('./match.ts')
  for (const m of MODULES.flatMap(({ core, eds }) => [core, ...Object.values(eds).map((e) => mergeEdition(core, e))]))
    for (const it of [...m.practice.filter((x) => x.kind === 'write'), m.adapt.own]) assert.deepEqual(criteriaMet(it.starter, it.criteria).filter(Boolean), [], it.starter)
})

test('the Ask panel finds the right prepared answer, or says it has none', () => {
  const misses = []
  for (const { slug, core, eds, asked } of MODULES)
    for (const [f, list] of Object.entries(asked)) {
      const asks = f === 'core' ? [core.adapt.ask, ...Object.values(eds).map((e) => mergeEdition(core, e).adapt.ask)] : [mergeEdition(core, eds[f]).adapt.ask]
      asks.forEach((a, i) => {
        for (const [said, want] of list) {
          const got = findAnswer(said, a)?.ask.q ?? null
          if (want === null ? got !== null : !got?.startsWith(want)) misses.push(`${slug} ${f}/${i} "${said}": wanted ${want}, got ${got}`)
        }
      })
    }
  assert.deepEqual(misses, [])
})
