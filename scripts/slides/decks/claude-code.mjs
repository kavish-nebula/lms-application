// The slide plan for this module. prompt-engineering.mjs explains each field.
const deck = {
  title: 'Claude Code',
  cover: { title: "The tool is ready. The total is not right." },
  hook: {
    title: "The tool is ready. The total is not right.",
    parts: [
      {
        kick: "The situation",
        title: "A tool, built in ten minutes",
        say: 'Sam needs a small tool that counts the weekly complaints. So Sam asks an AI coding agent to build one. Ten minutes later, the tool is ready. Sam has not read the code. And the director wants to use the tool from today.',
        nodes: [0, 1, 4],
        notes: [0, 1, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: "What happened this morning",
          body: "Complaints file | 214 complaints | doc | slate {1}\nCoding agent | built the tool | agent | plum {2}\nThe director | wants it today | person | teal {3}",
          notes: ["What the tool has to count.", "Ten minutes, and nobody has read the code.", "People will decide with these numbers."],
        },
      },
      {
        kick: "The situation",
        title: "It looks finished",
        say: 'The tool looks good. It has a clear title, a short list and a total. There is no error and no warning. Anybody would think that it is finished.',
        notes: [1, 2],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: "Weekly complaints",
          body: "# Last week, by problem\nMissed engineer visits\nEvening wifi drops\nLong phone waits\nEverything else\n\nTotal complaints: 187 {1}\n= Finished, no errors {2}",
          notes: ["A clear total at the bottom.", "Nothing looks wrong."],
        },
      },
      {
        kick: "The problem",
        title: "But 27 complaints are missing",
        say: 'Then Sam looks at the file itself. The file has two hundred and fourteen complaints. The tool says one hundred and eighty-seven. So twenty-seven complaints are missing, and the screen shows no error. Nobody else would notice this.',
        notes: [1, 2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: [
    [
      { title: 'A loop you can step into at any moment', notes: [1, 1.6, 2] },
      { title: 'Install it, then start in the right folder', notes: [0, 2, 3] },
      { title: 'Ask questions before you ask for changes', notes: [1, 3, 3.5] },
      { title: 'Reading is free. Changes may need your yes.', question: 3 },
      { title: 'Read the command, then answer', notes: [0, 1, 3] },
      { title: 'Five modes on one dial', nodes: [1, 2, 3, 4, 5], notes: [3, 4, 5] },
      { title: 'The diff shows what really happened', notes: [2, 3, 4] },
    ],
    [
      { title: 'Explore, plan, build against a check, commit', nodes: [1, 2, 3, 3.5, 4], notes: [2, 3.5, 4] },
      { title: 'See the plan before any file changes', notes: [0, 1, 1.6] },
      {
        title: 'Write down only what the code cannot say',
        file: 'CLAUDE.md',
        focus: [
          [1, 1, 5, 'The exact commands that prove the work'],
          [3, 7, 10, 'Where the code misleads'],
          [3.6, 12, 14, 'What lives only in people’s heads'],
        ],
      },
      { title: '“Done”, says Claude. Is it?', notes: [1, 1.5], question: 2 },
      { title: 'Put the check inside the request', notes: [0, 1] },
      { title: 'Old tasks cost you on every turn', notes: [3, 2, 0] },
      { title: 'Rewind makes bold tries cheap', notes: [1, 1.5, 2] },
    ],
    [
      { title: 'A request is not a lock', notes: [1, 3], question: 4 },
      { title: 'Guidelines bend. Guarantees hold.', notes: [0, 1] },
      {
        title: 'Deny first, then ask, then allow',
        file: '.claude/settings.json',
        focus: [
          [1, 3, 3, 'Run without asking'],
          [1.6, 4, 4, 'Ask before work leaves your machine'],
          [2, 5, 8, 'Off limits in every mode'],
          [3, 10, 16, 'Run the typecheck before finishing'],
        ],
      },
      { title: 'Subagents bring back only the answer', notes: [0, 2, 0.7] },
      { title: 'Skills hold a procedure until it is needed', notes: [2, 3, 1] },
      { title: 'Connect other systems, if you trust them', notes: [1, 3.5, 4] },
      { title: 'When nobody is watching, decide in advance', notes: [0, 0.5, 0.8] },
    ],
  ],
}
export default deck
