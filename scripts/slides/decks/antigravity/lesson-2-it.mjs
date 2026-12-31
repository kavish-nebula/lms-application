import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('it', general, {
  1: {
    data: {
      diffs: 2.45,
      quote: 3,
    },
  },
  2: {
    data: {
      plan: [
        '# Goal',
        'Let support leads filter returns by date.',
        '# lib/api/returns.ts',
        '- Accept optional from and to dates',
        '- Change the response to { items, total, filters }',
        '# app/returns/page.tsx',
        '- Add two date inputs above the table',
        '- Add the dayjs package to read dates',
        '# Check',
        '- npm test. Open /returns, pick 3 to 7 March',
      ],
      when: { goal: 1, check: 3, one: 5, two: 6, neither: 7 },
      files: 2,
      one: ['A shared response', 'its shape would change'],
    },
  },
  3: {
    data: {
      first: ['- Change the response to { items, total, filters }', '# keep the shape: two other pages read it'],
      second: ['- Add the dayjs package to parse dates', '# use parseISODate from lib/dates.ts'],
      cards: [
        ['eye', 'Select the line', 'that worries you', 'teal', 1],
        ['comment', 'Say what you want', 'then go to the next line', 'plum', 1.45],
        ['send', 'They go together', 'with your next message', 'sand', 2],
        ['clock', 'It takes seconds now', 'no file has changed yet', 'plum', 3],
      ],
    },
  },
  4: {
    data: {
      notes: ['# keep the response shape', '# use parseISODate instead'],
    },
  },
  5: {
    data: {
      plan: [
        '# lib/api/returns.ts',
        '- Change the response to { items, total, filters }',
        '+ Keep the response shape',
        '# app/returns/page.tsx',
        '- Add the dayjs package to read dates',
        '+ Read dates with our own lib/dates.ts',
        '= Plan updated from 2 comments',
      ],
      when: { signs: 0.5, one: 1, two: 2, again: 3, gain: 4 },
      one: ['The response is the same', 'the two other pages are safe'],
      gain: 'saves a difficult pull request',
    },
  },
  6: {
    data: {
      note: [
        '# Summary',
        'Returns can now be filtered by date.',
        '# What was tested',
        '$ npm test',
        '= 14 passed, 0 failed',
        'Browser: picked 3 to 7 March on /returns',
        '[Screenshot: table shows 41 returns]',
      ],
      when: { sum: 1, tested: 2, ran: 2.4, look: 3, gate: 4, ask: 5 },
    },
  },
  7: {
    data: {
      small: ['A typo in a button label', 'A variable renamed in one file'],
      big: ['How refunds are calculated', 'An API that other pages read'],
    },
  },
})
