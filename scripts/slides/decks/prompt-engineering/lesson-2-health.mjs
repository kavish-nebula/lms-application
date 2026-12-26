import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('health', general, {
  1: { data: { pasted: 'and 214 pasted comments', result: 'true of any hospital anywhere' } },
  2: { data: { ask: 'summarise these staff comments', questions: ['Who is the summary for?', 'What should I count?', 'What if only a few people wrote in?'] } },
  3: { data: { title: 'Your request', limits: 'length, no names', brief: [
    'Our head of nursing will choose one problem to pay to fix.',
    'Write for the head of nursing, who reads this on a phone.',
    'These are last week’s comments from our end-of-shift form.',
    'Keep it under 150 words, and leave out names.',
    'Give three problems, ranked, with a count for each.',
  ] } },
  4: { data: { ask: 'summarise these staff comments', purpose: ['This goes to our head of nursing,', 'who will choose one problem to pay', 'to fix next quarter.'] } },
  5: { data: {
    first: ['Hits shifts hardest', 'the one to pay for'],
    bare: [['“Leave out names.”', 2], ['And job titles?', 2.12], ['Why?', 2.22]],
    reasoned: [['Nobody can be <b>recognised</b>', 2.45], ['It covers <b>roles and shifts</b> too', 2.8], ['A quote from the only person on the Sunday desk? <b>No</b>', 3.2]],
    point: 3.6,
  } },
  6: { data: {
    source: ['Last week’s 214 staff comments are pasted below, names', 'removed. They come from our outpatient end-of-shift form,', '7 to 13 December.'],
    goal: ['Goal: our head of nursing will choose one problem to pay', 'to fix next quarter. Help them choose well.'],
    reader: ['Write for the head of nursing, who reads this on a phone', 'between meetings, so keep it under 150 words.'],
    format: ['Give the three most common problems, ranked by how many', 'comments mention each. For each one, give the count and', 'one sentence on what it means for staff.'],
    guard: 'a guard against an invented worry',
  } },
})
