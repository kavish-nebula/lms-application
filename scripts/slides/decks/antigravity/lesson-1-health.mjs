import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('health', general, {
  3: {
    data: {
      title: 'Shift swaps: new conversation',
      ask: [
        '> Add a date filter to the Swaps page.',
        '> Do not change who approves.',
        '> Done when 3 to 9 March matches the rota.',
      ],
      reads: ['~ Reading app/swaps/page.tsx'],
      project: 'which folder, and what it may do',
    },
  },
  4: {
    data: {
      jobs: ['Larger buttons', 'The shifts file', 'Calendar package'],
      away: ['You are on the ward', 'three agents keep working'],
    },
  },
  5: {
    data: {
      jobs: ['makes the buttons larger', 'renames the shifts file', 'updates the calendar package'],
    },
  },
})
