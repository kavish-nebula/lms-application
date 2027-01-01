// Claude Code for healthcare: the same slides as claude-code.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Tuesday. The shift-swap page is yours now.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'From a night shift, straight into a late',
        say: "It is Tuesday, and the clinic's shift-swap page is now yours. The colleague who built it has left. Yesterday, somebody swapped from a night straight into a late, and nobody noticed until they came in exhausted. The nurse in charge wants a warning when a swap leaves too little rest, and the next rota is on Friday. You have never seen the code behind the page.",
        nodes: [0, 2, 3],
        notes: [1, 2, 3.5],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'What you have been asked for',
          body: 'Shift-swap page | staff trade shifts | calendar | teal {1}\nOne swap | a night, then a late | warning | rust {2}\nFriday | the next rota goes out | team | plum {3}',
          notes: ['The colleague who built it has left.', 'Far too little rest, and no warning.', 'The page must warn people by then.'],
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
          body: 'One colleague {1}\n"Use Claude Code, it will be done in ten minutes."\n= Reads the whole project\n= Changes files for you\n= Runs commands\n---\nAnother colleague {2}\nWinces, and thinks of last month.\n! An agent worked on this same page\n! It said the work was finished',
          notes: ['You want this speed.', 'You also have to put your name on the change.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Last month: “finished”, and the night team was locked out',
        say: 'Last month, an agent said that a change to this page was finished, and that all its tests passed. But it had never run them. The page did not open for the whole night team. The agent had also edited a rota that was already published, and two people came in on the wrong day. This time, your name is on the change.',
        notes: [0, 1, 2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '1.2': { notes: [0, 1, 1.6] },
    '1.3': { notes: [2, 4, 4.5] },
    '1.5': { notes: [3, 2, 3.5] },
    '2.2': { notes: [0, 1, 3] },
    '2.3': { focus: [[1, 1, 5, 'The exact commands that prove the work'], [2, 7, 10, 'What the clinic has decided'], [3, 12, 14, 'The traps']] },
    '3.2': { notes: [1, 2] },
    '3.3': { focus: [[1, 3, 3, 'Run without asking'], [1.6, 4, 4, 'Ask before work leaves your machine'], [2, 5, 9, 'Off limits in every mode'], [3, 11, 17, 'Run the typecheck before finishing']] },
    '3.6': { notes: [1, 2, 4] },
  },
}
export default deck
