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
        say: `It is Monday morning, ten past nine, a week after your latest release. Your head of engineering wants to know the top three problems your users have. The answers are somewhere in last week's bug reports, all two hundred and fourteen of them. On Thursday there is a planning meeting, and one of those problems will get two engineers for the next quarter.`,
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
        say: 'So you export the bug reports from the tracker. You paste all of them into the AI chat your company has approved. Then you type four words: summarise these bug reports. And you press enter.',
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
        say: 'Ten seconds later, you have five neat bullet points. Users are frustrated with performance. Some users report issues with exports. A memory leak is affecting many users. It sounds confident, and it reads well. You are ready to send it.',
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
        say: 'But first, you check. You search the export for the word memory. Not one report mentions it. The AI made that line up. And the rest could describe almost any product. You nearly sent this, and two engineers nearly spent a quarter hunting a leak that nobody had seen.',
        notes: [2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Bug report export: search',
          body: '> memory\n! 0 of 214 bug reports found {1}\n\n# What the AI wrote:\n"A memory leak is affecting many users." {2}',
          notes: ['Not one user reported a memory problem.', 'Made up, and written as confidently as the rest.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Four words went in. Everything else stayed in your head.',
        say: `So what went wrong? The model wasn't lazy, and it wasn't broken. It did exactly what four words asked for. It did not know who would read the summary, or what decision hung on it, so it filled the gaps with guesses, and one of them was a memory leak. Nobody told it that you needed a ranked top three, with counts. Almost everything you knew stayed in your head.`,
        notes: [2, 3, 4],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Put what you know on the page',
        say: `The solution is to put what you know on the page. Say who will read it, and what they have to decide. Ask for exactly what you need: the top three problems, ranked, with a count for each. Ask for a report number and the user's own words behind every problem, so you can check it. And give the model a way out: if there is not enough evidence, it should leave the problem out and say so.`,
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new prompt',
          body: `These are 214 bug reports from the week after\nrelease 4.2. Our head of engineering will read your\nsummary before Thursday's meeting and put two\nengineers on one problem. {1}\n\nList the top 3 problems, ranked, with a count. {2}\nSupport each one with a report number and a\nword-for-word quote. {3}\nIf there is not enough evidence for a problem,\nleave it out and say what you left out. {4}`,
          notes: ['The reader, and the decision', 'The exact answer you need', 'Proof you can check in the tracker', 'Permission to say “not enough evidence”'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you get an answer you can check',
        say: 'Look at the difference. Before, you had a confident line with nothing behind it. Now, each problem comes with a count, and with words you can search for in the bug reports. That is an answer your head of engineering can use. In this module, you will learn to write prompts like this one, and to test them before you rely on them.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: Four words {1}\n"A memory leak is affecting many users."\n! No count\n! No quote\n! Not in the bug reports\n---\ngood: A clear brief {2}\n1. CSV export drops the last row: 61 reports\n#1: "CSV export drops the last row."\n= A count to compare\n= A quote to search for\n= Easy to check before you send it',
          notes: ['It sounds certain, and nothing supports it.', 'An example of the kind of answer a clear brief gets.'],
        },
      },
    ],
  },
  lessons: {
    '1.6': {
      file: 'weekly-bugs.txt',
      focus: [[1, 1, 3, 'The source, the release and the dates'], [2, 5, 6, 'The decision it feeds'], [3, 8, 9, 'The reader, and why length matters'], [4, 11, 13, 'The exact shape: three, ranked, with counts']],
    },
    '2.1': {
      notes: [3, 1, 3.5],
    },
    '2.2': {
      notes: [1, 1, 4],
    },
    '2.6': {
      nodes: [1, 2, 3, 4],
      notes: [1, 3, 4],
    },
    '3.4': {
      title: 'The invented bug is back',
      question: 4,
    },
    '3.7': {
      file: 'tests/weekly-bugs',
    },
  },
}
export default deck
