import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('finance', general, {
  1: {
    data: {
      env: 'LEDGER_DB_URL=$LEDGER_RO_URL',
      server: 'invoices',
    },
  },
  2: {
    data: {
      server: 'invoices',
      env: ['LEDGER_DB_URL', 'LEDGER_RO_URL'],
      cards: [
        ['users', 'Shared by the team', 'in the project folder', 'teal', 0],
        ['check', 'No password in it', 'many people can read this file', 'green', 1],
        ['lock', 'A placeholder', 'your own computer fills it in', 'sand', 2],
        ['eye', 'Each person approves', 'before a server is used', 'plum', 4],
      ],
      point: ['The ledger password <b>is never in the shared folder</b>', 3],
    },
  },
  3: {
    data: {
      service: 'The expenses server wants to',
      scopes: [['Read claims', 1], ['Approve claims', 0], ['Change bank details', 0]],
      when: { token: 1, you: 2, grant: 0.8 },
      cards: [
        ['users', 'One prepares, another approves', 'each under their own name', 'green', 3],
        ['code', 'Start it with /mcp', 'Claude Code keeps the tokens for you', 'slate', 4],
      ],
    },
  },
  4: {
    data: {
      note: 'in a note on an invoice',
      broad: 'money can leave',
    },
  },
  5: {
    data: {
      name: 'void_invoices',
      about: 'Tidy up old invoices',
      extra: 'You find out when a supplier waits',
    },
  },
  6: {
    data: {
      bad: ['A server found on a list', 'One shared ledger admin', 'Every tool allowed for ever'],
      good: ['A read-only ledger account', 'A token that opens little', 'Permission rules in the app'],
      point: ['Like a payment limit <b>in the bank’s own system</b>', 4],
    },
  },
  7: {
    data: {
      name: ['invoices', 'search_invoices'],
      allow: ['invoices__search_invoices', 'invoices__get_invoice'],
      ask: 'expenses__send_query',
      deny: 'expenses__approve_claim',
      cards: ['reading an invoice', 'before it writes to a colleague', 'approving a claim'],
      when: { ask: 2, deny: 2.6, start: 3 },
    },
  },
})
