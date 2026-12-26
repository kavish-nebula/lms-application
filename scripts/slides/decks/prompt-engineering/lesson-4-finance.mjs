import { inField } from './words.mjs'
import general from './lesson-4.mjs'

export default await inField('finance', general, {
  1: { data: {
    checks: ['Three areas, ranked by amount', 'Every figure agrees with the report', 'A line number and comment for each', 'Under 150 words'],
    without: ['check', 'Like a reconciliation', 'It agrees or it does not, and gut feel stops deciding.'],
  } },
  2: { data: { busy: ['Busy month', '214 lines'], quiet: 'Quiet month', odd: ['doc', 'Credits', '(1,200) is a minus', 3.1], points: [['Save them, and <b>run them after every change</b>', 4]] } },
  3: { data: { tests: ['Busy month', 'Quiet month', 'Credits', 'Empty paste'] } },
  4: { head: ['The invented', 'figure is back'], ask: { at: 4, x: 820, y: 310, w: 960 }, data: {
    test: 'Test: busy month',
    lines: ['1. Agency staff: 18,400 over', '2. Freight: 11,250 over', '3. Travel: 12 percent over'],
    found: ['Line 2: 400 under', 'budget 8,000, actual 7,600'],
    harm: 'Asked to explain nothing',
  } },
  5: { data: {
    test: 'Test: busy month, after the change', second: '2. Ask for lines and quotes', check: 'agree each figure to the report',
    found: [['1. Agency staff: 18,400 over (lines 1, 17 and 52)', '“Two posts still empty.”'], ['2. Freight: 11,250 over (line 88)', '“Three rush deliveries after the late order.”'], ['3. Software: 6,900 over (line 214)', '“Renewal for 40 users, not 25.”']],
    gone: 'Left out: travel. Line 2 shows it 400 under budget.',
  } },
  6: { data: { generic: 'any company, any month', madeUp: ['Made-up figures', 'not in the report', 'Line number, quote, or “not there”'] } },
  7: { data: { question: 'Which overspend needs attention first?', list: 'the lines behind each overspend', compare: 'the amounts and the reasons' } },
  8: { data: {
    title: 'Monthly cost summary: test results',
    results: ['Busy month    3 areas, all figures agree, lines correct', 'Quiet month   lists 2 areas, says the rest is small', 'Credits       (1,200) read as a minus', 'Empty paste   “No report was provided.”', 'Long comment  quote kept to one sentence'],
    keep: 'a new model or layout can change it',
  } },
})
