import { edition, step, wstep, q, order, gap, spot, sort, write, fig, answer } from '../../helpers.mjs'

/* ───────── Claude Code, set in IT and software ─────────
   Laid over ../claude-code.mjs. Same steps, same kinds of task, right answer in the same place.
   Written for people who already build software, so terms such as repository, diff and pull
   request are used without explanation. What is being built is a webhook service, relay.
   The pre-check, quiz, objectives and cheat sheet come from the general version. */

const L = (...xs) => xs.join('\n')

/* ───────── Hook ───────── */

const hook = {
  scenario: L(
    'It is Tuesday of your first week on the integrations team. Your first ticket reads: "Retry failed webhook deliveries. Customers lose events whenever their endpoint has a bad minute. The release is cut on Friday." The repository is 40,000 lines you have never seen.',
    '',
    'One colleague says, "Use Claude Code, it will be done in ten minutes." Another winces. Last month an agent "finished" a task in this repo, reported that all tests passed, and the pull request broke the build: it had never run them. It had also quietly edited a database migration that belongs to another team.',
    '',
    'You want the speed. You also have to put your name on the pull request.',
  ),
  guess: q(
    'Before any teaching, a first guess. What most often separates a good Claude Code session from a bad one?',
    ['Whether the agent has a check it can run, such as tests', 'An agent stops when the work looks done. With something that passes or fails, it can find and fix its own mistakes before you see them.'],
    [
      ['How long and detailed the very first prompt is', 'Specific prompts help, but a long prompt with no way to check the result still ends with "looks done" rather than "is done".'],
      ['Whether you personally approve every single action', 'Approving everything feels safe, but after the tenth prompt most people stop reading. Checks and hard rules do more than clicks.'],
      ['Which Claude model is selected for the session', 'The default model handles most coding well. A stronger model without a check still cannot prove its work.'],
    ],
  ),
  figure: fig('iso', 'blocks', 'An agent with real reach into your project', L(
    'You | task, limits, review | person | sand @0,1 {1}',
    'Claude Code | agent in your terminal | agent | teal @1,1',
    'Repo files | reads and edits | folder | slate @2,0',
    'Test suite | pass or fail | test | green @2,1 {2}',
    'Git and PRs | branch, commit | branch | plum @2,2',
    'Migrations | owned by another team | lock | rust @3,0 {3}',
    'You -> Claude Code : task and limits',
    'Claude Code -> Repo files : reads, edits',
    'Claude Code -> Test suite : runs checks',
    'Claude Code -> Git and PRs : commits',
    'Repo files -> Migrations : must not change',
  ), [
    'You set the task and the limits, then judge what comes back.',
    'A check it can run turns "looks done" into "is done".',
    'Some files need a hard lock, not a polite request.',
  ]),
  say: 'Picture your first week on a new team. The code is unfamiliar, the deadline is Friday, and there is a tool that can read the whole repository, edit files and run commands for you. That is real power, and power needs steering. In this module you will learn to let the agent explore, agree a plan with it, give it a way to prove its work, and set limits it cannot cross. Then you will ship a real feature with it.',
}

/* ───────── Lesson 1 ───────── */

const lesson1 = {
  transcript: L(
    'Claude Code is an agentic coding tool. Unlike a chat window, it works inside your project: it reads files, searches the code, edits files and runs commands such as your tests. It works in a loop of three phases, gather context, take action and verify results, and each result shapes its next move. You are part of the loop: press Escape at any time to stop it and redirect.',
    '',
    'Install it with the native installer (one line on macOS, Linux and WSL, and a PowerShell equivalent on Windows), then change into your project folder and run claude. You sign in on first use. Start in the right folder, because that folder is what Claude works on.',
    '',
    'In an unfamiliar repository, begin with questions: what does this project do, where are deliveries sent, how do tests run. Claude finds and reads the files itself. Reading inside your project needs no approval.',
    '',
    'Changing things is different. The permission mode decides what Claude may do without asking. Manual asks before file edits and most shell commands. Accept edits lets file edits through. Plan researches and proposes without editing. Auto lets routine work run while a separate classifier model checks each action and blocks risky ones; most interactive terminal sessions now start in auto. Bypass permissions skips the checks and belongs only in a disposable container. Shift+Tab cycles the modes. Deny rules hold in every mode.',
    '',
    'When a permission prompt appears, read the exact command before answering. Finally, read the diff before you accept any work: the summary says what Claude meant to do, the diff shows what it did.',
  ),
  steps: [
    step(
      'Claude Code is an agent. It gathers context, takes action and checks the result, looping until the task is done.',
      'Unlike a chat window, Claude Code works inside your project. It reads files, searches, edits code and runs commands such as your tests, and each result shapes its next move. You are part of the loop too: you can stop it, correct it or point it somewhere else at any moment. Keep this picture in mind, because every good habit in this module strengthens one part of the loop.',
      {
        figure: fig('flow', 'loop', 'The agentic loop', L(
          'Your prompt | the task | chat | sand',
          'Gather context | read, search | search | teal {1}',
          'Take action | edit, run commands | tool | plum',
          'Verify results | tests, output | test | green {2}',
          'You steer | stop or correct | person | rust {3}',
        ), [
          'It reads what it needs. You do not paste code in.',
          'This phase is only as good as the checks it can run.',
          'Press Escape at any point to stop and redirect.',
        ]),
      },
    ),
    step(
      'Install with one command, then run claude inside your project folder. You sign in on first use.',
      'On macOS, Linux or WSL the native installer is a single line, and on Windows there is a PowerShell version. Native installs keep themselves up to date in the background. Then move into the project folder and type claude. Starting in the right folder matters, because that folder is the workspace Claude can see and change, and its project memory file is read from there.',
      {
        figure: fig('window', 'terminal', 'Terminal', L(
          '# macOS, Linux, WSL',
          '$ curl -fsSL https://claude.ai/install.sh | bash {1}',
          '# Windows PowerShell',
          '$ irm https://claude.ai/install.ps1 | iex',
          '$ claude --version',
          '# prints a version number followed by (Claude Code)',
          '$ cd ~/code/relay {2}',
          '$ claude',
          '# first run: sign in through your browser {3}',
        ), [
          'One line installs it; native installs update themselves.',
          'Start inside the project: that folder is the workspace.',
          'Sign in with a Claude plan or a Console account.',
        ]),
      },
    ),
    step(
      'Start with questions, not changes. Claude finds and reads the files it needs and explains the code in plain language.',
      'In an unfamiliar repository, your first prompts should be questions: what does this project do, where are deliveries sent, how are tests run. Claude searches and reads on its own, so you do not need to name files. Reading inside your project needs no approval, and the answer gives you two things: a map of the code, and a feel for whether the agent has understood it.',
      {
        figure: fig('window', 'terminal', 'relay: claude', L(
          '> what does this project do, and where are webhooks sent?',
          '~ Search "webhook" in web/ and server/ {1}',
          '~ Read package.json',
          '~ Read server/webhooks/send.ts',
          '~ Read server/lib/queue.ts',
          'A webhook service: Express API and workers in server/, {2}',
          'React dashboard in web/. Deliveries go out from',
          'server/webhooks/send.ts, once each: a failure is recorded',
          'and never tried again.',
          'Tests use Vitest: npm test runs the whole suite. {3}',
        ), [
          'It finds the relevant files itself.',
          'A plain summary you can check against the code.',
          'Note how tests run: you will need this later.',
        ]),
      },
    ),
    step(
      'Reading is free. Before an edit or a shell command that is not read-only, Claude Code may stop and ask you. How often depends on the permission mode.',
      'Changing things is different from reading them. In Manual mode, every file edit and every shell command outside a short read-only list waits for your answer. Suppose you have asked Claude to add a test and run the suite. Before you look at the next screen, decide what you expect to happen when it first wants to run the tests.',
      {
        predict: q(
          'You are in Manual mode. Claude has written a test and now wants to run npm test for the first time. What happens next?',
          ['It shows the command and asks, offering once or from now on', 'Manual mode asks before shell commands that are not read-only, and one answer saves a rule so the same command stops asking.'],
          [
            ['It runs the tests at once because tests are harmless', 'In Manual mode Claude Code does not judge harmlessness. A command needs your approval unless a rule allows it.'],
            ['It refuses, because Manual mode cannot run commands', 'Manual mode can run any command you approve. It simply asks first.'],
            ['It runs them, then tells you afterwards what it ran', 'That is closer to how auto mode feels. Manual mode asks before, not after.'],
          ],
        ),
      },
    ),
    step(
      'The prompt names the exact command. You can allow it once, allow it from now on in this project, or say no.',
      'Read the command before you answer, every time. Allowing it from now on saves a rule for this project, which suits safe, repetitive commands like your test runner. Saying no is not a dead end: tell Claude in your next message what you would like instead. If you catch yourself approving without reading, that is the moment to add rules or change mode, not to keep clicking.',
      {
        figure: fig('window', 'terminal', 'relay: claude', L(
          '~ Write server/webhooks/send.test.ts',
          '? Bash command: npm test {1}',
          '? Run the test suite',
          '? Do you want to proceed?',
          '1. Yes',
          "2. Yes, and don't ask again for: npm test * {2}",
          '3. Yes, and switch to auto mode {3}',
          '4. No',
        ), [
          'The exact command is shown. Read it before answering.',
          'Saves a rule for this project, so test runs stop asking.',
          'Hands routine approvals to auto mode\'s classifier.',
        ]),
      },
    ),
    step(
      'Shift+Tab cycles the permission mode. Most terminal sessions start in auto mode, where a classifier reviews each action and blocks risky ones.',
      'Think of the modes as a dial. Manual asks before most changes. Accept edits lets file edits through but still asks about most commands. Plan researches and proposes without editing. Bypass, which appears only if it has been turned on, skips the checks and belongs only in a throwaway container. Auto lets routine work run while a separate model checks each action and stops things like force pushes or production deploys. Deny rules hold in every mode.',
      {
        figure: fig('flow', 'line', 'Permission modes, cycled with Shift+Tab', L(
          'Manual | asks before changes | person | sand',
          'Accept edits | edits without asking | file | teal',
          'Plan | proposes, no edits | list | slate {1}',
          'Bypass | only if turned on | warning | rust {2}',
          'Auto | classifier reviews | shield | green {3}',
        ), [
          'For exploring and agreeing an approach first.',
          'Skips most checks: use only on a disposable machine.',
          'The usual start; your organisation can switch it off.',
        ]),
      },
    ),
    step(
      'Before you accept any work, read the diff. The /diff command shows every change in your working tree, including Claude\'s edits.',
      'Claude\'s summary tells you what it meant to do. The diff tells you what it actually did. Read every changed line as you would a colleague\'s pull request. Look for files you did not expect to change, tests that were weakened, and anything that touches security or data. If something has drifted, press Escape and redirect early, while the fix is still small.',
      {
        figure: fig('window', 'terminal', 'relay: /diff', L(
          '> /diff',
          'server/webhooks/send.ts                   +18 -1 {1}',
          'web/src/pages/Deliveries.tsx              +6 -0',
          'server/db/migrations/0042_deliveries.sql  +2 -0 {2}',
          '+ if (res.status >= 500) {',
          "+   await queue.add('deliver', { id, attempt: attempt + 1 })",
          '+ }',
          '# A migration changed? You never asked for that. {3}',
        ), [
          'Start with the list of files: is anything unexpected?',
          'A change in a folder another team owns.',
          'Stop and ask why before going any further.',
        ]),
      },
    ),
  ],
  check: q(
    'Which statement about Claude Code\'s permission modes is true?',
    ['Deny rules still block actions in every mode, even bypass', 'Deny rules are applied by Claude Code itself, so no mode can switch them off.'],
    [
      ['Plan mode lets Claude edit files but not run commands', 'Plan mode is the other way round: Claude reads and may run commands to explore, but proposes edits instead of making them.'],
      ['Auto mode never blocks anything; it equals bypass', 'Auto mode has a classifier that blocks risky actions. Bypass skips those checks.'],
      ['Manual mode cannot run shell commands at all', 'Manual mode runs any command you approve. It asks first.'],
    ],
  ),
  again: q(
    'You want Claude to study the delivery worker and propose an approach, but not to edit any file yet. Which permission mode fits?',
    ['Plan mode, which researches and proposes without editing', 'Claude reads, explores and writes a proposal. The edits wait until you approve it.'],
    [
      ['Accept edits, because you can always revert them with git', 'Accept edits lets file changes through without asking, which is the opposite of what you want here.'],
      ['Auto mode, because its classifier will block every edit', 'The classifier blocks risky actions. Ordinary file edits go ahead.'],
      ['Bypass permissions, because nothing will interrupt you', 'Bypass skips the checks. It is the least suitable mode for a careful first look.'],
    ],
  ),
}

/* ───────── Lesson 2 ───────── */

const lesson2 = {
  transcript: L(
    'For anything bigger than a small fix, work in four moves: explore, plan, implement against a check, then commit. Exploring means Claude reads the relevant code before deciding anything. Planning means you see the approach while it is still cheap to change.',
    '',
    'Plan mode makes this easy. Press Shift+Tab until the mode shows plan, or type /plan followed by the task. Claude reads and explores, writes a plan and waits. You can approve it and let Claude work in auto mode, approve it and review each edit yourself, or keep planning and say what to change. Ctrl+G opens the plan in your text editor.',
    '',
    'CLAUDE.md is project memory: a markdown file Claude reads at the start of every session. Keep it short. Include the exact commands that prove work is correct, places where the code misleads, and decisions that are not written anywhere in the repo. Leave out what Claude can see for itself. /init drafts a first version; /memory opens the file.',
    '',
    'The most common failure is an agent that says done when nothing checked the work. Give it something that passes or fails, such as a failing test to turn green, a typecheck or a screenshot to compare, and ask for the command and its output.',
    '',
    'Everything in the session shares one context window. Use /clear between unrelated tasks, /compact with a focus in long ones, and /context to see what fills it.',
    '',
    'Every prompt creates a checkpoint. Press Escape to stop a turn. Press Escape twice on an empty prompt, or run /rewind, to restore code, conversation or both. Changes made only by shell commands are not restored, so keep using git.',
  ),
  steps: [
    step(
      'For anything bigger than a one-line fix, work in four moves: explore, plan, implement against a check, then commit.',
      'Jumping straight to code is how agents solve the wrong problem with great confidence. Exploring first means Claude reads the relevant code before it decides anything. Planning means you see the approach while it is still cheap to change. Then it implements and checks the work against something that passes or fails. For a typo, skip the plan. For a feature across several files, the plan pays for itself.',
      {
        figure: fig('flow', 'line', 'Explore, plan, implement, commit', L(
          'Explore | read, ask questions | search | teal',
          'Plan | agree the approach | list | plum {1}',
          'Implement | small steps | code | sand',
          'Verify | tests, typecheck | test | green {2}',
          'Commit | message and PR | branch | slate {3}',
        ), [
          'The cheapest place to catch a wrong approach.',
          'A check that passes or fails, not "looks fine".',
          'Small, reviewed commits a teammate can follow.',
        ]),
      },
    ),
    step(
      'In plan mode Claude explores and writes a plan, but does not edit files with its tools until you approve. Enter it with Shift+Tab or /plan.',
      'In plan mode Claude reads files and runs commands to explore, then presents a plan and waits. You get three choices: approve and let it work in auto mode, approve but check each edit yourself, or keep planning and say what to change. Control G opens the plan in your editor. One caution: a shell command run while planning can still change files.',
      {
        figure: fig('window', 'terminal', 'relay: plan mode', L(
          '> /plan retry failed webhook deliveries {1}',
          '~ Read server/webhooks/send.ts',
          '~ Read server/lib/queue.ts',
          'Plan:',
          '1. Add a backoff helper: how long to wait before attempt n',
          '2. Requeue a failed delivery, up to five attempts',
          '3. Show the attempts on the deliveries page',
          '4. Tests for the helper and the worker',
          '? Approve the plan: {2}',
          '1. Yes, and use auto mode',
          '2. Yes, manually approve edits',
          '3. No, keep planning {3}',
        ), [
          '/plan with a description starts planning on that task.',
          'Nothing is edited until you choose.',
          'Choose this to correct the plan before any code exists.',
        ]),
      },
    ),
    step(
      'CLAUDE.md is project memory: a short file Claude reads at the start of every session. Write only what it cannot work out from the code.',
      'Every line in this file takes a little attention on every task, so keep it short, well under two hundred lines. Include the exact commands that prove work is correct, the places where the code misleads, and decisions that live only in people\'s heads. Leave out the folder layout and anything else Claude reads in seconds. The init command drafts a first version for you to trim.',
      {
        code: L(
          '# Commands',
          '- Install: npm install',
          '- All tests: npm test',
          '- One test file: npx vitest run path/to/file.test.ts',
          '- Typecheck: npm run typecheck',
          '',
          '# Conventions',
          '- API errors use httpError() from server/lib/errors.ts, never raw strings',
          '- Background work goes through server/lib/queue.ts, never setTimeout',
          '- server/legacy/ is still live, but do not copy its patterns',
          '',
          '# Gotchas',
          '- Integration tests need DATABASE_URL, see .env.example',
          '- server/db/migrations/ belongs to the data team: never edit it',
        ),
      },
    ),
    step(
      'You ask for the retries and say nothing about checks. Claude edits four files and replies: Done.',
      'This is the most common way a session goes wrong, so predict it before you see it. An agent stops when the work looks finished, and looking finished is not the same as being finished. Think about what Claude had to go on at this point, and what you would have wanted it to have.',
      {
        figure: fig('window', 'terminal', 'relay: claude', L(
          '> retry failed webhook deliveries',
          '~ Edit server/webhooks/send.ts',
          '~ Write server/webhooks/backoff.ts',
          '~ Edit web/src/pages/Deliveries.tsx',
          '~ Edit web/src/api.ts',
          'Done. Failed deliveries are now retried with backoff. {1}',
          '# No test, build or typecheck was run. {2}',
        ), [
          'A confident summary is not evidence.',
          'Nothing that passes or fails has been run.',
        ]),
        predict: q(
          'Claude edited four files and says the retries are done. It ran nothing. What is the most likely state of the work?',
          ['It may look right, but nothing has checked that it works', 'Without a test, build or typecheck to run, the agent can only judge by appearance, so you become the test suite.'],
          [
            ['It is almost certainly correct; the model rarely errs', 'Strong models still make mistakes. The problem is that nothing was there to catch them.'],
            ['It is broken, because agents cannot write working code', 'Agents often write working code. The point is that nobody has verified it.'],
            ['It is fine, because Claude would say if it was unsure', 'A confident summary is a claim, not evidence. Ask for the command and its output.'],
          ],
        ),
      },
    ),
    step(
      'Give Claude something that comes back pass or fail, and ask for the evidence. Then it can close the loop itself.',
      'The fix is to put a check into the request. Ask Claude to write a failing test first, implement until it passes, run the typecheck, and show you the commands with their output. Now when something breaks, it reads the error and fixes it before telling you it is finished. For a page that must look a certain way, a screenshot beside the design can be the check.',
      {
        figure: fig('compare', 'cards', 'The same request, with and without a check', L(
          'bad: No way to check {1}',
          'retry failed webhook deliveries',
          '! Done means it looks done',
          '! You become the test suite',
          '---',
          'good: A check it can run {2}',
          'retry failed webhook deliveries.',
          'write a failing test first: a 503, then a 200, must',
          'end as delivered after two attempts. then make it',
          'pass. run npm test and npm run typecheck',
          'and paste the output when you finish.',
          '= Pass or fail, not opinion',
          '= Evidence you can read in seconds',
        ), [
          'Claude stops when the work looks finished.',
          'It loops on real failures and shows its proof.',
        ]),
      },
    ),
    step(
      'Everything in a session shares one context window. Use /clear between unrelated tasks and /compact with a focus in long sessions.',
      'The context window is everything Claude is holding in mind: your memory file, tool descriptions, the conversation, and every file and command output it has read. Current models have a very large window and compact on their own, so running out is rare. But a session carrying three old tasks pays for them on every turn, and gets distracted by them. So clear between tasks.',
      {
        figure: fig('iso', 'stack', 'What fills the context window', L(
          'Conversation | prompts and replies | chat | sand {1}',
          'Files and outputs | reads, test logs | file | teal {2}',
          'Skills and tools | names, descriptions | tool | plum',
          'CLAUDE.md | loaded every session | book | green {3}',
          'System instructions | from Claude Code | gear | slate',
        ), [
          'Grows with every turn; /clear starts a fresh one.',
          'Large outputs fill the window fastest.',
          'Reloaded for every new conversation, so lasting rules belong here.',
        ]),
      },
    ),
    step(
      'Every prompt creates a checkpoint. Press Escape twice on an empty prompt, or run /rewind, to roll back code, conversation or both.',
      'Checkpoints make bold experiments cheap. Try the ambitious approach, and if it goes badly, rewind to the prompt before it and restore the code, the conversation, or both. Two limits matter: files changed only by shell commands are not restored, and checkpoints do not replace git. And if you have corrected the same mistake twice, rewind or clear and write one better prompt rather than a third correction.',
      {
        figure: fig('window', 'terminal', 'relay: /rewind', L(
          '> /rewind',
          '? Rewind to: "send deliveries in batches of ten" {1}',
          '1. Restore code and conversation',
          '2. Restore conversation',
          '3. Restore code {2}',
          '4. Summarize from here',
          '5. Summarize up to here',
          '6. Never mind',
          '# Files changed only by shell commands are not restored {3}',
        ), [
          'Pick the prompt you want to go back to.',
          'Undo the file edits but keep what you learned in the chat.',
          'Use git for anything a command changed.',
        ]),
      },
    ),
  ],
  check: q(
    'You have corrected Claude twice on the same bug and it is still wrong. What is the best next move?',
    ['Rewind or clear, then write one better prompt with what you learned', 'A third correction adds to a conversation that already holds two failed attempts. A fresh start with a sharper prompt usually works better.'],
    [
      ['Correct it a third time, in stronger and firmer words', 'Stronger wording rarely helps; the failed attempts stay in the conversation and keep pulling it off course.'],
      ['Add IMPORTANT in capitals to the CLAUDE.md file', 'Current models follow plain lines; shouting tends to make them over-apply a rule. It also does not fix this bug.'],
      ['Switch to bypass permissions so it can try more things', 'That removes safety checks without addressing why the attempts failed.'],
    ],
  ),
  again: q(
    'Your last prompt, "send deliveries in batches of ten", tangled the worker. Everything before it was good, and nothing is committed yet. What do you do?',
    ['Run /rewind and go back to the prompt before it', 'Every prompt is a checkpoint, so you can drop the failed attempt and keep the good, uncommitted work.'],
    [
      ['Tell Claude firmly that it should not have done that', 'The failed attempt stays in the files and in the conversation, where it keeps pulling the next try off course.'],
      ['Run /clear, so that the last change disappears', '/clear starts a fresh conversation. The changed files stay exactly as they are.'],
      ['Run git checkout . and begin the session once more', 'That throws away every uncommitted edit to tracked files, the good ones included.'],
    ],
  ),
}

/* ───────── Lesson 3 ───────── */

const lesson3 = {
  transcript: L(
    'Everything you write for the model, in a prompt, CLAUDE.md or a skill, is a guideline. Claude reads it and usually follows it, and it may decide a guideline does not apply. For most preferences that judgement is useful. For a rule with zero exceptions, use something Claude Code enforces itself: a permission rule, a hook, or a managed setting from your organisation.',
    '',
    'Permission rules live in .claude/settings.json under allow, ask and deny. Claude Code checks deny first, then ask, then allow, and the first match wins. Deny rules hold in every permission mode. Hooks run your own commands at fixed points: before or after a tool call, when Claude tries to stop, when a session starts. A Stop hook that exits with code 2 sends Claude back to work with your error message.',
    '',
    'Subagents are helpers with their own context window. The built-in Explore agent handles broad searches, and you can define your own in .claude/agents, for example a reviewer limited to read-only tools. They give you parallel work and a fresh pair of eyes, not a smarter answer, and they cost tokens.',
    '',
    'Skills are saved procedures in SKILL.md files. Claude sees each skill\'s description and loads the full text only when a task needs it. You can run one yourself with its slash command, and switch off automatic use for anything with side effects.',
    '',
    'MCP, the Model Context Protocol, connects Claude Code to other systems. Add a server with claude mcp add and check it with /mcp. Only connect servers you trust.',
    '',
    'Finally, claude -p runs one task and exits, for scripts and CI. Decide everything up front: --allowedTools, --permission-mode dontAsk and --max-turns.',
  ),
  steps: [
    step(
      'Your CLAUDE.md says the migrations folder belongs to the data team. Claude follows that almost every time. Almost.',
      'Everything you write for the model, in a prompt, the memory file or a skill, is read and weighed. Claude usually follows it, and it is allowed to decide that a guideline does not apply here. For most preferences that judgement is a strength. But some rules must have no exceptions at all. Before the next step, decide how you would make this one certain.',
      {
        figure: fig('window', 'terminal', 'relay: claude', L(
          '> some deliveries show the wrong status, fix it',
          '~ Read server/db/migrations/0042_deliveries.sql',
          '~ Edit server/db/migrations/0042_deliveries.sql {1}',
          '# CLAUDE.md said: never edit server/db/migrations/ {2}',
        ), [
          'A reasonable-looking fix, in a folder that must never change.',
          'The rule was there. It was a request, not a lock.',
        ]),
        predict: q(
          'The migrations rule must hold every time, with no exceptions. What makes it certain?',
          ['A deny rule or a hook that Claude Code itself enforces', 'Permission rules and hooks are applied by Claude Code, whatever the model decides.'],
          [
            ['Rewriting the rule in capitals with IMPORTANT', 'Emphasis may raise the odds, but the model still decides, and shouted rules tend to be over-applied.'],
            ['Repeating the rule at the start of every prompt', 'Still a request to the model, and it can be lost when a long conversation is compacted.'],
            ['Choosing a larger model for every session', 'A stronger model follows instructions well, but following them is still its choice.'],
          ],
        ),
      },
    ),
    step(
      'Guidelines are read by Claude and can bend. Guarantees are applied by Claude Code itself: permission rules, hooks and managed settings.',
      'Use the left side for most things: style, patterns, preferences that have sensible exceptions. Move a rule to the right side only when one exception would really hurt, such as reading secrets, editing another team\'s folder, or finishing with broken types. Keep that set small. Every hook and deny rule will sometimes fire when it should not, and someone has to maintain each one.',
      {
        figure: fig('compare', 'cards', 'Guideline or guarantee', L(
          'Guideline: Claude decides {1}',
          'Your prompt',
          'CLAUDE.md and rules files',
          'Skills Claude chooses to use',
          '= Flexible, uses judgement',
          '! Can be skipped or lost',
          '---',
          'Guarantee: Claude Code enforces {2}',
          'Deny and ask rules',
          'Hooks that run commands',
          'Managed settings',
          '= Enforced, not weighed',
          '! Keep the set small',
        ), [
          'For preferences that have sensible exceptions.',
          'For rules with zero exceptions.',
        ]),
      },
    ),
    step(
      'Permission rules and hooks live in .claude/settings.json. Commit the file, and the whole team works within the same limits.',
      'Rules are checked in a fixed order: deny first, then ask, then allow, and the first match wins. Here the test and typecheck commands are pre-approved, any git push asks first, and secrets and the migrations folder are off limits. The hook runs the typecheck whenever Claude tries to finish. Exit code two sends Claude back to work with the errors, so broken types are not quietly left behind.',
      {
        code: L(
          '{',
          '  "permissions": {',
          '    "allow": ["Bash(npm test)", "Bash(npm run typecheck)"],',
          '    "ask": ["Bash(git push *)"],',
          '    "deny": [',
          '      "Read(./.env)",',
          '      "Edit(./server/db/migrations/**)"',
          '    ]',
          '  },',
          '  "hooks": {',
          '    "Stop": [',
          '      { "hooks": [',
          '        { "type": "command", "command": "npm run typecheck 1>&2 || exit 2" }',
          '      ] }',
          '    ]',
          '  }',
          '}',
        ),
      },
    ),
    step(
      'Subagents are helpers with their own context window. Claude can hand them searches, reviews or side tasks and gets back only a summary.',
      'A subagent starts fresh, works in its own context, and returns a short report, so long search results and test logs never crowd your main session. The built-in Explore agent handles broad searches. You can define your own in the agents folder, such as a reviewer that may only read. The gain is parallel work and fresh eyes, not a smarter answer, and each one costs tokens.',
      {
        figure: fig('iso', 'blocks', 'A main session and its subagents', L(
          'Main session | your conversation | agent | teal @1,1 {1}',
          'Explore | searches the code | search | slate @0,0',
          'Reviewer | read-only tools | eye | plum @2,0 {2}',
          'Test runner | runs the suite | test | green @2,2',
          'Summary | short report back | doc | sand @0,2 {3}',
          'Main session -> Explore : search task',
          'Main session -> Reviewer : diff and plan',
          'Main session -> Test runner : run tests',
          'Summary -> Main session : only this returns',
        ), [
          'Your conversation stays focused on the task.',
          'Given only Read, Grep and Glob, it cannot edit anything.',
          'Only the summary comes back, not the raw output.',
        ]),
      },
    ),
    step(
      'A skill is a saved procedure in a SKILL.md file. Claude loads it when a task matches, or you start it yourself with a slash command.',
      'Skills hold team know-how a model cannot know: how you cut a release, what your incident runbook says. Claude sees only each skill\'s name and description until a task needs it, so a long procedure costs almost nothing on unrelated work. For anything with side effects, such as a release, switch off automatic use so it runs only when you type its slash command.',
      {
        figure: fig('window', 'editor', '.claude/skills/release/SKILL.md', L(
          '---',
          'name: release',
          'description: Cut a release. Bumps the version, writes the changelog, tags it. {1}',
          'disable-model-invocation: true {2}',
          '---',
          '1. Check you are on main with a clean tree. If not, stop and ask.',
          '2. Run npm version minor and commit the result.',
          '3. Add PRs merged since the last tag to CHANGELOG.md, one line each.',
          '4. Push the tag. CI publishes; never publish from this machine. {3}',
        ), [
          'The description tells Claude when the skill applies.',
          'Only you can start it, by typing /release.',
          'The procedure lives here, not in CLAUDE.md.',
        ]),
      },
    ),
    step(
      'MCP connects Claude Code to other systems, such as a wiki or an issue tracker. Add a server from your shell, then check it with /mcp.',
      'The Model Context Protocol is an open standard for plugging tools and data into AI applications. If a system already has a command-line tool, such as the GitHub CLI, Claude can often just use that. For the rest, add an MCP server; the project scope shares it with your team. Only connect servers you trust: what they fetch can carry instructions written by someone else.',
      {
        figure: fig('window', 'terminal', 'Terminal', L(
          '$ claude mcp add --transport http notion https://mcp.notion.com/mcp {1}',
          '$ claude mcp add --transport http docs --scope project https://mcp.example.com/mcp {2}',
          '$ claude mcp list',
          '$ claude',
          '> /mcp',
          '# lists servers and their status; sign in to any that need it {3}',
        ), [
          'A remote server over HTTP, available to you in this project.',
          'Project scope writes .mcp.json so the team shares it.',
          '/mcp also handles sign-in for servers that need it.',
        ]),
      },
    ),
    step(
      'claude -p runs one task and exits, so Claude Code can work in scripts and CI. The same engine runs in VS Code, JetBrains, a desktop app and the browser.',
      'In print mode nobody is there to answer prompts, so you decide in advance what is allowed: pre-approve the tools the job needs, use the don\'t ask mode so anything else is refused, and cap the turns. In CI, add bare mode, so a repository\'s own hooks and tool servers do not run unreviewed; it signs in with an API key. Ask for JSON when a script reads the result. There is also a GitHub Actions integration, and the editor extensions share the same project memory and settings.',
      {
        figure: fig('window', 'terminal', 'CI job', L(
          '$ git diff main | claude -p "list typos in this diff as file:line" {1}',
          '$ claude -p --bare "fix the lint errors in server/" \\',
          '    --allowedTools "Read,Edit,Bash(npm run lint)" \\ {2}',
          '    --permission-mode dontAsk --max-turns 20 \\',
          '    --output-format json {3}',
        ), [
          'Pipe input in; the answer comes out as text.',
          'Pre-approve exactly what the job needs.',
          'Refuse everything else, cap the turns, return JSON.',
        ]),
      },
    ),
  ],
  check: q(
    'A rule must hold with zero exceptions: Claude must never read the .env file. Where does it belong?',
    ['In a deny rule in the project settings', 'Claude Code applies deny rules itself, in every permission mode, whatever the model decides. It blocks Claude\'s file tools and shell commands it recognises, such as cat. A script or grep -r can still reach the file, so for real secrets also turn on the sandbox.'],
    [
      ['As a clear line in the CLAUDE.md file', 'CLAUDE.md is a guideline. Claude will almost always follow it, but almost is not enough here.'],
      ['In a skill with a clear description', 'Skills are instructions Claude chooses to load. They do not block anything.'],
      ['In the system prompt of a reviewer subagent', 'A subagent prompt is still a request to a model, and it only applies inside that subagent.'],
    ],
  ),
  again: q(
    'Claude must never be able to finish while the typecheck fails. What makes that certain?',
    ['A Stop hook in the settings that runs the typecheck', 'Claude Code runs the hook each time Claude tries to stop, and exit code 2 sends it back to work. The one exception is a safety valve: after eight blocks in a row with no tool use in between, Claude Code ends the turn with a warning.'],
    [
      ['A line in CLAUDE.md: always run the typecheck', 'A good line to have, and Claude will usually follow it. Usually is not certain.'],
      ['A skill that explains how to run the typecheck', 'A skill is a procedure Claude may load. It does not stop anything from happening.'],
      ['A reminder at the end of each of your prompts', 'A reminder is still a request, and one day you will forget to type it.'],
    ],
  ),
}

/* ───────── Worked example ───────── */

const worked = {
  problem: 'relay, a TypeScript service you have never worked in, sends each webhook once. If the customer\'s endpoint is down for a minute, the event is lost. Deliveries should be retried without hammering an endpoint that asked for a pause, without looking like new events to the receiver, and in a way that survives the next deploy. Take it from first question to a reviewed pull request with Claude Code.',
  steps: [
    wstep(
      'Give the session a memory first',
      'Before asking for anything, run /init and cut the draft down to a short CLAUDE.md: the test, single-file test and typecheck commands, the queue and error conventions, and the folder that is off limits. Add a deny rule for that folder in .claude/settings.json, because it must hold every time. Ten minutes here saves a correction in every future session, yours and your teammates\'.',
      {
        figure: fig('window', 'editor', 'CLAUDE.md', L(
          '## Commands',
          '* All tests: npm test',
          '* One file: npx vitest run path/to/file.test.ts {1}',
          '* Typecheck: npm run typecheck',
          '## Conventions',
          '* Background work goes through server/lib/queue.ts, never setTimeout {2}',
          '* Every /api route uses requireAuth from server/lib/auth.ts',
          '* API errors: httpError() from server/lib/errors.ts',
          '## Off limits',
          '* server/db/migrations/ belongs to the data team (also a deny rule) {3}',
        ), [
          'Lets Claude check one file quickly while it works.',
          'Team decisions Claude would otherwise have to rediscover.',
          'A guideline here, backed by a guarantee in settings.',
        ]),
        say: 'We start with memory, not code. The init command drafts the file, and we cut it down to what Claude could not discover for itself: how to run a single test file, the rule that background work goes through the queue, the auth middleware, and the folder it must never touch. That last rule is also a deny rule, because it cannot have exceptions.',
      },
    ),
    wstep(
      'Explore and plan before any code',
      'Use plan mode and ask Claude to read how a delivery travels from event to endpoint, then propose an approach, with no code yet. It reads the sender, the queue and the worker, and proposes four steps. Reading a plan takes a minute; unpicking a wrong approach after 300 lines of code takes an afternoon.',
      {
        think: q(
          'The memory file is in place. What should your first real prompt be?',
          ['Plan mode: read the delivery code and propose an approach', 'Exploring and planning first lets you correct the approach before any code exists.'],
          [
            ['Ask it to build the retries and the dashboard straight away', 'It might work, but you would be reviewing 300 lines instead of a four-step plan, and wrong assumptions are baked in.'],
            ['Paste every webhook-related file into the prompt first', 'Claude finds and reads files itself. Pasting wastes context and your time.'],
            ['Write the backoff yourself and ask Claude only for the page', 'You lose most of the speed, and Claude still has no plan for how the pieces fit.'],
          ],
        ),
        figure: fig('window', 'terminal', 'relay: plan mode', L(
          '> /plan read how a webhook gets from event to endpoint, then propose how to retry failed deliveries. no code yet {1}',
          '~ Read server/webhooks/send.ts',
          '~ Read server/lib/queue.ts',
          '~ Read server/workers/deliver.ts',
          'Plan:',
          '1. server/webhooks/backoff.ts: 10 s, then doubling, five attempts',
          '2. The worker requeues any delivery that is not a 2xx, through queue.ts {2}',
          '3. The deliveries page shows each attempt',
          '4. Tests: helper unit tests and a worker test',
          '? Approve the plan:',
        ), [
          'Explore first, and say clearly: no code yet.',
          'The memory file is already paying off: the queue, not a timer.',
        ]),
        say: 'Plan mode keeps Claude reading and thinking instead of typing. The prompt names what to look at and says plainly, no code yet. Notice that the plan retries through the existing queue instead of a timer that dies with the next deploy: the memory file is already paying off. Now read the plan the way you would read a colleague\'s design note, line by line.',
      },
    ),
    wstep(
      'Correct the plan while it is still words',
      'Two things are wrong or missing. Step 2 retries everything that is not a 2xx, but a 400 or a 410 will fail five times in the same way; a 429 is worth another try, and it often says how long to wait. And you know something Claude does not: customers use the event ID to drop duplicates, so every attempt must carry the same one. So you choose No, keep planning, and add both points, plus a request to write the tests first. Then approve with Yes, manually approve edits, so you can watch the first changes in this codebase.',
      {
        figure: fig('window', 'terminal', 'relay: plan mode', L(
          '# You choose: No, keep planning {1}',
          '> two changes. retry timeouts, 5xx and 429 only, and honour Retry-After. keep the same event id on every attempt, receivers dedupe on it. no new libraries. write the tests first, with fake timers {2}',
          'Updated plan:',
          '1. Tests first: backoff.test.ts and deliver.test.ts',
          '2. backoff.ts: which failures to retry, and when',
          '3. The worker requeues with the original event id',
          '4. Attempts on the deliveries page',
          '# You choose: Yes, manually approve edits {3}',
        ), [
          'Correcting the approach now costs one message.',
          'Name the contract with receivers that no file spells out.',
          'Watch the first edits closely in a codebase that is new to you.',
        ]),
        say: 'This is the cheapest correction you will ever make. You know two things the plan does not: which failures are worth retrying, and that receivers drop duplicates by event ID. Saying so before any code exists costs one message. Asking for the tests first gives Claude its finish line. And approving edits by hand at the start shows you how it behaves in this repo.',
      },
    ),
    wstep(
      'Run the tests and fix the failure properly',
      'Claude writes the tests and runs them. They fail, which is expected, because nothing is implemented yet: it proves they test something. It writes the helper and the worker change and runs the suite again: one test still fails. The endpoint answers 429 with Retry-After: 120, so the next attempt should wait 120,000 ms. The helper returns 10,000 ms, its usual first delay, because it never looks at the header. The test is the specification, so the code changes, not the test.',
      {
        think: q(
          'One test fails: a 429 with a Retry-After header. What do you tell Claude?',
          ['Read the header in the helper and keep the test as it is', 'The test encodes the behaviour you agreed. Changing the code to meet it is the whole point of writing it first.'],
          [
            ['Update the expected value in the test so the suite passes', 'That bakes the bug into the test. An endpoint that asked for two minutes would be hit again after ten seconds.'],
            ['Rewind the whole feature and start again from the plan', 'The work is nearly right. One precise failure is cheap to fix where it is.'],
            ['Skip that test for now and open the pull request', 'A skipped test is a known bug shipped on purpose, and reviewers may not notice it.'],
          ],
        ),
        figure: fig('window', 'terminal', 'relay: claude', L(
          '~ Write server/webhooks/backoff.test.ts',
          '~ Write server/workers/deliver.test.ts',
          '$ npm test',
          '! 12 failed: expected, nothing is implemented yet {1}',
          '~ Write server/webhooks/backoff.ts',
          '~ Edit server/workers/deliver.ts',
          '~ Edit web/src/pages/Deliveries.tsx',
          '$ npm test',
          '! FAIL backoff > honours Retry-After on a 429 {2}',
          '!   expected: 120000',
          '!   received: 10000',
          '41 passed, 1 failed {3}',
        ), [
          'Red first: the tests define what done means.',
          'A precise failure: 120 seconds asked for, 10 seconds given.',
          'Fix the code, never the expectation.',
        ]),
        say: 'Seeing the tests fail first is good news, because it proves they test something. After the implementation one failure remains, and it is precise: the endpoint asked for two minutes, and the helper would be back in ten seconds. The tempting shortcut is to change the expected value. Do not. Tell Claude to fix the helper, keep the test, and run the full suite and the typecheck again.',
      },
    ),
    wstep(
      'Read the diff for what the tests do not cover',
      'All 42 tests pass and the typecheck is clean. You run /diff anyway and read every line. The files match the plan and nothing else changed. Then one thing stops you: to help with debugging, the worker logs the URL and the request headers of every failed delivery. Those headers carry the customer\'s own Authorization token and your signature, and customers put keys in URLs too. With five attempts per delivery, every outage would write them to the logs again and again. You ask Claude to log the delivery ID, host, status and attempt only, to add a test that no header reaches the log, and to show the output.',
      {
        think: q(
          'All tests and the typecheck pass. What do you do before committing?',
          ['Read the diff yourself, looking for what the tests miss', 'Passing tests prove only what the tests check. Your review covers what nobody thought to test.'],
          [
            ['Commit at once: green tests mean the change is correct', 'Green means the tests you wrote pass. It says nothing about cases nobody wrote down.'],
            ['Ask Claude in the same session whether its code is good', 'It will usually say yes; it shares the assumptions it made while writing. A fresh reviewer, or you, sees more.'],
            ['Run the whole test suite a second time to be sure', 'The same tests give the same answer. Repetition adds no new evidence.'],
          ],
        ),
        figure: fig('window', 'terminal', 'relay: /diff', L(
          '> /diff',
          'server/webhooks/backoff.ts     +38',
          'server/workers/deliver.ts      +21 -1',
          'web/src/pages/Deliveries.tsx   +9 -1',
          "+   log.warn('delivery failed', { url, headers, status, attempt }) {1}",
          '> headers hold the customer\'s Authorization token and our signature, and urls can hold keys. log the delivery id, host, status and attempt only. add a test that no header value reaches the log, then run npm test and npm run typecheck and show me the output {2}',
          '~ Edit server/workers/deliver.ts',
          '~ Edit server/workers/deliver.test.ts',
          '$ npm test && npm run typecheck',
          '= 43 passed. Typecheck clean. {3}',
        ), [
          'Handy for debugging, and a credential leak on every failure.',
          'A precise instruction: what may be logged, and a test for the rest.',
          'Evidence, not a claim.',
        ]),
        say: 'Passing tests prove only what the tests check. Reading the diff, the retry logic is right, but one helpful log line writes the request headers on every failure, and those headers hold the customer\'s token. Your instruction is precise, it says what may be logged and what may not, and it ends by asking for evidence.',
      },
    ),
    wstep(
      'Commit and open the pull request',
      'Ask Claude to create a branch, commit with a message that explains why, and open a pull request that describes which failures are retried, what is logged and how it was tested. Because your settings make git push ask first, you see exactly what leaves your machine. With the GitHub CLI signed in, Claude opens the pull request itself. A teammate still approves the merge.',
      {
        figure: fig('window', 'terminal', 'relay: claude', L(
          '> create a branch, commit with a clear message, push, and open a PR describing which failures are retried, what is logged and the tests',
          '$ git checkout -b feat/webhook-retries',
          '$ git commit -m "Retry failed webhook deliveries with backoff"',
          '? Bash command: git push -u origin feat/webhook-retries {1}',
          '~ Open the pull request with gh pr create {2}',
          '= Pull request #218 opened for review {3}',
        ), [
          'Your ask rule makes pushing a deliberate step.',
          'With the GitHub CLI signed in, no extra setup is needed.',
          'A person still approves the merge.',
        ]),
        say: 'Committing is where your name goes on the work, so the message and the pull request should say what changed, why, and how it was checked. Because pushing is set to ask, you see the exact branch before anything leaves your machine. Claude opens the pull request with the GitHub command-line tool, and a teammate reviews it like any other.',
      },
    ),
  ],
  takeaway: 'Claude Code is fastest when you do the parts only you can do: give it the memory it cannot discover, agree the plan, hand it a check that passes or fails, read the diff with real users in mind, and keep hard limits in settings rather than in prose.',
  yourTurn: 'Pick a small ticket in your own repository. Run /init and trim the result to under 30 lines, use /plan before any code, ask for a failing test first, and before you commit, read the diff and write down one thing the tests did not cover.',
}

/* ───────── Guided practice ───────── */

const practice = [
  q(
    'This morning one session handled a dependency upgrade, a flaky test hunt and a logging refactor. Now you want to fix an unrelated bug in the delivery counts. What do you do first?',
    ['Run /clear, then describe the bug in a fresh, specific prompt', 'A new task gets a clean context: it costs less per turn and Claude is not pulled toward three finished tasks.'],
    [
      ['Carry on: the window is large, so old tasks cost nothing', 'Every request sends the whole conversation, so old tasks cost tokens on every turn and can distract Claude.'],
      ['Run /compact with no focus and continue in this session', 'Compacting keeps a summary of all three old tasks. For unrelated work, a fresh start is cleaner and cheaper.'],
      ['Switch to bypass permissions so the fix goes faster', 'Speed is not the problem here. Bypass removes safety checks and does nothing about the cluttered context.'],
    ],
    {
      hints: ['Look at how much of the window the old conversation fills.', 'Which command starts a new conversation while keeping your project memory?'],
      figure: fig('window', 'terminal', 'Context usage (simplified)', L(
        '> /context',
        'Memory files        2%',
        'Skills and tools    3%',
        'Messages           61% {1}',
        'Free space         34%',
        '# three finished tasks are still in the conversation {2}',
      ), [
        'Most of the window is the morning\'s conversation.',
        'None of it helps with the next bug.',
      ]),
    },
  ),
  order(
    'Put the moves of a feature session with Claude Code in a sensible order.',
    [
      'Ask questions to explore the relevant code',
      'Switch to plan mode and agree an approach',
      'Ask for failing tests that define done',
      'Let Claude implement until the tests pass',
      'Read the diff for what the tests miss',
      'Commit and open a pull request for review',
    ],
    {
      hints: ['Nothing should be written before you understand the code and agree an approach.', 'Tests define done, so they come before the implementation; your review comes before the commit.'],
      explain: 'Explore, then plan, so a wrong approach is caught while it is still words. Tests come before the implementation so Claude has a finish line it can check. Your own diff review comes after the tests pass, because green tests only prove what they check. The pull request is last, so a teammate gets the final word.',
    },
  ),
  sort(
    'Where does each instruction belong?',
    ['CLAUDE.md (a guideline)', 'Hook or deny rule (a guarantee)', 'Leave it out (Claude can see it)'],
    [
      ['Run one test file with npx vitest run <file>', 0],
      ['Never read .env or anything in secrets/', 1],
      ['server/legacy/ is live; do not copy its patterns', 0],
      ['Run Prettier on every file Claude edits', 1],
      ['The front end is React and lives in web/', 2],
      ['Prefer named exports in new modules', 0],
      ['Block any edit inside server/db/migrations/', 1],
      ['package.json lists the npm scripts', 2],
    ],
    {
      hints: ['Ask of each line: could one exception cause real harm?', 'Then ask: could Claude find this by reading the code, and would it look?'],
      explain: 'Commands and team conventions that have sensible exceptions go in CLAUDE.md, where Claude can apply judgement. Rules where a single exception would hurt, such as reading secrets, formatting every edit or touching another team\'s folder, go in deny rules or hooks that Claude Code enforces. Facts Claude reads in seconds, like the framework or the scripts in package.json, only add noise.',
    },
  ),
  gap(
    'Complete the command for a nightly CI job. It may read and edit files and run the linter, must refuse anything else without asking, stops after 15 turns, and returns a result a script can parse.',
    'claude [[-p|--print]] "fix the lint errors in server/" --allowedTools "Read,Edit,Bash(npm run lint)" --permission-mode [[dontAsk]] --max-turns [[15]] --output-format [[json]]',
    ['bypassPermissions', 'plan', 'yaml', '--headless', 'auto'],
    {
      hints: ['One flag makes Claude Code run once and exit instead of opening a session.', 'The mode that refuses anything not pre-approved is the one that never asks.'],
      explain: 'The -p flag (or --print) runs one task and exits. --permission-mode dontAsk refuses any call that would otherwise prompt, so only the tools listed in --allowedTools run. --max-turns 15 stops a run that goes in circles, and --output-format json gives the script one result object to read. Bypass permissions would allow everything not explicitly denied, which is the opposite of what an unattended job needs.',
    },
  ),
  spot(
    'Tap the line that should make you stop before accepting this work.',
    [
      '> add rate limiting to the login route',
      '~ Read server/routes/auth.ts',
      '~ Read server/lib/auth.ts',
      '~ Write server/middleware/rateLimit.ts',
      '~ Edit server/routes/auth.ts',
      'Done. Rate limiting is in place and all tests pass.',
    ],
    5,
    {
      hints: ['Compare what Claude says with what it actually did.', 'Look for a test command anywhere in the session.'],
      explain: 'Claude says all tests pass, but no test command was run in this session. That is a claim without evidence. Ask it to run the suite and show the output, and next time put the check in the prompt from the start.',
    },
  ),
  write(
    'Your team\'s Python API has no CLAUDE.md. Write a short one (6 to 12 lines). Facts: tests run with pytest; ruff handles linting and formatting; api/gen/ is a generated client that must never be edited by hand; integration tests need a running Postgres reached through DATABASE_URL.',
    L('# CLAUDE.md', 'This is a Python project. Please write clean, well-tested code and follow best practices.'),
    [
      ['Gives the exact command to run the tests', ['pytest']],
      ['Says how to run one test or one file, so checks stay fast', ['::', 'pytest tests/', 'pytest -k', 'one file', 'single file', 'one test', 'single test']],
      ['Gives the lint or format command', ['ruff']],
      ['Marks the generated client as off limits', ['api/gen', 'generated client', 'generated code']],
      ['Notes what the integration tests need', ['database_url', 'postgres']],
    ],
    L(
      '# Commands',
      '- All tests: pytest',
      '- One file: pytest tests/test_orders.py',
      '- One test: pytest tests/test_orders.py::test_totals',
      '- Lint and format: ruff check . && ruff format .',
      '',
      '# Off limits',
      '- api/gen/ is a generated client: never edit it by hand',
      '',
      '# Gotchas',
      '- Integration tests need a running Postgres and DATABASE_URL set, see .env.example',
    ),
    {
      hints: ['Start with the commands Claude needs to check its own work, including a fast way to run just one test.', 'Then add what the code cannot tell Claude: the folder it must not edit and what the integration tests depend on.'],
      explain: 'A useful CLAUDE.md is short and concrete. The test and lint commands let Claude prove its work, and the single-test command keeps that loop fast. The generated folder and the database requirement are things Claude could not reliably work out alone. Vague advice like "write clean code" changes nothing. If editing api/gen/ must never happen, back the line with a deny rule in settings.',
    },
  ),
]

/* ───────── Scenario lab ───────── */

const scenario = {
  title: 'The overnight dependency run',
  context: 'Your platform lead wants Claude Code to update dependency pins across 30 internal services every Sunday night and fix any tests that break. A colleague has a draft: run claude with --dangerously-skip-permissions on the shared build server, which also holds the deploy credentials, so the job never stalls waiting for approval. Each repo\'s CLAUDE.md already says never deploy and never push to main.',
  decision: 'How do you set up the run?',
  figure: fig('iso', 'blocks', 'The draft setup', L(
    'Build server | holds deploy keys | server | rust @1,1 {1}',
    'Claude (bypass) | no approval checks | agent | teal @2,1 {2}',
    '30 services | Sunday night | folder | slate @3,0',
    'main branch | guarded by prose | branch | plum @3,2 {3}',
    'Build server -> Claude (bypass) : runs',
    'Claude (bypass) -> 30 services : edits, tests',
    'Claude (bypass) -> main branch : can push',
  ), [
    'The credentials sit on the same machine as the agent.',
    'Bypass removes the checks that would stop a bad action.',
    'Only a line in CLAUDE.md stands between the run and main.',
  ]),
  options: [
    ['Approve the draft: every CLAUDE.md already forbids deploys and pushes to main', false, 'It works for three weeks. Then a failing smoke test leads Claude to "fix" a service by running the deploy script it finds in the repo. The CLAUDE.md line was a guideline, and bypass mode had removed the checks that would have stopped it.'],
    ['Run claude -p per repo in a container without deploy keys, with listed tools, dontAsk, deny rules, a turn cap, and pull requests a person approves; trial three repos first', true, 'The trial shows two repos need an environment variable, which you add to their CLAUDE.md. From then on, Monday starts with a short list of pull requests, each with test output attached. Nothing reaches main without a reviewer.'],
    ['Run it interactively in auto mode on your laptop and leave it open overnight', false, 'Auto mode is a good default when you are there. At 2 a.m. it hits several blocked actions in a row, pauses and goes back to asking. On Monday 9 of 30 repos are done, and your laptop held your credentials all night.'],
    ['Drop the automation and keep updating dependency pins by hand', false, 'Safe, but the pins drift for weeks again and security fixes land late. The risk was in the setup, not in automating the task.'],
  ],
  debrief: 'An unattended run needs what a person would otherwise supply: a definition of done, a check, hard limits on what it can touch, a stop condition and a human sign-off. Put the limits in configuration and environment (a container without deploy credentials, pre-approved tools, dontAsk, deny rules, a turn cap), not in prose the model may weigh differently at 2 a.m. Start with a few repos, watch the first runs, then scale.',
}

/* ───────── Audio overview ───────── */

const overview = {
  title: 'Claude Code in a repo you do not know',
  lines: [
    ['A', "I'll be honest, Theo. The first time I watched an agent edit files in my terminal, mostly I felt nervous. Where do people actually start?"],
    ['B', "With questions, not changes. Open it in the repo and ask what the code does, where the webhooks go out, how the tests run. It reads the files itself. You get a map of the code, and a feel for whether it understood."],
    ['A', 'And when it starts changing things, does it ask first?'],
    ['B', "Depends on the mode. Most terminal sessions now start in auto mode, where a separate model checks each action and blocks the risky ones, like a force push. If you'd rather approve everything, Shift Tab gets you to manual. The honest trap with manual is that after the tenth prompt you stop reading them."],
    ['A', 'So what really separates a good session from a bad one?'],
    ['B', "Mostly one thing. Whether it can check its own work. With nothing to run, it stops when the work looks done. Picture an agent telling you all tests passed, in a session where it had never run a single one."],
    ['A', 'Ouch. So you ask for tests.'],
    ['B', "I ask for a failing test first, then the fix, then the command output pasted back. That last bit matters. A summary is a claim. Output is evidence."],
    ['A', "Here's the picture I keep coming back to. It's like hiring a very fast builder to work on your house."],
    ['B', "I like that. And a good builder's first question is which walls hold the roof up. That's your project memory file. A short note with what the house won't tell them. The exact test command, the folder that belongs to another team, the helper everyone's meant to use."],
    ['A', 'Not the whole floor plan?'],
    ['B', "No, they can see the rooms. Write only what they can't find by looking. The longer that file gets, the less each line gets followed."],
    ['A', 'And the rooms they must never enter?'],
    ['B', "Lock them. That's the big shift. Anything in the memory file is a request. Claude follows it almost always, but it's allowed to judge. If a rule can't have exceptions, like never reading the secrets file, it goes in a deny rule or a hook, and Claude Code enforces it whatever the model decides."],
    ['A', 'What about when it heads off in the wrong direction?'],
    ['B', "Press Escape. Or press it twice and rewind to an earlier prompt, code and conversation both. And if you've corrected the same thing twice, stop. Clear the session and write one better prompt. A third correction just gives it another failed attempt to reread."],
    ['A', 'In the worked example, the tests passed and there was still a problem.'],
    ['B', "Right, the webhook retries. Backoff right, duplicates handled, everything green. But reading the diff, you notice one helpful little log line. It writes the request headers on every failure, and those headers hold the customer's token. No test caught it, because nobody had thought to write one."],
    ['A', 'So the human job is what, exactly?'],
    ['B', "The parts only you can do. The context it can't discover, the plan, the check, and the review with real users in mind. It does the typing, the searching and the running. You keep the judgement."],
    ['A', 'Last one. Can it run without me there at all?'],
    ['B', "Yes, with claude dash p in a script or a CI job. But then you decide everything up front: which tools it may use, the don't ask mode, a cap on turns, and a person approving the pull request at the end."],
    ['A', "So: explore, plan, give it a check, read the diff, and lock what matters. That's the whole module in one breath."],
  ],
}

/* ───────── The version ───────── */

export default edition({
  sector: 'it',
  summary: 'Use Claude Code, Anthropic\'s agentic coding tool, to explore an unfamiliar repository, plan and ship a real feature, and keep the work safe with project memory, checks it can run and limits it cannot cross.',
  hook,
  lessons: [lesson1, lesson2, lesson3],
  worked,
  practice,
  scenario,
  overview,

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'In a software team, an agent finished its own task and also edited a database migration, a file that belongs to another team. What would make sure that it cannot happen again?',
    ['A deny rule in the settings that blocks edits to that folder', 'Claude Code enforces it in every mode, whatever the model decides. That is a guarantee, not a request.'],
    [
      ['A line in the prompt: this folder is not ours, so be careful', 'True, but it is a request. The agent may still decide that editing the file is the sensible fix.'],
      ['A longer plan that describes the whole change in detail', 'A plan helps you agree the approach. It does not stop a file from being edited.'],
      ['A rule that all of the tests must be run before it finishes', 'Worth having, because that went wrong too. But the tests could pass with the other team\'s file changed.'],
    ],
  ),
  own: write(
    'Pick one small ticket from your own backlog. Write the first message you would give Claude Code: the change, a check that passes or fails, what is off limits, and a request for a plan and for evidence. Leave out customer names and secrets.',
    'The change:\nPass or fail:\nOff limits:\nFirst:\nAt the end:',
    [
      ['Says what should change', ['should', 'need', 'want', 'add ', 'make ', 'fix', 'show ', 'stop ', 'return', 'refactor', 'remove', 'replace', 'retry', 'allow', 'create', 'update', 'upgrade', 'build ', 'support']],
      ['Gives a check that passes or fails', ['test', 'typecheck', 'lint', 'exit code', 'reproduce', 'returns', 'compare', 'screenshot', 'benchmark', 'status code']],
      ['Rules something out', ['do not', "don't", 'never', 'only ', 'without', 'leave ', 'ask me', 'ask before', 'must not', 'nothing else', 'no new']],
      ['Asks for a plan before any code', ['plan', 'no code yet', 'propose', 'before you change', 'before any code', 'before writing']],
      ['Asks for evidence at the end', ['output', 'show me', 'paste', 'diff', 'evidence', 'list every', 'list what', 'before and after']],
    ],
    'The change: GET /orders should return 400 for an unknown status filter. Today it ignores the filter and returns everything.\nPass or fail: write a failing route test first, then make it pass. Run the whole suite and the typecheck.\nOff limits: do not change the response for valid filters, and add no new libraries.\nFirst: use plan mode and propose an approach. No code yet.\nAt the end: paste the test output and show me the diff.',
    { explain: 'The failing test gives Claude a finish line, the plan lets you correct it cheaply, and the last line asks for proof instead of a summary. If the limit must hold every single time, put it in a deny rule as well.' },
  ),
  ask: [
    answer('Should I let it push to a shared branch?', 'Let it work on its own branch and open a pull request, so that a person approves the merge. An ask rule for git push shows you exactly what is about to leave your machine. A line in CLAUDE.md alone is only a request.', ['push main', 'push', 'git push', 'force push', 'shared branch', 'push branch', 'deploy', 'production'], [3, 3]),
    answer('What if the repo has no tests?', 'Then give it another check that passes or fails, such as a typecheck, or a screenshot to compare for a page. A good first request is a failing test that shows the bug, before any fix. That leaves you with one more test than you had.', ['no tests', 'without tests', 'have no tests', 'untested', 'legacy', 'legacy code', 'no test suite'], [2, 5]),
    answer('How do I use it in a very large repo?', 'Start it in the folder you are working on, because that folder is its workspace. Ask questions first and let it search. For broad searches, a subagent such as Explore reads a lot and returns only a summary, so your main context stays clear.', ['large repo', 'big repo', 'huge repo', 'large repository', 'large codebase', 'big codebase', 'monorepo', 'many files'], [3, 4]),
    answer('How do I run it safely in CI?', 'Use claude -p with --bare, so the repository\'s own hooks and tool servers do not run unreviewed. List the tools in --allowedTools, set --permission-mode dontAsk, cap the turns, and keep deploy credentials off the runner. There is also a GitHub Actions integration.', ['run ci', 'ci', 'ci job', 'pipeline', 'github actions', 'github action', 'build server', 'runner', 'bare'], [3, 7]),
  ],
})
