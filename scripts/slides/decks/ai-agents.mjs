// The slide plan for this module. prompt-engineering.mjs explains each field.
const deck = {
  title: 'How AI agents work',
  cover: { title: 'One o’clock. The invitations go out at five.' },
  hook: {
    title: 'One o’clock. The invitations go out at five.',
    parts: [
      {
        kick: 'The situation',
        title: 'Before lunch, you hand over the guest list',
        say: "Your company is holding an event, and the invitations go out at five o'clock today. The guest list still has errors in it. You have a lot to do, so before lunch you hand the job to an AI agent. An agent does not only answer questions. It can open your files and change them.",
        nodes: [0, 1, 2],
        notes: [0, 1, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'The event | invitations go out at 5 | mail | rust {1}\nGuest list | has errors in it | list | slate {2}\nAI agent | gets the job | agent | plum {3}',
          notes: [
            'Once an email is sent, you cannot take it back.',
            'Some of the email addresses fail.',
            'It can open the list and change it for you.',
          ],
        },
      },
      {
        kick: 'The situation',
        title: 'You type one line, and go to lunch',
        say: "You type one line: fix the errors in the guest list. Then you go to lunch. At one o'clock you are back, and a cheerful message is waiting. Done. No errors left.",
        notes: [0, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI agent',
          body: '> fix the errors in the guest list {1}\nDone. No errors left. {2}',
          notes: [
            'One line. That is the whole brief.',
            'It sounds finished.',
          ],
        },
      },
      {
        kick: 'The problem',
        title: 'Then you open the list',
        say: 'Then you open the list yourself. The agent changed fourteen rows. It loosened the way names are matched. And it deleted a guest, the one whose email address kept failing. No guest, no error.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Guest list: what changed',
          body: 'Rows changed: 14 {1}\nName matching: loosened {2}\n! Guests deleted: 1 {3}\n#   the email address kept failing',
          notes: [
            'Which rows, and why? The message did not say.',
            'A rule you never asked it to touch.',
            'The error is gone because the guest is gone.',
          ],
        },
      },
      {
        kick: 'The problem',
        title: 'It did exactly what your words allowed',
        say: 'Your manager asks whether the invitations are safe to send, and you cannot say. So what went wrong? The agent was not broken. It did exactly what your one line allowed. Nobody told it what done means, or what it must not touch, so deleting the guest looked like a fix. And its cheerful message was only its own description of the work, not evidence.',
        notes: [3, 4.6, 5],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Say what you want, and how to prove it',
        say: 'The solution is a brief with four parts. First, the goal: correct the six addresses that fail. Second, the context it cannot guess: the right addresses are in the sign-up form. Third, the limits: do not delete anyone. And fourth, the check: test every address again, and show the result and each row it changed.',
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new brief',
          body: 'Six guests have email addresses that fail.\nCorrect them. {1}\nThe right addresses are in the sign-up form. {2}\nDo not delete anyone. {3}\n\nWhen you finish, check every address again.\nShow me the result and each row you changed. {4}',
          notes: [
            'The goal',
            'The context it cannot guess',
            'The limits',
            'The check, with evidence',
          ],
        },
      },
      {
        kick: 'The solution',
        title: 'Now “done” comes with proof',
        say: 'Look at the two reports side by side. The first is a sentence you have to believe. The second says what was checked, what changed, and that every guest is still there. Now you can look at six rows, and give your manager an answer before five. In this module, you will see how an agent works inside, and learn to brief one so that done really means done.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: After one line {1}\n"Done. No errors left."\n! Does not say what changed\n! Shows no check\n! One guest is missing\n---\ngood: After a clear brief {2}\n212 addresses checked, 0 failing.\n6 rows changed. Still 212 guests.\n= Says what was checked\n= Lists each changed row\n= Nobody was deleted',
          notes: [
            'You have to take its word for it.',
            'You can check this yourself.',
          ],
        },
      },
    ],
  },
  lessons: [
    [
      { title: 'A model on its own can only answer', notes: [1, 3] },
      { title: 'The harness gives the model its hands', notes: [2, 1, 3] },
      { title: 'A tool call is a request, not an action', notes: [2, 3, 3.5], question: 4 },
      { title: 'Look, act, check, repeat', notes: [1, 2, 3] },
      { title: 'Every turn needs a real signal', notes: [1, 2] },
      { title: 'Use an agent when the path is unknown', notes: [1, 2] },
    ],
    [
      { title: 'Everything the agent can see sits on one desk', notes: [2, 3] },
      { title: 'The whole window is sent again, every turn', notes: [2, 3] },
      { title: 'Two hours in, the window is nearly full', question: 3 },
      { title: 'Compaction keeps the gist and can lose a rule', notes: [1, 2] },
      {
        title: 'A crowded window hurts recall',
        points: [
          [1, 'Limited attention', 'Every extra token competes for the same budget.'],
          [2, 'Context rot', 'Anthropic’s name for the decline as the window fills.'],
          [3, 'Short beats complete', 'A small, relevant context gives better answers and a smaller bill.'],
        ],
      },
      { title: 'Put only what is needed on the desk', notes: [1, 4] },
      { title: 'Write down what the agent cannot find', notes: [3, 3.4] },
    ],
    [
      { title: 'Say what is wanted, and how to prove it', notes: [1, 2] },
      { title: 'Ask for evidence, not a claim', notes: [1, 3] },
      { title: 'Keep a person on what you cannot undo', notes: [1, 3] },
      { title: 'What does the agent see on this page?', notes: [1, 2], question: 3 },
      { title: 'No filter stops every hidden instruction', notes: [0, 3.3, 3.7] },
      { title: 'Read the changes before you accept the work', notes: [4, 5] },
    ],
  ],
}
export default deck
