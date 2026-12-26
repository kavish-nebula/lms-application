import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('it', general, {
  1: {
    data: {
      pile: [['gear', 'The harness', 'its instructions, its tools'], ['star', 'Project memory', 'your team’s rules file'], ['chat', 'Your messages', 'the brief, corrections'], ['folder', 'Files it reads', 'the code it opened'], ['code', 'Results it gets', 'test output, logs']],
      when: [2.06, 2.26, 2.66, 2.75, 2.87],
    },
  },
  3: {
    data: {
      rule: '“Never edit src/generated/”',
      pile: ['Files it read', 'Test logs', 'Failed attempts', 'More logs'],
    },
  },
  4: {
    data: {
      before: ['Your brief, word for word', '“Never edit src/generated/”', '12 files read in full', '3 failed attempts, with logs'],
      after: ['Fixing the export bug', 'Key code snippets', 'The src/generated/ rule'],
    },
  },
  6: {
    data: {
      where: 'File paths: src/pricing.ts, docs/',
      rules: 'Lasting rules, from the memory file',
      paste: ['Paste the whole codebase', 'it fills the desk before work starts'],
      noise: ['340 search results', '900 lines of logs'],
    },
  },
  7: {
    data: {
      file: 'CLAUDE.md',
      lines: [
        ['# Commands', 0],
        ['- Run tests: npm test', 0],
        ['- Type check: npm run typecheck', 0],
        ['# Conventions', 1],
        ['- Money is stored in pence, never as floats.', 1],
        ['# Gotchas', 2],
        ['- src/generated/ is built. Never edit it by hand.', 2],
        ['- STRIPE_TEST_KEY must be set. Ask if it is missing.', 2],
      ],
      names: ['CLAUDE.md', 'elsewhere, AGENTS.md'],
      out: ['No folder tour', 'it can read those itself'],
      in: 'commands and traps',
    },
  },
})
