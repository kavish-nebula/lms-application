import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('finance', general, {
  2: {
    data: {
      plan: [
        '# Goal',
        'Let the team see claims between two dates.',
        '# lib/api/claims.ts',
        '- Accept optional from and to dates',
        '- Change approvedBy from a list to one name',
        '# app/claims/page.tsx',
        '- Add two date boxes above the table',
        '- Add the dayjs package to read dates',
        '# Check',
        '- npm test. Open /claims, check the March total',
      ],
      one: ['Only one approver’s name', 'there used to be a list'],
    },
  },
  3: {
    data: {
      first: ['- Change approvedBy from a list to one name', '# keep the list: over 1,000 needs two approvers'],
      when: { select: 1, second: 1.7, send: 2.4 },
      cards: [
        ['eye', 'Select the line', 'and write what you want', 'teal', 1],
        ['users', 'This company’s rule', 'over 1,000: two approvers', 'plum', 3],
        ['bell', 'Keep only one name', 'and nobody can show the second', 'rust', 4],
        ['clock', 'It takes seconds now', 'no file has changed yet', 'plum', 5],
      ],
    },
  },
  4: {
    data: {
      notes: ['# keep the list of approvers', '# use our own date helper'],
    },
  },
  5: {
    data: {
      plan: [
        '# lib/api/claims.ts',
        '- Change approvedBy from a list to one name',
        '+ Leave approvals and amounts as they are',
        '# app/claims/page.tsx',
        '- Add the dayjs package to read dates',
        '+ Read dates with our own lib/dates.ts',
        '= Plan updated from 2 comments',
      ],
      one: ['Every approver is kept', 'the two-person rule still works'],
      gain: 'saves an afternoon of explaining',
    },
  },
  6: {
    data: {
      note: [
        '# Summary',
        'Claims can now be filtered by date.',
        '# What was tested',
        '$ npm test',
        '= 20 passed, 0 failed',
        'Browser: picked 1 to 31 March on /claims',
        '[Screenshot: 41 claims, total 17,890]',
      ],
      look: 'the screenshots, and the total',
      first: ['Supporting documents', 'read the summary first'],
    },
  },
  7: {
    data: {
      small: ['Spelling on the Submit button', 'A larger page heading'],
      big: ['How a claim is added up', 'Who can approve a claim'],
    },
  },
})
