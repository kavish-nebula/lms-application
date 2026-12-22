// Claude Code: build software with an AI agent in your terminal.
// Facts checked against the Claude Code documentation at code.claude.com/docs, December 2026.

import { module, lesson, step, wstep, q, order, gap, spot, sort, write, fig } from '../helpers.mjs'

const L = (...xs) => xs.join('\n')

/* ───────── Hook ───────── */

const hook = {
  scenario: L(
    'It is Tuesday of your first week on the finance tools team. Your first ticket reads: "Add a Download CSV button to the invoices page. Finance needs it for month-end on Friday." The repository is 40,000 lines you have never seen.',
    '',
    'One colleague says, "Use Claude Code, it will be done in ten minutes." Another winces. Last month an agent "finished" a task in this repo, reported that all tests passed, and the pull request broke the build: it had never run them. It had also quietly edited a database migration that belongs to another team.',
    '',
    'You want the speed. You also have to put your name on the pull request.',
  ),
  question: 'How do you get an AI agent in your terminal to make a real change in code you do not know, and end up with work you would happily sign?',
  objective: 'By the end you will have taken a feature from first question to reviewed pull request with Claude Code, with the agent proving its own work and firm limits on what it may touch.',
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

const lesson1 = lesson({
  title: 'Getting started: an agent in your terminal',
  goal: 'Install Claude Code, explore an unfamiliar repository with it, and control what it may do',
  concepts: ['agentic loop', 'permission prompt', 'permission modes', 'reviewing the diff'],
  minutes: 6,
  transcript: L(
    'Claude Code is an agentic coding tool. Unlike a chat window, it works inside your project: it reads files, searches the code, edits files and runs commands such as your tests. It works in a loop of three phases, gather context, take action and verify results, and each result shapes its next move. You are part of the loop: press Escape at any time to stop it and redirect.',
    '',
    'Install it with the native installer (one line on macOS, Linux and WSL, and a PowerShell equivalent on Windows), then change into your project folder and run claude. You sign in on first use. Start in the right folder, because that folder is what Claude works on.',
    '',
    'In an unfamiliar repository, begin with questions: what does this project do, where is the invoices page built, how do tests run. Claude finds and reads the files itself. Reading inside your project needs no approval.',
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
          '$ cd ~/code/invoicer {2}',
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
      'In an unfamiliar repository, your first prompts should be questions: what does this project do, where is the invoices page built, how are tests run. Claude searches and reads on its own, so you do not need to name files. Reading inside your project needs no approval, and the answer gives you two things: a map of the code, and a feel for whether the agent has understood it.',
      {
        figure: fig('window', 'terminal', 'invoicer: claude', L(
          '> what does this project do, and where is the invoices page built?',
          '~ Search "invoice" in web/ and server/ {1}',
          '~ Read package.json',
          '~ Read web/src/pages/Invoices.tsx',
          '~ Read server/routes/invoices.ts',
          'An invoicing app: React front end in web/, Express API in server/. {2}',
          'The invoices page is web/src/pages/Invoices.tsx. It calls',
          'GET /api/invoices, which supports status and date filters.',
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
        figure: fig('window', 'terminal', 'invoicer: claude', L(
          '~ Write server/routes/invoices.test.ts',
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
        figure: fig('window', 'terminal', 'invoicer: /diff', L(
          '> /diff',
          'web/src/pages/Invoices.tsx              +6 -0 {1}',
          'server/routes/invoices.ts               +18 -1',
          'server/db/migrations/0042_invoices.sql  +2 -0 {2}',
          "+ router.get('/export.csv', requireAuth, async (req, res) => {",
          '+   const rows = await listInvoices(parseFilters(req.query))',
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
})

/* ───────── Lesson 2 ───────── */

const lesson2 = lesson({
  title: 'Working well: plan, remember, verify, rewind',
  goal: 'Run a session that explores and plans first, uses project memory, proves its work and recovers from wrong turns',
  concepts: ['plan mode', 'CLAUDE.md', 'a check that passes or fails', 'context window', 'checkpoints'],
  minutes: 7,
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
        figure: fig('window', 'terminal', 'invoicer: plan mode', L(
          '> /plan add a Download CSV button to the invoices page {1}',
          '~ Read web/src/pages/Invoices.tsx',
          '~ Read server/routes/invoices.ts',
          'Plan:',
          '1. Add GET /api/invoices/export.csv, reusing the list filters',
          '2. Add a csv helper that quotes fields correctly',
          '3. Add a button that downloads with the current filters',
          '4. Tests for the helper and the route',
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
          '- Money is integer pence; format it with formatPence() in shared/money.ts',
          '- server/legacy/ is still live, but do not copy its patterns',
          '',
          '# Gotchas',
          '- Integration tests need DATABASE_URL, see .env.example',
          '- server/db/migrations/ belongs to the data team: never edit it',
        ),
      },
    ),
    step(
      'You ask for the CSV feature and say nothing about checks. Claude edits four files and replies: Done.',
      'This is the most common way a session goes wrong, so predict it before you see it. An agent stops when the work looks finished, and looking finished is not the same as being finished. Think about what Claude had to go on at this point, and what you would have wanted it to have.',
      {
        figure: fig('window', 'terminal', 'invoicer: claude', L(
          '> add a Download CSV button to the invoices page',
          '~ Edit server/routes/invoices.ts',
          '~ Write server/lib/csv.ts',
          '~ Edit web/src/pages/Invoices.tsx',
          '~ Edit web/src/api.ts',
          'Done. The invoices page now has a Download CSV button. {1}',
          '# No test, build or typecheck was run. {2}',
        ), [
          'A confident summary is not evidence.',
          'Nothing that passes or fails has been run.',
        ]),
        predict: q(
          'Claude edited four files and says the export is done. It ran nothing. What is the most likely state of the work?',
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
          'add a Download CSV button to the invoices page',
          '! Done means it looks done',
          '! You become the test suite',
          '---',
          'good: A check it can run {2}',
          'add a Download CSV button to the invoices page.',
          'write a failing test for the export route first,',
          'then make it pass. run npm test and npm run typecheck',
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
        figure: fig('window', 'terminal', 'invoicer: /rewind', L(
          '> /rewind',
          '? Rewind to: "refactor the csv helper to stream rows" {1}',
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
})

/* ───────── Lesson 3 ───────── */

const lesson3 = lesson({
  title: 'Going further: hard rules, helpers and automation',
  goal: 'Enforce rules that cannot bend, delegate to subagents and skills, connect tools with MCP, and run Claude Code from scripts and CI',
  concepts: ['guideline versus guarantee', 'hooks and permission rules', 'subagents', 'skills', 'MCP', 'claude -p'],
  minutes: 7,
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
        figure: fig('window', 'terminal', 'invoicer: claude', L(
          '> credit notes show the wrong total, fix it',
          '~ Read server/db/migrations/0042_invoices.sql',
          '~ Edit server/db/migrations/0042_invoices.sql {1}',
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
      'Rules are checked in a fixed order: deny first, then ask, then allow, and the first match wins. Here the test and typecheck commands are pre-approved, any git push asks first, and secrets and the migrations folder are off limits. The hook runs the typecheck whenever Claude tries to finish. Exit code two sends Claude back to work with the errors, so it cannot stop while the types are broken.',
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
})

/* ───────── Worked example ───────── */

const worked = {
  problem: 'Finance needs a Download CSV button on the invoices page of invoicer, a small React and Express app you have never worked in. The export must respect the current filters, open cleanly in a spreadsheet, and be safe with whatever customers type into their names. Take it from first question to a reviewed pull request with Claude Code.',
  steps: [
    wstep(
      'Give the session a memory first',
      'Before asking for anything, run /init and cut the draft down to a short CLAUDE.md: the test, single-file test and typecheck commands, the money and error conventions, and the folder that is off limits. Add a deny rule for that folder in .claude/settings.json, because it must hold every time. Ten minutes here saves a correction in every future session, yours and your teammates\'.',
      {
        figure: fig('window', 'editor', 'CLAUDE.md', L(
          '## Commands',
          '* All tests: npm test',
          '* One file: npx vitest run path/to/file.test.ts {1}',
          '* Typecheck: npm run typecheck',
          '## Conventions',
          '* Every /api route uses requireAuth from server/lib/auth.ts {2}',
          '* Money is integer pence; format with formatPence() in shared/money.ts',
          '* API errors: httpError() from server/lib/errors.ts',
          '## Off limits',
          '* server/db/migrations/ belongs to the data team (also a deny rule) {3}',
        ), [
          'Lets Claude check one file quickly while it works.',
          'Team decisions Claude would otherwise have to rediscover.',
          'A guideline here, backed by a guarantee in settings.',
        ]),
        say: 'We start with memory, not code. The init command drafts the file, and we cut it down to what Claude could not discover for itself: how to run a single test file, the rule that every API route uses the auth middleware, how money is formatted, and the folder it must never touch. That last rule is also a deny rule, because it cannot have exceptions.',
      },
    ),
    wstep(
      'Explore and plan before any code',
      'Use plan mode and ask Claude to read how the invoices page and its API route work, then propose an approach, with no code yet. It reads the page, the route and the filter parser, and proposes four steps. Reading a plan takes a minute; unpicking a wrong approach after 300 lines of code takes an afternoon.',
      {
        think: q(
          'The memory file is in place. What should your first real prompt be?',
          ['Plan mode: read the invoices code and propose an approach', 'Exploring and planning first lets you correct the approach before any code exists.'],
          [
            ['Ask it to build the export route and button straight away', 'It might work, but you would be reviewing 300 lines instead of a five-line plan, and wrong assumptions are baked in.'],
            ['Paste every invoice-related file into the prompt first', 'Claude finds and reads files itself. Pasting wastes context and your time.'],
            ['Write the route yourself and ask Claude only for the button', 'You lose most of the speed, and Claude still has no plan for how the pieces fit.'],
          ],
        ),
        figure: fig('window', 'terminal', 'invoicer: plan mode', L(
          '> /plan read how the invoices page and GET /api/invoices work, then propose a CSV export that keeps the current filters. no code yet {1}',
          '~ Read web/src/pages/Invoices.tsx',
          '~ Read server/routes/invoices.ts',
          '~ Read server/lib/filters.ts',
          'Plan:',
          '1. GET /api/invoices/export.csv with requireAuth and the same filters {2}',
          '2. server/lib/toCsv.ts builds rows, amounts shown in pence',
          '3. A Download CSV button that passes the current filters',
          '4. Tests: helper unit tests and a route test',
          '? Approve the plan:',
        ), [
          'Explore first, and say clearly: no code yet.',
          'The memory file is already paying off: auth and filters are reused.',
        ]),
        say: 'Plan mode keeps Claude reading and thinking instead of typing. The prompt names what to look at and says plainly, no code yet. Notice that the plan reuses the existing filters and the auth middleware: the memory file is already paying off. Now read the plan the way you would read a colleague\'s design note, line by line.',
      },
    ),
    wstep(
      'Correct the plan while it is still words',
      'Two things are wrong or missing. Step 2 shows amounts in pence, but finance works in pounds, and the convention says to use formatPence(). And you know something Claude does not: customer names in this system contain commas and double quotes. So you choose No, keep planning, and add both points, plus a request to write the tests first. Then approve with Yes, manually approve edits, so you can watch the first changes in this codebase.',
      {
        figure: fig('window', 'terminal', 'invoicer: plan mode', L(
          '# You choose: No, keep planning {1}',
          '> two changes. show amounts in pounds with formatPence() from shared/money.ts, no new libraries. write the tests first, including customer names with commas and double quotes {2}',
          'Updated plan:',
          '1. Tests first: toCsv.test.ts and an export route test',
          '2. toCsv.ts: quote fields, amounts via formatPence()',
          '3. Route with requireAuth and the list filters',
          '4. Download CSV button',
          '# You choose: Yes, manually approve edits {3}',
        ), [
          'Correcting the approach now costs one message.',
          'Name the edge cases only you know about.',
          'Watch the first edits closely in a codebase that is new to you.',
        ]),
        say: 'This is the cheapest correction you will ever make. You know two things Claude does not: finance wants pounds, and real customer names here contain commas and quotes. Saying so before any code exists costs one message. Asking for the tests first gives Claude its finish line. And approving edits by hand at the start shows you how it behaves in this repo.',
      },
    ),
    wstep(
      'Run the tests and fix the failure properly',
      'Claude writes the tests and runs them. They fail, which is expected, because nothing is implemented yet: it proves they test something. It writes the helper and the route and runs the suite again: one test still fails. A customer called Acme "Global" Ltd should come out as "Acme ""Global"" Ltd", because the CSV format escapes a quote inside a quoted field by doubling it. The test is the specification, so the code changes, not the test.',
      {
        think: q(
          'One test fails: a customer name containing double quotes. What do you tell Claude?',
          ['Fix the escaping in the helper and keep the test as it is', 'The test encodes the CSV rule. Changing the code to meet it is the whole point of writing it first.'],
          [
            ['Update the expected value in the test so the suite passes', 'That bakes the bug into the test. Finance would get broken rows for any name with quotes.'],
            ['Rewind the whole feature and start again from the plan', 'The work is nearly right. One precise failure is cheap to fix where it is.'],
            ['Skip that test for now and open the pull request', 'A skipped test is a known bug shipped on purpose, and reviewers may not notice it.'],
          ],
        ),
        figure: fig('window', 'terminal', 'invoicer: claude', L(
          '~ Write server/lib/toCsv.test.ts',
          '~ Write server/routes/invoices.export.test.ts',
          '$ npm test',
          '! 12 failed: expected, nothing is implemented yet {1}',
          '~ Write server/lib/toCsv.ts',
          '~ Edit server/routes/invoices.ts',
          '$ npm test',
          '! FAIL toCsv > escapes double quotes inside a field {2}',
          '!   expected: "Acme ""Global"" Ltd",1250.00',
          '!   received: "Acme "Global" Ltd",1250.00',
          '41 passed, 1 failed {3}',
        ), [
          'Red first: the tests define what done means.',
          'A precise failure: quotes inside a field must be doubled.',
          'Fix the code, never the expectation.',
        ]),
        say: 'Seeing the tests fail first is good news, because it proves they test something. After the implementation one failure remains, and it is precise: a quote inside a quoted field has to be doubled. The tempting shortcut is to change the expected value. Do not. Tell Claude to fix the helper, keep the test, and run the full suite and the typecheck again.',
      },
    ),
    wstep(
      'Read the diff for what the tests do not cover',
      'All 42 tests pass and the typecheck is clean. You run /diff anyway and read every line. The files match the plan and nothing else changed. Then one thing stops you: names are written exactly as customers typed them. A name that begins with an equals sign would run as a formula when finance opens the file in a spreadsheet. This is called CSV or formula injection. You ask Claude to put a single quote in front of any text field that starts with =, +, - or @, to leave numeric columns alone so credit notes stay negative numbers, to add a test, and to show the output.',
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
        figure: fig('window', 'terminal', 'invoicer: /diff', L(
          '> /diff',
          'server/lib/toCsv.ts          +38',
          'server/routes/invoices.ts    +21 -1',
          'web/src/pages/Invoices.tsx   +9 -1',
          '+   return needsQuotes(value) ? quote(value) : value {1}',
          '> customer names come from users. a text field starting with = + - or @ runs as a formula in a spreadsheet. prefix those text fields with a single quote, leave numeric columns alone so credit notes stay negative, add a test, then run npm test and npm run typecheck and show me the output {2}',
          '~ Edit server/lib/toCsv.ts',
          '~ Edit server/lib/toCsv.test.ts',
          '$ npm test && npm run typecheck',
          '= 43 passed. Typecheck clean. {3}',
        ), [
          'Correct for commas and quotes, unsafe for formulas.',
          'A precise instruction, including the exception for negative amounts.',
          'Evidence, not a claim.',
        ]),
        say: 'Passing tests prove only what the tests check. Reading the diff, the escaping is right for commas and quotes, but customer names come straight from users, and a name that starts with an equals sign would run as a formula in finance\'s spreadsheet. Your instruction is precise, it keeps negative credit notes working, and it ends by asking for evidence.',
      },
    ),
    wstep(
      'Commit and open the pull request',
      'Ask Claude to create a branch, commit with a message that explains why, and open a pull request that describes the change, the formula guard and how it was tested. Because your settings make git push ask first, you see exactly what leaves your machine. With the GitHub CLI signed in, Claude opens the pull request itself. A teammate still approves the merge.',
      {
        figure: fig('window', 'terminal', 'invoicer: claude', L(
          '> create a branch, commit with a clear message, push, and open a PR describing the change, the formula guard and the tests',
          '$ git checkout -b feat/invoice-csv-export',
          '$ git commit -m "Add CSV export to the invoices page"',
          '? Bash command: git push -u origin feat/invoice-csv-export {1}',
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
    'This morning one session handled a dependency upgrade, a flaky test hunt and a logging refactor. Now you want to fix an unrelated bug in invoice totals. What do you do first?',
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
      '- One file: pytest tests/test_invoices.py',
      '- One test: pytest tests/test_invoices.py::test_totals',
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

/* ───────── Quiz ───────── */

const quiz = [
  [
    q(
      'You are in Manual mode during a bug fix and this prompt appears. What is the right response?',
      ['Choose No and ask why it wants to delete the migrations', 'The command deletes a folder another team owns. Stop it, find out the reasoning, and redirect.'],
      [
        ['Choose Yes: Claude knows this codebase better than you do', 'Claude reads fast, but it does not own the consequences. A destructive command needs your judgement.'],
        ["Choose Yes, and don't ask again, to save time later", 'That would approve this destructive command now and similar ones in future, without you seeing them.'],
        ['Switch to bypass permissions so it can finish the job', 'Bypass removes the very check that just caught a dangerous command.'],
      ],
      {
        review: 'Lesson 1: permission prompts',
        figure: fig('window', 'terminal', 'invoicer: claude', L(
          '> the invoice totals test is flaky, fix it',
          '? Bash command: rm -rf server/db/migrations && npm run db:reset {1}',
          '? Do you want to proceed?',
        ), ['Read the exact command before answering.']),
      },
    ),
    q(
      'Which of these belongs in a project\'s CLAUDE.md?',
      ['Test and typecheck commands, and decisions the code does not show', 'These are things Claude needs and cannot reliably discover by reading the repo.'],
      [
        ['A full description of the folder layout and architecture', 'Claude reads the repo itself, usually faster than you could explain it.'],
        ['General advice such as "write clean, readable code"', 'It changes nothing, and every line costs a little attention on every task.'],
        ['Your own editor preferences and personal sandbox URLs', 'Personal notes belong in CLAUDE.local.md, kept out of git, not in the shared file.'],
      ],
      { review: 'Lesson 2: CLAUDE.md' },
    ),
    q(
      'Claude proposes this plan for adding a tooltip to one button. What should you do?',
      ['Choose No, keep planning, and narrow the scope to the tooltip', 'The plan has grown far beyond the task. Correcting it now costs one message.'],
      [
        ['Approve it: a wider change is a more thorough change', 'Unrequested changes to auth and shared styles add risk and review work for no benefit.'],
        ['Approve it with manual edits and fix the scope later', 'You would be reviewing edits you already know you do not want.'],
        ['Clear the session and stop using plan mode for small tasks', 'Plan mode just did its job: it showed you the drift before any code was written.'],
      ],
      {
        review: 'Lesson 2: plan mode',
        figure: fig('window', 'terminal', 'invoicer: plan mode', L(
          '> /plan add a tooltip to the Download CSV button',
          'Plan:',
          '1. Add a Tooltip component to web/src/components/',
          '2. Refactor all 14 buttons to a new BaseButton {1}',
          '3. Move shared styles into a new theme file',
          '4. Update requireAuth to expose the user role {2}',
          '? Approve the plan:',
        ), ['A tooltip does not need every button rewritten.', 'Auth changes have nothing to do with a tooltip.']),
      },
    ),
    q(
      'When is a subagent the right tool?',
      ['To get a review from a helper that did not see the code being written', 'A fresh context brings no shared assumptions, which is what makes an independent review useful.'],
      [
        ['To get a smarter answer than the main session would give', 'By default it is the same model, or a smaller one. You get parallel work or fresh eyes, not more intelligence.'],
        ['To make sure a rule is followed every single time', 'A subagent is still a model following instructions. Rules without exceptions need hooks or deny rules.'],
        ['To avoid running out of context in a short session', 'Short sessions rarely run out. Subagents also cost extra tokens.'],
      ],
      { review: 'Lesson 3: subagents' },
    ),
    q(
      'A nightly CI job runs claude -p and nobody is there to approve anything. Which setup is sound?',
      ['Pre-approve the needed tools, use dontAsk, and cap the turns', 'Everything allowed is listed in advance, everything else is refused, and the run cannot loop for ever.'],
      [
        ['Use bypass permissions on the shared build runner', 'Bypass allows anything not explicitly denied, on a machine that may hold credentials.'],
        ['Rely on the CLAUDE.md file to say what is allowed', 'CLAUDE.md is a guideline. An unattended run needs limits that Claude Code enforces.'],
        ['Use Manual mode so it asks before any risky step', 'With nobody there to answer, calls that need approval are simply denied, and the job stalls or fails.'],
      ],
      { review: 'Lesson 3: running from scripts and CI' },
    ),
  ],
  [
    q(
      'In a repository that is new to you, you ask: where is the invoices page built? What does Claude Code do?',
      ['It searches and reads the relevant files itself, then answers', 'Claude Code gathers its own context. Reading inside your project needs no approval.'],
      [
        ['It asks you to paste the relevant files into the chat', 'It finds and reads files on its own; you do not need to supply them.'],
        ['It answers from general knowledge without looking', 'It works inside your project and reads the actual code before answering.'],
        ['It edits the files to add comments that explain them', 'A question does not lead to edits. It reads and answers.'],
      ],
      { review: 'Lesson 1: exploring a codebase' },
    ),
    q(
      'Over the last two prompts Claude made a refactor with its file tools, and it went badly. What is the fastest clean way back?',
      ['Open /rewind and restore the code to the prompt before it', 'Checkpoints capture Claude\'s file edits at every prompt, so you can roll back precisely.'],
      [
        ['Ask Claude to remember the old version and retype it', 'Slow and error-prone, when an exact snapshot already exists.'],
        ['Run /clear, which also undoes all the file edits', '/clear starts a new conversation. It does not touch files on disk.'],
        ['Run /compact so the bad attempt is summarised away', 'Compacting shortens the conversation. The bad code stays in your files.'],
      ],
      { review: 'Lesson 2: checkpoints and rewind' },
    ),
    q(
      'Which request gives Claude a way to verify its own work?',
      ['Fix the totals bug; first add a failing test, then show the npm test output', 'A failing test is a pass or fail check, and asking for the output gives you evidence.'],
      [
        ['Fix the totals bug carefully and think it through step by step', 'Wording like this may nudge effort, but nothing passes or fails, so done still means looks done.'],
        ['Fix the totals bug and be thorough, because it really matters', 'Emphasis is not a check. Claude still has nothing to run.'],
        ['Fix the totals bug exactly the way a senior engineer would', 'A role description adds no way to tell whether the fix works.'],
      ],
      { review: 'Lesson 2: a check that passes or fails' },
    ),
    q(
      'With these project settings, Claude in auto mode tries to read .env while debugging a config problem. What happens?',
      ['Claude Code blocks the read, whatever the permission mode', 'Deny rules are checked first and hold in every mode, including auto and bypass. They cover the file tools and recognised commands like cat; a custom script could still reach the file, which is why secrets also want the sandbox.'],
      [
        ['The auto mode classifier decides whether it looks risky', 'The deny rule decides before the classifier is involved. That is why secrets belong in deny rules.'],
        ['It asks you first, because reads of secrets always ask', 'Only the git push rule asks. The .env read matches a deny rule, so it is blocked outright.'],
        ['It reads the file, because file reads never need approval', 'Reads in the project usually need no approval, but a matching deny rule still blocks them.'],
      ],
      {
        review: 'Lesson 3: permission rules',
        figure: fig('window', 'editor', '.claude/settings.json', L(
          '{',
          '  "permissions": {',
          '    "allow": ["Bash(npm test)"],',
          '    "ask": ["Bash(git push *)"],',
          '    "deny": ["Read(./.env)"] {1}',
          '  }',
          '}',
        ), ['Deny is checked first, then ask, then allow.']),
      },
    ),
    q(
      'What is the main reason to package your release procedure as a skill rather than writing it into CLAUDE.md?',
      ['Its full text loads only when needed, and it can run only on your command', 'Claude sees just the description until the skill is used, and disable-model-invocation makes it yours to start.'],
      [
        ['Skills are enforced by Claude Code, so no step can be skipped', 'A skill is still instructions the model follows. Enforcement comes from hooks and permission rules.'],
        ['CLAUDE.md files cannot contain numbered lists of steps', 'They can. The issue is that every line there costs attention on every task.'],
        ['Skills run faster because they bypass the model entirely', 'Claude still reads and carries out the skill; it is not a script runner.'],
      ],
      { review: 'Lesson 3: skills' },
    ),
  ],
]

/* ───────── Pre-check ───────── */

const precheck = [
  q(
    'In a Claude Code terminal session, which key combination cycles the permission mode?',
    ['Shift+Tab', 'Shift+Tab moves through the modes, such as Manual, Accept edits and Plan.'],
    [
      ['Ctrl+P', 'Not the permission mode shortcut.'],
      ['Tab twice', 'Tab is used for completion, not for modes.'],
      ['Ctrl+Shift+M', 'Not a Claude Code shortcut for modes.'],
    ],
  ),
  q(
    'What does claude -p do?',
    ['Runs one task without an interactive session, then exits', 'Print mode is how Claude Code runs in scripts and CI.'],
    [
      ['Starts the session in plan mode', 'Plan mode is set with --permission-mode plan, Shift+Tab or /plan.'],
      ['Opens the permissions settings dialog', 'That is /permissions inside a session.'],
      ['Prints the project memory file', 'The memory files are opened with /memory.'],
    ],
  ),
  q(
    'Where should a rule live that must never be broken, such as never reading the .env file?',
    ['In a deny rule in settings', 'Claude Code enforces deny rules itself, in every mode. For secrets, pair it with the sandbox, since a script could still read the file.'],
    [
      ['In the CLAUDE.md file', 'CLAUDE.md is a guideline the model weighs, not a guarantee.'],
      ['In the first prompt of every session', 'A prompt is a request and can be lost in a long session.'],
      ['In a subagent\'s description', 'A description tells Claude when to delegate; it blocks nothing.'],
    ],
  ),
]

/* ───────── Cheat sheet ───────── */

const cheatSheet = [
  'Start inside the project folder: cd into it, then run claude.',
  'Explore with questions first; use /plan, or Shift+Tab to plan mode, for anything bigger than a small fix.',
  'Give every task a check that passes or fails, and ask for the command and its output.',
  'Keep CLAUDE.md short: commands, hidden conventions and off-limits areas. /init drafts it, /memory opens it.',
  'Guidelines go in CLAUDE.md; zero-exception rules go in deny rules or hooks in .claude/settings.json.',
  '/clear between unrelated tasks, /compact with a focus in long ones, /context to see what fills the window.',
  'Esc stops a turn; Esc twice or /rewind rolls back code and conversation. Changes made by shell commands need git.',
  'Read the diff with /diff before every commit, looking for what the tests do not cover.',
  'For scripts and CI: claude -p with --allowedTools, --permission-mode dontAsk and --max-turns.',
]

/* ───────── Audio overview ───────── */

const overview = {
  title: 'Claude Code without the nerves',
  lines: [
    ['A', "I'll be honest, Theo. The first time I watched an agent edit files in my terminal, mostly I felt nervous. Where do people actually start?"],
    ['B', "With questions, not changes. Open it in the project folder and ask what the code does, where the invoices page lives, how the tests run. It reads the files itself. You get a map of the code, and a feel for whether it understood."],
    ['A', 'And when it starts changing things, does it ask first?'],
    ['B', "Depends on the mode. Most terminal sessions now start in auto mode, where a separate model checks each action and blocks the risky ones, like a force push. If you'd rather approve everything, Shift Tab gets you to manual. The honest trap with manual is that after the tenth prompt you stop reading them."],
    ['A', 'So what really separates a good session from a bad one?'],
    ['B', "Mostly one thing. Whether it can check its own work. With nothing to run, it stops when the work looks done. I once had it tell me all tests passed in a session where it had never run a single test."],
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
    ['B', "Right, the CSV export. Commas and quotes handled, everything green. But reading the diff, you notice customer names come straight from users. A name starting with an equals sign runs as a formula when finance opens the file. No test caught it, because nobody had thought to write one."],
    ['A', 'So the human job is what, exactly?'],
    ['B', "The parts only you can do. The context it can't discover, the plan, the check, and the review with real users in mind. It does the typing, the searching and the running. You keep the judgement."],
    ['A', 'Last one. Can it run without me there at all?'],
    ['B', "Yes, with claude dash p in a script or a CI job. But then you decide everything up front: which tools it may use, the don't ask mode, a cap on turns, and a person approving the pull request at the end."],
    ['A', "So: explore, plan, give it a check, read the diff, and lock what matters. That's the whole module in one breath."],
  ],
}

/* ───────── Module ───────── */

export default module({
  title: 'Claude Code: build software with an AI agent in your terminal',
  summary: 'Use Claude Code, Anthropic\'s agentic coding tool, to explore unfamiliar code, plan and ship a real feature, and keep the work safe with project memory, checks it can run and limits it cannot cross.',
  objectives: [
    'Explore an unfamiliar codebase with Claude Code and control what it may do with permission modes',
    'Run a feature session that explores, plans, implements against a check and ends with a reviewed diff',
    'Write a short, useful CLAUDE.md and move zero-exception rules into permission rules and hooks',
    'Recover from a wrong turn with Escape, rewind and a fresh context',
    'Choose subagents, skills, MCP and claude -p for the jobs they suit',
  ],
  topic: 'AI tools',
  level: 'intermediate',
  minutes: 60,
  teaches: ['Agentic coding workflow', 'Project memory with CLAUDE.md', 'Permissions and hooks', 'Verification-first prompting', 'Headless automation'],
  hook,
  lessons: [lesson1, lesson2, lesson3],
  worked,
  practice,
  scenario,
  quiz,
  precheck,
  cheatSheet,
  overview,
  sources: [
    'Quickstart, https://code.claude.com/docs/en/quickstart',
    'How Claude Code works, https://code.claude.com/docs/en/how-claude-code-works',
    'Best practices for Claude Code, https://code.claude.com/docs/en/best-practices',
    'Choose a permission mode, https://code.claude.com/docs/en/permission-modes',
    'How Claude remembers your project, https://code.claude.com/docs/en/memory',
    'Checkpointing, https://code.claude.com/docs/en/checkpointing',
    'Automate actions with hooks, https://code.claude.com/docs/en/hooks-guide',
    'Run Claude Code programmatically, https://code.claude.com/docs/en/headless',
  ],
})
