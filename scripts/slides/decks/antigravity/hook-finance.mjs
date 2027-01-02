import { inField } from './words.mjs'
import general from './hook.mjs'
import { screen } from './screen.mjs'

export default await inField('finance', general, {
  1: {
    head: ['An approval page', 'with an error'],
    data: {
      page: screen('Expense claim', ['Amount: 1,240','First approver','Second approver',['Error on the page','fault'],['Approve','button']]),
      broken: 2.4,
      cards: [
        ['doc', 'You look after the expense claims page', 'for your finance team', 'teal', 0],
        ['users', 'Your company’s own rule', 'a claim over 1,000 needs two approvers', 'sand', 1],
        ['bell', 'The approval page', 'is showing an error', 'rust', 2],
      ],
      agent: ['You give the job to a coding agent', 3],
    },
  },
  2: {
    data: {
      ask: 'Stop the error on the approval page',
      files: 'Nine files changed',
      tests: 4,
    },
  },
  3: {
    data: {
      page: ['users', 'A claim over 1,000', 'nobody has tried one yet'],
      soon: ['clock', 'Month end is tomorrow', 'and claims are waiting'],
    },
  },
})
