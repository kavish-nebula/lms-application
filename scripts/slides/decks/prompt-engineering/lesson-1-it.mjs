import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('it', general, {
  1: { data: { from: ['doc', 'A week of bug reports'], reader: 'for the head of engineering' } },
  2: { data: { start: '“The nightly build …”', next: ['passed', 'failed', 'sang'] } },
  4: { data: { ideas: ['Rank the week’s bug reports', 'Fix and release bugs, unchecked', 'Predict which customers will leave'] } },
  5: { head: ['Code counts,', 'a person decides'], data: { exact: ['Code', 'counts every report'], tool: 'Code takes over the counting.' } },
  6: { data: {
    goesIn: [['chat', 'The words'], ['calendar', 'The date'], ['code', 'The version']],
    staysOut: [['mail', 'Customer’s email', 4.15], ['lock', 'Passwords', 4.5], ['unlock', 'Secret keys', 4.62]],
  } },
  7: { data: { page: [
    'Weekly bug report summary',
    'the product team, every Monday',
    'reading 214 reports takes all morning',
    'one week of reports, secrets removed',
    'the top three problems, with counts and quotes',
    'head of engineering picks one problem to staff',
    'every count matches the tracker',
    'close a report, or change any code',
  ] } },
})
