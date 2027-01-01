import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('finance', general, {
  2: {
    data: {
      ask: '> /plan add a Download CSV button',
      plan: [
        '1. Add an export with the same filters',
        '2. Add a helper that writes the rows as CSV',
        '3. Add a button that downloads the list',
        '4. Test the helper and the export',
      ],
      starts: 1,
      choose: 2,
      lit: [3, 4],
      notes: [
        ['search', 'No test compares a total', 'read a plan like a reviewer', 'rust', 4],
        ['eye', 'Find it in the plan', 'add: the file must match the page', 'teal', 5],
      ],
    },
  },
  3: {
    data: {
      lines: [
        ['# Commands', 0],
        ['- All tests: npm test', 0],
        ['- Typecheck: npm run typecheck', 0],
        ['# Conventions', 1],
        ['- Amounts are in hundredths: 125000 is 1,250.00', 1],
        ['- Show them with formatAmount()', 1],
        ['# Gotchas', 2],
        ['- A credit note is stored as a positive amount', 2],
        ['- data/closed/ is closed months: never edit it', 3],
      ],
      when: [1, 2, 3, 4],
      cards: [
        ['users', 'Handover notes', 'for a new accountant', 'teal', 0],
        ['cross', 'Not everything', 'only what they cannot guess', 'rust', 0.55],
        ['clock', 'Keep it short', 'Claude reads it for every job', 'plum', 5],
      ],
    },
  },
  4: {
    ask: { at: 3.5, x: 880, y: 315, w: 900 },
    data: {
      ask: '> add a Download CSV button',
      did: ['~ Write server/lib/toCsv.ts', '~ Write server/routes/export.ts', '~ Edit web/src/pages/Invoices.tsx'],
      done: 'Done. The button is there.',
      note: ['It looks tidy', 'would you sign it only for that?'],
    },
  },
  5: {
    data: {
      ask: [
        '> add a Download CSV button to the invoices page.',
        '> write a failing test first: the rows in the file must',
        '> add up to the page total. make it pass, show the output.',
      ],
      askAt: [0, 1, 1.5],
      when: [2.3, 3.1, 3.35, 3.65],
      test: 'two totals, the same',
      fix: ['Claude finds the reason and fixes it first', 4],
      more: null,
    },
  },
  7: {
    data: {
      to: 'Rewind to: "group the invoices by customer"',
      try: 'try it, go back if nobody can find anything',
    },
  },
})
