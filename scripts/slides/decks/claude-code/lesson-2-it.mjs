import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('it', general, {
  1: {
    data: {
      commit: 3.75,
      typo: 4,
      big: 5,
      ask: 'then a pull request',
    },
  },
  2: {
    data: {
      ask: '> /plan retry failed webhook deliveries',
      plan: [
        '1. Add a helper: how long to wait each time',
        '2. Requeue a failed delivery, up to five times',
        '3. Show the attempts on the deliveries page',
        '4. Tests for the helper and the worker',
      ],
    },
  },
  3: {
    data: {
      lines: [
        ['# Commands', 0],
        ['- All tests: npm test', 0],
        ['- Typecheck: npm run typecheck', 0],
        ['# Conventions', 1],
        ['- API errors use httpError(), never raw strings', 1],
        ['- Background work goes through queue.ts', 1],
        ['# Gotchas', 2],
        ['- Integration tests need DATABASE_URL', 2],
        ['- server/db/migrations/: never edit it', 2],
      ],
      when: [1.15, 1.75, 1.45],
      cards: [
        ['clock', 'Keep it short', 'Claude reads it for every job', 'teal', 0],
        ['cross', 'Leave out the rest', 'Claude can see the folders itself', 'rust', 2],
        ['spark', '/init writes it', 'you make it shorter', 'plum', 3],
      ],
    },
  },
  4: {
    data: {
      ask: '> retry failed deliveries',
      did: ['~ Edit server/webhooks/send.ts', '~ Write webhooks/backoff.ts', '~ Edit pages/Deliveries.tsx'],
      done: 'Done. Failures are retried.',
    },
  },
  5: {
    data: {
      ask: [
        '> retry failed webhook deliveries.',
        '> write a failing test first: a 503, then a 200, must',
        '> end as delivered. make it pass, show the output.',
      ],
      test: 'a 503, then a 200',
    },
  },
  7: {
    data: {
      to: 'Rewind to: "send deliveries in batches of ten"',
      try: 'one prompt back if it goes badly',
    },
  },
})
