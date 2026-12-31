import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('it', general, {
  1: {
    data: {
      job: '> some deliveries look wrong',
      did: '~ Edit 0042_deliveries.sql',
      rule: '# never edit db/migrations/',
      none: 'that folder belongs to another team',
    },
  },
  2: {
    data: {
      hard: [
        'Guarantee: works every time',
        'Deny rules, ask rules, hooks',
        'Passwords, other teams’ folders',
        'lock',
      ],
      hook: 4,
      small: 2,
    },
  },
  3: {
    data: {
      deny: ['"Read(./.env)",', '"Edit(./server/db/migrations/**)"'],
      when: { allow: 1.1, ask: 1.45, deny: 1.7, hook: 2, back: 3 },
      off: 'passwords, migrations',
    },
  },
  4: {
    data: {
      noise: 'search results, test logs',
    },
  },
  5: {
    data: {
      steps: [
        '1. Check main is clean. If not, stop.',
        '2. Run npm version minor, and commit.',
        '3. List merged PRs in CHANGELOG.md.',
        '4. Push the tag. CI publishes, never you.',
      ],
      when: { know: 0, steps: 0, name: 1, off: 2 },
    },
  },
  6: {
    data: {
      system: ['Your systems', 'docs, tickets, a wiki'],
      when: [0.2, 0.5, 0.75],
      notes: [
        ['code', 'It has its own command?', 'Claude can often use that, like the GitHub CLI', 'sand', 1],
        ['link', 'If not', 'add a server, share it with your team', 'teal', 2],
        ['shield', 'Only servers you trust', 'text can hide instructions', 'rust', 3],
      ],
    },
  },
  7: {
    data: {
      more: ['GitHub and editors', 'same memory and settings'],
    },
  },
})
