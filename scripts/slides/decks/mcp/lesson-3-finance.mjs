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
        ['check', 'No password in it', 'anyone may read this file', 'green', 1],
        ['lock', 'Filled in for you', 'from your own computer', 'sand', 2],
        ['eye', 'Each person approves', 'before a server is used', 'plum', 4],
      ],
      point: ['The way into the ledger <b>stays out of the folder</b>', 3],
    },
  },
  3: {
    data: {
      service: 'The expenses server wants to',
      scopes: [['Read claims', 1], ['Approve claims', 0], ['Change bank details', 0]],
      when: { token: 1, you: 2, grant: 0.8 },
      cards: [
        ['users', 'One prepares, another approves', 'each under their own name', 'green', 3],
        ['code', 'Start it with /mcp', 'tokens are kept and refreshed for you', 'slate', 4],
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
      extra: 'Found out when a supplier is still waiting',
    },
  },
  6: {
    data: {
      bad: ['A server found on a list', 'The shared ledger admin', 'Every tool approved for good'],
      good: ['A ledger account that can only read', 'A token with narrow access', 'Permission rules in your host'],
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
