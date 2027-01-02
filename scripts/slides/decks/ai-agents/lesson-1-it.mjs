import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('it', general, {
  1: {
    data: {
      ask: 'Why is the invoice date test failing in our repo?',
      reply: ['I can’t see your repository, so I can only guess.', 'Common causes: a time zone, or a locale setting.'],
      unseen: 'your repository',
      still: 'copying files, doing every check',
    },
  },
  2: {
    data: {
      tools: [['folder', 'Files', 'read and edit'], ['code', 'Shell', 'run commands'], ['globe', 'Web', 'search and open']],
    },
  },
  3: {
    data: {
      wants: 'run the test file',
      runs: 'as a shell command',
      truth: ['See it in the Claude API', 'The reply asks for a tool. Your code returns the result.'],
    },
  },
  4: {
    data: {
      clue: '“The test failed”',
      moves: ['Find the function in the error', 'Open that file and edit it', 'Run the test again'],
      when: [1.1, 1.4, 1.75],
      ring: [['Gather context', 'read, search'], ['Take action', 'edit, run'], ['Verify results', 'tests, output']],
      ringAt: [2.5, 2.68, 2.84],
    },
  },
  5: {
    data: {
      title: 'One bug, two rounds of the loop',
      trace: [
        'Run npm test -- invoice-date',
        'FAIL  expected 14/03/2027, got 03/14/2027',
        'Search "formatDate" in src/',
        'Read src/dates.ts',
        'Edit src/dates.ts (1 line)',
        'Run npm test -- invoice-date',
        'PASS  the due date is 14/03/2027',
      ],
      signals: [1.28, 1.44, 1.54, 1.86],
    },
  },
  6: {
    data: {
      open: ['Look', 'A missing package?', 'A bad merge?', 'Something else?'],
    },
  },
})
