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
        'Guarantee: always enforced',
        'Deny rules, ask rules, hooks',
        'Secrets, other teams’ folders, broken types',
        'lock',
      ],
      hook: null,
      small: 2,
      upkeep: 'every rule sometimes fires when it should not, and someone maintains it',
    },
  },
  3: {
    data: {
      deny: ['"Read(./.env)",', '"Edit(./server/db/migrations/**)"'],
      when: { allow: 1.1, ask: 1.45, deny: 1.7, hook: 2, back: 3 },
      off: 'secrets, migrations',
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
        ['code', 'It has a CLI?', 'like GitHub’s: Claude can use that', 'sand', 1],
        ['link', 'For the rest', 'add a server, share it by project', 'teal', 2],
        ['shield', 'Only servers you trust', 'what they fetch can carry orders', 'rust', 3],
      ],
    },
  },
  7: {
    data: {
      more: ['GitHub and editors', 'GitHub Actions, and your editor'],
    },
  },
})
