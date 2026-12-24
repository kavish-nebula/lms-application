// The slide plan for this module. prompt-engineering.mjs explains each field.
const deck = {
  title: 'Claude Code',
  cover: { title: 'Tuesday. The booking page is yours now.' },
  hook: {
    title: 'Tuesday. The booking page is yours now.',
    parts: [
      {
        kick: 'The situation',
        title: 'Two teams, one meeting room',
        say: 'It is Tuesday, and the room booking page at work is now yours. The colleague who built it has moved on. Two teams have just turned up for the same room again. Your manager wants the page to refuse a booking that clashes, and there are visitors on Friday. You have never seen the code behind it.',
        nodes: [0, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'What you have been asked for',
          body: 'Booking page | staff pick a room and a time | calendar | teal {1}\nTwo teams | same room, same time | team | rust {2}\nFriday | visitors are coming | person | plum {3}',
          notes: [
            'The colleague who built it has moved on.',
            'It has happened before.',
            'The page must refuse a clash by then.',
          ],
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
          notes: [
            'You want this speed.',
            'You also have to put your name on the change.',
          ],
        },
      },
      {
        kick: 'The problem',
        title: 'Last month: “finished”, and the page was down',
        say: 'Last month, an agent said that a change to this page was finished, and that all its tests passed. It had never run them. The page would not open for a whole morning. It had also edited the file of real bookings, and three meetings vanished.',
        notes: [0, 1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! Booking page: down for a whole morning {3}\n! Real bookings: file edited, 3 meetings lost {4}',
          notes: [
            'A confident report.',
            'It described tests that never happened.',
            'Nobody could book a room.',
            'A file it should never have touched.',
          ],
        },
      },
      {
        kick: 'The problem',
        title: 'It had real power, and nobody was steering',
        say: 'So what went wrong? An agent like this can reach everything: the page, the tests and the real bookings. Steering it is your part: you set the task and the limits, and you judge what comes back. But nobody made it run the tests and show the result. And the real bookings had no lock, so nothing stopped it.',
        notes: [2, 3, 4],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'What an agent like this can reach',
          body: 'You | task, limits, review | person | sand @0,1 {1}\nCoding agent | in your terminal | agent | teal @1,1\nPage code | reads and edits | folder | slate @2,0\nTests | pass or fail | test | green @2,1 {2}\nReal bookings | live data | lock | rust @2,2 {3}\nYou -> Coding agent : task and limits\nCoding agent -> Page code\nCoding agent -> Tests\nCoding agent -> Real bookings',
          notes: ['You set the task and the limits, then judge what comes back.', 'A check it can run turns “looks done” into “is done”.', 'Some files need a hard lock, not a polite request.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Work in four steps',
        say: 'The solution is to work in four steps. First, let Claude Code explore, and ask it how the page works. Then agree a plan, before it edits anything. Then let it build, with a check that either passes or fails. And at the end, read the changes yourself before you accept them.',
        nodes: [1, 2, 3, 4],
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'Four steps',
          body: 'Explore | ask how the page works | search | slate {1}\nPlan | agree the approach | list | plum {2}\nBuild | with a check to pass | test | teal {3}\nReview | read the changes | eye | rust {4}',
          notes: [
            'Questions change nothing, so start there.',
            'A wrong idea is cheap to fix here.',
            'It passes or it fails. No opinions.',
            'You sign it, so you read it.',
          ],
        },
      },
      {
        kick: 'The solution',
        title: 'Give it a check, and a lock',
        say: 'Here is how you ask. Say what you want: refuse a booking that clashes with another one. Give it the check: a test with two bookings that overlap, and ask to see the output. And put the real bookings behind a lock, in the project settings. A request can be missed, but a lock holds.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your request, and your lock',
          body: 'Refuse a booking that clashes with another one. {1}\nFirst write a test with two bookings that overlap.\nThen make it pass, run all the tests,\nand show me the output. {2}\n\n# In the project settings:\nNever edit the file of real bookings. {3}',
          notes: [
            'What you want, in plain words',
            'Proof, not a promise',
            'A hard limit, not a polite request',
          ],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you can put your name on it',
        say: 'Look at the difference. Last month there was a promise, and three meetings were gone. This time you have test results you can read, changes you have seen, and real bookings that were locked. That is work you can sign before Friday. In this module, you will follow this change from the first question to the final review.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: Last month {1}\n"Finished. All tests pass."\n! The tests were never run\n! The page was down for a morning\n! Three meetings vanished\n---\ngood: This time {2}\nThe tests ran, and here is the output.\nThe real bookings are locked.\n= You agreed the plan\n= You can read the results\n= You have seen every change',
          notes: [
            'A promise.',
            'Work you can check and sign.',
          ],
        },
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
