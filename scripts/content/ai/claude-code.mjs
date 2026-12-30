import { module, lesson, step, q, write, fig, answer } from '../helpers.mjs'
import { hookFor } from './hooks.mjs'
import { taskFor, workedFor } from './scenes/claude-code.mjs'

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

const hook = hookFor('claude-code')

/* ───────── Lesson 1 ───────── */

const lesson1 = lesson({
  title: 'Getting started: an agent in your terminal',
  goal: 'Install Claude Code, use it to understand code that is new to you, and control what it may do',
  concepts: ["the agent's loop", 'permission question', 'permission modes', 'reading the diff'],
  minutes: 6,
  transcript: `Claude Code is an agent: an AI that can take steps by itself until the job is done. It works inside your project folder, in a loop with three parts. It looks: it reads files and searches the code. It acts: it edits files and runs commands. It checks the result, and uses it to choose the next step. You are part of the loop too. Press Escape at any time to stop it, then tell it what to do instead.

Claude Code runs in the terminal, the window where you type commands to the computer. You install it with one line. There is one line for macOS, Linux and WSL (Linux inside Windows), and another for Windows PowerShell. Then go to your project folder and run claude. The first time, you sign in. Start in the right folder, because Claude works on the files there.

A project folder with the history of every change is called a repository. If the code is new to you, ask questions first. What does this do? Where is the booking page built? How do the tests run? A test is a small check that runs by itself and shows that something still works. Claude can read inside your project without asking you.

Changing things is different. The permission mode decides what Claude may do without asking you. Manual asks before file edits and most commands. Accept edits lets Claude edit files. Plan writes a plan and edits nothing. Auto lets normal work run. A second AI model, called the classifier, checks each action and blocks the risky ones. Most sessions in the terminal now start in auto. Bypass permissions skips the checks. Use it only in a container, a closed space that you can delete afterwards. Shift+Tab changes the mode. A deny rule blocks an action in every mode.

When Claude asks for permission, read the exact command before you answer. Before you accept any work, read the diff. It is the list of every line that was added or removed.`,
  recap: [
    'Claude Code is an agent that works inside your project folder. It looks, acts and checks the result, again and again. You can stop it with Escape.',
    'Start with questions. Claude can read files inside the project without asking you. It may ask before edits and most commands.',
    'The permission mode decides what Claude may do without asking you. Shift+Tab changes the mode. Deny rules work in every mode.',
    'The summary says what Claude wanted to do. The diff shows what it really did, so read the diff before you accept the work.',
  ],
  steps: [
    step(
      'Claude Code is an agent: an AI that can take steps by itself. It looks, acts and checks the result. It repeats this loop until the job is done.',
      'Claude Code is not like a chat window, because it works inside your project. It reads files, searches, changes code and runs commands, and it uses each result to choose the next step. You are part of this loop too: you can stop it, correct it or tell it to do something else. Remember this picture, because every good habit in this module makes one part of the loop stronger.',
      {
        figure: fig(
          'flow',
          'loop',
          'How an agent works: a loop',
          `Your prompt | the job | chat | sand
Look | read, search | search | teal {1}
Act | edit, run commands | tool | plum
Check | tests, output | test | green {2}
You | stop or correct | person | rust {3}`,
          ['It finds and reads the files it needs. You do not paste code in.', 'Claude can only find mistakes here if it has checks to run.', 'Press Escape at any time to stop it. Then say what to do instead.'],
        ),
      },
    ),
    step(
      'Claude Code runs in the terminal, the window where you type commands to the computer. Install it with one line. Then go to your project folder and run claude. The first time, you sign in.',
      'You install it with one line of text, and there is a line for Mac, Linux and Windows. If you install it this way, it keeps itself up to date. Then go to your project folder and type claude. Start in the right folder, because Claude can see and change the files in that folder. It also reads the project memory file from there.',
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
          ['One line installs it. Later it updates itself.', 'cd means "go to this folder". Claude will work on the files in it.', 'Sign in with a Claude plan or a Console account.'],
        ),
      },
    ),
    step(
      'Start with questions, not changes. Claude finds and reads the files it needs. Then it explains the code in simple words.',
      'A project folder with the history of every change is called a repository, or repo. When the code is new, ask what it does, where the booking page is built and how the tests run. A test is a small check that runs by itself and shows that something still works. Claude finds and reads the files by itself, so you learn how the code works. You also see if Claude has understood it.',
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
          ['It finds the right files by itself.', 'A simple summary. You know the page, so you can check it.', 'Remember this command. You will need it later.'],
        ),
      },
    ),
    step(
      'Claude can read without asking. Before an edit, or a command that does more than read, it may stop and ask you. The permission mode decides how often it asks.',
      'Reading needs no permission, but changing things is different. In Manual mode, Claude waits for your answer before every file edit and before most commands. Imagine you asked for a new test, and now Claude wants to run all tests with N P M test. Before you look at the next screen, decide what you think will happen.',
      {
        predict: q(
          'You are in Manual mode. Claude has written a test. Now it wants to run npm test, the command that runs all the tests, for the first time. What happens next?',
          ['It shows the command and asks: allow once, or from now on', 'Manual mode asks before a command that does more than read. If you allow it from now on, Claude Code saves a rule and stops asking about this command.'],
          [
            ['It runs the tests at once, because tests cannot do any harm', 'Manual mode does not decide what is harmless. A command needs your yes, unless a rule already allows it.'],
            ['It says no, because Manual mode cannot run commands', 'Manual mode can run any command that you approve. It only asks first.'],
            ['It runs the tests, and tells you afterwards what it ran', 'That is more like auto mode. Manual mode asks before it runs a command, not after.'],
          ],
        ),
      },
    ),
    step(
      'The question shows the exact command. You can allow it once, allow it from now on in this project, or say no.',
      'Read the command every time before you answer. Allowing it from now on saves a rule for this project, so do that only for safe, repeated commands. You can also say no, and then tell Claude in your next message what you want instead. If you notice that you say yes without reading, stop and add rules or change the mode.',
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
          ['This is the exact command. Read it before you answer.', 'This saves a rule for this project. Claude will not ask about test runs again.', 'In auto mode, a second AI model checks the actions for you.'],
        ),
      },
    ),
    step(
      'Shift+Tab changes the permission mode. Most sessions in the terminal start in auto mode. There, a second AI model, called the classifier, checks each action and blocks the risky ones.',
      'Think of a dial with five settings, one for each mode. Manual asks you before most changes. Accept edits lets Claude change files, but still asks before most commands. Plan writes a plan and changes no files. Bypass skips the checks, so use it only in a container, a closed space you can delete afterwards. Auto lets normal work run, while a second AI model checks each action and blocks the risky ones. Deny rules block an action in every mode, and you will meet them in lesson three.',
      {
        figure: fig(
          'flow',
          'line',
          'Permission modes: change them with Shift+Tab',
          `Manual | asks before changes | person | sand
Accept edits | edits without asking | file | teal
Plan | plans, edits nothing | list | slate {1}
Bypass | only if turned on | warning | rust {2}
Auto | second model checks | shield | green {3}`,
          ['Use it to explore the code and agree how to do the job.', 'It skips most checks. Use it only on a machine you can delete.', 'Most sessions start here. Your organisation can switch it off.'],
        ),
      },
    ),
    step(
      "Before you accept any work, read the diff: the list of every line that was added or removed. The /diff command shows it, with Claude's edits.",
      "Claude's summary tells you what it wanted to do. The diff tells you what it really did. Start with the list of files, then read the changed lines, and ask Claude to explain what is unclear. Look for files you did not expect, tests that now check less, and changes to security or real data. If something is wrong, press Escape early and say what you want, while it is still easy to fix.",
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
          ['Start with the list of files. Plus means lines added, minus means lines removed.', 'Three lines are gone from the file of real bookings.', 'Stop here, and ask why before you do anything else.'],
        ),
      },
    ),
  ],
  check: q(
    "Which sentence about Claude Code's permission modes is true?",
    ['Deny rules still block actions in every mode, even in bypass', 'Claude Code itself applies the deny rules, so no mode can switch them off.'],
    [
      ['In plan mode, Claude can edit files but cannot run commands', 'It is the other way round. In plan mode Claude reads and may run commands to explore, but it does not edit your files. It writes a plan.'],
      ['Auto mode never blocks anything, so it is the same as bypass', 'In auto mode, a second AI model blocks risky actions. Bypass skips those checks.'],
      ['In Manual mode, Claude cannot run any commands', 'In Manual mode, Claude can run any command that you approve. It asks first.'],
    ],
    { see: [1, 6] },
  ),
  again: q(
    'You want Claude to study the booking page and suggest how to do the job. It must not edit any file yet. Which permission mode is right?',
    ['Plan mode, where Claude writes a plan and edits nothing', 'Claude reads the code and writes a plan. It edits nothing until you approve the plan.'],
    [
      ['Accept edits, because you can always undo the edits later', 'Accept edits lets Claude change files without asking. That is the opposite of what you want here.'],
      ['Auto mode, because the classifier will block every edit', 'The classifier blocks risky actions only. Normal file edits go ahead.'],
      ['Bypass permissions, because then nothing will interrupt you', 'Bypass skips the checks. It is the worst mode for a careful first look.'],
    ],
    { see: [1, 6] },
  ),
})

/* ───────── Lesson 2 ───────── */

const lesson2 = lesson({
  title: 'Working well: plan, remember, check, go back',
  goal: 'Explore and plan first, use project memory, ask Claude to prove its work, and go back when something goes wrong',
  concepts: ['plan mode', 'CLAUDE.md', 'a check that passes or fails', 'context window', 'checkpoints'],
  minutes: 7,
  transcript: `If a job is more than a small fix, use four steps: explore, plan, build with a check, then commit. First Claude reads the code. Then it writes a plan, and a plan is still easy to change. To commit means to save the change in the project's history.

Plan mode helps you do this. Press Shift+Tab until you see plan, or type /plan and then the job. Claude explores, writes a plan and waits. You can approve the plan and let Claude work in auto mode. You can approve it and check each edit yourself. Or you can keep planning and say what to change. Ctrl+G opens the plan in your text editor.

CLAUDE.md is project memory. It is a simple text file that Claude reads at the start of every session, which means every new conversation. Keep it short. Write the exact commands that show the work is correct. Add places where the code is confusing, and decisions that are not written in the project. Leave out what Claude can see for itself. Use /init to write a first version and /memory to open the file.

The most common problem is an agent that says "done" when nothing has checked the work. So give Claude a check that passes or fails. It can be a test that fails now and must pass at the end, or a screenshot to compare. Ask to see the command and its output.

The context window is how much text Claude can keep in mind at one time. Everything in the session goes into it. Use /clear between different jobs. In a long session, use /compact to make it shorter, and say what to keep. The command /context shows what fills the window.

Every prompt creates a checkpoint, a saved point you can go back to. Press Escape to stop Claude. To go back, press Escape twice on an empty prompt, or run /rewind. You can bring back the code, the conversation or both. Files changed only by commands do not come back. So keep using git, the tool that records the project's history.`,
  recap: [
    'Explore, plan, build with a check, then commit. Plan mode shows you the plan before any file is edited. Start it with Shift+Tab or /plan.',
    'Claude reads CLAUDE.md at the start of every session. Keep it short: commands, rules the code does not show, and what Claude must not touch.',
    'Give every job a check that passes or fails. Ask for the command and its output, not only a summary.',
    'Use /clear between jobs that have nothing to do with each other. Use /rewind to go back to an earlier prompt. Use git for files that a command changed.',
  ],
  steps: [
    step(
      "For anything bigger than a one-line fix, use four steps: explore, plan, build with a check, then commit. To commit means to save the change in the project's history.",
      "If an agent starts to code at once, it may solve the wrong problem. So first it explores, which means that Claude reads the code before it decides anything. Then it writes a plan, and a plan is still easy to change. Then it builds, and checks its work. A commit saves the change in the project's history, and a pull request asks a colleague to review it. For a small spelling mistake, you need no plan. For a change in several files, a plan saves time.",
      {
        figure: fig(
          'flow',
          'line',
          'Explore, plan, build, commit',
          `Explore | read, ask questions | search | teal
Plan | agree how to do it | list | plum {1}
Build | small steps | code | sand
Check | tests, automatic checks | test | green {2}
Commit | save, ask for review | branch | slate {3}`,
          ['A wrong idea is easiest to correct here.', 'The check passes or fails. "Looks fine" is not a check.', 'Small commits are easy for a colleague to read and review.'],
        ),
      },
    ),
    step(
      'In plan mode Claude explores and writes a plan. It does not edit your files until you approve. Start it with Shift+Tab or /plan.',
      'In plan mode, Claude reads files and runs commands to explore, then shows you a plan and waits. You have three choices: approve and let it work, approve but check each edit, or say what to change. Control G opens the plan in your text editor. Be careful: a command that Claude runs while it plans can still change files.',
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
          ['Type /plan and then the job. Claude starts to plan it.', 'Claude edits nothing until you choose.', 'Choose this to correct the plan before any code is written.'],
        ),
      },
    ),
    step(
      'CLAUDE.md is project memory. Claude reads this short file at the start of every session, which means every new conversation. Write only what Claude cannot see in the code.',
      'Claude reads every line of this file for every job, so keep it short, well under two hundred lines. Write down the exact commands that show the work is correct. One of them here is the typecheck, an automatic check that the pieces of code fit together. Add the places where the code is confusing, and the decisions that only people know. Leave out the list of folders, and anything else Claude can see in seconds. The init command writes a first version, and you make it shorter.',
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
      'You ask Claude to refuse bookings that clash. You do not say how to test it. Claude edits four files and answers: Done.',
      'This is the most common problem with an agent, so try to guess what is wrong here. An agent stops when the work looks finished, but that does not mean it is finished. Think about what Claude knew at this point, and what else it needed from you.',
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
          ['Claude sounds sure, but that proves nothing.', 'No check was run, so nothing passed or failed.'],
        ),
        predict: q(
          'Claude edited four files and says that clashes are now refused. It ran no checks. What is probably true about the work?',
          ['It may look right, but nothing has checked that it works', 'Claude had no test or other check to run. So it could only judge how the work looks, and now you have to do the testing.'],
          [
            ['It is almost certainly correct, because the AI rarely makes mistakes', 'Even very good AI models make mistakes. Here, nothing was there to catch them.'],
            ['It is broken, because agents cannot write code that works', 'Agents often write code that works. The problem is that nobody has checked it.'],
            ['It is fine, because Claude would tell you if it was not sure', 'Claude can sound sure and still be wrong. Ask to see the command and its output.'],
          ],
        ),
      },
    ),
    step(
      'Give Claude a check that passes or fails, and ask to see the output. Then Claude can find and fix its own mistakes.',
      'The answer is to put a check in your request. Ask for a test that fails first, because nothing is built yet, then code that passes, then the output. Now, if something breaks, Claude reads the error and fixes it before it says it is finished. If a page must look a certain way, Claude can compare a screenshot of it with the design.',
      {
        figure: fig(
          'compare',
          'cards',
          'The same request, without and with a check',
          `bad: No check {1}
refuse a booking that clashes with another one
! "Done" means it looks done
! You have to do the testing
---
good: A check Claude can run {2}
refuse a booking that clashes with another one.
write a failing test for two overlapping bookings
first, then make it pass. run npm test and
npm run typecheck and paste the output when you finish.
= It passes or it fails
= You can read the proof in seconds`,
          ['Claude stops when the work looks finished.', 'Claude keeps fixing until the test passes, and shows you the output.'],
        ),
      },
    ),
    step(
      'The context window is how much text Claude can keep in mind at one time. Use /clear between different jobs. In a long session, use /compact and say what is important to keep.',
      'The context window holds your memory file, the tools, the conversation, and all the files and results Claude has read. It is very large, and Claude shortens the old parts by itself, so it is rarely full. But if three old jobs are still there, Claude reads them again at every step, and they can confuse it. So clear the session between jobs.',
      {
        figure: fig(
          'iso',
          'stack',
          'What fills the context window',
          `Conversation | prompts and replies | chat | sand {1}
Files and outputs | files read, test results | file | teal {2}
Skills and tools | names, descriptions | tool | plum
CLAUDE.md | read every session | book | green {3}
System instructions | from Claude Code | gear | slate`,
          ['It grows with every message. /clear starts an empty one.', 'Long outputs fill the window fastest.', 'Claude reads it again in every new conversation. So put your lasting rules here.'],
        ),
      },
    ),
    step(
      'Every prompt creates a checkpoint, a saved point you can go back to. Press Escape twice on an empty prompt, or run /rewind. You can bring back the code, the conversation or both.',
      "With checkpoints, you can safely try a new idea. If it goes badly, go back to the prompt before it. But files changed only by commands do not come back, so you still need git, which keeps the project's history. If you have corrected the same mistake twice, go back or clear, and write one better prompt. Do not write a third correction.",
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
          ['Choose the prompt you want to go back to.', 'This undoes the file edits but keeps the conversation.', 'Use git for files that a command changed.'],
        ),
      },
    ),
  ],
  check: q(
    'You have corrected Claude twice on the same mistake, and it is still wrong. What should you do next?',
    ['Go back or clear, then write one better prompt with what you learned', 'The conversation already holds two failed tries. A third correction only adds to them. A new start with a clearer prompt usually works better.'],
    [
      ['Correct it a third time, and use stronger words', 'Stronger words rarely help. The failed tries stay in the conversation and keep confusing Claude.'],
      ['Add IMPORTANT in capital letters to the CLAUDE.md file', "Today's models follow normal sentences. With capital letters, they often use a rule where it does not fit. It also does not fix this mistake."],
      ['Switch to bypass permissions, so that it can try more things', 'This removes the safety checks. It does not solve the reason why the tries failed.'],
    ],
    { see: [2, 7] },
  ),
  again: q(
    'Your last prompt was "turn the form into three screens", and it made the page worse. Everything before it was good. What do you do?',
    ['Run /rewind and go back to the prompt before it', 'Every prompt creates a checkpoint. So you can remove the failed try and keep the good work.'],
    [
      ['Tell Claude clearly that it should not have done that', 'The failed try stays in the files and in the conversation. There it can confuse Claude the next time too.'],
      ['Run /clear, so that the last change goes away', '/clear starts a new conversation. The changed files stay exactly as they are.'],
      ['Delete the project folder and start again from the beginning', 'You would lose the good work too, and you do not need to. A checkpoint from before the bad prompt already exists.'],
    ],
    { see: [2, 7] },
  ),
})

/* ───────── Lesson 3 ───────── */

const lesson3 = lesson({
  title: 'Going further: strict rules, helpers and automatic jobs',
  goal: 'Set rules with no exceptions, use subagents, skills and MCP, and run Claude Code from scripts and CI',
  concepts: ['guideline or guarantee', 'hooks and permission rules', 'subagents', 'skills', 'MCP', 'claude -p'],
  minutes: 7,
  transcript: `Everything you write for Claude, in a prompt, in CLAUDE.md or in a skill, is a guideline. A guideline is a request. Claude usually follows it, but it may decide that it does not fit. Some rules must have no exceptions. For those you need a guarantee: a rule that Claude Code itself applies every time. It can be a permission rule, a hook, or a setting from your organisation.

Permission rules are in the file .claude/settings.json, in three lists: allow, ask and deny. Claude Code checks deny first, then ask, then allow. The first match counts. Deny rules work in every mode. A hook is a command of yours that Claude Code runs by itself at a fixed moment. For example, a Stop hook runs when Claude tries to finish. When a command ends, it gives a number called the exit code. If the hook ends with exit code 2, Claude goes back to work and sees your error message.

A subagent is a helper AI that does one part of the job and reports back. It has its own context window. Claude Code already has one called Explore, for large searches. You can make your own in .claude/agents, such as a reviewer that can only read. Subagents can work at the same time, and they give you an independent view. They are not smarter, and they cost tokens, the small pieces of text that usage is measured in.

A skill is a set of saved steps in a file called SKILL.md. Claude sees only its description, and reads the rest when a job needs it. You can also start it with its slash command, such as /release. If a skill changes something outside your project, switch off automatic use.

MCP, the Model Context Protocol, is a shared way to connect AI apps to other tools and data. A server is a small program that gives Claude access to one system. Add one with claude mcp add, and check it with /mcp. Connect only servers you trust.

Last, claude -p runs one job and then stops. Use it in scripts and in CI, a service that runs checks automatically. Nobody is there to answer, so decide everything before. List the tools with --allowedTools. Use --permission-mode dontAsk to refuse anything else. Limit the turns, the steps of the work, with --max-turns.`,
  recap: [
    "Prompts, CLAUDE.md and skills are guidelines: Claude usually follows them. Permission rules, hooks and your organisation's settings are guarantees: Claude Code applies them every time.",
    'Permission rules are in .claude/settings.json. Claude Code checks deny first, then ask, then allow. Deny works in every mode.',
    'Subagents do parts of the job and give you an independent view. Skills hold saved steps that Claude reads when it needs them. MCP connects other systems.',
    'claude -p runs one job when nobody is there. So decide before: the allowed tools, the mode and the limit on turns.',
  ],
  steps: [
    step(
      'Your CLAUDE.md says: the live folder holds real bookings, never edit it. Claude follows this rule almost every time. But almost is not always.',
      'Claude reads what you write in a prompt, the memory file or a skill, a set of saved steps. It usually follows it, but it may decide that a guideline does not fit this case. For most of your preferences, that is useful. But some rules must have no exceptions at all. Before the next step, decide how you would make sure of this one.',
      {
        figure: fig(
          'window',
          'terminal',
          'roombook: claude',
          `> a cancelled meeting still shows on the page, fix it
~ Read data/live/bookings.json
~ Edit data/live/bookings.json {1}
# CLAUDE.md said: never edit data/live/ {2}`,
          ['The fix looks sensible, but this folder must never change.', 'The rule was there, but it was only a request. It could not stop the edit.'],
        ),
        predict: q(
          'The rule about real bookings must work every time, with no exceptions. What makes sure of that?',
          ['A deny rule or a hook that Claude Code itself applies', 'Claude Code applies permission rules and hooks itself. It does not matter what the AI model decides.'],
          [
            ['Writing the rule in capital letters, with IMPORTANT', 'This may help a little, but Claude still decides. And with rules in capital letters, it often uses them where they do not fit.'],
            ['Repeating the rule at the start of every prompt', 'It is still a request. It can also get lost when Claude shortens a long conversation.'],
            ['Choosing a larger AI model for every session', 'A stronger model follows instructions well, but it still decides for itself.'],
          ],
        ),
      },
    ),
    step(
      "A guideline is a request: Claude reads it and decides. A guarantee is a rule that Claude Code itself applies every time. Permission rules, hooks and your organisation's settings are guarantees.",
      'Use guidelines for most things, such as style and preferences, where an exception is sometimes right. Use a guarantee only when one exception does real harm, such as reading passwords or changing real data. A hook is a command of yours that Claude Code runs by itself at a fixed moment. Do not make too many of these rules. Each hook and each deny rule will sometimes stop good work, and somebody has to keep it up to date.',
      {
        figure: fig(
          'compare',
          'cards',
          'Guideline or guarantee',
          `Guideline: Claude decides {1}
Your prompt
CLAUDE.md and rules files
Skills Claude chooses to use
= Exceptions are possible
! Can be missed or lost
---
Guarantee: applied every time {2}
Deny and ask rules
Hooks that run commands
Your organisation's settings
= Claude cannot ignore it
! Use only a few`,
          ['For preferences, where an exception is sometimes right.', 'For rules that must have no exceptions.'],
        ),
      },
    ),
    step(
      'Permission rules and hooks are in the file .claude/settings.json. Share this file with the project, and your whole team has the same rules.',
      'Claude Code checks the rules in a fixed order: deny first, then ask, then allow, and the first match counts. Here the two checking commands run without asking, but git push, which sends your work out, asks first. Claude may not read the file with the passwords, and may not change the live bookings. The hook runs the typecheck, which checks that the code fits together, every time Claude tries to finish. If the typecheck fails, a number called exit code two sends Claude back to work with the errors.',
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
      'A subagent is a helper AI that does one part of the job and reports back. It has its own context window. Claude can give it a search, a review or a small job.',
      'A subagent starts with an empty context and sends back a short report, so your main session stays clear. Claude Code already has one called Explore, which does large searches. You can also make your own, such as a reviewer that may read files but not change them. Several can work at the same time, and you get an independent view, but not a smarter answer. Each one also costs tokens, the small pieces of text that usage is measured in.',
      {
        figure: fig(
          'iso',
          'blocks',
          'A main session and its subagents',
          `Main session | your conversation | agent | teal @1,1 {1}
Explore | searches the code | search | slate @0,0
Reviewer | can only read | eye | plum @2,0 {2}
Test runner | runs all the tests | test | green @2,2
Summary | short report back | doc | sand @0,2 {3}
Main session -> Explore : search job
Main session -> Reviewer : diff and plan
Main session -> Test runner : run tests
Summary -> Main session : only this returns`,
          ['Your conversation stays about the main job.', 'It has only tools for reading: Read, Grep and Glob. It cannot edit.', 'Only the summary comes back, not all the long output.'],
        ),
      },
    ),
    step(
      'A skill is a set of saved steps in a file called SKILL.md. Claude reads it when a job needs it. You can also start it yourself with a slash command, such as /release.',
      'A skill holds steps that your team knows and the AI cannot know. This skill is for a release, which means publishing a new version. Claude sees only the name and description until a job needs the skill, so it takes almost no space. If a skill changes something outside your project, let it run only when you type its command.',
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
          ['The description tells Claude when to use the skill.', 'Only you can start it. You type /release.', 'The steps are here, not in CLAUDE.md.'],
        ),
      },
    ),
    step(
      'MCP connects Claude Code to other systems, such as a wiki or a task list. Add a server from your terminal, then check it with /mcp.',
      'The Model Context Protocol is a shared way to connect AI apps to other tools and data. A server is a small program that gives Claude access to one of these systems. If a system has its own command, Claude can often use that, and you need no server. If not, add an MCP server, and choose project scope to share it with your team. Connect only servers you trust, because the text they bring in can hide instructions from somebody else.',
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
          ['A server on the internet. Only you can use it, in this project.', 'Project scope means the whole team gets the server. It writes the file .mcp.json.', 'Some servers need you to sign in. You do that with /mcp.'],
        ),
      },
    ),
    step(
      'claude -p runs one job and then stops. You can use it in scripts and in CI, a service that runs checks automatically. Claude Code also works in code editors and the browser. Bare mode does not use your plan sign-in, so it needs an API key.',
      "Nobody is there to answer, so decide before: list the allowed tools, use don't ask mode, and limit the turns. In CI, add bare mode, so hooks and servers in the project do not run before somebody checks them. If a script uses the result, ask for JSON, a format that programs can read easily. You can also use Claude Code in your editor, with the same project memory and settings. A turn is one step of Claude's work.",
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
          ['The diff goes in, and the answer comes out as text.', 'Allow only the tools that the job needs.', 'Refuse everything else, limit the turns, and return JSON.'],
        ),
      },
    ),
  ],
  check: q(
    'Claude must never read .env, the file where the project keeps its passwords. This rule must have no exceptions. Where do you put it?',
    [
      'In a deny rule in the project settings',
      "Claude Code applies deny rules itself, in every permission mode. A deny rule blocks Claude's file tools and the commands it knows, such as cat. But a script, or grep -r, can still reach the file. So for real secrets, also turn on the sandbox. It limits what commands can reach.",
    ],
    [
      ['In CLAUDE.md, as one clear line', 'CLAUDE.md is a guideline. Claude will almost always follow it, but almost is not enough here.'],
      ['In a skill with a clear description', 'A skill is a set of steps that Claude chooses to read. It does not block anything.'],
      ['In the instructions of a reviewer subagent', 'These instructions are still a request to an AI, and they only work inside that one subagent.'],
    ],
    { see: [3, 3] },
  ),
  again: q(
    'Claude must never finish while the typecheck fails. What makes sure of that?',
    ['A Stop hook in the settings that runs the typecheck', 'Claude Code runs the hook each time Claude tries to stop. Exit code 2 sends Claude back to work. There is one exception, so that it cannot go on for ever. After eight blocks in a row with no tool use in between, Claude Code ends the turn with a warning.'],
    [
      ['A line in CLAUDE.md that says: always run the typecheck', 'This is a good line to have, and Claude will usually follow it. But usually is not always.'],
      ['A skill that explains how to run the typecheck', 'A skill is a set of steps that Claude may read. It does not stop anything.'],
      ['A reminder at the end of each of your prompts', 'A reminder is still a request. And one day you will forget to type it.'],
    ],
    { see: [3, 3] },
  ),
})

/* ───────── Worked example ───────── */

const worked = workedFor('general')

/* ───────── Guided practice: first in Claude Code itself, then written from scratch ───────── */

const practice = [
  taskFor('general'),
  write(
    'Your office has a web page for lost property. The project has no CLAUDE.md. Write a short one (6 to 12 lines). This is what you know. The command npm test runs all the tests. The command npx vitest run with a file name runs just one file. The command npm run lint finds untidy code. The folder photos/ holds pictures that staff sent in, and nobody may change them. The tests need the practice database, and npm run testdb starts it. The page itself is in the folder web/.',
    `# CLAUDE.md
This is a web page for lost property. Please write clean code and follow best practices.`,
    [
      ['Gives the exact command that runs all the tests', ['npm test', 'npm run test']],
      ['Says how to run just one test file, so that checks are fast', ['vitest']],
      ['Gives the command that finds untidy code', ['npm run lint', 'run lint']],
      ['Says that Claude must not touch the photos folder', ['photos']],
      ['Says what the tests need before they run', ['testdb', 'practice database', 'test database']],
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
      hints: ['Start with the commands Claude needs to check its own work. Include the fast one, for just one file.', 'Then add what the code does not show: the folder Claude must not change, and what the tests need. You can leave out one of the facts.'],
      see: [2, 3],
      explain: 'A useful CLAUDE.md is short and exact. With the test and lint commands, Claude can prove its work. With the command for one file, each check is fast. Claude could not easily find out about the photos folder and the practice database by itself. You can leave out that the page is in web/, because Claude sees it in seconds. A general line like "write clean code" changes nothing. If photos/ must never change, add a deny rule in the settings too.',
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
      'You are in Manual mode, and Claude is fixing a small mistake in a web page. The folder shared/ belongs to another team. This question appears. What do you answer?',
      ['Choose No, and ask why it wants to delete that folder', 'The command deletes a folder that belongs to another team. Stop it, ask for the reason, and say what to do instead.'],
      [
        ['Choose Yes, because Claude knows this code better than you', 'Claude reads fast, but you are responsible for the result. A person must decide about a command that deletes things.'],
        ["Choose Yes, and don't ask again, to save time later", 'This allows the command now. It also allows similar commands later, and you would not see them.'],
        ['Switch to bypass permissions, so that it can finish the job', 'Bypass removes the check that has just stopped a dangerous command.'],
      ],
      {
        review: 'Lesson 1: permission questions',
        see: [1, 5],
        figure: fig(
          'window',
          'terminal',
          'menu-page: claude',
          `> one test sometimes fails for no clear reason, fix it
? Bash command: rm -rf shared/ && npm install {1}
# rm -rf deletes a folder and everything in it
? Do you want to proceed?`,
          ['Read the exact command before you answer.'],
        ),
      },
    ),
    q(
      "What should you write in a project's CLAUDE.md?",
      ['The test and typecheck commands, and decisions the code does not show', 'Claude needs these things, and it cannot easily find them by reading the project.'],
      [
        ['A full description of the folders and of how the code is organised', 'Claude reads the project itself. That is usually faster than your explanation.'],
        ['General advice, such as "write clean, readable code"', 'It changes nothing. And Claude has to read every line again for every job.'],
        ['Your own editor settings and your private test addresses', 'Personal notes go in CLAUDE.local.md. That file stays out of git, and your team does not see it.'],
      ],
      { review: 'Lesson 2: CLAUDE.md', see: [2, 3] },
    ),
    q(
      'You asked for a tooltip, a small hint that appears over one button. Claude shows you this plan. What should you do?',
      ['Choose No, keep planning, and ask for the tooltip only', 'The plan does much more than you asked for. Now you can correct it with one message.'],
      [
        ['Approve it, because a bigger change is a better change', 'You did not ask for changes to sign-in and shared styles. They add risk and more work to review, and bring you nothing.'],
        ['Approve it with manual edits, and make it smaller later', 'You would review edits that you already know you do not want.'],
        ['Clear the session, and stop using plan mode for small jobs', 'Plan mode helped you here. It showed you the problem before any code was written.'],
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
          ['You do not need to rewrite every button for one tooltip.', 'The sign-in check has nothing to do with a tooltip.'],
        ),
      },
    ),
    q(
      'When is it a good idea to use a subagent?',
      ['When you want a review from a helper that did not see the code being written', 'The helper starts with an empty context. It does not know the ideas behind the code, so its review is independent.'],
      [
        ['When you want a smarter answer than the main session can give', 'It normally uses the same AI model, or a smaller one. You get more work done at once or an independent view, not a smarter answer.'],
        ['When you want to be sure that a rule is followed every time', 'A subagent is also an AI that follows instructions. Rules with no exceptions need hooks or deny rules.'],
        ['When you want to save space in the context of a short session', 'A short session rarely fills the context window. And subagents cost extra tokens.'],
      ],
      { review: 'Lesson 3: subagents', see: [3, 4] },
    ),
    q(
      'Every night, a job runs claude -p. Nobody is there to approve anything. How do you set it up?',
      ['List the allowed tools, use dontAsk, and limit the turns', 'You decide before what is allowed. Everything else is refused, and the job cannot go on for ever.'],
      [
        ['Use bypass permissions on the server that everybody shares', 'Bypass allows everything that no rule denies. And this machine may hold passwords and keys.'],
        ['Write in the CLAUDE.md file what Claude is allowed to do', 'CLAUDE.md is a guideline. When nobody is there, you need limits that Claude Code itself applies.'],
        ['Use Manual mode, so that it asks before any risky step', 'Nobody is there to answer. So every action that needs approval is refused, and the job stops or fails.'],
      ],
      { review: 'Lesson 3: running from scripts and CI', see: [3, 7] },
    ),
  ],
  [
    q(
      'A project is new to you, and you ask: where is the search page built? What does Claude Code do?',
      ['It finds and reads the right files itself, then answers', 'Claude Code finds the information it needs. It can read inside your project without asking you.'],
      [
        ['It asks you to paste the right files into the chat', 'It finds and reads the files by itself. You do not need to give them.'],
        ['It answers from general knowledge and does not look', 'It works inside your project, and it reads the real code before it answers.'],
        ['It edits the files and adds comments that explain them', 'You asked a question, so it reads and answers. It does not edit.'],
      ],
      { review: 'Lesson 1: asking questions about the code', see: [1, 3] },
    ),
    q(
      'In the last two prompts, Claude moved some code around with its file tools, and the result is bad. What is the fastest safe way back?',
      ['Open /rewind and restore the code to the prompt before it', "Every prompt creates a checkpoint that saves Claude's file edits. So you can go back to exactly the right place."],
      [
        ['Ask Claude to remember the old version and type it again', 'This is slow, and mistakes are easy. A checkpoint with the exact old version already exists.'],
        ['Run /clear, because it also undoes all the file edits', '/clear starts a new conversation. It does not change your files.'],
        ['Run /compact, so that the bad try is summarised away', '/compact makes the conversation shorter. The bad code stays in your files.'],
      ],
      { review: 'Lesson 2: checkpoints and rewind', see: [2, 7] },
    ),
    q(
      'Which request gives Claude a way to check its own work?',
      ['Fix the wrong date. First write a failing test, then show the npm test output', 'A test passes or fails. And when you ask for the output, you can see the proof.'],
      [
        ['Fix the wrong date. Be careful, and think about it step by step', 'Claude may try harder, but nothing passes or fails. So "done" still only means that it looks done.'],
        ['Fix the wrong date. Be very thorough, because this really matters', 'Saying that it matters is not a check. Claude still has nothing to run.'],
        ['Fix the wrong date, exactly the way an expert programmer would do it', 'Now Claude has a role, but it still cannot tell if the fix works.'],
      ],
      { review: 'Lesson 2: a check that passes or fails', see: [2, 5] },
    ),
    q(
      'Look at these project settings. Claude is in auto mode and has a problem to solve. It tries to read .env, the file that holds the passwords. What happens?',
      ['Claude Code blocks it, and the permission mode does not matter', 'Claude Code checks deny rules first, in every mode, also in auto and bypass. They cover the file tools and commands it knows, like cat. A script could still reach the file, so for secrets you also need the sandbox.'],
      [
        ['The classifier in auto mode decides if it looks risky', 'The deny rule decides first, before the classifier. That is why you protect secrets with a deny rule.'],
        ['It asks you first, because it always asks about secrets', 'Here only the git push rule asks. Reading .env matches a deny rule, so it is blocked.'],
        ['It reads the file, because reading never needs permission', 'Reading in the project usually needs no permission. But a deny rule still blocks it.'],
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
          ['Claude Code checks deny first, then ask, then allow.'],
        ),
      },
    ),
    q(
      'You have the steps for publishing a new version. Why is it better to put them in a skill than in CLAUDE.md?',
      ['Claude reads the steps only when needed, and only you can start them', 'Claude sees only the description until somebody uses the skill. With disable-model-invocation, only you can start it.'],
      [
        ['Claude Code makes sure that no step in a skill can be skipped', 'A skill is still a set of instructions that an AI follows. Only hooks and permission rules are applied every time.'],
        ['A CLAUDE.md file cannot contain a numbered list of steps', 'It can. The problem is that Claude reads every line there for every job.'],
        ['A skill runs faster, because it does not use the AI at all', 'Claude still reads the skill and does the steps. A skill is not a program.'],
      ],
      { review: 'Lesson 3: skills', see: [3, 5] },
    ),
  ],
]

/* ───────── Pre-check: two questions about each lesson ───────── */

const precheck = [
  q(
    'What does the permission mode decide in Claude Code?',
    ['What Claude may do without asking you first', 'In Manual, Claude asks before most changes. In auto, normal work runs without questions.'],
    [
      ['Which files in the project Claude can read', 'Claude can normally read inside the project in every mode. Deny rules are what block a file.'],
      ['How much of the conversation Claude can keep in mind', 'That is the context window. It has nothing to do with the mode.'],
      ['Which AI model Claude Code uses in the session', 'You choose the model separately.'],
    ],
    { see: [1] },
  ),
  q(
    'Claude says it has finished a change. What shows you exactly what it did to your files?',
    ['The diff, with every line that was added or removed', 'The diff shows what really happened. The summary is only what Claude says about it.'],
    [
      ['The summary Claude writes at the end', 'Claude writes the summary itself, and it can leave things out.'],
      ['The plan you approved before it started', 'The plan shows what Claude wanted to do, not what it did.'],
      ['The number of tests that passed', 'This tells you about the tests, not about what changed.'],
    ],
    { see: [1] },
  ),
  q(
    'What is the CLAUDE.md file in a project for?',
    ['Short project notes that Claude reads at the start of every session', 'They hold commands, rules the code does not show, and what Claude must not touch.'],
    [
      ['A record of everything Claude has changed in the project', 'Git and the diff show you that.'],
      ['A list of actions that Claude Code will always block', 'Deny rules and hooks in the settings block actions. CLAUDE.md is only a guideline.'],
      ['A full manual of the code for new colleagues', 'It should be short. Leave out what Claude can read for itself.'],
    ],
    { see: [2] },
  ),
  q(
    'Why do you ask Claude to write a failing test before it makes a change?',
    ['Then Claude can check for itself when the work is done', 'The test fails at first and passes when the work is really done. You can ask to see it.'],
    [
      ['Then Claude finishes the change much more quickly', 'It often saves time later, but that is not the reason.'],
      ['Then Claude cannot edit files that you did not mention', 'A test checks what the code does. Limits on files go in the settings.'],
      ['Then nobody needs to read the changes afterwards', 'Tests prove only what they check. Somebody should still read the diff.'],
    ],
    { see: [2] },
  ),
  q(
    'What does claude -p do?',
    ['It runs one job without a conversation, then stops', 'This is called print mode. Claude Code uses it in scripts and in CI, a service that runs checks automatically.'],
    [
      ['It starts the session in plan mode', 'You start plan mode with --permission-mode plan, Shift+Tab or /plan.'],
      ['It opens the window with the permission settings', 'You open that with /permissions inside a session.'],
      ['It prints the project memory file', 'You open the memory files with /memory.'],
    ],
    { see: [3] },
  ),
  q(
    'Claude must never read the file that holds the passwords. Where do you put a rule like this, with no exceptions?',
    ['In a deny rule in the settings', 'Claude Code itself applies deny rules, in every mode. A script could still read the file. So for secrets, turn on the sandbox too, which limits what commands can reach.'],
    [
      ['In the CLAUDE.md file', 'CLAUDE.md is a guideline. Claude may decide not to follow it.'],
      ['In the first prompt of every session', 'A prompt is only a request, and it can get lost in a long session.'],
      ["In a subagent's description", 'A description tells Claude when to use the subagent. It blocks nothing.'],
    ],
    { see: [3] },
  ),
]

/* ───────── Cheat sheet ───────── */

const cheatSheet = [
  'Start in the project folder: use cd to go there, then run claude.',
  'Ask questions first. For anything bigger than a small fix, use plan mode: /plan or Shift+Tab.',
  'Give every job a check that passes or fails. Ask for the command and its output.',
  'Keep CLAUDE.md short: commands, rules the code does not show, and what Claude must not touch. Use /init to write a first version and /memory to open it.',
  'Guidelines go in CLAUDE.md. Rules with no exceptions go in deny rules or hooks, in .claude/settings.json.',
  'Use /clear between different jobs. In a long session, use /compact and say what to keep. /context shows what fills the window.',
  'Esc stops Claude. Esc twice, or /rewind, brings back the code and the conversation. If a command changed files, you need git.',
  'Read the diff with /diff before every commit. Look for problems that the tests do not check.',
  'For scripts and CI, use claude -p with --allowedTools, --permission-mode dontAsk and --max-turns.',
]

/* ───────── Audio overview ───────── */

const overview = {
  title: 'Working with Claude Code, safely',
  lines: [
    ['A', 'I have to say, Theo, I was nervous at first. I saw an AI agent change files on my computer. Where should people start?'],
    ['B', 'With questions, not changes. Imagine you now look after the office room-booking page. Open Claude Code in its folder. Ask what the code does, where the booking page is, and how the tests run. It reads the files by itself. You learn how the code works, and you see if the agent has understood it.'],
    ['A', 'And when it starts to change things, does it ask first?'],
    ['B', 'That depends on the mode. Most sessions in the terminal now start in auto mode. There, a second AI model checks each action. It blocks the risky ones, like publishing to the live site. If you want to approve everything yourself, press Shift Tab until you see manual. But be careful. After ten questions, many people stop reading them.'],
    ['A', 'So what makes the difference between a good session and a bad one?'],
    ['B', 'Mostly one thing: can the agent check its own work? If it has nothing to run, it stops when the work looks done. Imagine an agent that says all the tests passed, but it never ran a single one.'],
    ['A', 'That is bad. So you ask for tests.'],
    ['B', 'You ask for a failing test first. A test is a small check that says what should happen. It fails, because nothing is built yet. Then Claude makes the change, and shows you the output. That last part matters. A summary only tells you something. The output proves it.'],
    ['A', 'I think of it like this. You hire a very fast builder to work on your house.'],
    ['B', 'Yes, and a good builder first asks which walls hold up the roof. That is your project memory file. It is a short note with things the builder cannot see. The exact test command. The code that everybody should use for times. The folder with the real bookings in it.'],
    ['A', 'And not a plan of the whole house?'],
    ['B', 'No, the builder can see the rooms. Write only what Claude cannot find by looking. If the file gets too long, Claude follows each line less well.'],
    ['A', 'And what about the rooms they must never enter?'],
    ['B', 'You lock them. This is the important part. Everything in the memory file is a request. Claude almost always follows it, but it may decide not to. Some rules can have no exceptions, like never changing the real bookings. Put those in a deny rule or a hook. Then Claude Code applies the rule every time, and the model cannot change that.'],
    ['A', 'What if it starts to do the wrong thing?'],
    ['B', 'Press Escape. Or press it twice, and go back to an earlier prompt, with the code and the conversation. And if you have corrected the same mistake twice, stop. Clear the session and write one better prompt. A third correction only adds one more failed try to the conversation.'],
    ['A', 'In the worked example, the tests passed, and there was still a problem.'],
    ['B', 'Right, the double bookings. New clashes were refused, and every test passed. But then you read the list of changes. You see that the check only runs for a new booking. If somebody moves an old booking, it can still land on top of another meeting. No test found this, because nobody had written one for it.'],
    ['A', 'So what exactly is the job of the person?'],
    ['B', 'The parts that only you can do. You give the facts it cannot find. You agree the plan. You ask for the check. And you review the work, and think about the people who will use it. Claude does the typing, the searching and the running. You make the decisions.'],
    ['A', 'One last question. Can it work when I am not there?'],
    ['B', "Yes, with claude dash p in a script. But then you decide everything before it starts. You list the tools it may use. You choose the don't ask mode. You limit the number of turns. And at the end, a person approves the change."],
    ['A', 'So: explore, plan, give it a check, read what changed, and lock what must not change. That is the whole module.'],
  ],
}

/* ───────── Module ───────── */

export default module({
  title: 'Claude Code: build software with an AI agent in your terminal',
  summary: "Learn to use Claude Code, Anthropic's AI agent for working on code. You will explore code that is new to you, plan a real change and build it. You will also keep the work safe, with project memory, checks that Claude can run, and limits it cannot cross.",
  objectives: [
    'Use Claude Code to understand code that is new to you, and control it with permission modes',
    'Lead a session that explores, plans and builds with a check, and ends when you have read the diff',
    'Write a short, useful CLAUDE.md, and put rules with no exceptions into permission rules and hooks',
    'Go back when something goes wrong, with Escape, /rewind and a new session',
    'Choose the right helper for a job: subagents, skills, MCP or claude -p',
  ],
  topic: 'AI tools',
  level: 'intermediate',
  minutes: 60,
  teaches: ['Working with an AI coding agent', 'Project memory with CLAUDE.md', 'Permissions and hooks', 'Asking for a check first', 'Running jobs without a person'],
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
      'An agent worked on a room-booking page. It also edited the file of real bookings, and three meetings disappeared. What makes sure that this cannot happen again?',
      ['A deny rule in the settings that blocks edits to that file', 'Claude Code applies this rule in every mode, and the model cannot change that. It is a guarantee, not a request.'],
      [
        ['A line in the prompt: please be careful with real bookings', 'This is only a request. The agent may still decide that editing the file is the right fix.'],
        ['A longer plan that describes the whole change in detail', 'A plan helps you agree how to do the job. It does not stop the agent from editing a file.'],
        ['A promise from the agent to tell you if it edits the file', 'You would only hear about it afterwards. And the last agent told you about tests that it never ran.'],
      ],
    ),
    same: 'The agent said it was finished, but it had not run its checks. It also changed something that nobody asked it to touch. The same three things help with every project. Give it a check that it must run and show. Put a strict limit in the settings, not only in words. And have a person read the diff.',
    own: write(
      'Think of one small page, tool or script you use at work, and one change you would like. Write the first message you would give Claude Code. Say what should change, and give a check that passes or fails. Say what it must not touch. Ask for a plan first, and for proof at the end. Describe the tool, and leave out anything private.',
      'The change:\nPass or fail:\nOff limits:\nFirst:\nAt the end:',
      [
        ['Says what should change', ['should', 'need', 'want', 'add ', 'make ', 'fix', 'show ', 'stop ', 'refuse', 'warn', 'remove', 'replace', 'sort', 'allow', 'create', 'update', 'build ', 'let ']],
        ['Gives a check that passes or fails', ['test', 'typecheck', 'must match', 'matches', 'equal', 'same as', 'count', 'total', 'compare', 'screenshot', 'lint']],
        ['Says what Claude must not do or touch', ['do not', "don't", 'never', 'only ', 'without', 'leave ', 'ask me', 'ask before', 'must not', 'nothing else', 'no new']],
        ['Asks for a plan before any code', ['plan', 'no code yet', 'propose', 'before you change', 'before any code', 'before writing']],
        ['Asks for proof at the end', ['output', 'show me', 'paste', 'diff', 'evidence', 'list every', 'list what', 'before and after']],
      ],
      'The change: the staff list page should show who is a first aider, with a small label next to the name.\nPass or fail: write a failing test first, with one first aider and one person who is not, then make it pass. Run all the tests.\nOff limits: do not edit the real staff file, and do not change the layout of the page.\nFirst: use plan mode and propose an approach. No code yet.\nAt the end: show me the test output and the diff.',
      { explain: 'With the check, Claude knows when the work is done. With the plan, you can correct it before any code is written. The last line asks for proof, not only a summary. If a limit must work every time, put it in a deny rule as well.' },
    ),
    ask: [
      answer('How is Claude Code different from a chat assistant?', 'A chat window gives you text to copy. Claude Code works inside your project folder. It finds and reads the files, makes the change, runs commands and checks the result. You can stop it at any moment and tell it what to do instead.', ['chat window', 'chat assistant', 'chatbot', 'chatgpt', 'normal chat', 'different claude', 'what is claude code', 'what does claude code', 'copilot'], [1, 1]),
      answer('Do I need to know how to code?', 'No, not to explore, ask questions and agree a plan. Claude explains what it finds in simple words. But somebody who understands the changes must read them. If that is not you, ask a colleague who can code to review the pull request.', ['know code', 'learn code', 'learn coding', 'know coding', 'coding experience', 'programming', 'programmer', 'developer', 'not technical', 'technical', 'beginner'], [1, 3]),
      answer('How do I install and start it?', 'Open the terminal, the window where you type commands to the computer. Paste the line that installs it. There is one line for macOS, Linux and WSL, and one for Windows PowerShell. Then go to your project folder, type claude, and sign in the first time. It also works in VS Code, JetBrains, a desktop app and the browser.', ['install', 'installation', 'set up', 'setup', 'get started', 'download', 'terminal', 'command line', 'start it', 'vs code', 'vscode', 'jetbrains', 'desktop app', 'browser', 'windows', 'mac', 'sign in'], [1, 2]),
      answer('What does it cost to use?', 'You sign in with a Claude plan or a Console account. This module does not give prices, because they change. But you can avoid waste. Every request sends the whole conversation again, so clear the session between different jobs.', ['cost', 'costs', 'price', 'pricing', 'expensive', 'free', 'pay', 'subscription', 'bill', 'tokens'], [1, 2]),
      answer('What is a repository?', 'It is the project folder with the history of every change. People often say repo. Git is the tool that records this history. Claude Code works on the repository where you start it.', ['repository', 'repo', 'git', 'codebase', 'project folder'], [1, 3]),
      answer('How do I begin with code I have never seen?', 'Ask questions first. What does this project do? Where is this page built? How do the tests run? Claude finds and reads the files itself, and it can read inside the project without asking you. You learn how the code works, and you see if Claude has understood it.', ['never seen', 'unfamiliar', 'new project', 'understand code', 'read code', 'someone elses code', 'explore', 'where begin', 'first prompt', 'questions first'], [1, 3]),
      answer('Will it change things without asking me?', 'That depends on the permission mode. Manual asks before edits and most commands. Accept edits lets Claude edit files. Auto lets normal work run, while a second AI model blocks risky actions. Most sessions in the terminal start in auto. Shift+Tab changes the mode.', ['without asking', 'ask me first', 'ask first', 'asks first', 'ask before', 'by itself', 'on its own', 'without permission', 'change things', 'safe', 'dangerous', 'risky'], [1, 4]),
      answer('What do I do when it asks for permission?', 'Read the exact command. If it is safe and you will see it often, allow it from now on in this project. If it is not what you want, say no and tell Claude what to do instead.', ['asks permission', 'ask permission', 'permission prompt', 'permission question', 'allow or deny', 'approve', 'approve command', 'should say yes', 'click yes', 'say no'], [1, 5]),
      answer('Which permission mode should I use?', 'Use Plan while you explore and agree how to do the job. Use Manual when a project is new to you and you want to see each change. Use Auto for normal work. Bypass skips the checks. Use it only in a container, a closed space that you can delete afterwards.', ['permission mode', 'permission modes', 'which mode', 'auto mode', 'manual mode', 'accept edits', 'bypass', 'bypass permissions', 'skip permissions', 'container', 'turn off questions', 'shift tab'], [1, 6]),
      answer('What is a diff?', "It is the list of every line that was added or removed. The /diff command shows it. Claude's summary tells you what it wanted to do. The diff tells you what it really did, so read it before you accept the work.", ['diff', 'what changed', 'see changes', 'review changes', 'changes made', 'lines changed'], [1, 7]),
      answer('What is plan mode?', 'In plan mode, Claude reads the code, writes a plan and waits. It does not edit your files. You can approve the plan, or keep planning and say what to change. Start it with Shift+Tab, or type /plan and the job.', ['plan mode', 'plan', 'planning', 'approve plan', 'plan first'], [2, 2]),
      answer('What is a pull request?', "It asks somebody to review a change before it goes into the main copy of the project. A commit saves a change in the project's history. A branch is a separate copy of the work. A person still approves the last step, called the merge.", ['pull request', 'pr', 'commit', 'commits', 'branch', 'merge', 'github'], [2, 1]),
      answer('What goes in CLAUDE.md?', 'Only what Claude cannot see in the code. Write the commands that show the work is correct, and rules that are not written down. Add things that often go wrong, and folders it must not touch. Keep it short. /init writes a first version, and you make it shorter.', ['claude md', 'memory file', 'project memory', 'init', 'memory', 'instructions file', 'remember project', 'remember', 'remember told', 'yesterday', 'next session', 'last session'], [2, 3]),
      answer('How do I know the work is really done?', 'Ask for a check that passes or fails. It can be a test that fails now and must pass at the end. Ask Claude to paste the command and its output. Then read the diff. The word "done" alone proves nothing.', ['really done', 'done', 'finished', 'evidence', 'proof', 'verify', 'trust', 'trust it', 'prove works', 'check work', 'check result', 'be wrong', 'make mistakes', 'mistakes', 'hallucinate'], [2, 5]),
      answer('What is a test?', 'It is a small check that runs by itself and shows that something still works. It passes or it fails. If you ask for the test first, it fails, because nothing is built yet. When it passes, Claude knows the work is done. A typecheck is a different automatic check. It shows that the pieces of code fit together.', ['test', 'tests', 'failing test', 'typecheck', 'type check', 'write tests', 'no tests'], [2, 5]),
      answer('When should I clear the session?', 'Clear it between different jobs. Everything in a session goes into one context window. Old jobs cost something at every step, and they can confuse Claude. Use /clear for a new job. In a long session, use /compact and say what to keep. /context shows what fills the window.', ['clear', 'clear session', 'compact', 'context window', 'context', 'long session', 'new session', 'gets slower', 'forget', 'forgets', 'forgot'], [2, 6]),
      answer('How do I undo what it did?', 'Press Escape to stop Claude. To go back, press Escape twice on an empty prompt, or run /rewind. Choose an earlier prompt, and bring back the code, the conversation or both. Files changed only by commands do not come back, so use git for those.', ['undo', 'rewind', 'go back', 'roll back', 'restore', 'checkpoint', 'checkpoints', 'stop it', 'escape', 'broke something', 'break something', 'revert'], [2, 7]),
      answer('It keeps making the same mistake. What now?', 'After two corrections that did not work, stop correcting. Go back or clear, then write one better prompt with what you have learned. The failed tries stay in the conversation and keep confusing Claude. So a third correction rarely helps.', ['same mistake', 'keeps making', 'keeps doing', 'keep correcting', 'wrong again', 'still wrong', 'not listening', 'corrected twice', 'gets stuck', 'stuck'], [2, 7]),
      answer('Why did it ignore a rule in my CLAUDE.md?', 'Because everything in that file is a guideline. Claude reads it and usually follows it, but it may decide not to. If a rule must have no exceptions, use a deny rule or a hook. Claude Code itself applies those every time.', ['ignore rule', 'ignored rule', 'ignores claude md', 'ignores instructions', 'did not follow', 'broke rule', 'guideline', 'guarantee', 'guideline guarantee', 'follow rules', 'always follow'], [3, 2]),
      answer('How do I stop it from touching a file or folder?', 'Add a deny rule for it in .claude/settings.json. Claude Code checks deny rules first, in every permission mode. Share that file with the project, and your whole team has the same limits. A line in CLAUDE.md helps too, but alone it is only a request.', ['deny rule', 'deny rules', 'deny', 'block file', 'block folder', 'protect file', 'protect folder', 'touching file', 'touch file', 'off limits', 'settings json', 'settings', 'share settings', 'delete files', 'delete something', 'permission rules', 'stop editing'], [3, 3]),
      answer('What is a hook?', 'It is a command of yours that Claude Code runs by itself at a fixed moment. For example, a Stop hook runs a check when Claude tries to finish. If the hook ends with exit code 2, Claude goes back to work and sees the errors.', ['hook', 'hooks', 'stop hook', 'exit code'], [3, 3]),
      answer('Can it see my passwords and keys?', "It can read the files in the project, unless something stops it. Add a deny rule for the file that holds them, often called .env. This blocks Claude's file tools and the commands it knows. A script could still reach the file. So for real secrets, also turn on the sandbox, which limits what commands can reach.", ['see passwords', 'read passwords', 'passwords keys', 'saved passwords', 'secrets', 'secret', 'api key', 'api keys', 'env', 'env file', 'credentials', 'sandbox', 'confidential', 'private data', 'my data', 'data safe', 'work data'], [3, 3]),
      answer('What is a subagent?', 'It is a helper AI that does one part of the job and reports back. It has its own context window. You get more work done at once and an independent view, not a smarter answer. Each one also costs tokens.', ['subagent', 'subagents', 'sub agent', 'sub agents', 'helper', 'second agent', 'several agents', 'reviewer'], [3, 4]),
      answer('What is a skill?', 'It is a set of saved steps in a file called SKILL.md. For example, it can hold the steps for publishing a new version. Claude sees only its description until a job needs it. You can also start it yourself with a slash command. If it changes something outside your project, switch off automatic use.', ['skill', 'skills', 'slash command', 'saved procedure', 'repeat steps', 'same steps'], [3, 5]),
      answer('What is MCP?', 'MCP is the Model Context Protocol, a shared way to connect AI apps to other tools and data. For example, it can connect Claude Code to a wiki or a task list. Add a server with claude mcp add, and check it with /mcp. Connect only servers you trust.', ['mcp', 'model context protocol', 'connect', 'connect systems', 'other systems', 'integration', 'integrations', 'plug in'], [3, 6]),
      answer('Can it work while I am not there?', 'Yes. claude -p runs one job and then stops, so a script can start it. Decide everything before: the allowed tools, the dontAsk mode that refuses anything else, and a limit on turns. Ask a person to approve the result.', ['overnight', 'at night', 'while away', 'while asleep', 'unattended', 'claude p', 'automate', 'automation', 'automatically', 'schedule', 'script', 'scripts', 'ci', 'headless', 'print mode'], [3, 7]),
    ],
  },
})
