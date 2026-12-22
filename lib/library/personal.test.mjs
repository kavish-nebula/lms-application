// Run with: node --test lib/library/
// Personalised modules: matching a field, laying an edition over a module, private details, and the Ask panel.
import '../../scripts/ts.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import { bindEdition } from '../../scripts/content/helpers.mjs'

const { sectorOf, sectorFromText } = await import('./sectors.ts')
const { looksPrivate } = await import('./private.ts')
const { findAnswer } = await import('./ask.ts')
const { mergeEdition, moduleShape, editionIssues, sideBySide } = await import('./editions.ts')
const core = (await import('../../scripts/content/ai/ai-agents.mjs')).default
const load = async (f) => bindEdition((await import(`../../scripts/content/ai/editions/ai-agents.${f}.mjs`)).default, core)
const eds = { health: await load('health'), finance: await load('finance'), it: await load('it') }

const errors = (ed) => editionIssues(core, ed).filter((i) => i.level === 'error')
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
  for (const [f, ed] of Object.entries(eds)) {
    assert.deepEqual(errors(ed), [], f)
    assert.equal(moduleShape(mergeEdition(core, ed)), moduleShape(core), f)
  }
})

test('an edition changes the setting and leaves the shared parts alone', () => {
  for (const ed of Object.values(eds)) {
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
  const moved = clone(eds.health)
  moved.hook.guess.options.reverse()
  assert.ok(errors(moved).some((i) => i.text.startsWith('The first guess')))
  const longer = clone(eds.finance)
  longer.worked.steps.push(clone(longer.worked.steps[0]))
  assert.ok(errors(longer).length)
  const stray = clone(eds.it)
  stray.lessons[0].steps[0].key = 'gone'
  assert.ok(errors(stray).length)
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
  for (const m of [core, ...Object.values(eds).map((e) => mergeEdition(core, e))])
    for (const it of [...m.practice.filter((x) => x.kind === 'write'), m.adapt.own]) assert.deepEqual(criteriaMet(it.starter, it.criteria).filter(Boolean), [], it.starter)
})

/* Questions as people type them, and the start of the answer they should get (null: say there is none). */
const ASKED = {
  core: [
    ['what is an agent', 'How is an agent'],
    ['how is this different from chatgpt?', 'How is an agent'],
    ['what is a harness', 'What is the harness'],
    ['what does the harness do?', 'What is the harness'],
    ["what's a tool call?", 'What is a tool call'],
    ['what is the context window', 'What is the context window'],
    ['what is a token', 'What is a token'],
    ['why did it forget my instructions', 'Why does it forget'],
    ['does it remember me next time?', 'Does it remember me'],
    ['why does it cost so much', 'Why does it cost'],
    ['how do I write a good prompt', 'How do I write a good brief'],
    ['how can I tell if it is really done?', 'How do I know it is really done'],
    ['can I trust what it says', 'Can it be wrong'],
    ['what is prompt injection', 'What is prompt injection'],
    ['how do I stop prompt injection', 'How do I protect'],
    ['do I need to learn coding?', 'Do I need to know how to code'],
    ['it keeps making the same mistake', 'It keeps making'],
    ['when should I use a workflow instead', 'When should I not use'],
    ['what is ground truth', 'What does ground truth'],
    ['can it send emails without asking me', 'Which actions need'],
    ['can it delete things by accident', 'Can it delete'],
    ['what is a sub-agent', 'What is a sub-agent'],
    ['tell me a joke', null],
    ['how do I reset my password', null],
    ['what is the weather', null],
    ['what is the capital of France', null],
    ['who won the match yesterday', null],
    ['how do I bake bread', null],
    ['hello', null],
    ['', null],
  ],
  health: [
    ['Would this apply to lab results?', 'Would this apply to lab results'],
    ['can I use it with patient records', 'Can I put patient details'],
    ['is it HIPAA compliant', 'Can I put patient details'],
    ['is it safe to paste patient names', 'Can I put patient details'],
    ['can it diagnose patients?', 'Can an agent make clinical decisions'],
    ['Is it safe to use with patients?', 'Can an agent make clinical decisions'],
    ['How do I check the results?', 'How do I know it is really done'],
    ['can it prescribe medication', 'Can an agent make clinical decisions'],
    ['can it send reminders to patients', 'Can it message patients'],
  ],
  finance: [
    ['can it approve payments', 'Can an agent approve payments'],
    ['can I paste client data into it', 'Can I give it client information'],
    ['should it post journal entries?', 'Should it post entries'],
    ['a supplier emailed new bank details', 'What about supplier bank details'],
  ],
  it: [
    ['should I let it push to main', 'Should I let it push'],
    ['what do I put in CLAUDE.md', 'What goes in CLAUDE.md'],
    ['we have no tests', 'What if there are no tests'],
    ['can it read my api keys', 'Can it see my secrets'],
  ],
}
test('the Ask panel finds the right prepared answer, or says it has none', () => {
  const misses = []
  for (const [f, list] of Object.entries(ASKED)) {
    const asks = f === 'core' ? [core.adapt.ask, ...Object.values(eds).map((e) => mergeEdition(core, e).adapt.ask)] : [mergeEdition(core, eds[f]).adapt.ask]
    asks.forEach((a, i) => {
      for (const [said, want] of list) {
        const got = findAnswer(said, a)?.ask.q ?? null
        if (want === null ? got !== null : !got?.startsWith(want)) misses.push(`${f}/${i} "${said}": wanted ${want}, got ${got}`)
      }
    })
  }
  assert.deepEqual(misses, [])
})
