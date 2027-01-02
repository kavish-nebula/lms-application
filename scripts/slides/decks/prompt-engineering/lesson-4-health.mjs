import { inField } from './words.mjs'
import general from './lesson-4.mjs'

export default await inField('health', general, {
  1: { data: {
    checks: ['Three problems, in order', 'Every count is correct', 'One real quote for each', 'Nobody can be recognised'],
    without: ['clock', 'Without a list, you use your feeling', 'and it can change between a long shift and Monday morning.'],
  } },
  2: { data: { busy: ['Busy week', '214 comments'], odd: ['comment', 'Sarcasm', '“Lovely. Another Sunday.”', 3.1], points: [['No names, and <b>run every test after every change</b>', 4]] } },
  4: { head: ['The made-up', 'problem is back'], ask: { at: 4, x: 820, y: 310, w: 960 }, data: {
    lines: ['1. Late rota changes: 61', '2. Rooms booked twice: 44', '3. Equipment checks: missed'],
    found: ['0 results for “equipment”', 'in 214 comments'],
    harm: 'People suspect colleagues',
  } },
  5: { data: {
    check: 'search for each quote',
    found: [['1. Late rota changes: 61', '“Found out on Sunday night I was on Monday.”'], ['2. Rooms booked twice: 44', '“Two clinics in the same room again.”'], ['3. Supplies running out: 29', '“Tried three store rooms before I found gloves.”']],
    gone: 'Left out: equipment. No comment mentions it.',
  } },
  7: { data: { question: 'Which problem makes shifts hardest?', compare: 'how badly are shifts hit?' } },
  8: { data: {
    title: 'Weekly staff comments: test results',
    results: ['Busy week     3 problems, counts match, quotes found', 'Quiet week    lists 2 problems, says it was quiet', 'Sarcasm       “Lovely. Another Sunday.” is a complaint', 'Empty page    “No comments were provided.”', 'Long comment  quote kept to one sentence'],
    keep: 'a new AI version can change the answers',
  } },
})
