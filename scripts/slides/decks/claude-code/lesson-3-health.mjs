import { inField } from './words.mjs'
import general from './lesson-3.mjs'

export default await inField('health', general, {
  1: {
    data: {
      job: '> nobody on the Thursday late',
      did: '~ Edit published/week-32.json',
      rule: '# never edit rota/published/',
      none: 'people have planned their week with it',
    },
  },
  2: {
    head: ['A sign,', 'or a lock'],
    data: {
      soft: ['A sign: Claude decides', 'Your prompt, CLAUDE.md, skills', 'Style and preferences', 'comment'],
      hard: [
        'A lock: works every time',
        'Deny rules, ask rules, hooks',
        'Published rotas, leave notes',
        'lock',
      ],
      show: [0.1, 0.55],
      when: [1, 2],
      hook: 3,
      small: 4,
    },
  },
  3: {
    data: {
      deny: ['"Read(./.env)",', '"Read(./staff/leave-notes/**)",', '"Edit(./rota/published/**)"'],
      off: 'notes, passwords, rotas',
    },
  },
  6: {
    data: {
      system: ['A wiki', 'with the staff handbook'],
      notes: [
        ['check', 'A good first one', 'the clinic’s handbook', 'green', 2],
        ['shield', 'Only servers you trust', 'text can hide instructions', 'rust', 3],
        ['lock', 'No patient data', 'unless it is approved for exactly that', 'plum', 4],
      ],
    },
  },
})
