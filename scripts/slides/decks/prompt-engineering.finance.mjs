// Prompt engineering for finance: the same slides as prompt-engineering.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const deck = {
  cover: {
    title: 'Monday, 9.10. The finance director wants an answer.',
  },
  hook: {
    title: 'Monday, 9.10. The finance director wants an answer.',
    parts: [
      {
        kick: 'The situation',
        title: 'Monday morning, ten past nine',
        say: "It is Monday morning, ten past nine, and November's costs are in. They are forty-one thousand two hundred over budget. The finance director wants to know the three biggest reasons. The answers are in the cost report, and it has two hundred and fourteen lines. On Thursday there is a review, and the finance director will pick one area to look into.",
        nodes: [1, 3, 4],
        notes: [2, 3, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'What you have been asked for',
          body: 'Finance director | wants the 3 biggest reasons | person | plum {1}\nCost report | 214 lines, 41,200 over | doc | slate {2}\nThursday | the cost review | calendar | teal {3}',
          notes: ['A clear question: why are we 41,200 over budget?', 'Every line for November. Too many to read before the call.', 'One area gets a closer look.'],
        },
      },
      {
        kick: 'The situation',
        title: 'You ask the AI, in four words',
        say: 'So you copy the cost report, with the comments from the budget holders. You paste all of it into the AI chat that your company has approved. Then you type four words: summarise this cost report. And you press enter.',
        notes: [2, 1],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI chat, approved by your company',
          body: '> summarise this cost report {1}\n# [214 lines pasted, with comments] {2}',
          notes: ['Four words. That is the whole request.', 'Every line, with the budget holders’ comments.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Ten seconds later, five neat bullet points',
        say: 'Ten seconds later, the AI gives you five short points. Costs rose in several areas. Some suppliers charged more than expected. Travel is twelve percent over budget. The summary sounds sure, and it is easy to read. You are ready to send it to the finance director.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI chat, approved by your company',
          body: '> summarise this cost report\n• Costs rose in several areas. {1}\n• Some suppliers charged more than expected. {2}\n• Travel is 12 percent over budget. {3}\n# ... and two more bullet points',
          notes: ['Which areas? By how much?', 'Which suppliers? It does not say.', 'An exact figure. This one sounds solid.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Then you check, and travel is under budget',
        say: 'But first, you check. You look up travel in the cost report. The budget was eight thousand, and the actual cost was seven thousand six hundred. So travel is under budget, and the report does not say twelve percent anywhere. The AI made up that figure. The finance director will use this summary on Thursday to make a decision, so you need one that people can trust.',
        notes: [2, 4],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '2.6': {
      file: 'monthly-summary',
      focus: [[1, 1, 3, 'The month and the total'], [2, 5, 6, 'The decision it feeds'], [3, 8, 10, 'The reader, and why length matters'], [4, 12, 14, 'The exact shape: three, ranked, with amounts']],
    },
    '3.6': {
      nodes: [1, 2, 3, 4],
      notes: [1, 3, 4],
    },
    '4.2': {
      notes: [1, 3, 2],
    },
    '4.4': {
      title: 'The invented figure is back',
      question: 4,
    },
    '4.6': {
      width: 400,
    },
    '4.8': {
      file: 'monthly-summary',
    },
  },
}
export default deck
