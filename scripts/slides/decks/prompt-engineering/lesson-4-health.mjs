import { inField } from './words.mjs'
import general from './lesson-4.mjs'

export default await inField('health', general, {
  1: { data: {
    checks: ['Three problems, ranked by count', 'Each count matches the comments', 'One real quote for each', 'Nobody can be recognised'],
    without: ['clock', 'Without it, gut feel decides', 'and it changes between a long shift and Monday morning.'],
  } },
  2: { data: { busy: ['Busy week', '214 comments'], odd: ['comment', 'Sarcasm', '“Lovely. Another Sunday.”', 3.1], points: [['Names out, and <b>run them after every change</b>', 4]] } },
  4: { head: ['The invented', 'worry is back'], ask: { at: 4, x: 820, y: 310, w: 960 }, data: {
    lines: ['1. Late rota changes: 61', '2. Rooms booked twice: 44', '3. Equipment checks: missed'],
    found: ['0 results for “equipment”', 'in 214 comments'],
    harm: 'Colleagues wrongly suspected',
  } },
  5: { data: {
    check: 'search for each quote yourself',
    found: [['1. Late rota changes: 61', '“Found out on Sunday night I was on Monday.”'], ['2. Rooms booked twice: 44', '“Two clinics in the same room again.”'], ['3. Supplies running out: 29', '“Tried three store rooms before I found gloves.”']],
    gone: 'Left out: equipment. No comment mentions it.',
  } },
  7: { data: { question: 'Which problem makes shifts hardest?', compare: 'how badly are shifts hit?' } },
  8: { data: {
    title: 'Weekly staff comments: test results',
    results: ['Busy week     3 problems, counts match, quotes found', 'Quiet week    lists 2 problems, says it was quiet', 'Sarcasm       “Lovely. Another Sunday.” is a complaint', 'Empty paste   “No comments were provided.”', 'Long comment  quote kept to one sentence'],
    keep: 'a new model or form can change it',
  } },
})
