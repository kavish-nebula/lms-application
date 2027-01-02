import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { taskFor, workedFor } from '../scenes/claude-code.mjs'

/* ───────── Claude Code, set in IT and software ─────────
   Laid over ../claude-code.mjs. Same steps, same kinds of task, right answer in the same place.
   Written for people who already build software, so terms such as repository, diff and pull
   request are used without explanation. What is being built is a webhook service, relay.
   The pre-check, quiz, objectives and cheat sheet come from the general version. */

const L = (...xs) => xs.join('\n')

/* ───────── Hook ───────── */

const hook = hookFor('claude-code', 'it')

/* ───────── Lesson 1 ───────── */

const lesson1 = {
  transcript: L(
    'Claude Code is an agent: an AI that can take steps by itself until the job is done. It works inside your project folder, in a loop with three parts. It looks: it reads files and searches the code. It acts: it edits files and runs commands. It checks the result, for example with your tests, and uses it to choose the next step. You are part of the loop too. Press Escape at any time to stop it, then tell it what to do instead.',
    '',
    'You install it with one line. There is one line for macOS, Linux and WSL, and another for Windows PowerShell. Then go to your project folder and run claude. The first time, you sign in. Start in the right folder, because Claude works on the files there.',
    '',
    'If the repository is new to you, ask questions first. What does this project do? Where are deliveries sent? How do the tests run? Claude finds and reads the files by itself. It can read inside your project without asking you.',
    '',
    'Changing things is different. The permission mode decides what Claude may do without asking you. Manual asks before file edits and most commands. Accept edits lets Claude edit files. Plan writes a plan and edits nothing. Auto lets normal work run. A second AI model, called the classifier, checks each action and blocks the risky ones. Most sessions in the terminal now start in auto. Bypass permissions skips the checks. Use it only in a container that you can delete afterwards. Shift+Tab changes the mode. A deny rule blocks an action in every mode.',
    '',
    'When Claude asks for permission, read the exact command before you answer. Before you accept any work, read the diff. The summary says what Claude wanted to do. The diff shows what it really did.',
  ),
  steps: [
    step(
      'Claude Code is an agent: an AI that can take steps by itself. It looks, acts and checks the result. It repeats this loop until the job is done.',
      'Claude Code is not like a chat window, because it works inside your project. It reads files, searches, changes code and runs your tests, and it uses each result to choose the next step. You are part of this loop too: you can stop it, correct it or tell it to do something else. Remember this picture, because every good habit in this module makes one part of the loop stronger.',
      {
        figure: fig('flow', 'loop', 'How an agent works: a loop', L(
          'Your prompt | the job | chat | sand',
          'Look | read, search | search | teal {1}',
          'Act | edit, run commands | tool | plum',
          'Check | tests, output | test | green {2}',
          'You | stop or correct | person | rust {3}',
        ), [
          'It finds and reads the files it needs. You do not paste code in.',
          'Claude can only find mistakes here if it has checks to run.',
          'Press Escape at any time to stop it. Then say what to do instead.',
        ]),
      },
    ),
    step(
      'Install Claude Code with one line. Then go to your project folder and run claude. The first time, you sign in.',
      'You install it with one line of text, and there is a line for Mac, Linux and Windows. If you install it this way, it keeps itself up to date. Then go to your project folder and type claude. Start in the right folder, because Claude can change the files there and reads the project memory file from there.',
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
          'One line installs it. Later it updates itself.',
          'Start inside the project. Claude will work on the files in this folder.',
          'Sign in with a Claude plan or a Console account.',
        ]),
      },
    ),
    step(
      'Start with questions, not changes. Claude finds and reads the files it needs. Then it explains the code in simple words.',
      'In a new repository, start with questions: what does it do, where are deliveries sent, how do the tests run. Claude searches and reads by itself, so you do not need to name files. Reading needs no permission, so you learn how the code works, and see if Claude understood it.',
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
          'It finds the right files by itself.',
          'A simple summary. You can check it against the code.',
          'Remember this command. You will need it later.',
        ]),
      },
    ),
    step(
      'Claude can read without asking. Before an edit, or a command that does more than read, it may stop and ask you. The permission mode decides how often it asks.',
      'Reading needs no permission, but changing things is different. In Manual mode, Claude waits for your answer before every file edit and before most commands. Imagine you asked for a new test, and now Claude wants to run all the tests. Before you look at the next screen, decide what you think will happen.',
      {
        predict: q(
          'You are in Manual mode. Claude has written a test. Now it wants to run npm test for the first time. What happens next?',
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
          'This is the exact command. Read it before you answer.',
          'This saves a rule for this project. Claude will not ask about test runs again.',
          'In auto mode, a second AI model checks the actions for you.',
        ]),
      },
    ),
    step(
      'Shift+Tab changes the permission mode. Most sessions in the terminal start in auto mode. There, a second AI model, called the classifier, checks each action and blocks the risky ones.',
      'Think of a dial with five settings, one for each mode. Manual asks you before most changes. Accept edits lets Claude change files, but still asks before most commands. Plan writes a plan and changes no files. Bypass, which you must turn on first, skips the checks, so use it only in a container you can delete. Auto lets normal work run, while a second AI model blocks risky actions such as force pushes. Deny rules block an action in every mode.',
      {
        figure: fig('flow', 'line', 'Permission modes: change them with Shift+Tab', L(
          'Manual | asks before changes | person | sand',
          'Accept edits | edits without asking | file | teal',
          'Plan | plans, edits nothing | list | slate {1}',
          'Bypass | only if turned on | warning | rust {2}',
          'Auto | second model checks | shield | green {3}',
        ), [
          'Use it to explore the code and agree how to do the job.',
          'It skips most checks. Use it only on a machine you can delete.',
          'Most sessions start here. Your organisation can switch it off.',
        ]),
      },
    ),
    step(
      "Before you accept any work, read the diff. The /diff command shows every change in your working tree, with Claude's edits.",
      "Claude's summary tells you what it wanted to do. The diff tells you what it really did. Read every changed line, as you would in a colleague's pull request. Look for files you did not expect, tests that now check less, and changes to security or data. If something is wrong, press Escape early and say what you want, while it is still easy to fix.",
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
          'Start with the list of files. Is there a file you did not expect?',
          'This folder belongs to another team.',
          'Stop here, and ask why before you do anything else.',
        ]),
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
  ),
  again: q(
    'You want Claude to study the delivery worker and suggest how to do the job. It must not edit any file yet. Which permission mode is right?',
    ['Plan mode, where Claude writes a plan and edits nothing', 'Claude reads the code and writes a plan. It edits nothing until you approve the plan.'],
    [
      ['Accept edits, because you can always undo them with git', 'Accept edits lets Claude change files without asking. That is the opposite of what you want here.'],
      ['Auto mode, because the classifier will block every edit', 'The classifier blocks risky actions only. Normal file edits go ahead.'],
      ['Bypass permissions, because then nothing will interrupt you', 'Bypass skips the checks. It is the worst mode for a careful first look.'],
    ],
  ),
}

/* ───────── Lesson 2 ───────── */

const lesson2 = {
  transcript: L(
    'If a job is more than a small fix, use four steps: explore, plan, build with a check, then commit. First Claude reads the code. Then it writes a plan, and a plan is still easy to change.',
    '',
    'Plan mode helps you do this. Press Shift+Tab until you see plan, or type /plan and then the job. Claude explores, writes a plan and waits. You can approve the plan and let Claude work in auto mode. You can approve it and check each edit yourself. Or you can keep planning and say what to change. Ctrl+G opens the plan in your text editor.',
    '',
    'CLAUDE.md is project memory. It is a markdown file that Claude reads at the start of every session, which means every new conversation. Keep it short. Write the exact commands that show the work is correct. Add places where the code is confusing, and decisions that are not written in the repo. Leave out what Claude can see for itself. Use /init to write a first version and /memory to open the file.',
    '',
    'The most common problem is an agent that says "done" when nothing has checked the work. So give Claude a check that passes or fails. It can be a test that fails now and must pass at the end. It can also be a typecheck, or a screenshot to compare. Ask to see the command and its output.',
    '',
    'The context window is how much text Claude can keep in mind at one time. Everything in the session goes into it. Use /clear between different jobs. In a long session, use /compact to make it shorter, and say what to keep. The command /context shows what fills the window.',
    '',
    'Every prompt creates a checkpoint, a saved point you can go back to. Press Escape to stop Claude. To go back, press Escape twice on an empty prompt, or run /rewind. You can bring back the code, the conversation or both. Files changed only by commands do not come back. So keep using git.',
  ),
  steps: [
    step(
      "For anything bigger than a one-line fix, use four steps: explore, plan, build with a check, then commit. To commit means to save the change in the project's history.",
      'If an agent starts to code at once, it may solve the wrong problem. So first it explores, which means that Claude reads the code before it decides anything. Then it writes a plan, and a plan is still easy to change. Then it builds, checks its work and commits it. For a small spelling mistake, you need no plan. For a feature in several files, a plan saves time.',
      {
        figure: fig('flow', 'line', 'Explore, plan, build, commit', L(
          'Explore | read, ask questions | search | teal',
          'Plan | agree how to do it | list | plum {1}',
          'Build | small steps | code | sand',
          'Check | tests, typecheck | test | green {2}',
          'Commit | message and PR | branch | slate {3}',
        ), [
          'A wrong idea is easiest to correct here.',
          'The check passes or fails. "Looks fine" is not a check.',
          'Small commits are easy for a colleague to read and review.',
        ]),
      },
    ),
    step(
      'In plan mode Claude explores and writes a plan. It does not edit your files until you approve. Start it with Shift+Tab or /plan.',
      'In plan mode, Claude reads files and runs commands to explore, then shows you a plan and waits. You have three choices: approve and let it work, approve but check each edit, or say what to change. Control G opens the plan in your text editor. Be careful: a command that Claude runs while it plans can still change files.',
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
          'Type /plan and then the job. Claude starts to plan it.',
          'Claude edits nothing until you choose.',
          'Choose this to correct the plan before any code is written.',
        ]),
      },
    ),
    step(
      'CLAUDE.md is project memory. Claude reads this short file at the start of every session, which means every new conversation. Write only what Claude cannot see in the code.',
      'Claude reads every line of this file for every job, so keep it short, well under two hundred lines. Write the commands that prove the work, the places where the code is confusing, and the decisions only people know. Leave out the list of folders, and anything else Claude can see in seconds. The init command writes a first version, and you make it shorter.',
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
      'You ask for the retries. You do not say how to check them. Claude edits four files and answers: Done.',
      'This is the most common problem with an agent, so try to guess what is wrong here. An agent stops when the work looks finished, but that does not mean it is finished. Think about what Claude knew at this point, and what else it needed from you.',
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
          'Claude sounds sure, but that proves nothing.',
          'No check was run, so nothing passed or failed.',
        ]),
        predict: q(
          'Claude edited four files and says the retries are done. It ran no checks. What is probably true about the work?',
          ['It may look right, but nothing has checked that it works', 'Claude had no test, build or typecheck to run. So it could only judge how the work looks, and now you have to do the testing.'],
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
      'The answer is to put a check in your request. Ask for a test that fails first, then code that passes, then the typecheck, and ask to see the output. Now, if something breaks, Claude reads the error and fixes it before it says it is finished. If a page must look a certain way, Claude can compare a screenshot of it with the design.',
      {
        figure: fig('compare', 'cards', 'The same request, without and with a check', L(
          'bad: No check {1}',
          'retry failed webhook deliveries',
          '! "Done" means it looks done',
          '! You have to do the testing',
          '---',
          'good: A check Claude can run {2}',
          'retry failed webhook deliveries.',
          'write a failing test first: a 503, then a 200, must',
          'end as delivered after two attempts. then make it',
          'pass. run npm test and npm run typecheck',
          'and paste the output when you finish.',
          '= It passes or it fails',
          '= You can read the proof in seconds',
        ), [
          'Claude stops when the work looks finished.',
          'Claude keeps fixing until the test passes, and shows you the output.',
        ]),
      },
    ),
    step(
      'The context window is how much text Claude can keep in mind at one time. Use /clear between different jobs. In a long session, use /compact and say what is important to keep.',
      'The context window holds your memory file, the tools, the conversation, and all the files and results Claude has read. It is very large, and Claude shortens the old parts by itself, so it is rarely full. But if three old jobs are still there, Claude reads them again at every step, and they can confuse it. So clear the session between jobs.',
      {
        figure: fig('iso', 'stack', 'What fills the context window', L(
          'Conversation | prompts and replies | chat | sand {1}',
          'Files and outputs | files read, test logs | file | teal {2}',
          'Skills and tools | names, descriptions | tool | plum',
          'CLAUDE.md | read every session | book | green {3}',
          'System instructions | from Claude Code | gear | slate',
        ), [
          'It grows with every message. /clear starts an empty one.',
          'Long outputs fill the window fastest.',
          'Claude reads it again in every new conversation. So put your lasting rules here.',
        ]),
      },
    ),
    step(
      'Every prompt creates a checkpoint, a saved point you can go back to. Press Escape twice on an empty prompt, or run /rewind. You can bring back the code, the conversation or both.',
      'With checkpoints, you can safely try a new idea. If it goes badly, go back to the prompt before it, with the code, the conversation or both. But files changed only by commands do not come back, so you still need git. If you have corrected the same mistake twice, go back or clear, and write one better prompt. Do not write a third correction.',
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
          'Choose the prompt you want to go back to.',
          'This undoes the file edits but keeps the conversation.',
          'Use git for files that a command changed.',
        ]),
      },
    ),
  ],
  check: q(
    'You have corrected Claude twice on the same bug, and it is still wrong. What should you do next?',
    ['Go back or clear, then write one better prompt with what you learned', 'The conversation already holds two failed tries. A third correction only adds to them. A new start with a clearer prompt usually works better.'],
    [
      ['Correct it a third time, and use stronger words', 'Stronger words rarely help. The failed tries stay in the conversation and keep confusing Claude.'],
      ['Add IMPORTANT in capital letters to the CLAUDE.md file', "Today's models follow normal sentences. With capital letters, they often use a rule where it does not fit. It also does not fix this bug."],
      ['Switch to bypass permissions, so that it can try more things', 'This removes the safety checks. It does not solve the reason why the tries failed.'],
    ],
  ),
  again: q(
    'Your last prompt was "send deliveries in batches of ten", and it made the worker code confusing. Everything before it was good, and nothing is committed yet. What do you do?',
    ['Run /rewind and go back to the prompt before it', 'Every prompt creates a checkpoint. So you can remove the failed try and keep the good work that is not committed yet.'],
    [
      ['Tell Claude clearly that it should not have done that', 'The failed try stays in the files and in the conversation. There it can confuse Claude the next time too.'],
      ['Run /clear, so that the last change goes away', '/clear starts a new conversation. The changed files stay exactly as they are.'],
      ['Run git checkout . and start the session again', 'You would lose every uncommitted edit to tracked files, and that includes the good ones.'],
    ],
  ),
}

/* ───────── Lesson 3 ───────── */

const lesson3 = {
  transcript: L(
    'Everything you write for Claude, in a prompt, in CLAUDE.md or in a skill, is a guideline. A guideline is a request. Claude usually follows it, but it may decide that it does not fit. Some rules must have no exceptions. For those you need a guarantee: a rule that Claude Code itself applies every time. It can be a permission rule, a hook, or a setting from your organisation.',
    '',
    'Permission rules are in the file .claude/settings.json, in three lists: allow, ask and deny. Claude Code checks deny first, then ask, then allow. The first match counts. Deny rules work in every mode. A hook is a command of yours that Claude Code runs by itself at a fixed moment. For example, a Stop hook runs when Claude tries to finish. When a command ends, it gives a number called the exit code. If the hook ends with exit code 2, Claude goes back to work and sees your error message.',
    '',
    'A subagent is a helper AI that does one part of the job and reports back. It has its own context window. Claude Code already has one called Explore, for large searches. You can make your own in .claude/agents, such as a reviewer that can only read. Subagents can work at the same time, and they give you an independent view. They are not smarter, and they cost tokens, the small pieces of text that usage is measured in.',
    '',
    'A skill is a set of saved steps in a file called SKILL.md. Claude sees only its description, and reads the rest when a job needs it. You can also start it with its slash command, such as /release. If a skill changes something outside your project, switch off automatic use.',
    '',
    'MCP, the Model Context Protocol, is a shared way to connect AI apps to other tools and data. A server is a small program that gives Claude access to one system. Add one with claude mcp add, and check it with /mcp. Connect only servers you trust.',
    '',
    'Last, claude -p runs one job and then stops. Use it in scripts and in CI. Nobody is there to answer, so decide everything before. List the tools with --allowedTools. Use --permission-mode dontAsk to refuse anything else. Limit the turns, the steps of the work, with --max-turns.',
  ),
  steps: [
    step(
      'Your CLAUDE.md says: the migrations folder belongs to the data team, never edit it. Claude follows this rule almost every time. But almost is not always.',
      'Claude reads what you write in a prompt, the memory file or a skill, a set of saved steps. It usually follows it, but it may decide that a guideline does not fit this case. For most of your preferences, that is useful. But some rules must have no exceptions at all. Before the next step, decide how you would make sure of this one.',
      {
        figure: fig('window', 'terminal', 'relay: claude', L(
          '> some deliveries show the wrong status, fix it',
          '~ Read server/db/migrations/0042_deliveries.sql',
          '~ Edit server/db/migrations/0042_deliveries.sql {1}',
          '# CLAUDE.md said: never edit server/db/migrations/ {2}',
        ), [
          'The fix looks sensible, but this folder must never change.',
          'The rule was there, but it was only a request. It could not stop the edit.',
        ]),
        predict: q(
          'The rule about migrations must work every time, with no exceptions. What makes sure of that?',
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
      "Use guidelines for most things, such as style, patterns and preferences, where an exception is sometimes right. Use a guarantee only when one exception does real harm, such as reading passwords or editing another team's folder. Do not make too many of these rules. Each hook and each deny rule will sometimes stop good work, and somebody has to keep it up to date. A hook is a command of yours that Claude Code runs by itself at a fixed moment.",
      {
        figure: fig('compare', 'cards', 'Guideline or guarantee', L(
          'Guideline: Claude decides {1}',
          'Your prompt',
          'CLAUDE.md and rules files',
          'Skills Claude chooses to use',
          '= Exceptions are possible',
          '! Can be missed or lost',
          '---',
          'Guarantee: applied every time {2}',
          'Deny and ask rules',
          'Hooks that run commands',
          "Your organisation's settings",
          '= Claude cannot ignore it',
          '! Use only a few',
        ), [
          'For preferences, where an exception is sometimes right.',
          'For rules that must have no exceptions.',
        ]),
      },
    ),
    step(
      'Permission rules and hooks are in the file .claude/settings.json. Commit this file, and your whole team has the same rules.',
      'Claude Code checks the rules in a fixed order: deny first, then ask, then allow, and the first match counts. The test and typecheck commands run without asking, git push asks first, and passwords and migrations are blocked. The hook runs the typecheck every time Claude tries to finish. If the typecheck fails, a number called exit code two sends Claude back to work with the errors.',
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
      'A subagent is a helper AI that does one part of the job and reports back. It has its own context window. Claude can give it a search, a review or a small job.',
      'A subagent starts with an empty context and sends back a short report, so your main session stays clear. Claude Code already has one called Explore, which does large searches. You can also make your own, such as a reviewer that may read files but not change them. Several can work at once, and you get an independent view, not a smarter answer, but each one costs tokens. Tokens are the small pieces of text that usage is measured in.',
      {
        figure: fig('iso', 'blocks', 'A main session and its subagents', L(
          'Main session | your conversation | agent | teal @1,1 {1}',
          'Explore | searches the code | search | slate @0,0',
          'Reviewer | can only read | eye | plum @2,0 {2}',
          'Test runner | runs all the tests | test | green @2,2',
          'Summary | short report back | doc | sand @0,2 {3}',
          'Main session -> Explore : search job',
          'Main session -> Reviewer : diff and plan',
          'Main session -> Test runner : run tests',
          'Summary -> Main session : only this returns',
        ), [
          'Your conversation stays about the main job.',
          'It has only tools for reading: Read, Grep and Glob. It cannot edit.',
          'Only the summary comes back, not all the long output.',
        ]),
      },
    ),
    step(
      'A skill is a set of saved steps in a file called SKILL.md. Claude reads it when a job needs it. You can also start it yourself with a slash command, such as /release.',
      'A skill holds steps that your team knows and the AI cannot know, such as how you publish a release. Claude sees only the name and description until a job needs the skill, so it takes almost no space. If a skill changes something outside your project, like a release, let it run only when you type its command.',
      {
        figure: fig('window', 'editor', '.claude/skills/release/SKILL.md', L(
          '---',
          'name: release',
          'description: Publish a new version. Numbers it, lists the changes, tags it. {1}',
          'disable-model-invocation: true {2}',
          '---',
          '1. Check you are on main with a clean tree. If not, stop and ask.',
          '2. Run npm version minor and commit the result.',
          '3. Add PRs merged since the last tag to CHANGELOG.md, one line each.',
          '4. Push the tag. CI publishes; never publish from this machine. {3}',
        ), [
          'The description tells Claude when to use the skill.',
          'Only you can start it. You type /release.',
          'The steps are here, not in CLAUDE.md.',
        ]),
      },
    ),
    step(
      'MCP connects Claude Code to other systems, such as a wiki or an issue tracker. Add a server from your terminal, then check it with /mcp.',
      'The Model Context Protocol is a shared way to connect AI apps to other tools and data. If a system has its own command-line tool, such as the GitHub CLI, Claude can often use that. If not, add an MCP server, a small program that gives access, and choose project scope to share it. Connect only servers you trust, because the text they bring in can hide instructions from somebody else.',
      {
        figure: fig('window', 'terminal', 'Terminal', L(
          '$ claude mcp add --transport http notion https://mcp.notion.com/mcp {1}',
          '$ claude mcp add --transport http docs --scope project https://mcp.example.com/mcp {2}',
          '$ claude mcp list',
          '$ claude',
          '> /mcp',
          '# lists servers and their status; sign in to any that need it {3}',
        ), [
          'A server on the internet. Only you can use it, in this project.',
          'Project scope means the whole team gets the server. It writes the file .mcp.json.',
          'Some servers need you to sign in. You do that with /mcp.',
        ]),
      },
    ),
    step(
      'claude -p runs one job and then stops. You can use it in scripts and in CI. Claude Code also works in code editors and the browser. Bare mode does not use your plan sign-in, so it needs an API key.',
      "Nobody is there to answer, so decide before: list the allowed tools, use don't ask mode, and limit the turns. In CI, add bare mode, so hooks and servers in the repository do not run before somebody checks them. If a script reads the result, ask for JSON. You can also use Claude Code in GitHub Actions and in your editor, with the same project memory and settings. A turn is one step of Claude's work.",
      {
        figure: fig('window', 'terminal', 'CI job', L(
          '$ git diff main | claude -p "list typos in this diff as file:line" {1}',
          '$ claude -p --bare "fix the lint errors in server/" \\',
          '    --allowedTools "Read,Edit,Bash(npm run lint)" \\ {2}',
          '    --permission-mode dontAsk --max-turns 20 \\',
          '    --output-format json {3}',
        ), [
          'The diff goes in, and the answer comes out as text.',
          'Allow only the tools that the job needs.',
          'Refuse everything else, limit the turns, and return JSON.',
        ]),
      },
    ),
  ],
  check: q(
    'Claude must never read the .env file. This rule must have no exceptions. Where do you put it?',
    ['In a deny rule in the project settings', "Claude Code applies deny rules itself, in every permission mode. A deny rule blocks Claude's file tools and the commands it knows, such as cat. But a script, or grep -r, can still reach the file. So for real secrets, also turn on the sandbox. It limits what commands can reach."],
    [
      ['In CLAUDE.md, as one clear line', 'CLAUDE.md is a guideline. Claude will almost always follow it, but almost is not enough here.'],
      ['In a skill with a clear description', 'A skill is a set of steps that Claude chooses to read. It does not block anything.'],
      ['In the instructions of a reviewer subagent', 'These instructions are still a request to an AI, and they only work inside that one subagent.'],
    ],
  ),
  again: q(
    'Claude must never finish while the typecheck fails. What makes sure of that?',
    ['A Stop hook in the settings that runs the typecheck', 'Claude Code runs the hook each time Claude tries to stop. Exit code 2 sends Claude back to work. There is one exception, so that it cannot go on for ever. After eight blocks in a row with no tool use in between, Claude Code ends the turn with a warning.'],
    [
      ['A line in CLAUDE.md that says: always run the typecheck', 'This is a good line to have, and Claude will usually follow it. But usually is not always.'],
      ['A skill that explains how to run the typecheck', 'A skill is a set of steps that Claude may read. It does not stop anything.'],
      ['A reminder at the end of each of your prompts', 'A reminder is still a request. And one day you will forget to type it.'],
    ],
  ),
}

/* ───────── Worked example ───────── */

const worked = workedFor('it')

/* ───────── Guided practice: first in Claude Code itself, then written from scratch ───────── */

const practice = [
  taskFor('it'),
  write(
    'Your team has a Python API. The project has no CLAUDE.md. Write a short one (6 to 12 lines). This is what you know. The tests run with pytest. The tool ruff does linting and formatting. The folder api/gen/ holds a generated client, and nobody may edit it by hand. The integration tests need a running Postgres database, and they reach it through DATABASE_URL.',
    L('# CLAUDE.md', 'This is a Python project. Please write clean, well-tested code and follow best practices.'),
    [
      ['Gives the exact command that runs the tests', ['pytest']],
      ['Says how to run one test or one file, so that checks are fast', ['::', 'pytest tests/', 'pytest -k', 'one file', 'single file', 'one test', 'single test']],
      ['Gives the lint or format command', ['ruff']],
      ['Says that Claude must not touch the generated client', ['api/gen', 'generated client', 'generated code']],
      ['Says what the integration tests need', ['database_url', 'postgres']],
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
      hints: ['Start with the commands Claude needs to check its own work. Include the fast one, for just one test.', 'Then add what the code does not show: the folder Claude must not edit, and what the integration tests need.'],
      explain: 'A useful CLAUDE.md is short and exact. With the test and lint commands, Claude can prove its work. With the command for one test, each check is fast. Claude could not easily find out about the generated folder and the database by itself. A general line like "write clean code" changes nothing. If nobody may ever edit api/gen/, add a deny rule in the settings too.',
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
    ['A', 'I have to say, Theo, I was nervous at first. I saw an AI agent edit files in my terminal. Where should people start?'],
    ['B', 'With questions, not changes. Imagine a repo that is new to you. Open Claude Code in its folder. Ask what the code does, where the webhooks are sent, and how the tests run. It reads the files by itself. You learn how the code works, and you see if the agent has understood it.'],
    ['A', 'And when it starts to change things, does it ask first?'],
    ['B', 'That depends on the mode. Most sessions in the terminal now start in auto mode. There, a second AI model checks each action. It blocks the risky ones, like a force push. If you want to approve everything yourself, press Shift Tab until you see manual. But be careful. After ten questions, many people stop reading them.'],
    ['A', 'So what makes the difference between a good session and a bad one?'],
    ['B', 'Mostly one thing: can the agent check its own work? If it has nothing to run, it stops when the work looks done. Imagine an agent that says all the tests passed, but it never ran a single one.'],
    ['A', 'That is bad. So you ask for tests.'],
    ['B', 'I ask for a failing test first. It fails, because nothing is built yet. Then Claude makes the change, and shows me the output. That last part matters. A summary only tells you something. The output proves it.'],
    ['A', 'I think of it like this. You hire a very fast builder to work on your house.'],
    ['B', 'Yes, and a good builder first asks which walls hold up the roof. That is your project memory file. It is a short note with things the builder cannot see. The exact test command. The folder that belongs to another team. The helper that everybody should use.'],
    ['A', 'And not a plan of the whole house?'],
    ['B', 'No, the builder can see the rooms. Write only what Claude cannot find by looking. If the file gets too long, Claude follows each line less well.'],
    ['A', 'And what about the rooms they must never enter?'],
    ['B', 'You lock them. This is the important part. Everything in the memory file is a request. Claude almost always follows it, but it may decide not to. Some rules can have no exceptions, like never reading the secrets file. Put those in a deny rule or a hook. Then Claude Code applies the rule every time, and the model cannot change that.'],
    ['A', 'What if it starts to do the wrong thing?'],
    ['B', 'Press Escape. Or press it twice, and go back to an earlier prompt, with the code and the conversation. And if you have corrected the same mistake twice, stop. Clear the session and write one better prompt. A third correction only adds one more failed try to the conversation.'],
    ['A', 'In the worked example, the tests passed, and there was still a problem.'],
    ['B', "Right, the webhook retries. The waiting times were right, there were no duplicates, and every test passed. But then you read the diff. You see one new log line. It writes the request headers each time a delivery fails, and those headers hold the customer's token. No test found this, because nobody had written one for it."],
    ['A', 'So what exactly is the job of the person?'],
    ['B', 'The parts that only you can do. You give the facts it cannot find. You agree the plan. You ask for the check. And you review the work, and think about the people who will use it. Claude does the typing, the searching and the running. You make the decisions.'],
    ['A', 'One last question. Can it work when I am not there?'],
    ['B', "Yes, with claude dash p in a script or a CI job. But then you decide everything before it starts. You list the tools it may use. You choose the don't ask mode. You limit the number of turns. And at the end, a person approves the pull request."],
    ['A', 'So: explore, plan, give it a check, read the diff, and lock what must not change. That is the whole module.'],
  ],
}

/* ───────── The version ───────── */

export default edition({
  sector: 'it',
  summary: "Use Claude Code, Anthropic's AI agent for working on code. You will explore a repository that is new to you, plan a real feature and build it. You will also keep the work safe, with project memory, checks that Claude can run, and limits it cannot cross.",
  hook,
  lessons: [lesson1, lesson2, lesson3],
  worked,
  practice,
  scenario,
  overview,

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'In a software team, an agent finished its own job. It also edited a database migration, a file that belongs to another team. What makes sure that this cannot happen again?',
    ['A deny rule in the settings that blocks edits to that folder', 'Claude Code applies this rule in every mode, and the model cannot change that. It is a guarantee, not a request.'],
    [
      ['A line in the prompt: this folder is not ours, so please be careful', 'This is true, but it is only a request. The agent may still decide that editing the file is the right fix.'],
      ['A longer plan that describes the whole change in detail', 'A plan helps you agree how to do the job. It does not stop the agent from editing a file.'],
      ['A rule that Claude must run all the tests before it finishes', "This rule is useful, because the agent also did not run the tests. But the tests could pass even if it changed the other team's file."],
    ],
  ),
  own: write(
    'Choose one small ticket from your own backlog. Write the first message you would give Claude Code. Say what should change, and give a check that passes or fails. Say what it must not touch. Ask for a plan first, and for proof at the end. Leave out customer names and secrets.',
    'The change:\nPass or fail:\nOff limits:\nFirst:\nAt the end:',
    [
      ['Says what should change', ['should', 'need', 'want', 'add ', 'make ', 'fix', 'show ', 'stop ', 'return', 'refactor', 'remove', 'replace', 'retry', 'allow', 'create', 'update', 'upgrade', 'build ', 'support']],
      ['Gives a check that passes or fails', ['test', 'typecheck', 'lint', 'exit code', 'reproduce', 'returns', 'compare', 'screenshot', 'benchmark', 'status code']],
      ['Says what Claude must not do or touch', ['do not', "don't", 'never', 'only ', 'without', 'leave ', 'ask me', 'ask before', 'must not', 'nothing else', 'no new']],
      ['Asks for a plan before any code', ['plan', 'no code yet', 'propose', 'before you change', 'before any code', 'before writing']],
      ['Asks for proof at the end', ['output', 'show me', 'paste', 'diff', 'evidence', 'list every', 'list what', 'before and after']],
    ],
    'The change: GET /orders should return 400 for an unknown status filter. Today it ignores the filter and returns everything.\nPass or fail: write a failing route test first, then make it pass. Run the whole suite and the typecheck.\nOff limits: do not change the response for valid filters, and add no new libraries.\nFirst: use plan mode and propose an approach. No code yet.\nAt the end: paste the test output and show me the diff.',
    { explain: 'With the failing test, Claude knows when the work is done. With the plan, you can correct it before any code is written. The last line asks for proof, not only a summary. If a limit must work every time, put it in a deny rule as well.' },
  ),
  ask: [
    answer('Should I let it push to a shared branch?', 'Let it work on its own branch and open a pull request. Then a person approves the merge. Add an ask rule for git push, and you see exactly what will leave your machine. A line in CLAUDE.md alone is only a request.', ['push main', 'push', 'git push', 'force push', 'shared branch', 'push branch', 'deploy', 'production'], [3, 3]),
    answer('What if the repo has no tests?', 'Then give it another check that passes or fails. It can be a typecheck, or a screenshot to compare for a page. A good first request is a failing test that shows the bug, before any fix. Then you also have one more test than before.', ['no tests', 'without tests', 'have no tests', 'untested', 'legacy', 'legacy code', 'no test suite'], [2, 5]),
    answer('How do I use it in a very large repo?', 'Start it in the folder you are working on, because Claude works on the files there. Ask questions first and let it search. For large searches, use a subagent such as Explore. It reads a lot and returns only a summary, so your main session stays clear.', ['large repo', 'big repo', 'huge repo', 'large repository', 'large codebase', 'big codebase', 'monorepo', 'many files'], [3, 4]),
    answer('How do I run it safely in CI?', 'Use claude -p with --bare, so hooks and servers in the repository do not run before somebody checks them. Bare mode does not use your plan sign-in, so it needs an API key. List the tools in --allowedTools, set --permission-mode dontAsk and limit the turns. Keep deploy credentials off the machine that runs the job. You can also use Claude Code in GitHub Actions.', ['run ci', 'ci', 'ci job', 'pipeline', 'github actions', 'github action', 'build server', 'runner', 'bare'], [3, 7]),
  ],
})
