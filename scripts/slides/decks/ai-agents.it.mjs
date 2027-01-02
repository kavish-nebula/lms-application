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
        say: "The release goes out at five o'clock today, and the checkout tests are failing. Until they pass, you do not know if customers will pay the right price. You have a lot to do, so before lunch you give the job to a coding agent. An agent does not only answer questions. It can open your files, change them and run commands by itself.",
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
        kick: "The problem",
        title: "It will do whatever your words allow",
        say: 'But the agent can do anything that you do not forbid. It needs to read the code and the tests. It could also edit any file, change how discounts are rounded, or delete a test. And you will be in a meeting, so nobody is watching. Your lead will ask you if the release is safe.',
        notes: [1, 2.6, 3],
        figure: 'module',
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
