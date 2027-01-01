// The slide plan for this module. prompt-engineering.mjs explains each field.
const deck = {
  title: 'How AI agents work',
  cover: { title: "Five minutes until the meeting. One messy file." },
  hook: {
    title: "Five minutes until the meeting. One messy file.",
    parts: [
      {
        kick: "The situation",
        title: "One messy file, and five minutes",
        say: "Sam's complaints file has two hundred and fourteen rows, and the dates are written in many different ways. Sam wants all the dates in one form before the weekly count. So Sam opens an AI agent. An agent does not only answer questions. It can open the file and change it by itself. And Sam has a meeting in five minutes.",
        nodes: [0, 2, 5],
        notes: [0, 4, 5],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: "The job",
          body: "Complaints file | 214 rows, messy dates | doc | slate {1}\nAI agent | gets the job | agent | plum {2}\nMeeting | in five minutes | calendar | rust {3}",
          notes: ["The weekly count depends on it.", "It can open the file and change it.", "Sam will not be there while it works."],
        },
      },
      {
        kick: "The problem",
        title: "It will do whatever Sam’s words allow",
        say: 'But the agent can do anything that Sam does not forbid. It needs to read the file. It could also change any row, delete rows, or save over the original. And Sam will be in a meeting, so nobody is watching. If it changes the wrong thing, the weekly count will be wrong, and Sam may not notice.',
        notes: [1, 2.6, 3],
        figure: 'module',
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
      { title: 'Ask for proof, not a claim', notes: [1, 3] },
      { title: 'Keep a person on what you cannot undo', notes: [1, 3] },
      { title: 'What does the agent see on this page?', notes: [1, 2], question: 3 },
      { title: 'No filter stops every hidden instruction', notes: [0, 3.3, 3.7] },
      { title: 'Read the changes before you accept the work', notes: [4, 5] },
    ],
  ],
}
export default deck
