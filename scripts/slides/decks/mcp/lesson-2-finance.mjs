import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('finance', general, {
  1: {
    data: {
      server: 'Invoices server',
      offers: ['Tool: search invoices', 'Resource: cost codes', 'Prompt: overdue review'],
    },
  },
  2: {
    data: {
      lines: [
        '{ "name": "search_invoices",',
        '  "description": "Search supplier invoices.',
        '     Find invoices unpaid or overdue. Read-only.',
        '     At most 25, oldest first, with the count',
        '     and total of all that match.",',
        '  "inputSchema": {',
        '     "status": unpaid, overdue, paid or any',
        '     "query":  words in the supplier name },',
        '  "annotations": { "readOnlyHint": true } }',
      ],
      lit: [[1, 4], [5, 7]],
      about: ['eye', 'The description', 'what, when, and the limits', 'teal', 2],
      input: ['search', '25 rows at most', 'but the total covers them all', 'sand', 3],
    },
  },
  3: {
    data: {
      tool: 'search_invoices',
      args: '"status": "overdue"',
    },
  },
  4: {
    data: {
      said: '> The printer one',
      call: ['~ get_invoice', '    id: "the printer one"'],
      none: 'No invoice has that id',
      fix: 'and what will it tell you?',
    },
  },
  5: {
    data: {
      lines: [
        '  "text": "No invoice ‘the printer one’.',
        '     Ids look like INV-4471.',
        '     To find invoices by supplier,',
        '     use search_invoices with query.",',
      ],
      next: ['Think of someone new:', 'say what to try instead'],
    },
  },
  7: {
    data: {
      ask: 'Summarise this month’s unpaid invoices.',
      call: 'invoices: search_invoices',
      from: 'The invoices server asks',
      question: 'Which company?',
      found: '38 unpaid invoices for the north company, total 17,200.',
      why: 'Two companies, one wrong total',
      when: { form: 2, old: 3 },
    },
  },
})
