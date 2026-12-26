import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('finance', general, {
  1: {
    data: {
      job: '> October is 250.00 too high',
      did: '~ Edit data/closed/october.json',
      rule: '# never edit data/closed/',
      none: 'a closed month never changes quietly',
    },
  },
  2: {
    head: ['A policy,', 'or a control'],
    data: {
      soft: ['A policy: Claude decides', 'Your prompt, CLAUDE.md, skills', 'Style, patterns, preferences', 'doc'],
      hard: [
        'A control: always enforced',
        'Deny rules, ask rules, hooks',
        'Closed months, payment keys, failed checks',
        'lock',
      ],
      show: [0.2, 0.6],
      when: [1, 2],
      hook: 3,
      small: 4,
    },
  },
  3: {
    data: {
      deny: ['"Read(./.env)",', '"Edit(./data/closed/**)"'],
      off: 'passwords, closed months',
    },
  },
  6: {
    data: {
      system: ['A wiki', 'with the finance manual'],
      notes: [
        ['check', 'A good first one', 'your finance manual', 'green', 2],
        ['lock', 'Nothing that pays', 'posting stays with a person', 'plum', 3],
        ['shield', 'Only servers you trust', 'what they fetch can carry orders', 'rust', 4],
      ],
    },
  },
})
