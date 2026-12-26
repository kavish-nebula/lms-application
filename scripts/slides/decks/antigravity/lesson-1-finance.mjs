import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('finance', general, {
  3: {
    data: {
      title: 'Expense claims: new conversation',
      ask: [
        '> Add a date filter to the Claims page.',
        '> Do not touch approvals.',
        '> Done when March agrees to the ledger.',
      ],
      reads: ['~ Reading app/claims/page.tsx'],
      project: 'which folder, and what it may do',
      parts: 'and the figure it must agree to',
    },
  },
  4: {
    data: {
      jobs: ['Claims table', 'Cost centre file', 'Export file'],
      away: ['You get on with the close', 'three jobs keep moving'],
    },
  },
  5: {
    data: {
      terms: [
        ['Three people, one sheet', 0],
        ['Git: every version', 1],
        ['Branch: separate work', 2],
        ['Worktree: own copy', 3],
      ],
      jobs: ['tidies the claims table', 'renames the cost centre file', 'updates the spreadsheet export'],
      when: { copy: 3.3, branch: 4, local: 5 },
    },
  },
})
