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
        say: `It is Tuesday, and the finance team's invoices page is now yours. The analyst who built it has moved on. Last month, the team retyped two hundred and fourteen lines from this page by hand. Your finance manager wants a button that downloads the list as a spreadsheet file, and month end is on Friday. You have never seen the code behind it.`,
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
        say: 'One colleague says: use Claude Code, it will be done in ten minutes. Claude Code is an AI agent that works inside your project. It can read the files, change them and run commands. But another colleague winces, because of what happened last month.',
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
        say: 'Last month, an agent said that a change to this page was finished, and that all its tests passed. It had never run them. The page showed the wrong totals for a whole morning. It had also edited an invoice in a month that was already closed, and somebody spent two days finding out why the reports no longer agreed.',
        notes: [0, 1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! Totals on the page: wrong for a morning {3}\n! Closed month: 1 invoice edited {4}',
          notes: ['A confident report.', 'It described tests that never happened.', 'People were reading those figures.', 'It took somebody two days to find.'],
        },
      },
      {
        kick: 'The problem',
        title: 'It had real power, and nobody was steering',
        say: 'So what went wrong? An agent like this can reach everything: the page, the tests and the closed months. Steering it is your part: you set the task and the limits, and you judge what comes back. But nobody made it run the tests and show the result. And the closed months had no lock, so nothing stopped it.',
        notes: [2, 3, 4],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'What an agent like this can reach',
          body: 'You | task, limits, review | person | sand @0,1 {1}\nCoding agent | in your terminal | agent | teal @1,1\nPage code | reads and edits | folder | slate @2,0\nTests | do the totals agree? | test | green @2,1 {2}\nClosed months | already reported | lock | rust @2,2 {3}\nYou -> Coding agent : task and limits\nCoding agent -> Page code\nCoding agent -> Tests\nCoding agent -> Closed months',
          notes: ['You set the task and the limits, then judge what comes back.', 'A check it can run turns “looks done” into “is done”.', 'A closed month needs a hard lock, not a polite request.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Work in four steps',
        say: 'The solution is to work in four steps. First, let Claude Code explore, and ask it where the total on the page comes from. Then agree a plan, before it edits anything. Then let it build, with a check that either passes or fails. And at the end, read the changes yourself before you accept them.',
        nodes: [1, 2, 3, 4],
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'Four steps',
          body: 'Explore | ask about the total | search | slate {1}\nPlan | agree the approach | list | plum {2}\nBuild | with a check to pass | test | teal {3}\nReview | read the changes | eye | rust {4}',
          notes: ['Questions change nothing, so start there.', 'A wrong idea is cheap to fix here.', 'It passes or it fails. No opinions.', 'You sign it, so you read it.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Give it a check, and a lock',
        say: 'Here is how you ask. Say what you want: a download button on the invoices page. Give it a check you already trust, a control total: the rows in the file must add up to the total on the page, credit notes included, and ask to see the output. And put the closed months behind a lock, in the project settings. A request can be missed, but a lock holds.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your request, and your lock',
          body: 'Add a download button to the invoices page. {1}\nFirst write a test: the rows in the file must add up\nto the total on the page, credit notes included.\nThen make it pass, run all the tests,\nand show me the output. {2}\n\n# In the project settings:\nNever edit a closed month. {3}',
          notes: ['What you want, in plain words', 'Proof, not a promise', 'A hard limit, not a polite request'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you can put your name on it',
        say: 'Look at the difference. Last month there was a promise, and the reports no longer agreed. This time you have test results you can read, changes you have seen, and closed months that were locked. That is work you can sign before Friday. In this module, you will follow this change from the first question to the final review.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: Last month {1}\n"Finished. All tests pass."\n! The tests were never run\n! The totals were wrong for a morning\n! A closed month was changed\n---\ngood: This time {2}\nThe file and the page add up to the same total.\nThe closed months are locked.\n= You agreed the plan\n= You can read the results\n= You have seen every change',
          notes: ['A promise.', 'Work you can check and sign.'],
        },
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
