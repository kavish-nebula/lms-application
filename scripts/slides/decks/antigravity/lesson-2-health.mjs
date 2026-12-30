import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('health', general, {
  2: {
    data: {
      plan: [
        '# Goal',
        'Let the coordinator see shifts between two dates.',
        '# lib/api/swaps.ts',
        '- Accept optional from and to dates',
        '- Change each swap to open or closed',
        '# app/swaps/page.tsx',
        '- Add two date boxes above the list',
        '- Add the dayjs package to read dates',
        '# Check',
        '- npm test. Open /swaps, pick 3 to 9 March',
      ],
      when: { goal: 1, check: 2, one: 4, two: 6, neither: 7 },
      one: ['Only open or closed?', 'what happens to “waiting”?'],
    },
  },
  3: {
    data: {
      first: ['- Change each swap to open or closed', '# keep "waiting": the rota page reads it'],
      when: { select: 1, second: 1.7, send: 2.4 },
      cards: [
        ['eye', 'Select the line', 'and write what you want', 'teal', 1],
        ['users', 'The rule at this clinic', 'the nurse in charge approves', 'plum', 3],
        ['bell', 'Waiting, shown as closed', 'everybody thinks it is covered', 'rust', 4],
        ['clock', 'It takes seconds now', 'no file has changed yet', 'plum', 5],
      ],
    },
  },
  4: {
    data: {
      notes: ['# keep "waiting for approval"', '# use our own date helper'],
    },
  },
  5: {
    data: {
      plan: [
        '# lib/api/swaps.ts',
        '- Change each swap to open or closed',
        '+ Leave the status of each swap as it is',
        '# app/swaps/page.tsx',
        '- Add the dayjs package to read dates',
        '+ Read dates with our own lib/dates.ts',
        '= Plan updated from 2 comments',
      ],
      one: ['Waiting still shows', 'staff can trust the rota page'],
      gain: 'saves a problem at the weekend',
    },
  },
  6: {
    data: {
      note: [
        '# Summary',
        'Open shifts can now be filtered by date.',
        '# What was tested',
        '$ npm test',
        '= 10 passed, 0 failed',
        'Browser: picked 3 to 9 March on /swaps',
        '[Screenshot: list shows 6 open shifts]',
      ],
      look: 'look at the screenshots',
      first: ['The summary', 'what was done, what is open'],
    },
  },
  7: {
    data: {
      small: ['Spelling on the Offer shift button', 'A larger page heading'],
      big: ['Who can approve a swap', 'Data that the rota page reads'],
    },
  },
})
