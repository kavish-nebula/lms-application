import { inField } from './words.mjs'
import general from './lesson-4.mjs'

export default await inField('it', general, {
  1: { data: { without: ['code', 'Like assertions in code tests', 'A few lines of code can check some. You check the rest.'] } },
  2: { data: { busy: ['Busy week', '214 reports'], odd: ['comment', 'Sarcasm', '“Great, if you hate data.”', 2.6], empty: 'Empty export', points: [['Save them <b>next to the prompt</b>', 3], ['A very small <b>regression suite</b>', 4]] } },
  3: { data: { tests: ['Busy week', 'Quiet week', 'Sarcasm', 'Empty export'] } },
  4: { head: ['The made-up', 'bug is back'], ask: { at: 4, x: 820, y: 310, w: 960 }, data: {
    lines: ['1. Export drops the last row: 61', '2. Login loops after a reset: 44', '3. Memory leak: many users'],
    found: ['0 results for “memory”', 'in 214 bug reports'],
    harm: 'An engineer wastes time',
  } },
  5: { data: {
    found: [['1. CSV export drops the last row: 61', '“Exported 200 rows, got 199. No error.”'], ['2. Login loops after a password reset: 44', '“Reset my password, now login just loops.”'], ['3. Search fails on big projects: 29', '“Search on a big project spins 50 s, then fails.”']],
    gone: 'Left out: memory leak. No report mentions it.',
  } },
  7: { data: { question: 'Which bug hurts users most?', compare: 'how badly are users hit?' } },
  8: { data: {
    title: 'tests/weekly-bugs',
    results: ['busy-week      3 problems, counts match, quotes found', 'quiet-week     lists 2 problems, says it was quiet', 'sarcasm        “Great, if you hate data.” read as a bug', 'empty-export   “No bug reports were provided.”', 'stack-trace    900 lines, quote kept to one line'],
    go: 'Start using it', keep: 'a new AI version can change the answers',
  } },
})
