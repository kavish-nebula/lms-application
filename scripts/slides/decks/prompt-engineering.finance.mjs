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
        say: `It is Monday morning, ten past nine, and November's costs are in. They are forty-one thousand two hundred over budget. The finance director wants to know the three biggest reasons. The answers are somewhere in the cost report, all two hundred and fourteen lines of it. On Thursday there is a review, and one area will be picked for a closer look.`,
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
        say: 'So you copy the cost report, with the comments from the budget holders. You paste all of it into the AI chat your company has approved. Then you type four words: summarise this cost report. And you press enter.',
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
        say: 'Ten seconds later, you have five neat bullet points. Costs rose in several areas. Some suppliers charged more than expected. Travel is twelve percent over budget. It sounds confident, and it reads well. You are ready to send it.',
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
        say: 'But first, you check. You look up travel in the cost report. The budget was eight thousand, and the actual cost was seven thousand six hundred. So travel is under budget, and twelve percent appears nowhere. The AI made that figure up. You nearly sent it to your finance director, three days before a real decision.',
        notes: [2, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'November cost report: search',
          body: '> travel\n! Line 2: budget 8,000, actual 7,600 {1}\n\n# What the AI wrote:\n"Travel is 12 percent over budget." {2}',
          notes: ['That is 400 under budget, not over.', 'Made up, and written as confidently as the rest.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Four words went in. Everything else stayed in your head.',
        say: `So what went wrong? The model wasn't lazy, and it wasn't broken. It did exactly what four words asked for. It did not know who would read the summary, or what decision hung on it, so it filled the gaps with guesses, and one of them was a figure. Nobody told it that you needed a top three, ranked by amount. Almost everything you knew stayed in your head.`,
        notes: [2, 3, 4],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Put what you know on the page',
        say: `The solution is to put what you know on the page. Say who will read it, and what they have to decide. Ask for exactly what you need: the three areas furthest over budget, ranked, with the amount for each. Ask for the line number and the budget holder's own words behind every figure, so you can check it. And give the model a way out: if the report does not support something, it should leave it out and say so.`,
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new prompt',
          body: `This is our November cost report, 214 lines.\nOur finance director will read your summary before\nThursday's review and pick one area to look into. {1}\n\nList the 3 areas furthest over budget, ranked,\nwith the amount over for each. {2}\nFor each one, give the line numbers and a\nword-for-word comment from the budget holder. {3}\nIf the report does not support something,\nleave it out and say what you left out. {4}`,
          notes: ['The reader, and the decision', 'The exact answer you need', 'Proof you can check, line by line', 'Permission to say “not in the report”'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you get an answer you can check',
        say: 'Look at the difference. Before, you had a confident figure with nothing behind it. Now, each area comes with an amount, and with line numbers you can look up in the report. That is an answer your finance director can use. In this module, you will learn to write prompts like this one, and to test them before you rely on them.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: Four words {1}\n"Travel is 12 percent over budget."\n! No line number\n! No comment behind it\n! Not in the report\n---\ngood: A clear brief {2}\n1. Agency staff: 18,400 over (lines 1, 17 and 52)\n"Two posts still empty."\n= An amount to compare\n= Lines to look up\n= Easy to check before you send it',
          notes: ['It sounds certain, and nothing supports it.', 'An example of the kind of answer a clear brief gets.'],
        },
      },
    ],
  },
  lessons: {
    '1.6': {
      file: 'monthly-summary',
      focus: [[1, 1, 3, 'The month and the total'], [2, 5, 6, 'The decision it feeds'], [3, 8, 10, 'The reader, and why length matters'], [4, 12, 14, 'The exact shape: three, ranked, with amounts']],
    },
    '2.6': {
      nodes: [1, 2, 3, 4],
      notes: [1, 3, 4],
    },
    '3.2': {
      notes: [1, 3, 2],
    },
    '3.4': {
      title: 'The invented figure is back',
      question: 4,
    },
    '3.6': {
      width: 400,
    },
    '3.7': {
      file: 'monthly-summary',
    },
  },
}
export default deck
