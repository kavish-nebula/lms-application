import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('it', general, {
  1: {
    data: {
      act: 'edits code, runs your tests',
    },
  },
  2: {
    data: {
      folder: '$ cd ~/code/relay',
    },
  },
  3: {
    data: {
      what: ['No need to name files', 1],
      asks: [['What does this project do?', 0.35], ['Where are deliveries sent?', 0.62], ['How do the tests run?', 0.82]],
      look: [
        '~ Search "webhook" in web/ and server/',
        '~ Read server/webhooks/send.ts',
        '~ Read server/lib/queue.ts',
        'Deliveries go out once each. A failure',
        'is recorded, and never tried again.',
        'npm test runs all the tests.',
      ],
      reads: 1.1,
      tests: 2.75,
      gain: 2.45,
    },
  },
  4: {
    data: {
      file: '~ Write send.test.ts',
    },
  },
  5: {
    data: {
      file: '~ Write server/webhooks/send.test.ts',
    },
  },
  7: {
    data: {
      diff: [
        'server/webhooks/send.ts                   +18 -1',
        'web/src/pages/Deliveries.tsx              +6 -0',
        'server/db/migrations/0042_deliveries.sql  +2 -0',
        'server/webhooks/backoff.ts                +21 -0',
        '+ if (res.status >= 500) {',
        '+   await queue.add("deliver", { id, attempt })',
      ],
      bad: 2,
      why: ['A migration changed?', 'you never asked for that'],
    },
  },
})
