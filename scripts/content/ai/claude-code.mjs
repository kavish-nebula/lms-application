import { module, lesson, step, wstep, q, order, gap, spot, sort, write, fig, answer } from '../helpers.mjs'

/* ───────── Claude Code: the general version ─────────
   This is the core of the module: what every learner is taught, whatever their field. The tool
   is the subject, so its commands, modes and files are real. What is built with it is a small
   room-booking page anybody can picture, and each software term is explained when it first
   appears. The versions for a field live in ./editions and must match this file step for step
   (node scripts/content/check.mjs checks that).

   The pre-check, quiz, objectives, recaps and cheat sheet are the same for everyone, so keep
   them free of the room-booking story and of any one field's examples.

   Facts checked against the Claude Code documentation at code.claude.com/docs, December 2026. */

/* ───────── Hook ───────── */

const hook = {
  scenario: `It is Tuesday, and the room-booking page is now yours. It is a small web page where staff pick a meeting room and a time, and the colleague who built it has moved on. Your manager writes: "Two teams turned up for the same room again. Please make the page refuse a booking that clashes. We have visitors on Friday." You have never seen the code behind it.

One colleague says, "Use Claude Code, it will be done in ten minutes." Another winces. Last month an agent "finished" a change to this page and reported that all its tests passed. The page then failed to open for a whole morning: the agent had never run them. It had also quietly edited the file of real bookings, and three meetings vanished.

You want the speed. You also have to put your name on the change.`,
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
  figure: fig(
    'iso',
    'blocks',
    'An agent with real reach into your project',
    `You | task, limits, review | person | sand @0,1 {1}
Claude Code | agent in your terminal | agent | teal @1,1
Page code | reads and edits | folder | slate @2,0
Tests | pass or fail | test | green @2,1 {2}
Change to review | for a colleague | branch | plum @2,2
Real bookings | live data | lock | rust @3,0 {3}
You -> Claude Code : task and limits
Claude Code -> Page code : reads, edits
Claude Code -> Tests : runs checks
Claude Code -> Change to review : prepares
Page code -> Real bookings : must not change`,
    ['You set the task and the limits, then judge what comes back.', 'A check it can run turns "looks done" into "is done".', 'Some files need a hard lock, not a polite request.'],
  ),
  say: 'Picture it. The page is yours now, the code is unfamiliar, the visitors come on Friday, and there is a tool that can read the whole project, change files and run commands for you. That is real power, and power needs steering. In this module you will learn to let the agent explore, agree a plan with it, give it a way to prove its work, and set limits it cannot cross. Then you will follow a real change from the first question to the final review.',
}

/* ───────── Lesson 1 ───────── */

const lesson1 = lesson({
  title: 'Getting started: an agent in your terminal',
  goal: 'Install Claude Code, explore an unfamiliar repository with it, and control what it may do',
  concepts: ['agentic loop', 'permission prompt', 'permission modes', 'reviewing the diff'],
  minutes: 6,
  transcript: `Claude Code is an agentic coding tool. Unlike a chat window, it works inside your project: it reads files, searches the code, edits files and runs commands. It works in a loop of three phases, gather context, take action and verify results, and each result shapes its next move. You are part of the loop: press Escape at any time to stop it and redirect.

It runs in the terminal, the window where you type commands. Install it with the native installer (one line on macOS, Linux and WSL, and a PowerShell equivalent on Windows), then change into your project folder and run claude. You sign in on first use. Start in the right folder, because that folder is what Claude works on.

A project's folder, with the history of every change, is called a repository. In one you do not know, begin with questions: what does this do, where is the booking page built, how do the tests run. Tests are small programs that check the code does what it should. Reading inside your project needs no approval.

Changing things is different. The permission mode decides what Claude may do without asking. Manual asks before file edits and most commands. Accept edits lets file edits through. Plan researches and proposes without editing. Auto lets routine work run while a separate classifier model checks each action and blocks risky ones; most interactive terminal sessions now start in auto. Bypass permissions skips the checks and belongs only in a disposable container. Shift+Tab cycles the modes. Deny rules hold in every mode.

When a permission prompt appears, read the exact command before answering. Finally, read the diff, the list of every line that changed, before you accept any work.`,
  recap: [
    'Claude Code is an agent that works inside your project folder: it gathers context, takes action and checks the result, in a loop you can stop with Escape.',
    'Start with questions. Reading inside the project needs no approval; edits and most commands may.',
    'The permission mode sets how much it may do without asking. Shift+Tab cycles the modes, and deny rules hold in all of them.',
    'The summary says what Claude meant to do. The diff shows what it did, so read it before you accept.',
  ],
  steps: [
    step(
      'Claude Code is an agent. It gathers context, takes action and checks the result, looping until the task is done.',
      'Unlike a chat window, Claude Code works inside your project. It reads files, searches, edits code and runs commands, and each result shapes its next move. You are part of the loop too: you can stop it, correct it or point it somewhere else at any moment. Keep this picture in mind, because every good habit in this module strengthens one part of the loop.',
      {
        figure: fig(
          'flow',
          'loop',
          'The agentic loop',
          `Your prompt | the task | chat | sand
Gather context | read, search | search | teal {1}
Take action | edit, run commands | tool | plum
Verify results | tests, output | test | green {2}
You steer | stop or correct | person | rust {3}`,
          ['It reads what it needs. You do not paste code in.', 'This phase is only as good as the checks it can run.', 'Press Escape at any point to stop and redirect.'],
        ),
      },
    ),
    step(
      'It runs in the terminal, the window where you type commands. Install it with one line, then run claude inside your project folder. You sign in on first use.',
      'On macOS, Linux or WSL, which is Linux inside Windows, the native installer is a single line, and on Windows there is a PowerShell version. Native installs keep themselves up to date. Then move into the project folder and type claude. Starting in the right folder matters, because that folder is the workspace Claude can see and change, and its project memory file is read from there.',
      {
        figure: fig(
          'window',
          'terminal',
          'Terminal',
          `# macOS, Linux, WSL
$ curl -fsSL https://claude.ai/install.sh | bash {1}
# Windows PowerShell
$ irm https://claude.ai/install.ps1 | iex
$ claude --version
# prints a version number followed by (Claude Code)
$ cd ~/code/roombook {2}
$ claude
# first run: sign in through your browser {3}`,
          ['One line installs it; native installs update themselves.', 'cd means "go to this folder". That folder is the workspace.', 'Sign in with a Claude plan or a Console account.'],
        ),
      },
    ),
    step(
      'Start with questions, not changes. Claude finds and reads the files it needs and explains the code in plain language.',
      'A project folder with its full history is called a repository, or repo. In one you do not know, your first prompts should be questions: what does this do, where is the booking page built, how do the tests run. Tests are small programs that check the code does what it should. Claude searches and reads on its own, and the answer gives you a map of the code, and a feel for whether the agent has understood it.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: claude',
          `> what does this project do, and where is the booking page built?
~ Search "booking" in web/ and server/ {1}
~ Read package.json
~ Read web/src/pages/Book.tsx
~ Read server/routes/bookings.ts
A room-booking app. web/ is the page people see; server/ {2}
is the part that receives and saves each booking.
The page is web/src/pages/Book.tsx. It sends new bookings
to server/routes/bookings.ts, which saves them unchecked.
npm test runs all the tests. {3}`,
          ['It finds the relevant files itself.', 'A plain summary you can check against the page you know.', 'Note how the tests run: you will need this later.'],
        ),
      },
    ),
    step(
      'Reading is free. Before an edit or a command that is not read-only, Claude Code may stop and ask you. How often depends on the permission mode.',
      'Changing things is different from reading them. In Manual mode, every file edit and every command outside a short read-only list waits for your answer. Suppose you have asked Claude to add a test and then run all the tests, which in many projects is the command N P M test. Before you look at the next screen, decide what you expect to happen when it first wants to run it.',
      {
        predict: q(
          'You are in Manual mode. Claude has written a test and now wants to run npm test, the command that runs all the tests, for the first time. What happens next?',
          ['It shows the command and asks, offering once or from now on', 'Manual mode asks before commands that are not read-only, and one answer saves a rule so the same command stops asking.'],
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
      'Read the command before you answer, every time. Allowing it from now on saves a rule for this project, which suits safe, repetitive commands like running the tests. Saying no is not a dead end: tell Claude in your next message what you would like instead. If you catch yourself approving without reading, that is the moment to add rules or change mode, not to keep clicking.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: claude',
          `~ Write server/lib/clash.test.ts
? Bash command: npm test {1}
? Run the test suite
? Do you want to proceed?
1. Yes
2. Yes, and don't ask again for: npm test * {2}
3. Yes, and switch to auto mode {3}
4. No`,
          ['The exact command is shown. Read it before answering.', 'Saves a rule for this project, so test runs stop asking.', "Hands routine approvals to auto mode's classifier."],
        ),
      },
    ),
    step(
      'Shift+Tab cycles the permission mode. Most terminal sessions start in auto mode, where a classifier reviews each action and blocks risky ones.',
      'Think of the modes as a dial. Manual asks before most changes. Accept edits lets file edits through but still asks about most commands. Plan researches and proposes without editing. Bypass, which appears only if it has been turned on, skips the checks and belongs only in a container, a sealed-off space you can throw away. Auto lets routine work run while a separate model checks each action and stops the risky ones. Deny rules, which you will meet in lesson three, hold in every mode.',
      {
        figure: fig(
          'flow',
          'line',
          'Permission modes, cycled with Shift+Tab',
          `Manual | asks before changes | person | sand
Accept edits | edits without asking | file | teal
Plan | proposes, no edits | list | slate {1}
Bypass | only if turned on | warning | rust {2}
Auto | classifier reviews | shield | green {3}`,
          ['For exploring and agreeing an approach first.', 'Skips most checks: use only on a disposable machine.', 'The usual start; your organisation can switch it off.'],
        ),
      },
    ),
    step(
      'Before you accept any work, read the diff: the list of every line added or removed. The /diff command shows it, including Claude\'s edits.',
      'Claude\'s summary tells you what it meant to do. The diff tells you what it actually did. Start with the list of files, then read the changed lines, and ask Claude to explain any you cannot follow. Look for files you did not expect to change, tests that were weakened, and anything that touches security or real data. If something has drifted, press Escape and redirect early, while the fix is still small.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: /diff',
          `> /diff
web/src/pages/Book.tsx        +6 -0 {1}
server/routes/bookings.ts     +14 -1
server/lib/clash.ts           +24 -0
data/live/bookings.json       +0 -3 {2}
+ const clash = findClash(booking, allBookings)
+ if (clash) return refuse(res, clash)
# Real bookings removed? You never asked for that. {3}`,
          ['Start with the list of files: plus is lines added, minus is lines removed.', 'Three lines gone from the file of real bookings.', 'Stop and ask why before going any further.'],
        ),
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
    { see: [1, 6] },
  ),
  again: q(
    'You want Claude to study the booking page and suggest an approach, but not to edit any file yet. Which permission mode fits?',
    ['Plan mode, which researches and proposes without editing', 'Claude reads, explores and writes a proposal. The edits wait until you approve it.'],
    [
      ['Accept edits, because you can always undo them afterwards', 'Accept edits lets file changes through without asking, which is the opposite of what you want here.'],
      ['Auto mode, because its classifier will block every edit', 'The classifier blocks risky actions. Ordinary file edits go ahead.'],
      ['Bypass permissions, because nothing will interrupt you', 'Bypass skips the checks. It is the least suitable mode for a careful first look.'],
    ],
    { see: [1, 6] },
  ),
})

/* ───────── Lesson 2 ───────── */

const lesson2 = lesson({
  title: 'Working well: plan, remember, verify, rewind',
  goal: 'Run a session that explores and plans first, uses project memory, proves its work and recovers from wrong turns',
  concepts: ['plan mode', 'CLAUDE.md', 'a check that passes or fails', 'context window', 'checkpoints'],
  minutes: 7,
  transcript: `For anything bigger than a small fix, work in four moves: explore, plan, implement against a check, then commit, which means saving the change to the project's history. Exploring means Claude reads the relevant code before deciding anything. Planning means you see the approach while it is still cheap to change.

Plan mode makes this easy. Press Shift+Tab until the mode shows plan, or type /plan followed by the task. Claude explores, writes a plan and waits. You can approve it and let Claude work in auto mode, approve it and review each edit yourself, or keep planning and say what to change. Ctrl+G opens the plan in your text editor.

CLAUDE.md is project memory: a plain text file Claude reads at the start of every session. Keep it short. Include the exact commands that prove work is correct, places where the code misleads, and decisions that are not written anywhere in the project. Leave out what Claude can see for itself. /init drafts a first version; /memory opens the file.

The most common failure is an agent that says done when nothing checked the work. Give it something that passes or fails, such as a failing test to turn green or a screenshot to compare, and ask for the command and its output.

Everything in the session shares one context window. Use /clear between unrelated tasks, /compact with a focus in long ones, and /context to see what fills it.

Every prompt creates a checkpoint. Press Escape to stop a turn. Press Escape twice on an empty prompt, or run /rewind, to restore code, conversation or both. Changes made only by commands are not restored, so keep using git, the tool that records the project's history.`,
  recap: [
    'Explore, plan, implement against a check, then commit. Plan mode, with Shift+Tab or /plan, shows you the approach before any file is edited.',
    'CLAUDE.md is read at the start of every session. Keep it short: check commands, hidden conventions, off-limits areas.',
    'Give every task something that passes or fails, and ask for the command and its output, not a summary.',
    'Use /clear between unrelated tasks. Use /rewind to go back to an earlier prompt, and git for anything a command changed.',
  ],
  steps: [
    step(
      'For anything bigger than a one-line fix, work in four moves: explore, plan, implement against a check, then commit.',
      'Jumping straight to code is how agents solve the wrong problem with great confidence. Exploring first means Claude reads the relevant code before it decides anything. Planning means you see the approach while it is still cheap to change. Then it builds, and checks its work. A commit is a saved step in the project\'s history, and a pull request puts your commits forward for a colleague to review. For a typo, skip the plan. For a change across several files, it pays for itself.',
      {
        figure: fig(
          'flow',
          'line',
          'Explore, plan, implement, commit',
          `Explore | read, ask questions | search | teal
Plan | agree the approach | list | plum {1}
Implement | small steps | code | sand
Verify | tests, automatic checks | test | green {2}
Commit | save, ask for review | branch | slate {3}`,
          ['The cheapest place to catch a wrong approach.', 'A check that passes or fails, not "looks fine".', 'Small, reviewed commits a teammate can follow.'],
        ),
      },
    ),
    step(
      'In plan mode Claude explores and writes a plan, but does not edit files with its tools until you approve. Enter it with Shift+Tab or /plan.',
      'In plan mode Claude reads files and runs commands to explore, then presents a plan and waits. You get three choices: approve and let it work in auto mode, approve but check each edit yourself, or keep planning and say what to change. Control G opens the plan in your editor. One caution: a command run while planning can still change files.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: plan mode',
          `> /plan refuse a booking that clashes with another one {1}
~ Read web/src/pages/Book.tsx
~ Read server/routes/bookings.ts
Plan:
1. Add a helper that finds overlapping bookings for a room
2. Use it when a new booking arrives, before saving
3. Show a message on the page when a booking is refused
4. Tests for the helper and for saving a booking
? Approve the plan: {2}
1. Yes, and use auto mode
2. Yes, manually approve edits
3. No, keep planning {3}`,
          ['/plan with a description starts planning on that task.', 'Nothing is edited until you choose.', 'Choose this to correct the plan before any code exists.'],
        ),
      },
    ),
    step(
      'CLAUDE.md is project memory: a short file Claude reads at the start of every session. Write only what it cannot work out from the code.',
      'Every line in this file takes a little attention on every task, so keep it short, well under two hundred lines. Include the exact commands that prove work is correct. The typecheck here is an automatic check that the pieces of code fit together. Add the places where the code misleads, and decisions that live only in people\'s heads. Leave out the folder layout and anything else Claude reads in seconds. The init command drafts a first version for you to trim.',
      {
        code: `# Commands
- Install: npm install
- All tests: npm test
- One test file: npx vitest run path/to/file.test.ts
- Typecheck: npm run typecheck

# Conventions
- Times are stored as 24-hour text, "14:30"; use server/lib/times.ts
- Messages on the page are plain sentences, never error codes
- server/old-calendar/ is still in use, but do not copy its patterns

# Gotchas
- A cancelled booking stays in the file, marked "cancelled"
- data/live/ holds the real bookings: never edit it`,
      },
    ),
    step(
      'You ask for the clash check and say nothing about how to test it. Claude edits four files and replies: Done.',
      'This is the most common way a session goes wrong, so predict it before you see it. An agent stops when the work looks finished, and looking finished is not the same as being finished. Think about what Claude had to go on at this point, and what you would have wanted it to have.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: claude',
          `> refuse a booking that clashes with another one
~ Write server/lib/clash.ts
~ Edit server/routes/bookings.ts
~ Edit web/src/pages/Book.tsx
~ Edit web/src/messages.ts
Done. The page now refuses clashing bookings. {1}
# No test or typecheck was run. {2}`,
          ['A confident summary is not evidence.', 'Nothing that passes or fails has been run.'],
        ),
        predict: q(
          'Claude edited four files and says clashes are now refused. It ran nothing. What is the most likely state of the work?',
          ['It may look right, but nothing has checked that it works', 'Without a test or another check to run, the agent can only judge by appearance, so you become the test.'],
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
      'The fix is to put a check into the request. Ask Claude to write a test that fails first, because the feature does not exist yet, then build until it passes, and show you the commands with their output. Now when something breaks, it reads the error and fixes it before telling you it is finished. For a page that must look a certain way, a screenshot beside the design can be the check.',
      {
        figure: fig(
          'compare',
          'cards',
          'The same request, with and without a check',
          `bad: No way to check {1}
refuse a booking that clashes with another one
! Done means it looks done
! You become the test
---
good: A check it can run {2}
refuse a booking that clashes with another one.
write a failing test for two overlapping bookings
first, then make it pass. run npm test and
npm run typecheck and paste the output when you finish.
= Pass or fail, not opinion
= Evidence you can read in seconds`,
          ['Claude stops when the work looks finished.', 'It loops on real failures and shows its proof.'],
        ),
      },
    ),
    step(
      'Everything in a session shares one context window. Use /clear between unrelated tasks and /compact with a focus in long sessions.',
      'The context window is everything Claude is holding in mind: your memory file, tool descriptions, the conversation, and every file and command output it has read. Current models have a very large window and compact, or summarise, on their own, so running out is rare. But a session carrying three old tasks pays for them on every turn, and gets distracted by them. So clear between tasks.',
      {
        figure: fig(
          'iso',
          'stack',
          'What fills the context window',
          `Conversation | prompts and replies | chat | sand {1}
Files and outputs | reads, test results | file | teal {2}
Skills and tools | names, descriptions | tool | plum
CLAUDE.md | loaded every session | book | green {3}
System instructions | from Claude Code | gear | slate`,
          ['Grows with every turn; /clear starts a fresh one.', 'Large outputs fill the window fastest.', 'Reloaded for every new conversation, so lasting rules belong here.'],
        ),
      },
    ),
    step(
      'Every prompt creates a checkpoint. Press Escape twice on an empty prompt, or run /rewind, to roll back code, conversation or both.',
      'Checkpoints make bold experiments cheap. If one goes badly, rewind to the prompt before it. Two limits matter: files changed only by commands are not restored, and checkpoints do not replace git, the tool that records the project\'s history. And if you have corrected the same mistake twice, rewind or clear and write one better prompt rather than a third correction.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: /rewind',
          `> /rewind
? Rewind to: "turn the booking form into three screens" {1}
1. Restore code and conversation
2. Restore conversation
3. Restore code {2}
4. Summarize from here
5. Summarize up to here
6. Never mind
# Files changed only by shell commands are not restored {3}`,
          ['Pick the prompt you want to go back to.', 'Undo the file edits but keep what you learned in the chat.', 'Use git for anything a command changed.'],
        ),
      },
    ),
  ],
  check: q(
    'You have corrected Claude twice on the same mistake and it is still wrong. What is the best next move?',
    ['Rewind or clear, then write one better prompt with what you learned', 'A third correction adds to a conversation that already holds two failed attempts. A fresh start with a sharper prompt usually works better.'],
    [
      ['Correct it a third time, in stronger and firmer words', 'Stronger wording rarely helps; the failed attempts stay in the conversation and keep pulling it off course.'],
      ['Add IMPORTANT in capitals to the CLAUDE.md file', 'Current models follow plain lines; shouting tends to make them over-apply a rule. It also does not fix this mistake.'],
      ['Switch to bypass permissions so it can try more things', 'That removes safety checks without addressing why the attempts failed.'],
    ],
    { see: [2, 7] },
  ),
  again: q(
    'Your last prompt, "turn the form into three screens", made the page worse. Everything before it was good. What do you do?',
    ['Run /rewind and go back to the prompt before it', 'Every prompt is a checkpoint, so you can drop the failed attempt and keep the good work.'],
    [
      ['Tell Claude firmly that it should not have done that', 'The failed attempt stays in the files and in the conversation, where it keeps pulling the next try off course.'],
      ['Run /clear, so that the last change disappears', '/clear starts a fresh conversation. The changed files stay exactly as they are.'],
      ['Delete the project folder and start from the beginning', 'That throws away the good work too, when an exact snapshot already exists.'],
    ],
    { see: [2, 7] },
  ),
})

/* ───────── Lesson 3 ───────── */

const lesson3 = lesson({
  title: 'Going further: hard rules, helpers and automation',
  goal: 'Enforce rules that cannot bend, delegate to subagents and skills, connect tools with MCP, and run Claude Code from scripts and CI',
  concepts: ['guideline versus guarantee', 'hooks and permission rules', 'subagents', 'skills', 'MCP', 'claude -p'],
  minutes: 7,
  transcript: `Everything you write for the model, in a prompt, CLAUDE.md or a skill, is a guideline. Claude reads it and usually follows it, and it may decide a guideline does not apply. For most preferences that judgement is useful. For a rule with zero exceptions, use something Claude Code enforces itself: a permission rule, a hook, or a managed setting from your organisation.

Permission rules live in .claude/settings.json under allow, ask and deny. Claude Code checks deny first, then ask, then allow, and the first match wins. Deny rules hold in every permission mode. Hooks run your own commands at fixed points: before or after a tool call, when Claude tries to stop, when a session starts. A Stop hook that exits with code 2 sends Claude back to work with your error message.

Subagents are helpers with their own context window. The built-in Explore agent handles broad searches, and you can define your own in .claude/agents, for example a reviewer limited to read-only tools. They give you parallel work and a fresh pair of eyes, not a smarter answer, and they cost tokens.

Skills are saved procedures in SKILL.md files. Claude sees each skill's description and loads the full text only when a task needs it. You can run one yourself with its slash command, and switch off automatic use for anything with side effects.

MCP, the Model Context Protocol, connects Claude Code to other systems. Add a server with claude mcp add and check it with /mcp. Only connect servers you trust.

Finally, claude -p runs one task and exits, for scripts and for CI, the service many teams use to run checks automatically. Decide everything up front: --allowedTools, --permission-mode dontAsk and --max-turns.`,
  recap: [
    'Prompts, CLAUDE.md and skills are guidelines Claude weighs. Permission rules, hooks and managed settings are guarantees Claude Code enforces.',
    'Rules live in .claude/settings.json. Deny is checked first, then ask, then allow, and deny holds in every mode.',
    'Subagents give you parallel work and fresh eyes, skills hold procedures that load when needed, and MCP connects other systems.',
    'claude -p runs one task with nobody there, so decide the allowed tools, the mode and the turn limit in advance.',
  ],
  steps: [
    step(
      'Your CLAUDE.md says the live folder holds real bookings and must never be edited. Claude follows that almost every time. Almost.',
      'Everything you write for the model, in a prompt, the memory file or a skill, is read and weighed. Claude usually follows it, and it is allowed to decide that a guideline does not apply here. For most preferences that judgement is a strength. But some rules must have no exceptions at all. Before the next step, decide how you would make this one certain.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: claude',
          `> a cancelled meeting still shows on the page, fix it
~ Read data/live/bookings.json
~ Edit data/live/bookings.json {1}
# CLAUDE.md said: never edit data/live/ {2}`,
          ['A reasonable-looking fix, in a folder that must never change.', 'The rule was there. It was a request, not a lock.'],
        ),
        predict: q(
          'The rule about real bookings must hold every time, with no exceptions. What makes it certain?',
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
      'Use the left side for most things: style, patterns, preferences that have sensible exceptions. Move a rule to the right side only when one exception would really hurt, such as reading saved passwords, editing real data, or finishing while a check still fails. A hook is a command of yours that Claude Code runs at a fixed moment. Keep the set small. Every hook and deny rule will sometimes fire when it should not, and someone has to maintain each one.',
      {
        figure: fig(
          'compare',
          'cards',
          'Guideline or guarantee',
          `Guideline: Claude decides {1}
Your prompt
CLAUDE.md and rules files
Skills Claude chooses to use
= Flexible, uses judgement
! Can be skipped or lost
---
Guarantee: Claude Code enforces {2}
Deny and ask rules
Hooks that run commands
Managed settings
= Enforced, not weighed
! Keep the set small`,
          ['For preferences that have sensible exceptions.', 'For rules with zero exceptions.'],
        ),
      },
    ),
    step(
      'Permission rules and hooks live in .claude/settings.json. Share the file with the project, and the whole team works within the same limits.',
      'Rules are checked in a fixed order: deny first, then ask, then allow, and the first match wins. Here the two checking commands are pre-approved, and git push, which sends work off your machine, asks first. The file that holds passwords and the live bookings are off limits. The hook runs the typecheck whenever Claude tries to finish. Exit code two sends Claude back to work with the errors, so a failing check is not quietly left behind.',
      {
        code: `{
  "permissions": {
    "allow": ["Bash(npm test)", "Bash(npm run typecheck)"],
    "ask": ["Bash(git push *)"],
    "deny": [
      "Read(./.env)",
      "Edit(./data/live/**)"
    ]
  },
  "hooks": {
    "Stop": [
      { "hooks": [
        { "type": "command", "command": "npm run typecheck 1>&2 || exit 2" }
      ] }
    ]
  }
}`,
      },
    ),
    step(
      'Subagents are helpers with their own context window. Claude can hand them searches, reviews or side tasks and gets back only a summary.',
      'A subagent starts fresh, works in its own context, and returns a short report, so long search results and test output never crowd your main session. The built-in Explore agent handles broad searches. You can define your own in the agents folder, such as a reviewer that may only read. The gain is parallel work and fresh eyes, not a smarter answer, and each one costs tokens, the units that text is measured and charged in.',
      {
        figure: fig(
          'iso',
          'blocks',
          'A main session and its subagents',
          `Main session | your conversation | agent | teal @1,1 {1}
Explore | searches the code | search | slate @0,0
Reviewer | read-only tools | eye | plum @2,0 {2}
Test runner | runs all the tests | test | green @2,2
Summary | short report back | doc | sand @0,2 {3}
Main session -> Explore : search task
Main session -> Reviewer : diff and plan
Main session -> Test runner : run tests
Summary -> Main session : only this returns`,
          ['Your conversation stays focused on the task.', 'Given only Read, Grep and Glob, it cannot edit anything.', 'Only the summary comes back, not the raw output.'],
        ),
      },
    ),
    step(
      'A skill is a saved procedure in a SKILL.md file. Claude loads it when a task matches, or you start it yourself with a slash command.',
      'Skills hold team know-how a model cannot know. This one is a release, the steps for publishing a new version. Claude sees only each skill\'s name and description until a task needs it, so a long procedure costs almost nothing on unrelated work. For anything with side effects, such as a release, switch off automatic use so it runs only when you type its slash command.',
      {
        figure: fig(
          'window',
          'editor',
          '.claude/skills/release/SKILL.md',
          `---
name: release
description: Publish a new version. Numbers it, lists the changes, tags it. {1}
disable-model-invocation: true {2}
---
1. Check you are on the main copy with nothing unsaved. If not, stop and ask.
2. Run npm version minor and commit the result.
3. Add each change since the last version to CHANGELOG.md, one line each.
4. Push the tag. The build service publishes; never publish from this machine. {3}`,
          ['The description tells Claude when the skill applies.', 'Only you can start it, by typing /release.', 'The procedure lives here, not in CLAUDE.md.'],
        ),
      },
    ),
    step(
      'MCP connects Claude Code to other systems, such as a wiki or a task list. Add a server from your terminal, then check it with /mcp.',
      'The Model Context Protocol is an open standard for plugging tools and data into AI applications. The program that offers a system to Claude this way is called a server. If a system already has its own command-line tool, Claude can often just use that. For the rest, add an MCP server; the project scope shares it with your team. Only connect servers you trust: what they fetch can carry instructions written by someone else.',
      {
        figure: fig(
          'window',
          'terminal',
          'Terminal',
          `$ claude mcp add --transport http notion https://mcp.notion.com/mcp {1}
$ claude mcp add --transport http docs --scope project https://mcp.example.com/mcp {2}
$ claude mcp list
$ claude
> /mcp
# lists servers and their status; sign in to any that need it {3}`,
          ['A remote server over HTTP, available to you in this project.', 'Project scope writes .mcp.json so the team shares it.', '/mcp also handles sign-in for servers that need it.'],
        ),
      },
    ),
    step(
      'claude -p runs one task and exits, so Claude Code can work in scripts and in CI, the service that runs checks automatically. The same engine runs in VS Code, JetBrains, a desktop app and the browser.',
      'In print mode nobody is there to answer prompts, so you decide in advance what is allowed: pre-approve the tools the job needs, use the don\'t ask mode so anything else is refused, and cap the turns. In CI, add bare mode, so a project\'s own hooks and tool servers do not run unreviewed; it signs in with an API key. Ask for JSON, a format programs read easily, when a script uses the result. The editor extensions share the same project memory and settings.',
      {
        figure: fig(
          'window',
          'terminal',
          'A job with nobody watching',
          `$ git diff main | claude -p "list typos in this diff as file:line" {1}
# lint: an automatic check for untidy or risky code
$ claude -p --bare "fix the lint errors in server/" \\
    --allowedTools "Read,Edit,Bash(npm run lint)" \\ {2}
    --permission-mode dontAsk --max-turns 20 \\
    --output-format json {3}`,
          ['Pipe input in; the answer comes out as text.', 'Pre-approve exactly what the job needs.', 'Refuse everything else, cap the turns, return JSON.'],
        ),
      },
    ),
  ],
  check: q(
    'A rule must hold with zero exceptions: Claude must never read .env, the file where the project keeps its passwords. Where does the rule belong?',
    [
      'In a deny rule in the project settings',
      "Claude Code applies deny rules itself, in every permission mode, whatever the model decides. It blocks Claude's file tools and shell commands it recognises, such as cat. A script or grep -r can still reach the file, so for real secrets also turn on the sandbox, which walls off what commands can reach.",
    ],
    [
      ['As a clear line in the CLAUDE.md file', 'CLAUDE.md is a guideline. Claude will almost always follow it, but almost is not enough here.'],
      ['In a skill with a clear description', 'Skills are instructions Claude chooses to load. They do not block anything.'],
      ['In the system prompt of a reviewer subagent', 'A subagent prompt is still a request to a model, and it only applies inside that subagent.'],
    ],
    { see: [3, 3] },
  ),
  again: q(
    'Claude must never be able to finish while the typecheck fails. What makes that certain?',
    ['A Stop hook in the settings that runs the typecheck', 'Claude Code runs the hook each time Claude tries to stop, and exit code 2 sends it back to work. The one exception is a safety valve: after eight blocks in a row with no tool use in between, Claude Code ends the turn with a warning.'],
    [
      ['A line in CLAUDE.md: always run the typecheck', 'A good line to have, and Claude will usually follow it. Usually is not certain.'],
      ['A skill that explains how to run the typecheck', 'A skill is a procedure Claude may load. It does not stop anything from happening.'],
      ['A reminder at the end of each of your prompts', 'A reminder is still a request, and one day you will forget to type it.'],
    ],
    { see: [3, 3] },
  ),
})

/* ───────── Worked example ───────── */

const worked = {
  problem: 'The office room-booking page, roombook, accepts two bookings for the same room at the same time. It should refuse a clash and say what is in the way, allow meetings that follow each other directly, and never touch the real bookings while you work on it. You have never seen its code. Take it from first question to a reviewed pull request with Claude Code.',
  steps: [
    wstep(
      'Give the session a memory first',
      'Before asking for anything, run /init and cut the draft down to a short CLAUDE.md: the commands for all tests, one test file and the typecheck, how times are compared, how messages are worded, and the folder that is off limits. Add a deny rule for that folder in .claude/settings.json, because it must hold every time. Ten minutes here saves a correction in every future session, yours and your colleagues\'.',
      {
        figure: fig(
          'window',
          'editor',
          'CLAUDE.md',
          `## Commands
* All tests: npm test
* One file: npx vitest run path/to/file.test.ts {1}
* Typecheck: npm run typecheck
## Conventions
* Compare times with server/lib/times.ts, never as plain text {2}
* Messages on the page are plain sentences, never error codes
## Off limits
* data/live/ holds the real bookings (also a deny rule) {3}`,
          ['Lets Claude check one file quickly while it works.', 'Team decisions Claude would otherwise have to rediscover.', 'A guideline here, backed by a guarantee in settings.'],
        ),
        say: 'We start with memory, not code. The init command drafts the file, and we cut it down to what Claude could not discover for itself: how to run a single test file, how times are compared, how messages are worded, and the folder it must never touch. That last rule is also a deny rule, because it cannot have exceptions.',
      },
    ),
    wstep(
      'Explore and plan before any code',
      'Use plan mode and ask Claude to read how a booking travels from the page to the file, then propose an approach, with no code yet. It reads the page, the part of the server that receives a booking (called a route) and the helper for times, and proposes four steps. Reading a plan takes a minute; unpicking a wrong approach after 300 lines of code takes an afternoon.',
      {
        think: q(
          'The memory file is in place. What should your first real prompt be?',
          ['Plan mode: read the booking code and propose an approach', 'Exploring and planning first lets you correct the approach before any code exists.'],
          [
            ['Ask it to build the clash check and message straight away', 'It might work, but you would be reviewing 300 lines instead of a four-step plan, and wrong assumptions are baked in.'],
            ['Paste every file about bookings into the prompt first', 'Claude finds and reads files itself. Pasting wastes context and your time.'],
            ['Write the check yourself and ask Claude only for the message', 'You lose most of the speed, and Claude still has no plan for how the pieces fit.'],
          ],
        ),
        figure: fig(
          'window',
          'terminal',
          'roombook: plan mode',
          `> /plan read how a booking gets from the page to the file, then propose how to refuse one that clashes. no code yet {1}
~ Read web/src/pages/Book.tsx
~ Read server/routes/bookings.ts
~ Read server/lib/times.ts
Plan:
1. server/lib/clash.ts: find a booking for the same room that overlaps, using times.ts {2}
2. The booking route refuses a new booking if it finds one
3. The page shows "Booking failed"
4. Tests: the helper, and saving a booking
? Approve the plan:`,
          ['Explore first, and say clearly: no code yet.', 'The memory file is already paying off: the times helper is reused.'],
        ),
        say: 'Plan mode keeps Claude reading and thinking instead of typing. The prompt names what to look at and says plainly, no code yet. Notice that the plan reuses the existing helper for times: the memory file is already paying off. Now read the plan the way you would read a colleague\'s proposal, line by line, and ask what would happen to a real person using the page.',
      },
    ),
    wstep(
      'Correct the plan while it is still words',
      'Two things are wrong or missing. Step 3 only says "Booking failed", which leaves someone guessing; people need to know which booking is in the way. And you know something Claude has not mentioned: a cancelled booking stays in the file, marked as cancelled, and must not block the room. So you choose No, keep planning, and add both points, plus a request to write the tests first. Then approve with Yes, manually approve edits, so you can watch the first changes in this codebase.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: plan mode',
          `# You choose: No, keep planning {1}
> two changes. say which booking is in the way and when it ends. ignore bookings marked cancelled. write the tests first, including two meetings that follow each other directly, 10 to 11 and 11 to 12, which must be allowed {2}
Updated plan:
1. Tests first: clash.test.ts and a test for saving a booking
2. clash.ts: same room, overlapping times, not cancelled
3. The route refuses a clash and names the other booking
4. The page shows that message
# You choose: Yes, manually approve edits {3}`,
          ['Correcting the approach now costs one message.', 'Name the cases only you know about.', 'Watch the first edits closely in a project that is new to you.'],
        ),
        say: 'This is the cheapest correction you will ever make. You know how the rooms are really used: meetings follow each other all day, and people cancel. Saying so before any code exists costs one message. Asking for the tests first gives Claude its finish line. And approving edits by hand at the start shows you how it behaves in this project.',
      },
    ),
    wstep(
      'Run the tests and fix the failure properly',
      'Claude writes the tests and runs them. Nine fail, which is expected, because nothing is built yet: it proves they test something. It writes the helper and the route and runs everything again: one test still fails. A meeting from 11 to 12 is refused because another one ends at 11. The helper counts a shared edge as an overlap. The test says what you want, so the code changes, not the test.',
      {
        think: q(
          'One test fails: a meeting that starts exactly when another ends is refused. What do you tell Claude?',
          ['Fix the comparison in the helper and keep the test as it is', 'The test holds the rule you agreed. Changing the code to meet it is the whole point of writing it first.'],
          [
            ['Change what the test expects so that all the tests pass', 'That bakes the mistake into the test. Nobody could book a room straight after another meeting.'],
            ['Rewind the whole feature and start again from the plan', 'The work is nearly right. One precise failure is cheap to fix where it is.'],
            ['Skip that test for now and send the change for review', 'A skipped test is a known fault passed on deliberately, and the reviewer may not notice it.'],
          ],
        ),
        figure: fig(
          'window',
          'terminal',
          'roombook: claude',
          `~ Write server/lib/clash.test.ts
~ Write server/routes/bookings.test.ts
$ npm test
! 9 failed, 22 passed: expected, nothing is built yet {1}
~ Write server/lib/clash.ts
~ Edit server/routes/bookings.ts
~ Edit web/src/pages/Book.tsx
$ npm test
! FAIL clash > meetings that follow each other are allowed {2}
!   expected: allowed
!   received: refused, 10:00-11:00 is in the way of 11:00-12:00
30 passed, 1 failed {3}`,
          ['Failing first: the tests define what done means.', 'A precise failure: a shared edge is not an overlap.', 'Fix the code, never the expectation.'],
        ),
        say: 'Seeing the tests fail first is good news, because it proves they test something. After the building work one failure remains, and it is precise: a meeting that starts at eleven is refused because another ends at eleven. The tempting shortcut is to change what the test expects. Do not. Tell Claude to fix the helper, keep the test, and run all the tests and the typecheck again.',
      },
    ),
    wstep(
      'Read the diff for what the tests do not cover',
      'All 31 tests pass and the typecheck is clean. You run /diff anyway and go through every change. The files match the plan and nothing else changed. Then one thing stops you: the check sits only where a new booking is saved. People also move bookings, and in this app a move goes through a different part of the same file. Somebody could book 9 o\'clock and move it on top of the 11 o\'clock meeting. You ask Claude to check moved bookings too, without letting a booking clash with itself, to add a test for each, and to show the output.',
      {
        think: q(
          'All tests and the typecheck pass. What do you do before committing?',
          ['Read the diff yourself, looking for what the tests miss', 'Passing tests prove only what the tests check. Your review covers what nobody thought to test.'],
          [
            ['Commit at once: green tests mean the change is correct', 'Green means the tests you wrote pass. It says nothing about cases nobody wrote down.'],
            ['Ask Claude in the same session whether its code is good', 'It will usually say yes; it shares the assumptions it made while writing. A fresh reviewer, or you, sees more.'],
            ['Run all of the tests a second time to be quite sure', 'The same tests give the same answer. Repetition adds no new evidence.'],
          ],
        ),
        figure: fig(
          'window',
          'terminal',
          'roombook: /diff',
          `> /diff
server/lib/clash.ts          +24
server/routes/bookings.ts    +11 -1
web/src/pages/Book.tsx       +8 -1
+ // in the part that saves a NEW booking
+ const clash = findClash(booking, allBookings) {1}
> moving a booking skips this check. check there too, but a booking must not clash with itself. add a test for each, then run npm test and npm run typecheck and show me the output {2}
~ Edit server/routes/bookings.ts
~ Edit server/lib/clash.ts
~ Edit server/routes/bookings.test.ts
$ npm test && npm run typecheck
= 33 passed. Typecheck clean. {3}`,
          ['Right for new bookings, missing for moved ones.', 'A precise instruction, including the trap: a booking always overlaps itself.', 'Evidence, not a claim.'],
        ),
        say: 'Passing tests prove only what the tests check. Reading the diff, the check is right for new bookings, but nobody mentioned that people also move them. You know that because you use the page. Your instruction is precise, it names the trap, that a moved booking must not clash with itself, and it ends by asking for evidence.',
      },
    ),
    wstep(
      'Commit and open the pull request',
      'Ask Claude to create a branch (a separate copy of the work), commit with a message that explains why, and open a pull request that describes the change, the moved-booking case and how it was tested. Because your settings make git push ask first, you see exactly what leaves your machine. With the GitHub CLI signed in, Claude opens the pull request itself. GitHub is a website where teams keep and review code. A colleague still approves the merge, the moment the change joins the main copy.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: claude',
          `> create a branch, commit with a clear message, push, and open a PR describing the change, the moved-booking case and the tests
$ git checkout -b fix/booking-clashes
$ git commit -m "Refuse bookings that clash, new or moved"
? Bash command: git push -u origin fix/booking-clashes {1}
~ Open the pull request with gh pr create {2}
= Pull request #57 opened for review {3}`,
          ['Your ask rule makes sending the work a deliberate step.', 'With the GitHub CLI signed in, no extra setup is needed.', 'A person still approves the merge.'],
        ),
        say: 'Committing is where your name goes on the work, so the message and the pull request should say what changed, why, and how it was checked. Because pushing is set to ask, you see exactly what is about to leave your machine. Claude opens the pull request with the GitHub command-line tool, and a colleague reviews it like any other change.',
      },
    ),
  ],
  takeaway: 'Claude Code is fastest when you do the parts only you can do: give it the memory it cannot discover, agree the plan, hand it a check that passes or fails, read the diff with real users in mind, and keep hard limits in settings rather than in prose.',
  yourTurn: 'Pick one small change to a page or tool your organisation lets you work on, or to a practice project. Run /init and trim the result to under 30 lines, use /plan before any code, ask for a failing test first, and before you commit, read the diff and write down one thing the tests did not cover.',
}

/* ───────── Guided practice ───────── */

const practice = [
  q(
    'This morning one session handled a new colour scheme, a slow search box and a tidy-up of old files. Now you want to fix an unrelated mistake in the weekly booking report. What do you do first?',
    ['Run /clear, then describe the mistake in a fresh, specific prompt', 'A new task gets a clean context: it costs less per turn and Claude is not pulled toward three finished tasks.'],
    [
      ['Carry on: the window is large, so old tasks cost nothing', 'Every request sends the whole conversation, so old tasks cost tokens on every turn and can distract Claude.'],
      ['Run /compact with no focus and continue in this session', 'Compacting keeps a summary of all three old tasks. For unrelated work, a fresh start is cleaner and cheaper.'],
      ['Switch to bypass permissions so the fix goes faster', 'Speed is not the problem here. Bypass removes safety checks and does nothing about the cluttered context.'],
    ],
    {
      hints: ['Look at how much of the window the old conversation fills.', 'Which command starts a new conversation while keeping your project memory?'],
      see: [2, 6],
      figure: fig(
        'window',
        'terminal',
        'Context usage (simplified)',
        `> /context
Memory files        2%
Skills and tools    3%
Messages           61% {1}
Free space         34%
# three finished tasks are still in the conversation {2}`,
        ["Most of the window is the morning's conversation.", 'None of it helps with the next task.'],
      ),
    },
  ),
  order(
    'Put the moves of a feature session with Claude Code in a sensible order.',
    [
      'Ask questions to explore the relevant code',
      'Switch to plan mode and agree an approach',
      'Ask for failing tests that define done',
      'Let Claude build until the tests pass',
      'Read the diff for what the tests miss',
      'Commit and open a pull request for review',
    ],
    {
      hints: ['Nothing should be written before you understand the code and agree an approach.', 'Tests define done, so they come before the building; your review comes before the commit.'],
      see: [2, 1],
      explain: 'Explore, then plan, so a wrong approach is caught while it is still words. Tests come before the building so Claude has a finish line it can check. Your own diff review comes after the tests pass, because green tests only prove what they check. The pull request is last, so a colleague gets the final word.',
    },
  ),
  sort(
    'You are setting up Claude Code for the room-booking page. Where does each instruction belong?',
    ['CLAUDE.md (a guideline)', 'Hook or deny rule (a guarantee)', 'Leave it out (Claude can see it)'],
    [
      ['Run one test file with npx vitest run <file>', 0],
      ['Never read .env, where the passwords are', 1],
      ['old-calendar/ is in use; do not copy its patterns', 0],
      ['Tidy the layout of every file Claude edits', 1],
      ['The page people see lives in web/', 2],
      ['Prefer short, plain messages on the page', 0],
      ['Block any edit to the real bookings in data/live/', 1],
      ['package.json lists the project\'s commands', 2],
    ],
    {
      hints: ['Ask of each line: could one exception cause real harm, or must it happen every single time?', 'Then ask: could Claude find this by reading the code, and would it look?'],
      see: [3, 2],
      explain: 'Commands and team conventions that have sensible exceptions go in CLAUDE.md, where Claude can apply judgement. Rules with no exceptions, such as never reading passwords, tidying every edited file or never touching real data, go in deny rules or hooks that Claude Code enforces. Facts Claude reads in seconds, like where the page lives or the commands in package.json, only add noise.',
    },
  ),
  gap(
    'Complete the command for a job that runs every night with nobody there. It may read and edit files and run the lint check, must refuse anything else without asking, stops after 15 turns, and returns a result a program can read.',
    'claude [[-p|--print]] "fix the lint errors in server/" --allowedTools "Read,Edit,Bash(npm run lint)" --permission-mode [[dontAsk]] --max-turns [[15]] --output-format [[json]]',
    ['bypassPermissions', 'plan', 'yaml', '--headless', 'auto'],
    {
      hints: ['One flag makes Claude Code run once and exit instead of opening a session.', 'The mode that refuses anything not pre-approved is the one that never asks.'],
      see: [3, 7],
      explain: 'The -p flag (or --print) runs one task and exits. --permission-mode dontAsk refuses any call that would otherwise prompt, so only the tools listed in --allowedTools run. --max-turns 15 stops a run that goes in circles, and --output-format json gives the program one result object to read. Bypass permissions would allow everything not explicitly denied, which is the opposite of what an unattended job needs.',
    },
  ),
  spot(
    'Tap the line that should make you stop before accepting this work.',
    [
      '> stop people booking a room more than 60 days ahead',
      '~ Read server/routes/bookings.ts',
      '~ Read server/lib/times.ts',
      '~ Write server/lib/limits.ts',
      '~ Edit server/routes/bookings.ts',
      'Done. The 60-day limit is in place and all tests pass.',
    ],
    5,
    {
      hints: ['Compare what Claude says with what it actually did.', 'Look for a test command anywhere in the session.'],
      see: [2, 5],
      explain: 'Claude says all tests pass, but no test command was run in this session. That is a claim without evidence. Ask it to run the tests and show the output, and next time put the check in the prompt from the start.',
    },
  ),
  write(
    'The lost-property page at your office has no CLAUDE.md. Write a short one (6 to 12 lines). What you know: npm test runs all the tests, and npx vitest run with a file name runs just one file. npm run lint finds untidy code. The folder photos/ holds pictures staff have sent in and must never be changed. The tests need the practice database, which npm run testdb starts. The page itself is in the folder web/.',
    `# CLAUDE.md
This is a web page for lost property. Please write clean code and follow best practices.`,
    [
      ['Gives the exact command to run all the tests', ['npm test', 'npm run test']],
      ['Says how to run just one test file, so checks stay fast', ['vitest']],
      ['Gives the command that finds untidy code', ['npm run lint', 'run lint']],
      ['Marks the photos folder as off limits', ['photos']],
      ['Notes what the tests need before they run', ['testdb', 'practice database', 'test database']],
    ],
    `# Commands
- All tests: npm test
- One test file: npx vitest run path/to/file.test.ts
- Find untidy code: npm run lint

# Off limits
- photos/ holds pictures staff have sent in: never edit or delete them

# Gotchas
- The tests need the practice database. Start it first with npm run testdb`,
    {
      hints: ['Start with the commands Claude needs to check its own work, including a fast way to run just one file.', 'Then add what the code cannot tell Claude: the folder it must not change and what the tests depend on. One of the facts you were given can be left out.'],
      see: [2, 3],
      explain: 'A useful CLAUDE.md is short and concrete. The test and lint commands let Claude prove its work, and the single-file command keeps that loop fast. The photos folder and the practice database are things Claude could not reliably work out alone. That the page is in web/ can be left out: Claude sees it in seconds. Vague advice like "write clean code" changes nothing. If photos/ must never change, back the line with a deny rule in settings.',
    },
  ),
]

/* ───────── Scenario lab ───────── */

const scenario = {
  title: 'The Sunday night run',
  context:
    'Your team looks after 30 small internal pages, from room booking to the staff list. Each one relies on ready-made pieces of other people\'s code, called dependencies, that need regular updates. Your manager wants Claude Code to update them every Sunday night and fix any tests that break. A colleague has a draft: run claude with --dangerously-skip-permissions on the shared server, which also holds the keys that publish to the live pages, so the job never stalls waiting for approval. Every CLAUDE.md already says never publish and never change the main copy directly.',
  decision: 'How do you set up the run?',
  figure: fig(
    'iso',
    'blocks',
    'The draft setup',
    `Shared server | holds publishing keys | server | rust @1,1 {1}
Claude (bypass) | no approval checks | agent | teal @2,1 {2}
30 small pages | Sunday night | folder | slate @3,0
Main copy | guarded by prose | branch | plum @3,2 {3}
Shared server -> Claude (bypass) : runs
Claude (bypass) -> 30 small pages : edits, tests
Claude (bypass) -> Main copy : can change`,
    ['The keys sit on the same machine as the agent.', 'Bypass removes the checks that would stop a bad action.', 'Only a line in CLAUDE.md stands between the run and the main copy.'],
  ),
  options: [
    ['Approve the draft: every CLAUDE.md already forbids publishing and changing the main copy', false, 'It works for three weeks. Then a failing test leads Claude to "fix" a page by running the publishing script it finds in the folder. The CLAUDE.md line was a guideline, and bypass mode had removed the checks that would have stopped it.'],
    ['Run claude -p for each page in a container without the publishing keys, with listed tools, dontAsk, deny rules, a turn cap, and pull requests a person approves; try three pages first', true, 'The trial shows that two pages need a setting nobody had written down, which you add to their CLAUDE.md. From then on, Monday starts with a short list of pull requests, each with its test output attached. Nothing reaches the main copy without a reviewer.'],
    ['Run it interactively in auto mode on your own laptop and leave it open overnight', false, 'Auto mode is a good default when you are there. At 2 a.m. it hits several blocked actions in a row, pauses and goes back to asking. On Monday 9 of 30 pages are done, and your laptop sat signed in to everything all night.'],
    ['Drop the automation and keep updating the pages by hand', false, 'Safe, but the updates slip for weeks again and security fixes land late. The risk was in the setup, not in automating the task.'],
  ],
  debrief:
    'An unattended run needs what a person would otherwise supply: a definition of done, a check, hard limits on what it can touch, a stop condition and a human sign-off. Put the limits in configuration and environment (a container without the publishing keys, pre-approved tools, dontAsk, deny rules, a turn cap), not in prose the model may weigh differently at 2 a.m. Start with a few pages, watch the first runs, then scale.',
}

/* ───────── Quiz ───────── */

const quiz = [
  [
    q(
      'You are in Manual mode, fixing a small fault in a web page. The folder shared/ belongs to another team. This prompt appears. What is the right response?',
      ['Choose No and ask why it wants to delete that folder', 'The command deletes a folder another team owns. Stop it, find out the reasoning, and redirect.'],
      [
        ['Choose Yes: Claude knows this code better than you do', 'Claude reads fast, but it does not own the consequences. A destructive command needs your judgement.'],
        ["Choose Yes, and don't ask again, to save time later", 'That would approve this destructive command now and similar ones in future, without you seeing them.'],
        ['Switch to bypass permissions so it can finish the job', 'Bypass removes the very check that just caught a dangerous command.'],
      ],
      {
        review: 'Lesson 1: permission prompts',
        see: [1, 5],
        figure: fig(
          'window',
          'terminal',
          'menu-page: claude',
          `> one test sometimes fails for no clear reason, fix it
? Bash command: rm -rf shared/ && npm install {1}
# rm -rf deletes a folder and everything in it
? Do you want to proceed?`,
          ['Read the exact command before answering.'],
        ),
      },
    ),
    q(
      "Which of these belongs in a project's CLAUDE.md?",
      ['Test and typecheck commands, and decisions the code does not show', 'These are things Claude needs and cannot reliably discover by reading the project.'],
      [
        ['A full description of the folder layout and architecture', 'Claude reads the project itself, usually faster than you could explain it.'],
        ['General advice such as "write clean, readable code"', 'It changes nothing, and every line costs a little attention on every task.'],
        ['Your own editor preferences and private test addresses', 'Personal notes belong in CLAUDE.local.md, kept out of git, not in the shared file.'],
      ],
      { review: 'Lesson 2: CLAUDE.md', see: [2, 3] },
    ),
    q(
      'You asked for a tooltip, a small hint that appears over one button. Claude proposes this plan. What should you do?',
      ['Choose No, keep planning, and narrow the scope to the tooltip', 'The plan has grown far beyond the task. Correcting it now costs one message.'],
      [
        ['Approve it: a wider change is a more thorough change', 'Unrequested changes to sign-in and shared styles add risk and review work for no benefit.'],
        ['Approve it with manual edits and fix the scope later', 'You would be reviewing edits you already know you do not want.'],
        ['Clear the session and stop using plan mode for small tasks', 'Plan mode just did its job: it showed you the drift before any code was written.'],
      ],
      {
        review: 'Lesson 2: plan mode',
        see: [2, 2],
        figure: fig(
          'window',
          'terminal',
          'menu-page: plan mode',
          `> /plan add a tooltip to the Save button
Plan:
1. Add a Tooltip component to web/src/components/
2. Rewrite all 14 buttons to share one new base {1}
3. Move the shared styles into a new theme file
4. Change the sign-in check to expose the user's role {2}
? Approve the plan:`,
          ['A tooltip does not need every button rewritten.', 'Sign-in has nothing to do with a tooltip.'],
        ),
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
      { review: 'Lesson 3: subagents', see: [3, 4] },
    ),
    q(
      'A nightly job runs claude -p and nobody is there to approve anything. Which setup is sound?',
      ['Pre-approve the needed tools, use dontAsk, and cap the turns', 'Everything allowed is listed in advance, everything else is refused, and the run cannot loop for ever.'],
      [
        ['Use bypass permissions on the shared server', 'Bypass allows anything not explicitly denied, on a machine that may hold passwords and keys.'],
        ['Rely on the CLAUDE.md file to say what is allowed', 'CLAUDE.md is a guideline. An unattended run needs limits that Claude Code enforces.'],
        ['Use Manual mode so it asks before any risky step', 'With nobody there to answer, calls that need approval are simply denied, and the job stalls or fails.'],
      ],
      { review: 'Lesson 3: running from scripts and CI', see: [3, 7] },
    ),
  ],
  [
    q(
      'In a project that is new to you, you ask: where is the search page built? What does Claude Code do?',
      ['It searches and reads the relevant files itself, then answers', 'Claude Code gathers its own context. Reading inside your project needs no approval.'],
      [
        ['It asks you to paste the relevant files into the chat', 'It finds and reads files on its own; you do not need to supply them.'],
        ['It answers from general knowledge without looking', 'It works inside your project and reads the actual code before answering.'],
        ['It edits the files to add comments that explain them', 'A question does not lead to edits. It reads and answers.'],
      ],
      { review: 'Lesson 1: exploring a codebase', see: [1, 3] },
    ),
    q(
      'Over the last two prompts Claude reorganised some code with its file tools, and it went badly. What is the fastest clean way back?',
      ['Open /rewind and restore the code to the prompt before it', "Checkpoints capture Claude's file edits at every prompt, so you can roll back precisely."],
      [
        ['Ask Claude to remember the old version and retype it', 'Slow and error-prone, when an exact snapshot already exists.'],
        ['Run /clear, which also undoes all the file edits', '/clear starts a new conversation. It does not touch files on disk.'],
        ['Run /compact so the bad attempt is summarised away', 'Compacting shortens the conversation. The bad code stays in your files.'],
      ],
      { review: 'Lesson 2: checkpoints and rewind', see: [2, 7] },
    ),
    q(
      'Which request gives Claude a way to verify its own work?',
      ['Fix the date fault; first add a failing test, then show the npm test output', 'A failing test is a pass or fail check, and asking for the output gives you evidence.'],
      [
        ['Fix the date fault carefully and think it through step by step', 'Wording like this may nudge effort, but nothing passes or fails, so done still means looks done.'],
        ['Fix the date fault and be thorough, because it really matters', 'Emphasis is not a check. Claude still has nothing to run.'],
        ['Fix the date fault exactly the way a senior engineer would', 'A role description adds no way to tell whether the fix works.'],
      ],
      { review: 'Lesson 2: a check that passes or fails', see: [2, 5] },
    ),
    q(
      'With these project settings, Claude in auto mode tries to read .env, the file that holds the passwords, while looking into a settings problem. What happens?',
      ['Claude Code blocks the read, whatever the permission mode', 'Deny rules are checked first and hold in every mode, including auto and bypass. They cover the file tools and recognised commands like cat; a custom script could still reach the file, which is why secrets also want the sandbox.'],
      [
        ['The auto mode classifier decides whether it looks risky', 'The deny rule decides before the classifier is involved. That is why secrets belong in deny rules.'],
        ['It asks you first, because reads of secrets always ask', 'Only the git push rule asks. The .env read matches a deny rule, so it is blocked outright.'],
        ['It reads the file, because file reads never need approval', 'Reads in the project usually need no approval, but a matching deny rule still blocks them.'],
      ],
      {
        review: 'Lesson 3: permission rules',
        see: [3, 3],
        figure: fig(
          'window',
          'editor',
          '.claude/settings.json',
          `{
  "permissions": {
    "allow": ["Bash(npm test)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)"] {1}
  }
}`,
          ['Deny is checked first, then ask, then allow.'],
        ),
      },
    ),
    q(
      'What is the main reason to package the steps for publishing a new version as a skill rather than writing them into CLAUDE.md?',
      ['The full text loads only when needed, and it can run only on your command', 'Claude sees just the description until the skill is used, and disable-model-invocation makes it yours to start.'],
      [
        ['Skills are enforced by Claude Code, so no step can be skipped', 'A skill is still instructions the model follows. Enforcement comes from hooks and permission rules.'],
        ['CLAUDE.md files cannot contain numbered lists of steps', 'They can. The issue is that every line there costs attention on every task.'],
        ['Skills run faster because they bypass the model entirely', 'Claude still reads and carries out the skill; it is not a script runner.'],
      ],
      { review: 'Lesson 3: skills', see: [3, 5] },
    ),
  ],
]

/* ───────── Pre-check: two questions about each lesson ───────── */

const precheck = [
  q(
    'What does the permission mode decide in Claude Code?',
    ['What Claude may do without stopping to ask you', 'From asking before most changes in Manual to letting routine work run in auto.'],
    [
      ['Which files in the project Claude is able to read', 'Reading inside the project is normally free in every mode. Deny rules are what block a file.'],
      ['How much of the conversation Claude can keep in mind', 'That is the context window, which has nothing to do with the mode.'],
      ['Which of the Claude models is used for the session', 'The model is a separate choice.'],
    ],
    { see: [1] },
  ),
  q(
    'Claude says it has finished a change. What shows you exactly what it did to your files?',
    ['The diff, with every line added or removed', 'The diff is what happened. The summary is what Claude says happened.'],
    [
      ['The summary Claude writes at the end', 'A summary is a claim, and it can leave things out.'],
      ['The plan you approved before it started', 'The plan is what was meant to happen.'],
      ['The number of tests that have passed', 'That tells you about the checks, not about what was changed.'],
    ],
    { see: [1] },
  ),
  q(
    'What is the CLAUDE.md file in a project for?',
    ['Short project notes Claude reads at the start of every session', 'Commands, hidden conventions and off-limits areas that Claude could not work out alone.'],
    [
      ['A record of everything Claude has changed in the project', 'That is what git and the diff are for.'],
      ['A list of actions that Claude Code will always block', 'Blocking is done by deny rules and hooks in the settings. CLAUDE.md is a guideline.'],
      ['A full manual of the code, written for new colleagues', 'It should be short, and leave out what Claude can read for itself.'],
    ],
    { see: [2] },
  ),
  q(
    'Why ask Claude to write a failing test before it makes a change?',
    ['It gives Claude a clear finish line it can check for itself', 'The test turns from fail to pass when the work is really done, and you can ask to see it.'],
    [
      ['It makes Claude work through the change much more quickly', 'It often saves time later, but speed is not the reason.'],
      ['It stops Claude from editing files you did not mention', 'A test checks behaviour. Limits on files belong in the settings.'],
      ['It means that nobody needs to read the changes afterwards', 'Tests prove only what they check. Somebody should still read the diff.'],
    ],
    { see: [2] },
  ),
  q(
    'What does claude -p do?',
    ['Runs one task without an interactive session, then exits', 'Print mode is how Claude Code runs in scripts and CI.'],
    [
      ['Starts the session in plan mode', 'Plan mode is set with --permission-mode plan, Shift+Tab or /plan.'],
      ['Opens the permissions settings dialog', 'That is /permissions inside a session.'],
      ['Prints the project memory file', 'The memory files are opened with /memory.'],
    ],
    { see: [3] },
  ),
  q(
    'Where should a rule live that must never be broken, such as never reading the file that holds the passwords?',
    ['In a deny rule in settings', 'Claude Code enforces deny rules itself, in every mode. For secrets, pair it with the sandbox, since a script could still read the file.'],
    [
      ['In the CLAUDE.md file', 'CLAUDE.md is a guideline the model weighs, not a guarantee.'],
      ['In the first prompt of every session', 'A prompt is a request and can be lost in a long session.'],
      ["In a subagent's description", 'A description tells Claude when to delegate; it blocks nothing.'],
    ],
    { see: [3] },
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
    ['A', "I'll be honest, Theo. The first time I watched an agent change files on my computer, mostly I felt nervous. Where do people actually start?"],
    ['B', "With questions, not changes. Say you've been handed the office room-booking page. Open Claude Code in its folder and ask what the code does, where the booking page lives, how the tests run. It reads the files itself. You get a map, and a feel for whether it understood."],
    ['A', 'And when it starts changing things, does it ask first?'],
    ['B', "Depends on the mode. Most terminal sessions now start in auto mode, where a separate model checks each action and blocks the risky ones, like publishing to the live site. If you'd rather approve everything, Shift Tab gets you to manual. The honest trap with manual is that after the tenth prompt you stop reading them."],
    ['A', 'So what really separates a good session from a bad one?'],
    ['B', "Mostly one thing. Whether it can check its own work. With nothing to run, it stops when the work looks done. Picture an agent telling you all the tests passed, in a session where it never ran a single one."],
    ['A', 'Ouch. So you ask for tests.'],
    ['B', "You ask for a failing test first. That's a small program that says what should happen, and fails because it doesn't yet. Then the change, then the output pasted back. That last bit matters. A summary is a claim. Output is evidence."],
    ['A', "Here's the picture I keep coming back to. It's like hiring a very fast builder to work on your house."],
    ['B', "I like that. And a good builder's first question is which walls hold the roof up. That's your project memory file. A short note with what the house won't tell them. The exact test command, the helper everyone's meant to use, the folder with the real bookings in it."],
    ['A', 'Not the whole floor plan?'],
    ['B', "No, they can see the rooms. Write only what they can't find by looking. The longer that file gets, the less each line gets followed."],
    ['A', 'And the rooms they must never enter?'],
    ['B', "Lock them. That's the big shift. Anything in the memory file is a request. Claude follows it almost always, but it's allowed to judge. If a rule can't have exceptions, like never touching the real bookings, it goes in a deny rule or a hook, and Claude Code enforces it whatever the model decides."],
    ['A', 'What about when it heads off in the wrong direction?'],
    ['B', "Press Escape. Or press it twice and rewind to an earlier prompt, code and conversation both. And if you've corrected the same thing twice, stop. Clear the session and write one better prompt. A third correction just gives it another failed attempt to reread."],
    ['A', 'In the worked example, the tests passed and there was still a problem.'],
    ['B', "Right, the double bookings. New ones were refused, everything green. But reading the list of changes, you notice the check only runs when a booking is made. Move an existing one, and it lands right on top of somebody else's meeting. No test caught it, because nobody had thought to write one."],
    ['A', 'So the human job is what, exactly?'],
    ['B', "The parts only you can do. The context it can't discover, the plan, the check, and the review with real people in mind. It does the typing, the searching and the running. You keep the judgement."],
    ['A', 'Last one. Can it run without me there at all?'],
    ['B', "Yes, with claude dash p in a script. But then you decide everything up front: which tools it may use, the don't ask mode, a cap on turns, and a person approving the change at the end."],
    ['A', "So: explore, plan, give it a check, read what changed, and lock what matters. That's the whole module in one breath."],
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

  /* ───────── The learner's own world ───────── */
  adapt: {
    transfer: q(
      'An agent working on a room-booking page also edited the file of real bookings, and three meetings vanished. What would make sure that it cannot happen again?',
      ['A deny rule in the settings that blocks edits to that file', 'Claude Code enforces it in every mode, whatever the model decides. That is a guarantee, not a request.'],
      [
        ['A line in the prompt: please be careful with real bookings', 'Careful is a request. The agent may still decide that editing the file is the sensible fix.'],
        ['A longer plan that describes the whole change in detail', 'A plan helps you agree the approach. It does not stop a file from being edited.'],
        ['A promise from the agent to tell you if it edits the file', 'You would hear about it afterwards, and the last agent reported tests that it never ran.'],
      ],
    ),
    same: 'The agent said it was finished without running its checks, and it changed something nobody had asked it to touch. Whatever is being built, the same things help: a check it has to run and show, a hard limit in the settings rather than in words, and a person who reads the diff.',
    own: write(
      'Think of one small page, tool or script you use at work, and one change you would like. Write the first message you would give Claude Code: the change, a check that passes or fails, what is off limits, and a request for a plan and for evidence. Describe the tool, and leave out anything private.',
      'The change:\nPass or fail:\nOff limits:\nFirst:\nAt the end:',
      [
        ['Says what should change', ['should', 'need', 'want', 'add ', 'make ', 'fix', 'show ', 'stop ', 'refuse', 'warn', 'remove', 'replace', 'sort', 'allow', 'create', 'update', 'build ', 'let ']],
        ['Gives a check that passes or fails', ['test', 'typecheck', 'must match', 'matches', 'equal', 'same as', 'count', 'total', 'compare', 'screenshot', 'lint']],
        ['Rules something out', ['do not', "don't", 'never', 'only ', 'without', 'leave ', 'ask me', 'ask before', 'must not', 'nothing else', 'no new']],
        ['Asks for a plan before any code', ['plan', 'no code yet', 'propose', 'before you change', 'before any code', 'before writing']],
        ['Asks for evidence at the end', ['output', 'show me', 'paste', 'diff', 'evidence', 'list every', 'list what', 'before and after']],
      ],
      'The change: the staff list page should show who is a first aider, with a small label next to the name.\nPass or fail: write a failing test first, with one first aider and one person who is not, then make it pass. Run all the tests.\nOff limits: do not edit the real staff file, and do not change the layout of the page.\nFirst: use plan mode and propose an approach. No code yet.\nAt the end: show me the test output and the diff.',
      { explain: 'The check gives Claude a finish line, the plan lets you correct it cheaply, and the last line asks for proof instead of a summary. If the limit must hold every single time, put it in a deny rule as well.' },
    ),
    ask: [
      answer('How is Claude Code different from a chat assistant?', 'A chat window gives you text to copy. Claude Code works inside your project folder: it finds and reads the files, makes the change, runs commands and checks the result. You can stop or redirect it at any moment.', ['chat window', 'chat assistant', 'chatbot', 'chatgpt', 'normal chat', 'different claude', 'what is claude code', 'what does claude code', 'copilot'], [1, 1]),
      answer('Do I need to know how to code?', 'You can explore, ask questions and agree a plan without writing code yourself, and Claude explains what it finds in plain language. But somebody has to read the changes with understanding. If that is not you, have the pull request reviewed by a colleague who can.', ['know code', 'learn code', 'learn coding', 'know coding', 'coding experience', 'programming', 'programmer', 'developer', 'not technical', 'technical', 'beginner'], [1, 3]),
      answer('How do I install and start it?', 'Open the terminal, the window where you type commands, and paste the one-line installer: there is one for macOS, Linux and WSL, and one for Windows PowerShell. Then go to your project folder, type claude, and sign in on first use. It also runs in VS Code, JetBrains, a desktop app and the browser.', ['install', 'installation', 'set up', 'setup', 'get started', 'download', 'terminal', 'command line', 'start it', 'vs code', 'vscode', 'jetbrains', 'desktop app', 'browser', 'windows', 'mac', 'sign in'], [1, 2]),
      answer('What does it cost to use?', 'You sign in with a Claude plan or a Console account. This module does not give prices, because they change. What you can control is waste: every request sends the whole conversation again, so clear the session between unrelated tasks.', ['cost', 'costs', 'price', 'pricing', 'expensive', 'free', 'pay', 'subscription', 'bill', 'tokens'], [1, 2]),
      answer('What is a repository?', "The project's folder together with the history of every change made to it. People often say repo. Git is the tool that records that history. Claude Code works on the repository you start it in.", ['repository', 'repo', 'git', 'codebase', 'project folder'], [1, 3]),
      answer('How do I begin with code I have never seen?', 'Ask questions first: what does this project do, where is this page built, how do the tests run. Claude finds and reads the files itself, and reading inside the project needs no approval. You get a map, and you see whether it has understood.', ['never seen', 'unfamiliar', 'new project', 'understand code', 'read code', 'someone elses code', 'explore', 'where begin', 'first prompt', 'questions first'], [1, 3]),
      answer('Will it change things without asking me?', 'That depends on the permission mode. Manual asks before edits and most commands. Accept edits lets file edits through. Auto lets routine work run while a separate model blocks risky actions, and most terminal sessions start there. Shift+Tab changes the mode.', ['without asking', 'ask me first', 'ask first', 'asks first', 'ask before', 'by itself', 'on its own', 'without permission', 'change things', 'safe', 'dangerous', 'risky'], [1, 4]),
      answer('What do I do when it asks for permission?', 'Read the exact command. If it is safe and you will see it often, allow it from now on in this project. If it is not what you want, say no and tell Claude what you would like instead.', ['asks permission', 'ask permission', 'permission prompt', 'permission question', 'allow or deny', 'approve', 'approve command', 'should say yes', 'click yes', 'say no'], [1, 5]),
      answer('Which permission mode should I use?', 'Plan while you explore and agree an approach. Manual when a project is new to you and you want to see each change. Auto for routine work. Bypass skips the checks, so it belongs only in a container you can throw away.', ['permission mode', 'permission modes', 'which mode', 'auto mode', 'manual mode', 'accept edits', 'bypass', 'bypass permissions', 'skip permissions', 'container', 'turn off questions', 'shift tab'], [1, 6]),
      answer('What is a diff?', "The list of every line that was added or removed. The /diff command shows it. Claude's summary tells you what it meant to do; the diff tells you what it did, so read it before you accept the work.", ['diff', 'what changed', 'see changes', 'review changes', 'changes made', 'lines changed'], [1, 7]),
      answer('What is plan mode?', 'Claude reads and explores, writes a plan and waits, without editing files with its tools. You can approve the plan, or keep planning and say what to change. Start it with Shift+Tab or by typing /plan and the task.', ['plan mode', 'plan', 'planning', 'approve plan', 'plan first'], [2, 2]),
      answer('What is a pull request?', "A change put forward for somebody to review before it joins the project's main copy. A commit is one saved step in the history, and a branch is a separate copy of the work. A person still approves the merge.", ['pull request', 'pr', 'commit', 'commits', 'branch', 'merge', 'github'], [2, 1]),
      answer('What goes in CLAUDE.md?', 'Only what Claude cannot work out from the code: the commands that prove the work is right, conventions that are not written down, traps, and folders that are off limits. Keep it short. /init drafts one for you to trim.', ['claude md', 'memory file', 'project memory', 'init', 'memory', 'instructions file', 'remember project', 'remember', 'remember told', 'yesterday', 'next session', 'last session'], [2, 3]),
      answer('How do I know the work is really done?', 'Ask for a check that passes or fails, such as a failing test that must turn green, and ask Claude to paste the command and its output. Then read the diff. "Done" on its own is a claim, not evidence.', ['really done', 'done', 'finished', 'evidence', 'proof', 'verify', 'trust', 'trust it', 'prove works', 'check work', 'check result', 'be wrong', 'make mistakes', 'mistakes', 'hallucinate'], [2, 5]),
      answer('What is a test?', 'A small program that checks the code does what it should. It either passes or fails. Asked for first, it fails because the feature does not exist yet, and that gives Claude a finish line. A typecheck is a different automatic check: that the pieces of code fit together.', ['test', 'tests', 'failing test', 'typecheck', 'type check', 'write tests', 'no tests'], [2, 5]),
      answer('When should I clear the session?', 'Between unrelated tasks. Everything in a session shares one context window, and old tasks cost something on every turn and distract Claude. Use /clear for a new task, /compact with a focus in a long one, and /context to see what fills the window.', ['clear', 'clear session', 'compact', 'context window', 'context', 'long session', 'new session', 'gets slower', 'forget', 'forgets', 'forgot'], [2, 6]),
      answer('How do I undo what it did?', 'Press Escape to stop a turn. Press Escape twice on an empty prompt, or run /rewind, to go back to an earlier prompt and restore the code, the conversation or both. Changes made only by commands are not restored, so use git for those.', ['undo', 'rewind', 'go back', 'roll back', 'restore', 'checkpoint', 'checkpoints', 'stop it', 'escape', 'broke something', 'break something', 'revert'], [2, 7]),
      answer('It keeps making the same mistake. What now?', 'After two failed corrections, stop correcting. Rewind or clear, then write one better prompt with what you have learned. The failed attempts stay in the conversation and keep pulling it off course, so a third correction rarely helps.', ['same mistake', 'keeps making', 'keeps doing', 'keep correcting', 'wrong again', 'still wrong', 'not listening', 'corrected twice', 'gets stuck', 'stuck'], [2, 7]),
      answer('Why did it ignore a rule in my CLAUDE.md?', 'Because everything there is a guideline: Claude reads it, weighs it and usually follows it. If a rule can have no exceptions, move it to something Claude Code enforces, such as a deny rule or a hook.', ['ignore rule', 'ignored rule', 'ignores claude md', 'ignores instructions', 'did not follow', 'broke rule', 'guideline', 'guarantee', 'guideline guarantee', 'follow rules', 'always follow'], [3, 2]),
      answer('How do I stop it from touching a file or folder?', 'Add a deny rule for it in .claude/settings.json. Claude Code checks deny rules first and applies them in every permission mode. Share that file with the project and your whole team has the same limits. A line in CLAUDE.md helps too, but on its own it is only a request.', ['deny rule', 'deny rules', 'deny', 'block file', 'block folder', 'protect file', 'protect folder', 'touching file', 'touch file', 'off limits', 'settings json', 'settings', 'share settings', 'delete files', 'delete something', 'permission rules', 'stop editing'], [3, 3]),
      answer('What is a hook?', 'A command of yours that Claude Code runs at a fixed moment, such as when Claude tries to finish. A Stop hook can run a check, and if it exits with code 2, Claude is sent back to work with the errors.', ['hook', 'hooks', 'stop hook', 'exit code'], [3, 3]),
      answer('Can it see my passwords and keys?', "It can read files in the project unless something stops it. Add a deny rule for the file that holds them, often called .env. That blocks Claude's file tools and the commands it recognises. A script could still reach the file, so for real secrets turn on the sandbox as well.", ['see passwords', 'read passwords', 'passwords keys', 'saved passwords', 'secrets', 'secret', 'api key', 'api keys', 'env', 'env file', 'credentials', 'sandbox', 'confidential', 'private data', 'my data', 'data safe', 'work data'], [3, 3]),
      answer('What is a subagent?', 'A helper with its own context window. Claude hands it a search, a review or a side task and gets back a short summary. You gain parallel work and fresh eyes, not a smarter answer, and it costs tokens.', ['subagent', 'subagents', 'sub agent', 'sub agents', 'helper', 'second agent', 'several agents', 'reviewer'], [3, 4]),
      answer('What is a skill?', 'A saved procedure in a SKILL.md file, such as the steps for publishing a new version. Claude sees only its description until a task needs it, and you can start it yourself with a slash command. For anything with side effects, switch off automatic use.', ['skill', 'skills', 'slash command', 'saved procedure', 'repeat steps', 'same steps'], [3, 5]),
      answer('What is MCP?', 'The Model Context Protocol, an open standard for connecting AI tools to other systems, such as a wiki or a task list. Add a server with claude mcp add and check it with /mcp. Only connect servers you trust.', ['mcp', 'model context protocol', 'connect', 'connect systems', 'other systems', 'integration', 'integrations', 'plug in'], [3, 6]),
      answer('Can it work while I am not there?', 'Yes. claude -p runs one task and exits, so a script can start it. Decide everything in advance: the allowed tools, the dontAsk mode so anything else is refused, and a cap on turns. Have a person approve the result.', ['overnight', 'at night', 'while away', 'while asleep', 'unattended', 'claude p', 'automate', 'automation', 'automatically', 'schedule', 'script', 'scripts', 'ci', 'headless', 'print mode'], [3, 7]),
    ],
  },
})
