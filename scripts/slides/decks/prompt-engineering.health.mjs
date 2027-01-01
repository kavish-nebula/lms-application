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
        say: "It is Monday morning, ten past nine, in the outpatient department where you work. The head of nursing wants to know the top three problems that staff have. The answers are in last week's comments from the end-of-shift form, and there are two hundred and fourteen of them. On Thursday there is a planning meeting, and the head of nursing will choose one of those problems to pay to fix.",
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
        say: 'So you copy the comments from the form, and you take out the names. You paste all of them into the AI chat that your hospital has approved. Then you type four words: summarise these staff comments. And you press enter.',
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
        say: 'Ten seconds later, the AI gives you five short points. Staff are frustrated with communication. Some teams report issues with rooms. Several staff say equipment checks are being missed. The summary sounds sure, and it is easy to read. You are ready to send it to the head of nursing.',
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
        say: 'But first, you check. You search the comments for the word equipment. Not one comment mentions it. The AI made up that line. And the other lines could be about almost any hospital. If you send it now, colleagues will have to answer questions about something that nobody said.',
        notes: [2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '2.5': {
      notes: [2, 2.4],
    },
    '2.6': {
      file: 'weekly-summary',
      focus: [[1, 1, 3, 'The source and the dates'], [2, 5, 6, 'The decision it feeds'], [3, 8, 9, 'The reader, and why length matters'], [4, 11, 13, 'The exact shape: three, ranked, with counts']],
    },
    '4.2': {
      notes: [1, 3, 2],
    },
    '4.4': {
      title: 'The invented worry is back',
      question: 4,
    },
  },
}
export default deck
