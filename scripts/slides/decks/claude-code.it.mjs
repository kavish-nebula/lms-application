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
        say: `It is Tuesday of your first week on the integrations team. The code is forty thousand lines that you have never seen. Your first ticket says that customers lose events. Whenever a customer's system has a bad minute, the message we send it fails, and it is never sent again. The ticket asks you to retry the failed ones, and the release is cut on Friday.`,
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
        say: 'One colleague says: use Claude Code, it will be done in ten minutes. Claude Code is an AI agent that works inside your project. It can read the files, change them and run commands. But another colleague winces, because of what happened last month.',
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
        say: 'Last month, an agent said that a task in this repository was finished, and that all tests passed. It had never run them. The pull request broke the build. It had also quietly edited a database migration, a file that belongs to another team.',
        notes: [0, 1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What happened last month',
          body: 'The agent said: finished, all tests pass {1}\n\n! Tests it had run: none {2}\n! The build: broken {3}\n! Another team’s migration: edited {4}',
          notes: ['A confident report.', 'It described tests that never happened.', 'The pull request stopped everyone.', 'A file it should never have touched.'],
        },
      },
      {
        kick: 'The problem',
        title: 'It had real power, and nobody was steering',
        say: 'So what went wrong? An agent like this can reach everything: the code, the tests and the migrations. Steering it is your part: you set the task and the limits, and you judge what comes back. But nobody made it run the tests and show the result. And the migrations had no lock, so nothing stopped it.',
        notes: [2, 3, 4],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'What an agent like this can reach',
          body: 'You | task, limits, review | person | sand @0,1 {1}\nCoding agent | in your terminal | agent | teal @1,1\nRepository | reads and edits | folder | slate @2,0\nTest suite | pass or fail | test | green @2,1 {2}\nMigrations | another team’s | lock | rust @2,2 {3}\nYou -> Coding agent : task and limits\nCoding agent -> Repository\nCoding agent -> Test suite\nCoding agent -> Migrations',
          notes: ['You set the task and the limits, then judge what comes back.', 'A check it can run turns “looks done” into “is done”.', 'Some files need a hard lock, not a polite request.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Work in four steps',
        say: 'The solution is to work in four steps. First, let Claude Code explore, and ask it where deliveries are sent. Then agree a plan, before it edits anything. Then let it build, with a check that either passes or fails. And at the end, read the diff yourself before you open the pull request.',
        nodes: [1, 2, 3, 4],
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'Four steps',
          body: 'Explore | ask how it works | search | slate {1}\nPlan | agree the approach | list | plum {2}\nBuild | with a check to pass | test | teal {3}\nReview | read the diff | eye | rust {4}',
          notes: ['Questions change nothing, so start there.', 'A wrong idea is cheap to fix here.', 'It passes or it fails. No opinions.', 'You sign it, so you read it.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Give it a check, and a lock',
        say: 'Here is how you ask. Say what you want: retry failed deliveries. Give it the check: a test where the first try fails and the second one works, which must end as delivered after two attempts, and ask to see the output. And put the migrations behind a lock, in the project settings. A request can be missed, but a lock holds.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your request, and your lock',
          body: 'Retry failed webhook deliveries. {1}\nFirst write a failing test: a 503, then a 200,\nmust end as delivered after two attempts.\nThen make it pass, run npm test,\nand show me the output. {2}\n\n# In the project settings:\nNever edit server/db/migrations/. {3}',
          notes: ['What you want, in plain words', 'Proof, not a promise', 'A hard limit, not a polite request'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you can put your name on it',
        say: 'Look at the difference. Last month there was a promise, and a broken build. This time you have test output you can read, a diff you have seen, and migrations that were locked. That is a pull request you can sign before Friday. In this module, you will follow this change from the first question to the final review.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: Last month {1}\n"Finished. All tests pass."\n! The tests were never run\n! The build was broken\n! Another team’s file was changed\n---\ngood: This time {2}\nThe tests ran, and here is the output.\nThe migrations are locked.\n= You agreed the plan\n= You can read the output\n= You have seen the whole diff',
          notes: ['A promise.', 'Work you can check and sign.'],
        },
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
