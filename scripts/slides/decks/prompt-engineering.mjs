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
  cover: { title: "Monday, 9.10. The director wants an answer." },
  // this hook tells its whole story in the slides: the situation, the problem, then the solution.
  // Its parts have their own words and pictures; the facts are the ones in the module's hook.
  hook: {
    title: "Monday, 9.10. The director wants an answer.",
    parts: [
      {
        kick: "The situation",
        title: "Monday morning, ten past nine",
        say: "Sam leads customer support at a broadband company. It is Monday morning, and the director wants to know the top three problems that customers have. The answers are in last week's complaints, and there are two hundred and fourteen of them. On Thursday there is a planning meeting, and the director will choose one of those problems to pay to fix.",
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: "What Sam has been asked for",
          body: "The director | wants the top 3 problems | person | plum {1}\nSam’s inbox | 214 complaints | mail | slate {2}\nThursday | the planning meeting | calendar | teal {3}",
          notes: ["A clear question: what are the top three customer problems?", "Last week’s complaints. Too many to read before lunch.", "One problem gets the money to be fixed."],
        },
      },
      {
        kick: "The situation",
        title: "Sam asks the AI, in four words",
        say: 'So Sam copies the complaints from the support inbox. Sam pastes all of them into the AI chat that the company has approved. Then Sam types four words: summarise these customer complaints. And Sam presses enter.',
        notes: [2, 1],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: "AI chat, approved by the company",
          body: "> summarise these customer complaints {1}\n# [214 complaints pasted from the support inbox] {2}",
          notes: ["Four words. That is the whole request.", "Everything customers wrote last week."],
        },
      },
      {
        kick: "The situation",
        title: "Ten seconds later, five neat bullet points",
        say: 'Ten seconds later, the AI gives Sam five short points. Customers are frustrated with delays. Some users report issues with the app. A billing error is affecting many customers. The summary sounds sure, and it is easy to read. Sam is ready to send it to the director.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: "AI chat, approved by the company",
          body: "> summarise these customer complaints\n• Customers are frustrated with delays. {1}\n• Some users report issues with the app. {2}\n• A billing error is affecting many customers. {3}\n# ... and two more bullet points",
          notes: ["Delays to what? How many customers?", "Which issues? It does not say.", "This one sounds serious."],
        },
      },
      {
        kick: "The problem",
        title: "Then Sam checks, and nobody mentioned billing",
        say: 'But first, Sam checks. Sam searches the complaints for the word billing. Not one complaint mentions it. The AI made up that line. And the other lines could be about almost any company. The director will use this summary on Thursday to make a decision, so Sam needs one that people can trust.',
        notes: [2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: [
    [
      { title: 'Where this module fits', nodes: [2, 3, 3.4, 3.7, 4], notes: [2, 3.4, 4] },
      { title: 'Good with words, not a source of facts', notes: [4, 3] },
      { title: 'Four checks for a first tool', nodes: [2, 3, 4, 5], notes: [2, 3, 4, 5] },
      { title: 'Which idea would you build first?', notes: [1], question: 5 },
      { title: 'Software counts, the AI writes, a person decides', nodes: [2, 3, 4], notes: [2, 3, 4] },
      { title: 'Decide what the AI may see', notes: [3, 4] },
      {
        title: 'Your idea on one page',
        file: 'tool-idea',
        focus: [
          [1, 1, 3, 'The tool, the user and the problem'],
          [2, 4, 5, 'What goes in, what comes out'],
          [3, 6, 7, 'The decision, and your check'],
          [4, 8, 8, 'What it must never do'],
        ],
      },
    ],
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
      { title: 'Turn the prompt into a template', notes: [2, 5, 6] },
    ],
    [
      { title: 'Decide what good looks like first', notes: [0, 1] },
      { title: 'Build a small test set, awkward cases included', notes: [1, 2, 2], at: { 'Test set': [1.5, 1.7] }, down: true },
      { title: 'Change one thing, then run every test again', notes: [2, 1, 0] },
      { title: 'The invented problem is back', notes: [1, 1], question: 3 },
      { title: 'Ask for evidence, and allow “not enough”', notes: [3, 1] },
      { title: 'Match the fix to the failure', notes: [0, 1, 3] },
      { title: 'Ask for the evidence first', notes: [1, 3] },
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
