import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('finance', general, {
  1: { data: { from: ['doc', 'A monthly cost report'], reader: 'for the finance director' } },
  2: { data: { start: '“The supplier invoice was …”', next: ['paid', 'late', 'thirsty'] } },
  4: { data: { ideas: ['Explain the month’s overspend', 'Pay supplier invoices, unchecked', 'Predict next year’s profit'] } },
  5: { head: ['Software adds up,', 'a person decides'], data: { exact: ['Software', 'adds up every line'], chat: 'The AI adds up too, so check it by hand.', tool: 'Software takes over the adding.' } },
  6: { data: {
    goesIn: [['folder', 'The areas'], ['scan', 'The amounts'], ['chat', 'The comments']],
    staysOut: [['lock', 'Bank details', 4.15], ['users', 'One salary', 4.45], ['badge', 'Employee names', 4.65]],
  } },
  7: { data: { page: [
    'Monthly overspend summary',
    'the finance team, every month end',
    'reading 214 cost lines takes all morning',
    'one cost report, private details removed',
    'the top three areas, with amounts and lines',
    'the finance director picks one area to check',
    'every amount matches the report',
    'post an entry, or make a payment',
  ] } },
})
