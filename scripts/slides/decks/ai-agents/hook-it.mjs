import { inField } from './words.mjs'
import general from './hook.mjs'

export default await inField('it', general, {
  1: {
    head: ['The tests fail,', 'the release is at five'],
    data: {
      file: ['code', 'Checkout tests', 0.5],
      rows: [['Order total: passed', 0.5], ['Discount on 10 items: failed', 0.5, 0.75], ['Delivery cost: passed', 0.5], ['Price to pay: not sure', 1, 1.3]],
      need: ['rocket', 'The release', 'goes out at five o’clock today', 0],
      agent: ['A coding agent', 'gets the job', 2.6],
      does: [['Answers questions', 3], ['Opens your files', 4.1], ['Changes them, runs commands', 4.5]],
      away: ['clock', 'Your meeting', 'is before lunch', 2.05],
    },
  },
  2: {
    head: ['Your words decide', 'what it may do'],
    data: {
      needs: ['Read the code', 'and the tests'],
      could: [['code', 'Edit any file', 'not forbidden'], ['gear', 'Change rounding', 'on every discount'], ['cross', 'Delete a test', 'not forbidden']],
      alone: 'You are in a meeting. <b>Nobody is watching</b>',
      then: 'Your lead will ask: <b>is the release safe?</b>',
    },
  },
}, { title: ['One o’clock.', 'The release is at five.'] })
