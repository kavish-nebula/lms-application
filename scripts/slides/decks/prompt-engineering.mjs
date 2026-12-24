// What the slides add to the module: a short headline for each narrated part, and which sentence of
// the narration (counting from 0; 2.5 is half-way through sentence 2) brings in each numbered note.
//   notes      the sentence that shows note 1, note 2, ...
//   nodes      the sentence that shows each box of a flow (without it, they arrive together)
//   question   the sentence that shows the pause question
//   focus      code slides: [sentence, first line, last line, label], and `file`, the window's name
//   points     slides without a picture: [sentence, heading, text]
//   at, down   places for boxes whose own layout does not suit a wide slide
//   width      wider boxes, for longer words
//   hook.parts a hook that tells its story over several slides, with its own words (`say`) and pictures
const deck = {
  title: 'Prompt engineering',
  cover: { title: 'Monday, 9.10. Your director wants an answer.' },
  // this hook tells its whole story in the slides: the situation, the problem, then the solution.
  // Its parts have their own words and pictures; the facts are the ones in the module's hook.
  hook: {
    title: 'Monday, 9.10. Your director wants an answer.',
    parts: [
      {
        kick: 'The situation',
        title: 'Monday morning, ten past nine',
        say: 'It is Monday morning, ten past nine, at the broadband company where you work. Your director wants to know the top three problems your customers have. The answers are somewhere in last week\'s complaints, all two hundred and fourteen of them. On Thursday there is a planning meeting, and one of those problems will get the money to be fixed.',
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'What you have been asked for',
          body: 'Your director | wants the top 3 problems | person | plum {1}\nYour inbox | 214 complaints | mail | slate {2}\nThursday | the planning meeting | calendar | teal {3}',
          notes: ['A clear question: what are the top three customer problems?', 'Last week’s complaints. Too many to read before lunch.', 'One problem gets the money to be fixed.'],
        },
      },
      {
        kick: 'The situation',
        title: 'You ask the AI, in four words',
        say: 'So you copy the complaints out of the support inbox. You paste all of them into the AI chat your company has approved. Then you type four words: summarise these customer complaints. And you press enter.',
        notes: [2, 1],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI chat, approved by your company',
          body: '> summarise these customer complaints {1}\n# [214 complaints pasted from the support inbox] {2}',
          notes: ['Four words. That is the whole request.', 'Everything customers wrote last week.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Ten seconds later, five neat bullet points',
        say: 'Ten seconds later, you have five neat bullet points. Customers are frustrated with delays. Some users report issues with the app. A billing error is affecting many customers. It sounds confident, and it reads well. You are ready to send it.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI chat, approved by your company',
          body: '> summarise these customer complaints\n• Customers are frustrated with delays. {1}\n• Some users report issues with the app. {2}\n• A billing error is affecting many customers. {3}\n# ... and two more bullet points',
          notes: ['Delays to what? How many customers?', 'Which issues? It does not say.', 'This one sounds serious.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Then you check, and nobody mentioned billing',
        say: 'But first, you check. You search the complaints for the word billing. Not one of them mentions it. The AI made that line up. And the rest could describe almost any company. You nearly sent this to your director, three days before a real decision about money.',
        notes: [2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Support inbox: search',
          body: '> billing\n! 0 of 214 complaints found {1}\n\n# What the AI wrote:\n"A billing error is affecting many customers." {2}',
          notes: ['Not one customer mentioned billing.', 'Made up, and written as confidently as the rest.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Four words went in. Everything else stayed in your head.',
        say: 'So what went wrong? The model wasn\'t lazy, and it wasn\'t broken. It did exactly what four words asked for. It did not know who would read the summary, or what decision hung on it, so it filled the gaps with guesses. Nobody told it that you needed a ranked top three, with counts. Almost everything you knew stayed in your head.',
        notes: [2, 3, 4],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Put what you know on the page',
        say: 'The solution is to put what you know on the page. Say who will read it, and what they have to decide. Ask for exactly what you need: the top three problems, ranked, with a count for each. Ask for a customer\'s own words behind every problem, so you can check it. And give the model a way out: if there is not enough evidence, it should leave the problem out and say so.',
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new prompt',
          body: 'These are last week\'s 214 customer complaints.\nOur director will read your summary before\nThursday\'s meeting and pay to fix one problem. {1}\n\nList the top 3 problems, ranked, with a count. {2}\nSupport each one with a word-for-word quote. {3}\nIf there is not enough evidence for a problem,\nleave it out and say what you left out. {4}',
          notes: ['The reader, and the decision', 'The exact answer you need', 'Proof you can check', 'Permission to say “not enough evidence”'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you get an answer you can check',
        say: 'Look at the difference. Before, you had a confident line with nothing behind it. Now, each problem comes with a count, and with words you can search for in the complaints. That is an answer your director can use. In this module, you will learn to write prompts like this one, and to test them before you rely on them.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: Four words {1}\n"A billing error is affecting many customers."\n! No count\n! No quote\n! Not in the complaints\n---\ngood: A clear brief {2}\n1. Missed engineer visits: 38 complaints\n"Waited in all morning. Nobody came."\n= A count to compare\n= A quote to search for\n= Easy to check before you send it',
          notes: ['It sounds certain, and nothing supports it.', 'An example of the kind of answer a clear brief gets.'],
        },
      },
    ],
  },
  lessons: [
    [
      { title: 'A vague request gets a generic answer', notes: [0, 2, 3] },
      { title: 'Would a new colleague understand it?', notes: [1, 5, 7] },
      { title: 'A clear brief has five parts', nodes: [1, 2, 3, 4, 5], notes: [1, 3, 5] },
      { title: 'Now add one line of purpose', notes: [1], question: 3 },
      { title: 'Give every rule its reason', notes: [2, 3] },
      {
        title: 'The prompt after this lesson',
        file: 'weekly-summary',
        focus: [
          [1, 1, 2, 'The source and the dates'],
          [2, 4, 5, 'The decision it feeds'],
          [3, 7, 8, 'The reader, and why length matters'],
          [4, 10, 12, 'The exact shape: three, ranked, with counts'],
        ],
      },
    ],
    [
      { title: 'Keep your instructions and the data apart', notes: [3, 1, 4] },
      { title: 'Documents first, request last', notes: [1, 1, 3] },
      { title: 'Show one finished answer', notes: [3, 1, 2] },
      { title: 'What do these three examples teach?', notes: [0, 1], question: 2 },
      { title: 'Vary everything except the layout', notes: [0, 1] },
      { title: 'Split big jobs into steps you can check', nodes: [1, 2, 3, 3], notes: [1, 4, 3] },
      { title: 'A role helps, but it is not a brief', notes: [3, 1] },
    ],
    [
      { title: 'Decide what good looks like first', notes: [0, 1] },
      { title: 'Build a small test set, awkward cases included', notes: [1, 2, 2], at: { 'Test set': [1.5, 1.7] }, down: true },
      { title: 'Change one thing, then run every test again', notes: [2, 1, 0] },
      { title: 'The invented problem is back', notes: [1, 1], question: 3 },
      { title: 'Ask for evidence, and allow “not enough”', notes: [3, 1] },
      { title: 'Match the fix to the failure', notes: [0, 1, 3] },
      {
        title: 'Stop when it passes, and keep the tests',
        file: 'weekly-summary',
        focus: [
          [1, 2, 2, 'Ordinary cases pass'],
          [1, 3, 6, 'Awkward cases pass too'],
          [2, 1, 6, 'Keep these next to the prompt'],
        ],
      },
    ],
  ],
}
export default deck
