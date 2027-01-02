import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('health', general, {
  1: {
    data: {
      ask: 'Why are some patients missing from our follow-up list?',
      reply: ['I can’t see your system, so I can only guess.', 'Common causes: a filter, or dates stored as text.'],
      unseen: 'your appointment system',
      still: 'looking up, doing every check',
    },
  },
  2: {
    data: {
      tools: [['calendar', 'Appointments', 'read, draft changes'], ['mail', 'Letters', 'draft only'], ['doc', 'Documents', 'search and read']],
      rules: [['folder', 'What it may open'], ['shield', 'What it may change'], ['doc', 'What gets logged']],
      when: [3.56, 3.72, 3.88],
    },
  },
  3: {
    data: {
      wants: 'open the clinic list',
      runs: 'the list is opened',
    },
  },
  4: {
    data: {
      clue: '“Open on another screen”',
      moves: ['Wait, then try again', 'Or open it without changing it', 'Tell you it is in use'],
      when: [1.05, 1.35, 1.7],
      ring: [['Look around', 'read, search'], ['Do something', 'draft, suggest'], ['See the result', 'counts, results']],
    },
  },
  5: {
    data: {
      title: 'One wrong count, two rounds of the loop',
      trace: [
        'Compare the list with the system',
        'MISMATCH  list 186 patients, system 187',
        'Search the list for dates it cannot read',
        'Read row 57: the date is typed as text',
        'Edit row 57: store it as a date',
        'Compare the two again',
        'MATCH  list 187 patients, system 187',
      ],
      signals: [1.22, 1.42, 1.6, 1.9],
    },
  },
  6: {
    data: {
      fixed: ['Read the email', 'Pick the tray', 'Done'],
      open: ['Look', 'A wrong address?', 'A rule that skips them?', 'Something else?'],
    },
  },
})
