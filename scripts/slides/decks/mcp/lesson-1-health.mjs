import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('health', general, {
  1: {
    data: {
      apps: ['Chat app', 'Claude Code', 'Letter helper'],
      systems: [
        ['calendar', 'Rota', 'who works when'],
        ['folder', 'Stock system', 'supplies'],
        ['cert', 'Training records', 'who is up to date'],
      ],
    },
  },
  2: {
    data: {
      systems: 'Six office systems, from stock to training',
    },
  },
  3: {
    data: {
      apps: ['Chat app', 'Claude Code', 'Letter helper'],
      servers: [['calendar', 'Rota server'], ['folder', 'Stock server'], ['cert', 'Training server']],
      gain: ['One stock server to check', 'instead of one in every app'],
      when: 5,
    },
  },
  5: {
    data: {
      local: ['folder', 'Policies server'],
      hosted: ['calendar', 'Rota server'],
    },
  },
  6: {
    data: {
      myth: '“Now it is an expert on supplies”',
      does: 'checks stock',
      result: 'gloves: low',
      cards: [
        ['users', 'What to use instead?', 'people decide that', 'teal', 3],
        ['bell', 'Vague description?', 'the model guesses', 'rust', 4],
        ['shield', 'What helps', 'clear servers, your limits', 'plum', 5, true],
      ],
    },
  },
})
