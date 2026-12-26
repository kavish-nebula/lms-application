import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('finance', general, {
  1: {
    data: {
      ask: 'Why doesn’t our bank reconciliation balance?',
      reply: ['I can’t see your books, so I can only guess.', 'Common causes: a late payment, or two digits swapped.'],
      unseen: 'your books',
      still: 'looking up, running checks',
    },
  },
  2: {
    data: {
      tools: [['doc', 'Ledger', 'read, draft entries'], ['search', 'Invoices', 'search and read'], ['folder', 'Spreadsheets', 'read and edit']],
      rules: [['eye', 'What it may read'], ['shield', 'What it may post'], ['doc', 'What gets logged']],
      when: [3.5, 3.7, 3.87],
    },
  },
  3: {
    data: {
      wants: 'open the bank statement',
      runs: 'the file is opened',
    },
  },
  4: {
    data: {
      clue: '“This period is closed”',
      moves: ['Leave the closed month alone', 'Draft the correction in this month', 'Flag it for you'],
      when: [1.05, 1.35, 1.75],
      ring: [['Look around', 'read, search'], ['Do something', 'draft, suggest'], ['See the result', 'balances, output']],
    },
  },
  5: {
    data: {
      title: 'One difference, twice round the loop',
      trace: [
        'Compare the ledger with the bank',
        'DIFFERENCE 90  ledger 48,120, bank 48,210',
        'Search for payments that are 90 out',
        'Read entry 57: typed 650, bank shows 560',
        'Draft a correcting entry of 90',
        'Compare again, with the draft',
        'MATCH  ledger 48,210, bank 48,210',
      ],
      signals: [1.22, 1.42, 1.58, 1.9],
    },
  },
  6: {
    data: {
      fixed: ['Read receipt', 'Pick a category', 'Done'],
      open: ['Look', 'A payment still on its way?', 'Two digits swapped?', 'Something else?'],
    },
  },
})
