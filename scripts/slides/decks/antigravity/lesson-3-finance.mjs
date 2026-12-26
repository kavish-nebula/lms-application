import { inField } from './words.mjs'
import general from './lesson-3.mjs'
import { screen } from './screen.mjs'

export default await inField('finance', general, {
  3: {
    ask: { at: 6.3, x: 880, y: 315, w: 900 },
    data: {
      runs: 4,
      live: ['Real claims are approved there today', 3],
    },
  },
  4: {
    data: {
      add: '$ git add app/claims lib/api',
      cards: [
        ['lock', 'The push is blocked', 'deny is checked first', 'rust', 0],
        ['repost', 'Like a payment', 'one prepares, another releases', 'teal', 1],
        ['users', 'It prepares, you decide', 'the live page stays with you', 'plum', 2],
      ],
      windows: 3,
    },
  },
  5: {
    data: {
      steps: [
        '~ Opened localhost:3000/claims, with practice data',
        '~ Set the dates: 1 to 31 March',
        '= 41 claims, total 17,890, no page errors',
        '~ Resized the page to 390px wide',
        '! The total is cut off at the edge: 17,89',
        '# Screenshot saved as an artifact',
      ],
      when: [1, 2, 2.3, 2.6, 3, 3.6],
      page: screen('Expense claims', ['Train to Leeds','Hotel, one night','Team lunch',['Total for March: 17,890','wide']]),
    },
  },
  6: {
    data: {
      rules: [
        '# Commands',
        '- Test: npm test. Start: npm run dev',
        '# How we do things',
        '- Over 1,000 needs two approvers. Keep both names',
        '- Never change an amount to make a total agree',
        '- Tests use made-up claims only',
        '# Evidence for page work',
        '- Show the page total next to the ledger total',
        '- Put the screenshots in the walkthrough',
      ],
      forgets: 'last month’s conversation',
    },
  },
})
