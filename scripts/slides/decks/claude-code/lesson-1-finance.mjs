import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('finance', general, {
  2: {
    data: {
      folder: '$ cd ~/code/invoicer',
      go: 1,
      cards: [
        ['bolt', 'One line installs it', 'ask your IT team first', 'teal', 0.4],
        ['folder', 'Its workspace', 'what it can see and change', 'plum', 2],
        ['lock', 'Not a shared drive', 'that also holds payroll', 'rust', 3],
      ],
      never: true,
    },
  },
  3: {
    data: {
      asks: [['What does this page do?', 2.1], ['How is the total worked out?', 2.42], ['How do the tests run?', 2.72]],
      look: [
        '~ Search "total" in web/ and server/',
        '~ Read web/src/pages/Invoices.tsx',
        '~ Read server/routes/invoices.ts',
        'The total adds invoices, less credit',
        'notes, for the filters you choose.',
        'npm test runs all the tests.',
      ],
      reads: 2.5,
      tests: 3,
      gain: 4.2,
    },
  },
  4: {
    data: {
      file: '~ Write export.test.ts',
    },
  },
  5: {
    data: {
      file: '~ Write server/routes/export.test.ts',
      lit: { command: 2, always: 1, no: 3 },
      cards: [
        ['users', 'Your name is on it', 'so look before you approve', 'rust', 0],
        ['check', 'From now on', 'for safe, repeated commands', 'plum', 1],
        ['eye', 'Read the command', 'before you answer, every time', 'teal', 2],
        ['chat', 'No is not a dead end', 'say what you want instead', 'sand', 3],
      ],
    },
  },
  7: {
    data: {
      diff: [
        'web/src/pages/Invoices.tsx     +6 -0',
        'server/routes/export.ts        +18 -0',
        'server/lib/toCsv.ts            +38 -0',
        'data/closed/october.json       +1 -1',
        '+ const rows = await listInvoices(filters)',
        '+ return sendFile(res, "invoices.csv", …)',
      ],
      why: ['A closed month?', 'you never asked for that'],
    },
  },
})
