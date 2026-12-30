import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('health', general, {
  2: {
    data: {
      ask: '> /plan warn when a swap leaves too little rest',
      plan: [
        '1. Add a helper: the hours between two shifts',
        '2. Refuse a swap that leaves under 12 hours',
        '3. Show a message on the page',
        '4. Test the helper, and saving a swap',
      ],
      lit: [1, 2],
      notes: [
        ['users', 'Is that how your clinic works?', 'at six in the morning, with one person off sick', 'rust', 4],
        ['eye', 'Find it in the plan', 'before any code: warn, do not refuse', 'teal', 5],
      ],
    },
  },
  3: {
    data: {
      lines: [
        ['# Commands', 0],
        ['- All tests: npm test', 0],
        ['- Typecheck: npm run typecheck', 0],
        ['# Decisions this clinic has made', 1],
        ['- At least 12 hours between shifts is our rule', 1],
        ['- The page warns. It never blocks a swap', 1],
        ['# Gotchas', 2],
        ['- A night shift ends on the next day', 2],
        ['- rota/published/ is out: never edit it', 2],
      ],
      when: [1, 2, 3],
      cards: [
        ['users', 'Like a note', 'for a new bank nurse', 'teal', 0],
        ['cross', 'Not everything', 'only what they cannot guess', 'rust', 0.55],
        ['clock', 'Keep it short', 'Claude reads it for every job', 'plum', 4],
      ],
    },
  },
  4: {
    ask: { at: 3.5, x: 880, y: 315, w: 900 },
    data: {
      ask: '> warn about too little rest',
      did: ['~ Write server/lib/rest.ts', '~ Edit server/routes/swaps.ts', '~ Edit web/src/pages/Swap.tsx'],
      done: 'Done. It now warns.',
    },
  },
  5: {
    data: {
      ask: [
        '> warn when a swap leaves less than 12 hours of rest.',
        '> write a failing test first: a night ending at 08:00,',
        '> then a late at 13:00. make it pass, show the output.',
      ],
      askAt: [0, 1, 1.3],
      when: [1.6, 2.1, 2.35, 2.65],
      test: 'a night, then a late',
      fix: ['Claude reads the error and fixes it first', 3],
      more: null,
    },
  },
  7: {
    data: {
      to: 'Rewind to: "colour each kind of shift"',
      try: 'try coloured shifts, go back if they are hard to read',
    },
  },
})
