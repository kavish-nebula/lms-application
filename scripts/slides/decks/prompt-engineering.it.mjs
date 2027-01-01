// Prompt engineering for IT and software: the same slides as prompt-engineering.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const deck = {
  cover: {
    title: 'Monday, 9.10. Your head of engineering wants an answer.',
  },
  hook: {
    title: 'Monday, 9.10. Your head of engineering wants an answer.',
    parts: [
      {
        kick: 'The situation',
        title: 'Monday morning, ten past nine',
        say: "It is Monday morning, ten past nine, a week after your last release. Your head of engineering wants to know the top three problems that your users have. The answers are in last week's bug reports, and there are two hundred and fourteen of them. On Thursday there is a planning meeting, and two engineers will get one of those problems to work on next quarter.",
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'What you have been asked for',
          body: 'Head of engineering | wants the top 3 problems | person | plum {1}\nIssue tracker | 214 bug reports | list | slate {2}\nThursday | the planning meeting | calendar | teal {3}',
          notes: ['A clear question: what are the top three problems for users?', 'Last week’s reports. Too many to read before stand-up.', 'One problem gets two engineers for a quarter.'],
        },
      },
      {
        kick: 'The situation',
        title: 'You ask the AI, in four words',
        say: 'So you export the bug reports from the tracker. You paste all of them into the AI chat that your company has approved. Then you type four words: summarise these bug reports. And you press enter.',
        notes: [2, 1],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI chat, approved by your company',
          body: '> summarise these bug reports {1}\n# [214 bug reports pasted from the tracker] {2}',
          notes: ['Four words. That is the whole request.', 'Everything users reported last week.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Ten seconds later, five neat bullet points',
        say: 'Ten seconds later, the AI gives you five short points. Users are frustrated with performance. Some users report issues with exports. A memory leak is affecting many users. The summary sounds sure, and it is easy to read. You are ready to send it to your head of engineering.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI chat, approved by your company',
          body: '> summarise these bug reports\n• Users are frustrated with performance. {1}\n• Some users report issues with exports. {2}\n• A memory leak is affecting many users. {3}\n# ... and two more bullet points',
          notes: ['Which screens? How many users?', 'What goes wrong? It does not say.', 'This one sounds serious.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Then you check, and nobody mentioned memory',
        say: 'But first, you check. You search the export for the word memory. Not one report mentions it. The AI made up that line. And the other lines could be about almost any product. If you send it now, two engineers may spend a quarter looking for a memory leak that nobody has seen.',
        notes: [2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '2.6': {
      file: 'weekly-bugs.txt',
      focus: [[1, 1, 3, 'The source, the release and the dates'], [2, 5, 6, 'The decision it feeds'], [3, 8, 9, 'The reader, and why length matters'], [4, 11, 13, 'The exact shape: three, ranked, with counts']],
    },
    '3.1': {
      notes: [3, 1, 3.5],
    },
    '3.2': {
      notes: [1, 1, 4],
    },
    '3.6': {
      nodes: [1, 2, 3, 4],
      notes: [1, 3, 4],
    },
    '4.4': {
      title: 'The invented bug is back',
      question: 4,
    },
    '4.8': {
      file: 'tests/weekly-bugs',
    },
  },
}
export default deck
