import { inField } from './words.mjs'
import general from './hook.mjs'

export default await inField('finance', general, {
  1: {
    head: ['The books disagree,', 'and close at five'],
    data: {
      file: ['doc', 'Bank reconciliation', 0.5],
      rows: [['Entries: 212', 0.5], ['Ledger: 48,120', 0.5], ['Bank statement: 48,210', 0.5], ['Difference: 90', 0.5, 1.5]],
      need: ['calendar', 'Last month’s books', 'close at five o’clock today', 0],
      agent: ['An AI agent', 'gets the job', 2.6],
      does: [['Answers questions', 3], ['Opens the ledger', 4.1], ['Changes it, by itself', 4.55]],
      away: ['clock', 'Your meeting', 'is before lunch', 2.05],
    },
  },
  2: {
    head: ['It does whatever', 'your words allow'],
    data: {
      needs: ['Read the ledger', 'the job needs this'],
      could: [['gear', 'Change a figure', 'nothing says no'], ['repost', 'Edit rounding', 'nothing says no'], ['cross', 'Delete an entry', 'nothing says no']],
      alone: 'You are in a meeting. <b>Nobody is watching</b>',
      then: 'Your manager will ask: <b>can the month be closed?</b>',
    },
  },
}, { title: ['One o’clock.', 'The books close at five.'] })
