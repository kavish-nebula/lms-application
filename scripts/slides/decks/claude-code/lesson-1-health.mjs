import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('health', general, {
  2: {
    data: {
      folder: '$ cd ~/code/shift-swap',
      go: 1,
      cards: [
        ['bolt', 'One line installs it', 'ask your IT team first', 'teal', 0.4],
        ['folder', 'Its workspace', 'what it can see and change', 'plum', 2],
        ['lock', 'Not a shared drive', 'with patient documents', 'rust', 3],
      ],
      never: true,
    },
  },
  3: {
    data: {
      asks: [['What does this page do?', 2.1], ['Where is a swap handled?', 2.42], ['How do the tests run?', 2.72]],
      look: [
        '~ Search "swap" in web/ and server/',
        '~ Read web/src/pages/Swap.tsx',
        '~ Read server/routes/swaps.ts',
        'Two people agree a swap, and it is saved.',
        'Nothing looks at the shifts around it.',
        'npm test runs all the tests.',
      ],
      reads: 2.5,
      tests: 3,
      gain: 4.2,
    },
  },
  4: {
    data: {
      file: '~ Write rest.test.ts',
    },
  },
  5: {
    data: {
      file: '~ Write server/lib/rest.test.ts',
      lit: { command: 3, always: 2, no: 4 },
      cards: [
        ['bell', 'An endless alarm', 'gets silenced without a look', 'rust', 0],
        ['check', 'From now on', 'for safe, repeated commands', 'plum', 2],
        ['eye', 'Read the command', 'before you answer, every time', 'teal', 3],
        ['chat', 'No is not a dead end', 'say what you want instead', 'sand', 4],
      ],
    },
  },
  7: {
    data: {
      diff: [
        'web/src/pages/Swap.tsx         +6 -0',
        'server/routes/swaps.ts         +12 -1',
        'server/lib/rest.ts             +26 -0',
        'rota/published/week-32.json    +2 -2',
        '+ const rest = restBefore(person, newShift)',
        '+ if (rest < 12) warnings.push(shortRest(…))',
      ],
      why: ['A published rota?', 'you never asked for that'],
    },
  },
})
