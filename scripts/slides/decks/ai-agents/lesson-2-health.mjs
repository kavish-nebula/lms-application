import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('health', general, {
  1: {
    data: {
      pile: [['gear', 'The harness', 'its rules, its tools'], ['star', 'Standing instructions', 'your lasting rules'], ['chat', 'Your messages', 'the brief, corrections'], ['folder', 'Files it reads', 'lists, documents'], ['search', 'Results it gets', 'searches, exports']],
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
      after: ['Updating the follow-up list', 'Important counts', 'The Do not contact rule'],
      lasting: ['A rule about who not to contact', 'should never be only in the chat.'],
    },
  },
  6: {
    data: {
      where: 'Where things are: the list, the policy',
      paste: ['Paste the whole patient list', 'details go where they should not'],
      extra: ['A second benefit', 'fewer patient details in the chat'],
      when: { task: 3.05, rules: 3.33, sub: 3.72, own: 4.4, back: 4.8 },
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
