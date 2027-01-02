import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('it', general, {
  1: { data: { pasted: 'and 214 pasted bug reports', result: 'could be any product', matters: 'Crash, or typo?' } },
  2: { data: { who: 'An engineer, first morning', ask: 'summarise these bug reports', questions: ['Who is the summary for?', 'Should I count duplicates?', 'What if there are no steps?'] } },
  3: { data: { title: 'Your request', brief: [
    'Our head of engineering will put two engineers on one problem.',
    'Write for the head of engineering, who reads this on a phone.',
    'These are last week’s bug reports, the first since release 4.2.',
    'Keep it under 150 words.',
    'Give three problems, ranked, with a count for each.',
  ] } },
  4: { data: { ask: 'summarise these bug reports', purpose: ['For our head of engineering, who', 'will put two engineers on one', 'problem next quarter.'] } },
  5: { data: {
    first: ['Hurts users most', 'this one gets two engineers'],
    bare: [['“Return JSON.”', 2], ['In a code block?', 2.5], ['And if the list is empty?', 2.75]],
    reasoned: [['A <b>script</b> parses the reply', 3.05], ['So return <b>only the JSON</b>', 3.35], ['An <b>empty list</b> is JSON too', 4.15], ['A friendly greeting first? <b>No</b>', 4.45]],
    point: 4.05,
  } },
  6: { data: {
    file: 'weekly-bugs.txt',
    source: ['Last week’s 214 bug reports are pasted below. They come', 'from our issue tracker, 7 to 13 December, the first full', 'week after release 4.2 of our web app.'],
    goal: ['Goal: our head of engineering will put two engineers on', 'one problem next quarter. Help them choose well.'],
    reader: ['Write for the head of engineering, who reads this on a', 'phone between meetings, so keep it under 150 words.'],
    format: ['Give the three most common problems, ranked by how many', 'reports mention each. For each one, give the count and', 'one sentence on what users experience.'],
    sourceIs: 'Source, release, dates', guard: 'a way to stop made-up bugs',
  } },
})
