import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('it', general, {
  1: {
    data: {
      apps: ['Chat app', 'Coding agent', 'Support bot'],
      systems: [['merge', 'GitHub', 'code'], ['folder', 'Ticket database', 'support data'], ['doc', 'Drive', 'documents']],
    },
  },
  2: {
    data: {
      systems: 'Six internal systems',
      fix: 'when one system changes',
    },
  },
  3: {
    data: {
      apps: ['Chat app', 'Coding agent', 'Support bot'],
      servers: [['merge', 'GitHub server'], ['folder', 'Ticket server'], ['doc', 'Drive server']],
      gain: ['One fix helps every app', 'in the ticket server'],
    },
  },
  5: {
    data: {
      hosted: ['bell', 'Sentry server'],
      when: { host: 0, seen: null, two: 1, wall: 2.4 },
    },
  },
})
