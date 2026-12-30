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
        ['check', 'No password in it', 'many people can read this file', 'green', 1],
        ['lock', 'A placeholder', 'your environment fills it in', 'sand', 2],
        ['eye', 'Each person approves', 'before a server is used', 'plum', 3],
      ],
      point: ['The password <b>is never in the repository</b>', 2.6],
    },
  },
  3: {
    data: {
      service: 'The tracker wants to',
      scopes: [['Read issues', 1], ['Create issues', 1], ['Manage the workspace', 0]],
      when: { token: 0.75, you: 1, grant: 3 },
      cards: [
        ['users', 'It acts as you', 'not a shared admin key', 'green', 1.4],
        ['code', 'Start it with /mcp', 'Claude Code keeps the tokens for you', 'slate', 2],
      ],
    },
  },
  4: {
    data: {
      note: 'instructions inside a ticket',
    },
  },
  6: {
    data: {
      good: ['A read-only database role', 'A token that opens little', 'Permission rules in the app'],
    },
  },
  7: {
    data: {
      name: ['tickets', 'search_tickets'],
      allow: ['tickets__search_tickets', 'tickets__get_ticket'],
      ask: 'tracker__create_issue',
      deny: 'tracker__delete_issue',
      cards: ['reading a ticket', 'before it creates an issue', 'removing an issue'],
      start: 'Start read-only',
    },
  },
})
