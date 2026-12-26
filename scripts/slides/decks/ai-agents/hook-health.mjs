import { inField } from './words.mjs'
import general from './hook.mjs'

export default await inField('health', general, {
  1: {
    head: ['The list is behind,', 'calls start at five'],
    data: {
      file: ['calendar', 'Follow-up list', 0.5],
      rows: [['Patient 12: booked', 0.5], ['Patient 40: overdue, nothing booked', 0.5, 1], ['Patient 57: booked', 0.5], ['Patient 88: overdue, nothing booked', 0.5, 1.3]],
      need: ['chat', 'The reminder calls', 'start at five o’clock today', 0],
      agent: ['An AI agent', 'gets the job', 2.6],
      does: [['Answers questions', 3], ['Opens the list', 4.1], ['Changes it, by itself', 4.55]],
      away: ['users', 'Your next patient', 'is waiting', 2.05],
    },
  },
  2: {
    head: ['It does whatever', 'your words allow'],
    data: {
      needs: ['Read the list', 'the job needs this'],
      could: [['calendar', 'Move a booking', 'nothing says no'], ['gear', 'Change the rule', 'on who is overdue'], ['cross', 'Drop a patient', 'nothing says no']],
      alone: 'You are with a patient. <b>Nobody is watching</b>',
      then: 'The clinic lead will ask: <b>was anyone missed?</b>',
    },
  },
}, { title: ['One o’clock.', 'The calls start at five.'] })
