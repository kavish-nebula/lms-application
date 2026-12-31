// Claude Code for finance: the same slides as claude-code.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Tuesday. The invoices page is yours now.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: '214 lines, retyped by hand',
        say: "It is Tuesday, and the finance team's invoices page is now yours. The analyst who built it has moved to another job. Last month, the team typed two hundred and fourteen lines from this page again by hand. Your finance manager wants a button that downloads the list as a spreadsheet file, and month end is on Friday. You have never seen the code behind the page.",
        nodes: [0, 2, 3],
        notes: [1, 2, 3.5],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'What you have been asked for',
          body: 'Invoices page | invoices, credit notes | doc | teal {1}\n214 lines | retyped by hand | list | rust {2}\nFriday | month end | calendar | plum {3}',
          notes: ['The analyst who built it has moved on.', 'Slow, and easy to get wrong.', 'The download must work by then.'],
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
        title: 'Last month: “finished”, and the totals were wrong',
        say: 'Last month, an agent said that a change to this page was finished, and that all its tests passed. But it had never run them. The page showed the wrong totals for a whole morning. The agent had also edited an invoice in a closed month, and somebody needed two days to find out why the reports no longer agreed. This time, your name is on the change.',
        notes: [0, 1, 2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '1.2': { notes: [0, 1, 1.6] },
    '1.3': { notes: [2, 4, 4.5] },
    '1.5': { notes: [2, 1, 2.5] },
    '2.2': { notes: [1, 2, 4] },
    '2.3': { focus: [[1, 1, 5, 'The exact commands that prove the work'], [2, 7, 10, 'How amounts are stored'], [3, 13, 13, 'A credit note looks like a positive number'], [4, 14, 14, 'What is closed']] },
    '2.4': { question: 3 },
    '2.5': { notes: [0, 2] },
    '3.2': { notes: [1, 2] },
    '3.6': { notes: [1, 2, 3] },
  },
}
export default deck
