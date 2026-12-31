// Claude Code for IT and software: the same slides as claude-code.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Your first week. 40,000 lines you have never seen.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'Your first ticket: customers are losing events',
        say: "It is Tuesday of your first week on the integrations team. The code has forty thousand lines, and you have never seen them. Your first ticket says that customers lose events. When a customer's system is down for a minute, the message we send it fails, and it is never sent again. The ticket asks you to retry the failed ones, and the release is on Friday.",
        nodes: [1, 2, 4],
        notes: [1, 3, 4.5],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'What you have been asked for',
          body: 'The repository | 40,000 lines | code | teal {1}\nWebhook deliveries | fail, and are lost | warning | rust {2}\nFriday | the release is cut | calendar | plum {3}',
          notes: ['You have never seen this code.', 'One bad minute, and the event is gone.', 'Failed deliveries must be retried by then.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Two colleagues, two reactions',
        say: 'One colleague says: use Claude Code, it will be done in ten minutes. Claude Code is an AI agent that works inside your project. It can read the files, change them and run commands. But another colleague is worried, because they remember what happened last month.',
        notes: [0, 3],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Two reactions',
          body: 'One colleague {1}\n"Use Claude Code, it will be done in ten minutes."\n= Reads the whole repository\n= Edits files for you\n= Runs commands\n---\nAnother colleague {2}\nWinces, and thinks of last month.\n! An agent worked in this same repository\n! It said the work was finished',
          notes: ['You want this speed.', 'You also have to put your name on the pull request.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Last month: “finished”, and the build broke',
        say: 'Last month, an agent said that a job in this repository was finished, and that all tests passed. But it had never run them. The pull request broke the build. The agent had also edited a database migration, a file that belongs to another team, and it told nobody. This time, your name is on the pull request.',
        notes: [0, 1, 2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '1.3': { notes: [1, 2, 2.5] },
    '2.1': { nodes: [1, 2, 3, 3.4, 3.7], notes: [2, 3.4, 3.7] },
    '2.3': { focus: [[1, 1, 5, 'The exact commands that prove the work'], [1.45, 7, 10, 'Where the code misleads'], [1.75, 12, 14, 'What lives only in people’s heads']] },
    '3.3': { focus: [[1, 3, 3, 'Run without asking'], [1.4, 4, 4, 'Ask before work leaves your machine'], [1.65, 5, 8, 'Off limits in every mode'], [2, 10, 16, 'Run the typecheck before finishing']] },
    '3.5': { notes: [1, 2, 1.5] },
    '3.6': { notes: [2, 2.5, 3] },
  },
}
export default deck
