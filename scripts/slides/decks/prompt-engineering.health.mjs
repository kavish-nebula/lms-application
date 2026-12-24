// Prompt engineering for healthcare: the same slides as prompt-engineering.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const deck = {
  cover: {
    title: 'Monday, 9.10. The head of nursing wants an answer.',
  },
  hook: {
    title: 'Monday, 9.10. The head of nursing wants an answer.',
    parts: [
      {
        kick: 'The situation',
        title: 'Monday morning, ten past nine',
        say: `It is Monday morning, ten past nine, in the outpatient department where you work. The head of nursing wants to know the top three problems staff are raising. The answers are somewhere in last week's comments from the end-of-shift form, all two hundred and fourteen of them. On Thursday there is a planning meeting, and one of those problems will get the money to be fixed.`,
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'What you have been asked for',
          body: 'Head of nursing | wants the top 3 problems | person | plum {1}\nEnd-of-shift form | 214 staff comments | doc | slate {2}\nThursday | the planning meeting | calendar | teal {3}',
          notes: ['A clear question: what are the top three problems staff are raising?', 'Last week’s comments. Too many to read before clinic.', 'One problem gets the money to be fixed.'],
        },
      },
      {
        kick: 'The situation',
        title: 'You ask the AI, in four words',
        say: 'So you copy the comments out of the form, and you take out the names. You paste all of them into the AI chat your hospital has approved. Then you type four words: summarise these staff comments. And you press enter.',
        notes: [2, 1],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI chat, approved by your hospital',
          body: '> summarise these staff comments {1}\n# [214 comments pasted, names removed] {2}',
          notes: ['Four words. That is the whole request.', 'Everything staff wrote last week, without names.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Ten seconds later, five neat bullet points',
        say: 'Ten seconds later, you have five neat bullet points. Staff are frustrated with communication. Some teams report issues with rooms. Several staff say equipment checks are being missed. It sounds confident, and it reads well. You are ready to send it.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI chat, approved by your hospital',
          body: '> summarise these staff comments\n• Staff are frustrated with communication. {1}\n• Some teams report issues with rooms. {2}\n• Several staff say equipment checks are being missed. {3}\n# ... and two more bullet points',
          notes: ['Communication about what? How many staff?', 'Which rooms? It does not say.', 'A safety worry. This one sounds serious.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Then you check, and nobody mentioned equipment',
        say: 'But first, you check. You search the comments for the word equipment. Not one of them mentions it. The AI made that line up. And the rest could describe almost any hospital. Had you sent it, colleagues would have been asked by lunchtime about something nobody had said.',
        notes: [2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Staff comments: search',
          body: '> equipment\n! 0 of 214 comments found {1}\n\n# What the AI wrote:\n"Several staff say equipment checks\n are being missed." {2}',
          notes: ['Not one colleague mentioned equipment.', 'Made up, and written as confidently as the rest.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Four words went in. Everything else stayed in your head.',
        say: `So what went wrong? The model wasn't lazy, and it wasn't broken. It did exactly what four words asked for. It did not know who would read the summary, or what decision hung on it, so it filled the gaps with guesses, and one of them was a safety worry. Nobody told it that you needed a ranked top three, with counts. Almost everything you knew stayed in your head.`,
        notes: [2, 3, 4],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Put what you know on the page',
        say: `The solution is to put what you know on the page. Say who will read it, and what they have to decide. Ask for exactly what you need: the top three problems, ranked, with a count for each. Ask for a colleague's own words behind every problem, so you can check it, but only words that do not show who wrote them. And give the model a way out: if there is not enough evidence, it should leave the problem out and say so.`,
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new prompt',
          body: `These are last week's 214 staff comments,\nnames removed. Our head of nursing will read your\nsummary before Thursday's meeting and pay to fix\none problem. {1}\n\nList the top 3 problems, ranked, with a count. {2}\nSupport each one with a word-for-word quote that\ndoes not show who wrote it. {3}\nIf there is not enough evidence for a problem,\nleave it out and say what you left out. {4}`,
          notes: ['The reader, and the decision', 'The exact answer you need', 'Proof you can check, and nobody recognisable', 'Permission to say “not enough evidence”'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you get an answer you can check',
        say: 'Look at the difference. Before, you had a confident line with nothing behind it. Now, each problem comes with a count, and with words you can search for in the comments. That is an answer your head of nursing can use. In this module, you will learn to write prompts like this one, and to test them before you rely on them.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: Four words {1}\n"Several staff say equipment checks are being missed."\n! No count\n! No quote\n! Not in the comments\n---\ngood: A clear brief {2}\n1. Late rota changes: 61 comments\n"Found out on Sunday night I was on Monday."\n= A count to compare\n= A quote to search for\n= Nobody can be recognised',
          notes: ['It sounds certain, and nothing supports it.', 'An example of the kind of answer a clear brief gets.'],
        },
      },
    ],
  },
  lessons: {
    '1.5': {
      notes: [2, 2.4],
    },
    '1.6': {
      file: 'weekly-summary',
      focus: [[1, 1, 3, 'The source and the dates'], [2, 5, 6, 'The decision it feeds'], [3, 8, 9, 'The reader, and why length matters'], [4, 11, 13, 'The exact shape: three, ranked, with counts']],
    },
    '3.2': {
      notes: [1, 3, 2],
    },
    '3.4': {
      title: 'The invented worry is back',
      question: 4,
    },
  },
}
export default deck
