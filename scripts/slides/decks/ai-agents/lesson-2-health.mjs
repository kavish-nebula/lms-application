import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('health', general, {
  1: {
    data: {
      pile: [['gear', 'The harness', 'its instructions, its tools'], ['star', 'Standing instructions', 'your lasting rules'], ['chat', 'Your messages', 'the brief, corrections'], ['folder', 'Files it reads', 'lists, documents'], ['search', 'Results it gets', 'searches, exports']],
    },
  },
  3: {
    data: {
      rule: '“Never message a Do not contact patient”',
    },
  },
  4: {
    data: {
      before: ['Your brief, word for word', '“Never message a Do not contact patient”', '12 documents read in full', '3 failed attempts, in detail'],
      after: ['Updating the follow-up list', 'Key counts', 'The Do not contact rule'],
      lasting: ['Who must never be contacted', 'should not live only in the chat.'],
    },
  },
  6: {
    data: {
      where: 'Where things are: the list, the policy',
      paste: ['Paste the whole patient list', 'details where they need not be'],
      extra: ['A second benefit', 'fewer patient details in the conversation'],
      when: { task: 3.05, rules: 3.25, sub: 3.6 },
    },
  },
  7: {
    data: {
      lines: [
        ['# How to check your work', 0],
        ['- The list must match the count in the system.', 0],
        ['# Decisions we have made', 1],
        ['- Offer new slots at least three days ahead.', 1],
        ['- Letters use plain words and short sentences.', 1],
        ['# Traps', 2],
        ['- Do not contact means no calls, texts or letters.', 2],
        ['- Rows marked TEST are not patients. Leave them out.', 2],
      ],
      out: ['No clinic history', 'it does not need it'],
    },
  },
})
