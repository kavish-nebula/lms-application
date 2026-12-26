import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('finance', general, {
  1: { data: { pasted: 'and 214 pasted cost lines', result: 'any company, any month', matters: 'What is large?' } },
  2: { data: { ask: 'summarise this cost report', questions: ['Who is the summary for?', 'By amount, or by percentage?', 'What if a comment is blank?'] } },
  3: { data: { title: 'Your request', limits: 'length, allowed figures', brief: [
    'Our finance director will pick one area to look into.',
    'Write for the finance director, who reads this on a phone.',
    'This is the November cost report, 41,200 over budget in total.',
    'Under 150 words, using only the figures in the report.',
    'Give three areas, ranked, with the amount over for each.',
  ] } },
  4: { data: { ask: 'summarise this cost report', purpose: ['This goes to our finance director,', 'who will pick one area to look into', 'next month.'] } },
  5: { data: {
    first: ['Furthest over budget', 'the one to look into'],
    bare: [['“Be exact.”', 2], ['How exact?', 2.45], ['Rounded, or not?', 2.7]],
    reasoned: [['The director checks it <b>with the ledger</b>', 3.05], ['So copy figures <b>as the report shows</b>', 3.3], ['Rounding? <b>No</b>', 3.66], ['Its own percentages? <b>No</b>', 3.84]],
    point: 3.95,
  } },
  6: { data: {
    file: 'monthly-summary',
    source: ['The November cost report is pasted below: 214 lines, each', 'with a comment. In total we are 41,200 over budget.'],
    goal: ['Goal: our finance director will pick one area to look', 'into next month. Help them choose well.'],
    reader: ['Write for the finance director, who reads this on a phone', 'and compares it with the ledger: give each figure as the', 'report shows it, in under 150 words.'],
    format: ['Give the three areas furthest over budget, ranked by', 'amount. For each one, give the amount over and one', 'sentence on why, based on the budget holder’s comment.'],
    sourceIs: 'Month and total', target: '“Give the amount”', guard: 'a guard against an invented figure',
  } },
})
