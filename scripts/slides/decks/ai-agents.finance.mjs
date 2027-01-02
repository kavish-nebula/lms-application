// AI agents for finance: the same slides as ai-agents.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'One o’clock. The books close at five.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'Before lunch, you hand over the bank reconciliation',
        say: "It is the third working day of the month, and last month's books close at five o'clock today. The bank reconciliation does not balance: the ledger and the bank statement show different amounts. You have a lot to do, so before lunch you give the job to an AI agent. An agent does not only answer questions. It can open the ledger and change it by itself.",
        nodes: [0, 1, 2],
        notes: [0, 1, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'Month end | books close at 5 | calendar | rust {1}\nReconciliation | does not balance | book | slate {2}\nAI agent | gets the job | agent | plum {3}',
          notes: ['After that, the month is final.', 'The ledger and the bank disagree.', 'It can open the ledger and change it for you.'],
        },
      },
      {
        kick: "The problem",
        title: "It will do whatever your words allow",
        say: 'But the agent can do anything that you do not forbid. It needs to read the ledger. It could also change an amount, change how amounts are rounded, or delete an entry. And you will be in a meeting, so nobody is watching. Your finance manager will ask you if the month can be closed.',
        notes: [1, 2.6, 3],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '2.6': { notes: [1, 3.6] },
    '3.4': { title: 'What does the agent see in this invoice?' },
  },
}
export default deck
