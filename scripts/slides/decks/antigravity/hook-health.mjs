import { inField } from './words.mjs'
import general from './hook.mjs'
import { screen } from './screen.mjs'

export default await inField('health', general, {
  1: {
    head: ['A swap page that', 'fails on phones'],
    data: {
      page: screen('Shift swaps', ['Friday, late shift','Saturday, early','Sunday, night',['Offer shift','button']]),
      broken: 2.4,
      cards: [
        ['users', 'You help look after the staff pages', 'at a clinic', 'teal', 0],
        ['calendar', 'The swap page', 'offer a shift you cannot work, or pick one up', 'sand', 1],
        ['bell', 'Almost everybody uses a phone', 'and there it was not working', 'rust', 2],
      ],
      agent: ['You give the job to a coding agent', 3],
    },
  },
  2: {
    data: {
      ask: 'Fix the swap page on phones',
      files: 'Eleven files changed',
      tests: 4,
    },
  },
  3: {
    data: {
      soon: ['clock', 'Staff need the page tonight', 'to cover Friday’s late shift'],
    },
  },
})
