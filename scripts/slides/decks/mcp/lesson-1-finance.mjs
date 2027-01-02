import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('finance', general, {
  1: {
    data: {
      apps: ['Chat app', 'Claude Code', 'Report helper'],
      systems: [
        ['doc', 'Expenses', 'claims, receipts'],
        ['folder', 'Ledger', 'entries, invoices'],
        ['cert', 'Purchase orders', 'what was agreed'],
      ],
    },
  },
  2: {
    data: {
      systems: 'Six finance systems, from ledger to expenses',
      fix: 'and who explains it to a reviewer?',
    },
  },
  3: {
    data: {
      apps: ['Chat app', 'Claude Code', 'Report helper'],
      servers: [['doc', 'Expenses server'], ['folder', 'Invoices server'], ['cert', 'Orders server']],
      gain: ['One server to check', 'not one in every app'],
      when: 5,
    },
  },
  5: {
    data: {
      local: ['folder', 'Reports server'],
      hosted: ['doc', 'Expenses server'],
    },
  },
  6: {
    data: {
      myth: '“Now it is an accountant”',
      does: 'reads the ledger',
      result: 'overdue',
      cards: [
        ['users', 'Pay, query or hold?', 'you decide', 'teal', 3],
        ['bell', 'Too long, or unclear?', 'the AI has to guess', 'rust', 4],
        ['shield', 'What helps', 'clear text, good limits', 'plum', 5, true],
      ],
    },
  },
})
