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
        say: `It is Tuesday, and the clinic's shift-swap page is now yours. The colleague who built it has left. Yesterday, somebody swapped from a night straight into a late, and nobody noticed until they turned up exhausted. The nurse in charge wants the page to warn when a swap leaves too little rest, and the next rota goes out on Friday. You have never seen the code behind it.`,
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
        title: 'Last month: “finished”, and the night team was locked out',
        say: 'Last month, an agent said that a change to this page was finished, and that all its tests passed. It had never run them. The page would not open for the whole night team. It had also edited a rota that was already published, and two people came in on the wrong day.',
        notes: [0, 1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! Swap page: would not open all night {3}\n! Published rota: edited, 2 people misled {4}',
          notes: ['A confident report.', 'It described tests that never happened.', 'The night team could not swap a shift.', 'A file it should never have touched.'],
        },
      },
      {
        kick: 'The problem',
        title: 'It had real power, and nobody was steering',
        say: 'So what went wrong? An agent like this can reach everything: the page, the tests and the published rotas. Steering it is your part: you set the task and the limits, and you judge what comes back. But nobody made it run the tests and show the result. And the published rotas had no lock, so nothing stopped it.',
        notes: [2, 3, 4],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'What an agent like this can reach',
          body: 'You | task, limits, review | person | sand @0,1 {1}\nCoding agent | in your terminal | agent | teal @1,1\nPage code | reads and edits | folder | slate @2,0\nTests | pass or fail | test | green @2,1 {2}\nPublished rotas | staff rely on them | lock | rust @2,2 {3}\nYou -> Coding agent : task and limits\nCoding agent -> Page code\nCoding agent -> Tests\nCoding agent -> Published rotas',
          notes: ['You set the task and the limits, then judge what comes back.', 'A check it can run turns “looks done” into “is done”.', 'A published rota needs a hard lock, not a polite request.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Work in four steps',
        say: 'The solution is to work in four steps. First, let Claude Code explore, and ask it what happens when two people swap a shift. Then agree a plan, before it edits anything. Then let it build, with a check that either passes or fails. And at the end, read the changes yourself before you accept them.',
        nodes: [1, 2, 3, 4],
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'Four steps',
          body: 'Explore | ask how a swap works | search | slate {1}\nPlan | agree the approach | list | plum {2}\nBuild | with a check to pass | test | teal {3}\nReview | read the changes | eye | rust {4}',
          notes: ['Questions change nothing, so start there.', 'Should it warn, or refuse? Decide here.', 'It passes or it fails. No opinions.', 'You sign it, so you read it.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Give it a check, and a lock',
        say: `Here is how you ask. Say what you want: a warning when a swap leaves less than twelve hours' rest, which is this clinic's own rule. Give it the check: a test with a night that ends at eight in the morning, and a late that starts at one the same day, and ask to see the output. And put the published rotas behind a lock, in the project settings. A request can be missed, but a lock holds.`,
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your request, and your lock',
          body: 'Warn when a swap leaves less than 12 hours’ rest. {1}\nFirst write a test: a night that ends at 08:00,\nthen a late at 13:00 the same day, must warn.\nThen make it pass, run all the tests,\nand show me the output. {2}\n\n# In the project settings:\nNever edit a published rota. {3}',
          notes: ['What you want, in plain words', 'Proof, not a promise', 'A hard limit, not a polite request'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you can put your name on it',
        say: 'Look at the difference. Last month there was a promise, and two people came in on the wrong day. This time you have test results you can read, changes you have seen, and published rotas that were locked. That is work you can sign before Friday. In this module, you will follow this change from the first question to the final review.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: Last month {1}\n"Finished. All tests pass."\n! The tests were never run\n! The night team was locked out\n! Two people came on the wrong day\n---\ngood: This time {2}\nThe tests ran, and here is the output.\nThe published rotas are locked.\n= You agreed the plan\n= You can read the results\n= You have seen every change',
          notes: ['A promise.', 'Work you can check and sign.'],
        },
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
