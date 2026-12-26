import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('health', general, {
  1: {
    data: {
      env: 'STOCK_DB_URL=$STOCK_RO_URL',
      server: 'stock',
    },
  },
  2: {
    data: {
      server: 'stock',
      env: ['STOCK_DB_URL', 'STOCK_RO_URL'],
      cards: [
        ['users', 'Shared by the team', 'in the project folder', 'teal', 0],
        ['check', 'No password in it', 'anyone may read this file', 'green', 1],
        ['lock', 'Filled in for you', 'from your own computer', 'sand', 2],
        ['eye', 'Each person approves', 'before a server is used', 'plum', 4],
      ],
      point: ['The same rule: <b>no logins on sticky notes</b>', 3],
    },
  },
  3: {
    data: {
      service: 'The rota server wants to',
      scopes: [['See your shifts', 1], ['Ask for cover', 1], ['Open staff files', 0]],
      cards: [
        ['users', 'Your own name', 'the history shows who did what', 'green', 2.4],
        ['code', 'Start it with /mcp', 'tokens are kept and refreshed for you', 'slate', 3],
      ],
    },
  },
  4: {
    data: {
      note: 'in a supplier’s message',
      broad: 'it reaches patient records',
    },
  },
  5: {
    data: {
      name: 'delete_shifts',
      about: 'Tidy up old shifts',
      extra: 'Found out when nobody turns up',
    },
  },
  6: {
    data: {
      bad: ['A server found on a list', 'A shared admin login', 'Every tool approved for good'],
      good: ['It can read the stock, nothing else', 'A token with narrow access', 'Permission rules in your host'],
      point: ['A locked door, <b>and no patient records behind it</b>', 3],
    },
  },
  7: {
    data: {
      name: ['stock', 'search_stock'],
      allow: ['stock__search_stock', 'stock__get_item'],
      ask: 'rota__request_cover',
      deny: 'rota__delete_shift',
      cards: ['reading the stock list', 'before a colleague’s phone rings', 'removing a shift'],
      when: { ask: 2, deny: 2.6, start: 3 },
    },
  },
})
