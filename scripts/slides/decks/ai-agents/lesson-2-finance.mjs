import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('finance', general, {
  1: {
    data: {
      pile: [['gear', 'The harness', 'its rules, its tools'], ['star', 'Standing instructions', 'your lasting rules'], ['chat', 'Your messages', 'the brief, corrections'], ['folder', 'Files it reads', 'statements, invoices'], ['search', 'Results it gets', 'searches, exports']],
    },
  },
  3: {
    data: {
      rule: '“Never change a closed month”',
    },
  },
  4: {
    data: {
      before: ['Your brief, word for word', '“Never change a closed month”', '12 statements read in full', '3 failed attempts, in detail'],
      after: ['Finding the difference', 'Important balances', 'The rule about closed months'],
      lasting: ['A rule about closed months', 'should never be only in the chat.'],
    },
  },
  6: {
    data: {
      where: 'Where things are: ledger, statements',
      paste: ['Paste the whole year’s ledger', 'details go where they should not'],
      extra: ['A second benefit', 'fewer client and payroll details'],
      when: { task: 3.05, rules: 3.33, sub: 3.72, own: 4.4, back: 4.8 },
    },
  },
  7: {
    data: {
      lines: [
        ['# How to check your work', 0],
        ['- Every difference from the bank must be explained.', 0],
        ['# Decisions we have made', 1],
        ['- Show differences as ledger minus bank.', 1],
        ['- Corrections are new entries, never deletions.', 1],
        ['# Traps', 2],
        ['- Closed months are final. Never change them.', 2],
        ['- Suppliers marked TEST are not real. Leave them out.', 2],
      ],
      out: ['No account list', 'it can look that up'],
    },
  },
})
