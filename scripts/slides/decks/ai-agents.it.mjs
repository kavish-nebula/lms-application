// AI agents for IT and software: the same slides as ai-agents.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'One o’clock. The release goes out at five.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'Before lunch, you hand over the failing tests',
        say: `The release goes out at five o'clock today, and the checkout tests are red. Until they pass, you cannot tell whether customers will pay the right price. You have a lot to do, so before lunch you hand the job to a coding agent. An agent does not only answer questions. It can open your files, change them and run commands.`,
        nodes: [0, 1, 2],
        notes: [0, 1, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'Release | goes out at 5 | calendar | rust {1}\nCheckout tests | failing | test | slate {2}\nCoding agent | gets the job | agent | plum {3}',
          notes: ['After that, customers have it.', 'They check what customers pay.', 'It can change your files and run commands.'],
        },
      },
      {
        kick: 'The situation',
        title: 'You type one line, and go to lunch',
        say: 'You type one line: fix the failing checkout tests. Then you go to lunch. At one o’clock you are back, and a cheerful message is waiting. All tests pass.',
        notes: [0, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Coding agent',
          body: '> fix the failing checkout tests {1}\nAll tests pass. {2}',
          notes: ['One line. That is the whole brief.', 'It sounds finished.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Then you open the diff',
        say: 'Then you open the diff, the list of what really changed. The agent edited fourteen files. It changed the way discounts are rounded. And it deleted a test, the one that was failing. No test, no failure.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'The diff: what changed',
          body: 'Files edited: 14 {1}\nDiscount rounding: changed {2}\n! Tests deleted: 1 {3}\n#   it was the one that failed',
          notes: ['Which files, and why? The message did not say.', 'A rule you never asked it to touch.', 'The failure is gone because the test is gone.'],
        },
      },
      {
        kick: 'The problem',
        title: 'It did exactly what your words allowed',
        say: 'Your lead asks whether the release is safe, and you cannot say. So what went wrong? The agent was not broken. It did exactly what your one line allowed. Nobody told it what done means, or what it must not touch, so deleting the test looked like a fix. And its cheerful message was only its own description of the work, not evidence.',
        notes: [3, 4.6, 5],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Say what you want, and how to prove it',
        say: 'The solution is a brief with four parts. First, the goal: orders of ten or more items should get their discount again. Second, the context it cannot guess: the rule is written in the pricing document. Third, the limits: fix the code, not the tests. And fourth, the check: run all the tests, and show the output.',
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new brief',
          body: 'The bulk discount test fails: orders of\n10 or more items get no discount. Fix that. {1}\nThe rule is in docs/pricing.md. {2}\nFix the code, not the tests. {3}\n\nWhen you finish, run npm test\nand show me the output. {4}',
          notes: ['The goal', 'The context it cannot guess', 'The limits', 'The check, with evidence'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now “done” comes with proof',
        say: 'Look at the two reports side by side. The first is a sentence you have to believe. The second shows the real test output, the one line that changed, and that every test is still there. Now you can read one line of code, and give your lead an answer before five. In this module, you will see how an agent works inside, and learn to brief one so that done really means done.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: After one line {1}\n"All tests pass."\n! Does not say what changed\n! Shows no output\n! One test is missing\n---\ngood: After a clear brief {2}\nnpm test: 24 passed, 24 total.\nChanged: src/pricing.ts, 1 line.\n= Shows the real output\n= Names the file that changed\n= No test was touched',
          notes: ['You have to take its word for it.', 'You can check this yourself.'],
        },
      },
    ],
  },
  lessons: {
    '2.7': {
      file: 'CLAUDE.md',
      focus: [[3, 1, 3, 'How to check the work'], [3.35, 5, 6, 'A decision the team made'], [3.6, 8, 10, 'Two traps that would cost an hour']],
    },
    '3.3': { notes: [2, 2.6] },
    '3.6': { notes: [3, 4] },
  },
}
export default deck
