import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('it', general, {
  1: {
    data: {
      env: 'TICKETS_DB_URL=$TICKETS_RO_URL',
      server: 'tickets',
    },
  },
  2: {
    data: {
      server: 'tickets',
      env: ['TICKETS_DB_URL', 'TICKETS_RO_URL'],
      cards: [
        ['merge', 'Shared by the team', 'through version control', 'teal', 0],
        ['check', 'No secret in it', 'anyone may read this file', 'green', 1],
        ['lock', 'Filled in for you', 'from your own environment', 'sand', 2],
        ['eye', 'Each person approves', 'before a server is used', 'plum', 3],
      ],
      point: ['The address <b>never lands in the repository</b>', 2.6],
    },
  },
  3: {
    data: {
      service: 'The tracker wants to',
      scopes: [['Read issues', 1], ['Create issues', 1], ['Manage the workspace', 0]],
      when: { token: 0.75, you: 1, grant: 3 },
      cards: [
        ['users', 'Your own permissions', 'not a shared admin key', 'green', 1.4],
        ['code', 'Start it with /mcp', 'tokens are kept and refreshed for you', 'slate', 2],
      ],
    },
  },
  4: {
    data: {
      note: 'orders inside a ticket',
    },
  },
  6: {
    data: {
      good: ['A read-only database role', 'A token with narrow scopes', 'Permission rules in your host'],
    },
  },
  7: {
    data: {
      name: ['tickets', 'search_tickets'],
      allow: ['tickets__search_tickets', 'tickets__get_ticket'],
      ask: 'tracker__create_issue',
      deny: 'tracker__delete_issue',
      cards: ['reading a ticket', 'before it opens an issue', 'removing an issue'],
      start: 'Start read-only',
    },
  },
})
