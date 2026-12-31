// The slide plan for this module. prompt-engineering.mjs explains each field.
const deck = {
  title: 'Google Antigravity',
  cover: { title: "“Done, all tests pass.” The meeting is in an hour." },
  hook: {
    title: "“Done, all tests pass.” The meeting is in an hour.",
    parts: [
      {
        kick: "The situation",
        title: "The director wants to choose a week",
        say: "The director likes Sam's complaints tool, and always opens it on a phone. Now the director wants one more thing: a button to choose which week to view. So Sam gives the job to a coding agent. That is an AI that writes and changes software by itself.",
        nodes: [0, 1, 2],
        notes: [0, 1, 2],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: "The job",
          body: "The director | reads it on a phone | person | teal {1}\nWeek button | the new wish | calendar | rust {2}\nCoding agent | gets the job | agent | plum {3}",
          notes: ["This is where the tool has to work.", "A small change to a page people use.", "It works by itself, without Sam."],
        },
      },
      {
        kick: "The situation",
        title: "Twenty minutes later: “Done, all tests pass.”",
        say: 'Sam writes only one line: add a button to choose the week. Twenty minutes later, the agent replies. Done, all tests pass. The tests are small automatic checks on the code, and it is true that they pass.',
        notes: [0, 2],
        figure: {
          kind: 'window',
          variant: 'terminal',
          title: "Coding agent",
          body: "> add a button to choose the week {1}\nDone, all tests pass. {2}",
          notes: ["One line, and nothing about phones.", "True, as far as the tests go."],
        },
      },
      {
        kick: "The problem",
        title: "Every test passes. Nobody has seen the page.",
        say: "But the tests check only the code, not the page that people see. Every test passes. Nobody has looked at the page on a phone yet, not Sam and not the agent. And the director's meeting is in one hour.",
        notes: [1, 2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: [
    [
      { title: 'From finishing your line to finishing the task', nodes: [2, 3, 4, 5], notes: [4, 5] },
      { title: 'One agent, four ways to reach it', notes: [3, 4, 5.5], at: { 'Agent core': [1.5, 1.5] }, down: true },
      { title: 'Brief it, then let it plan', notes: [3, 5, 6] },
      { title: 'Three agents, one folder', question: 3 },
      {
        title: 'Give each agent its own copy',
        notes: [2, 4],
        at: { 'Main folder': [0, 1], 'Agent A': [1.5, 0], 'Agent B': [1.5, 1], 'Agent C': [1.5, 2], Review: [3, 1] },
      },
      { title: 'Pick a model, or pair two', notes: [3, 3.6] },
    ],
    [
      { title: 'Review the evidence, not the log', notes: [2, 2.5, 2.8] },
      {
        title: 'Read the plan like a colleague’s proposal',
        file: 'implementation_plan.md',
        focus: [
          [1, 3, 4, 'Is this the goal you gave?'],
          [2, 15, 17, 'A check you could repeat yourself'],
          [4, 9, 9, 'Not asked for: changes shared data'],
          [5, 13, 13, 'Not asked for: a new add-on'],
        ],
      },
      { title: 'Comment on the line that worries you', notes: [1, 1.6, 2] },
      { title: 'Two comments, then Proceed', question: 3 },
      { title: 'The plan changes before the code does', notes: [2, 3] },
      { title: 'The walkthrough shows its proof', notes: [3, 4, 4.5] },
      { title: 'Match the gate to the risk', notes: [1, 2] },
    ],
    [
      { title: 'Three presets, from careful to unrestricted', notes: [4, 3, 1] },
      {
        title: 'Allow, ask or deny, command by command',
        file: 'settings.json',
        focus: [
          [1, 3, 7, 'Runs without asking'],
          [2, 8, 10, 'Always asks first'],
          [3, 11, 15, 'Never runs'],
        ],
      },
      { title: 'Two rules match. Which one wins?', question: 4 },
      { title: 'Deny wins', notes: [2, 0, 3] },
      { title: 'An agent that looks at the page', notes: [1, 1.4, 1.8] },
      {
        title: 'Write down what it should keep',
        file: 'AGENTS.md',
        focus: [
          [2, 3, 6, 'Your commands'],
          [2.4, 8, 11, 'The way you do things'],
          [2.8, 13, 15, 'The evidence you expect'],
        ],
      },
      { title: 'Your habits are the safety net', notes: [3, 4] },
    ],
  ],
}
export default deck
