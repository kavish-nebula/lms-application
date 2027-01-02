import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { taskFor, workedFor } from '../scenes/claude-code.mjs'

/* ───────── Claude Code, set in finance ─────────
   Laid over ../claude-code.mjs. Same steps, same kinds of task, right answer in the same place.
   What is being built is a finance team's own invoices page, with an export for month end.
   Amounts carry no currency, every "company rule" is that company's own, and nothing here
   approves a payment or posts an entry: a person does that.

   The figures, so that they stay in step: invoices 30,000.00 + 15,370.00 + 3,000.00 = 48,370.00,
   less one credit note of 250.00 = 48,120.00. With the credit note added instead of taken
   off, 48,620.00: a difference of 500.00, twice the credit note. */

export default edition({
  sector: 'finance',
  summary: "Use Claude Code, Anthropic's AI agent for working on code, to look after a finance team's small tools. Examples are an invoices page, an expenses form or an approvals list. You will explore the code, plan a real change and build it. You will also keep the work safe, with project memory, checks that Claude can run, and limits it cannot cross.",

  hook: hookFor('claude-code', 'finance'),

  lessons: [
    /* ───────── Lesson 1 ───────── */
    {
      transcript: `Claude Code is an agent: an AI that can take steps by itself until the job is done. It works inside your project folder, in a loop with three parts. It looks: it reads files and searches the code. It acts: it edits files and runs commands. It checks the result, and uses it to choose the next step. You are part of the loop too. Press Escape at any time to stop it, then tell it what to do instead.

Claude Code runs in the terminal, the window where you type commands to the computer. You install it with one line. There is one line for macOS, Linux and WSL (Linux inside Windows), and another for Windows PowerShell. Then go to your project folder and run claude. The first time, you sign in. Start in the right folder, because Claude works on the files there. That is the folder with the page's code. It is not the shared drive with payroll and contracts on it.

A project folder with the history of every change is called a repository. If the code is new to you, ask questions first. What does this do? Where does the total on the page come from? How do the tests run? A test is a small check that runs by itself and shows that something still works. Claude can read inside your project without asking you.

Changing things is different. The permission mode decides what Claude may do without asking you. Manual asks before file edits and most commands. Accept edits lets Claude edit files. Plan writes a plan and edits nothing. Auto lets normal work run. A second AI model, called the classifier, checks each action and blocks the risky ones. Most sessions in the terminal now start in auto. Bypass permissions skips the checks. Use it only in a container, a closed space that you can delete afterwards. Shift+Tab changes the mode. A deny rule blocks an action in every mode.

When Claude asks for permission, read the exact command before you answer. Before you accept any work, read the diff. It is the list of every line that was added or removed.`,
      steps: [
        null,
        step(
          'Claude Code runs in the terminal, the window where you type commands to the computer. Install it with one line. Then go to the folder of the page you look after, and run claude.',
          'You install it with one line of text, and there is a line for Mac, Linux and Windows. Then go to your project folder and type claude. Start in the right folder, because Claude can see and change the files in that folder. Choose the folder with the invoices page in it, never the shared drive that also holds payroll.',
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
$ cd ~/code/invoicer {2}
$ claude
# first run: sign in through your browser {3}`,
              ["Before you install anything, ask the person who looks after your company's computers.", 'cd means "go to this folder". It holds the page, and no payroll files.', 'Sign in with a Claude plan or a Console account.'],
            ),
          },
        ),
        step(
          'Start with questions, not changes. Claude finds and reads the files it needs. Then it explains the code in simple words.',
          "A project folder with the history of every change is called a repository, or repo. When the code is new, treat it like a colleague's old spreadsheet: first find where the numbers come from. Ask what the page does, how it works out the total and how the tests run. A test is a small check that runs by itself and shows that something still works. From the answers you learn how the code works, and you see if Claude has understood it.",
          {
            figure: fig(
              'window',
              'terminal',
              'invoicer: claude',
              `> what does this project do, and where does the total on the invoices page come from?
~ Search "total" in web/ and server/ {1}
~ Read package.json
~ Read web/src/pages/Invoices.tsx
~ Read server/routes/invoices.ts
An invoices app. web/ is the page people see; server/ {2}
is the part that looks up the invoices.
The total adds invoices and takes off credit notes, for
the status and dates chosen in the filters.
npm test runs all the tests. {3}`,
              ['It finds the right files by itself.', 'A simple summary. Compare it with the page: does the total work like that?', 'Remember this command. You will need it later.'],
            ),
          },
        ),
        step(
          'Claude can read without asking. Before an edit, or a command that does more than read, it may stop and ask you. The permission mode decides how often it asks.',
          'Reading needs no permission, but changing things is different. In Manual mode, Claude waits for your answer before every file edit and before most commands. Imagine you asked for a new test, and now Claude wants to run all tests with N P M test. Before you look at the next screen, decide what you think will happen.',
          {
            predict: q(
              'You are in Manual mode. Claude has written a test about credit notes. Now it wants to run npm test for the first time. This command runs all the tests. What happens next?',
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
          'Think of an approval with your name on it: it only means something if you looked first. So allow safe, repeated commands from now on, such as the tests, and look carefully at the others. Read the command every time before you answer. You can also say no, and then tell Claude in your next message what you want instead.',
          {
            figure: fig(
              'window',
              'terminal',
              'invoicer: claude',
              `~ Write server/routes/export.test.ts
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
        null,
        step(
          "Before you accept any work, read the diff: the list of every line that was added or removed. The /diff command shows it, with Claude's edits.",
          "Claude's summary tells you what it wanted to do. The diff tells you what it really did, just as an audit trail tells you more than an email. Start with the list of files, then read the changed lines, and ask Claude to explain what is unclear. Here, Claude changed a file from a closed month. If something is wrong, press Escape early and say what you want, while it is still easy to fix.",
          {
            figure: fig(
              'window',
              'terminal',
              'invoicer: /diff',
              `> /diff
web/src/pages/Invoices.tsx     +6 -0 {1}
server/routes/export.ts        +18 -0
server/lib/toCsv.ts            +38 -0
data/closed/october.json       +1 -1 {2}
+ const rows = await listInvoices(filters)
+ return sendFile(res, 'invoices.csv', toCsv(rows))
# A closed month changed? You never asked for that. {3}`,
              ['Start with the list of files. Plus means lines added, minus means lines removed.', 'One line changed in a month that you have already reported.', 'Stop here, and ask why before you do anything else.'],
            ),
          },
        ),
      ],
      check: q(
        'You want to be sure that Claude cannot edit a closed month. Which sentence about permission modes is true?',
        ['Deny rules still block actions in every mode, even in bypass', 'Claude Code itself applies the deny rules, so no mode can switch them off. A deny rule for the closed months works in every mode.'],
        [
          ['In plan mode, Claude can edit files but cannot run commands', 'It is the other way round. In plan mode Claude reads and may run commands to explore, but it does not edit your files. It writes a plan.'],
          ['Auto mode never blocks anything, so it is the same as bypass', 'In auto mode, a second AI model blocks risky actions. Bypass skips those checks.'],
          ['In Manual mode, Claude cannot run any commands', 'In Manual mode, Claude can run any command that you approve. It asks first.'],
        ],
      ),
      again: q(
        'It is the last working day of the month. You want Claude to study the invoices page and suggest how to do the job. It must not edit any file until the books are closed. Which permission mode is right?',
        ['Plan mode, where Claude writes a plan and edits nothing', 'Claude reads the code and writes a plan. It edits nothing until you approve the plan.'],
        [
          ['Accept edits, because you can always undo the edits later', 'Accept edits lets Claude change files without asking. That is the opposite of what you want here.'],
          ['Auto mode, because the classifier will block every edit', 'The classifier blocks risky actions only. Normal file edits go ahead.'],
          ['Bypass permissions, because then nothing will interrupt you', 'Bypass skips the checks. It is the worst mode for a careful first look.'],
        ],
      ),
    },

    /* ───────── Lesson 2 ───────── */
    {
      transcript: `If a job is more than a small fix, use four steps: explore, plan, build with a check, then commit. First Claude reads the code. Then it writes a plan, and a plan is still easy to change. To commit means to save the change in the project's history.

Plan mode helps you do this. Press Shift+Tab until you see plan, or type /plan and then the job. Claude explores, writes a plan and waits. You can approve the plan and let Claude work in auto mode. You can approve it and check each edit yourself. Or you can keep planning and say what to change. Ctrl+G opens the plan in your text editor.

CLAUDE.md is project memory. It is a simple text file that Claude reads at the start of every session, which means every new conversation. Keep it short. Write the exact commands that show the work is correct. Add places where the code is confusing, and decisions that are not written in the project. One example is how a credit note is stored. Leave out what Claude can see for itself. Use /init to write a first version and /memory to open the file.

The most common problem is an agent that says "done" when nothing has checked the work. So give Claude a check that passes or fails. In finance you already have the best kind: a control total. The file must add up to the same total as the page. Ask to see the command and its output.

The context window is how much text Claude can keep in mind at one time. Everything in the session goes into it. Use /clear between different jobs. In a long session, use /compact to make it shorter, and say what to keep. The command /context shows what fills the window.

Every prompt creates a checkpoint, a saved point you can go back to. Press Escape to stop Claude. To go back, press Escape twice on an empty prompt, or run /rewind. You can bring back the code, the conversation or both. Files changed only by commands do not come back. So keep using git, the tool that records the project's history.`,
      steps: [
        null,
        step(
          'In plan mode Claude explores and writes a plan. It does not edit your files until you approve. Start it with Shift+Tab or /plan.',
          'CSV is a simple table file that any spreadsheet can open. In plan mode, Claude reads files and runs commands to explore, then shows you a plan and waits. You have three choices: approve and let it work, approve but check each edit, or say what to change. Now read this plan like a reviewer. It lists tests, but none of them compares a total. You can find a problem like this in the plan, before any code is written.',
          {
            figure: fig(
              'window',
              'terminal',
              'invoicer: plan mode',
              `> /plan add a Download CSV button to the invoices page {1}
~ Read web/src/pages/Invoices.tsx
~ Read server/routes/invoices.ts
Plan:
1. Add an export that uses the same filters as the page
2. Add a helper that writes the rows as CSV
3. Add a button that downloads with the current filters
4. Tests for the helper and the export
? Approve the plan: {2}
1. Yes, and use auto mode
2. Yes, manually approve edits
3. No, keep planning {3}`,
              ['Type /plan and then the job. Claude starts to plan it.', 'Claude edits nothing until you choose. But a command it runs while it plans can still change files.', 'Choose this to add: the file must have the same total as the page.'],
            ),
          },
        ),
        step(
          'CLAUDE.md is project memory. Claude reads this short file at the start of every session, which means every new conversation. Write only what Claude cannot see in the code.',
          'It is like handover notes for a new accountant: not the whole ledger, only what they cannot guess. Write down the commands that prove the work, such as the typecheck, which checks that the code fits together. Add how amounts are stored. Add that a credit note looks like a positive number. And say which months are closed. Claude reads every line of this file for every job, so keep it short.',
          {
            code: `# Commands
- Install: npm install
- All tests: npm test
- One test file: npx vitest run path/to/file.test.ts
- Typecheck: npm run typecheck

# Conventions
- Amounts are stored in hundredths (125000 is 1,250.00)
- Turn them into text with formatAmount() in shared/money.ts
- Tests use made-up customers and amounts

# Gotchas
- A credit note is stored as a positive amount, type "credit"
- data/closed/ holds closed months: never edit it`,
          },
        ),
        step(
          'You ask for the download. You do not say how to test it. Claude edits four files and answers: Done.',
          'This is the most common problem with an agent, so try to guess what is wrong here. An agent stops when the work looks finished, but that does not mean it is finished. You would not sign a reconciliation only because it looked tidy. Think about what Claude knew at this point, and what else it needed from you.',
          {
            figure: fig(
              'window',
              'terminal',
              'invoicer: claude',
              `> add a Download CSV button to the invoices page
~ Write server/lib/toCsv.ts
~ Write server/routes/export.ts
~ Edit web/src/pages/Invoices.tsx
~ Edit web/src/api.ts
Done. The invoices page now has a Download CSV button. {1}
# No test, typecheck or total was checked. {2}`,
              ['Claude sounds sure, but that proves nothing.', 'No check was run, so nothing passed or failed.'],
            ),
            predict: q(
              'Claude edited four files and says the download is done. It ran no checks. What is probably true about the work?',
              ['It may look right, but nothing has checked that it works', 'Claude had no test to run and no total to compare. So it could only judge how the work looks, and now you have to check it.'],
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
          'You already know the best check: a control total. The file and the page must add up to the same total, for the same filters. Ask for a test of that total that fails first, because the download is not built yet. Then Claude builds until the test passes, and shows you the commands with their output. If the totals are different, Claude finds the reason and fixes it before it says it is finished.',
          {
            figure: fig(
              'compare',
              'cards',
              'The same request, without and with a check',
              `bad: No check {1}
add a Download CSV button to the invoices page
! "Done" means it looks done
! You find the difference at month end
---
good: A check Claude can run {2}
add a Download CSV button to the invoices page.
write a failing test first: with the same filters, the
rows in the file must add up to the total on the page,
credit notes included. then make it pass. run npm test
and npm run typecheck and paste the output.
= It passes or it fails
= You can read the proof in seconds`,
              ['Claude stops when the work looks finished.', 'Claude keeps fixing until the totals match, and shows you the output.'],
            ),
          },
        ),
        null,
        step(
          'Every prompt creates a checkpoint, a saved point you can go back to. Press Escape twice on an empty prompt, or run /rewind. You can bring back the code, the conversation or both.',
          "With checkpoints, you can safely try a new idea. Try grouping the invoices by customer, and if nobody can find anything, go back to the prompt before. But files changed only by commands do not come back, so you still need git, which keeps the project's history. If you have corrected the same mistake twice, go back or clear, and write one better prompt. Do not write a third correction.",
          {
            figure: fig(
              'window',
              'terminal',
              'invoicer: /rewind',
              `> /rewind
? Rewind to: "group the invoices by customer" {1}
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
        'You have corrected Claude twice about how to count credit notes, and the total is still wrong. What should you do next?',
        ['Go back or clear, then write one better prompt with what you learned', 'The conversation already holds two failed tries. A third correction only adds to them. A new start usually works better, with one credit note as an example in the prompt.'],
        [
          ['Correct it a third time, and use stronger words', 'Stronger words rarely help. The failed tries stay in the conversation and keep confusing Claude.'],
          ['Add IMPORTANT in capital letters to the CLAUDE.md file', "Today's models follow normal sentences. With capital letters, they often use a rule where it does not fit. It also does not fix this mistake."],
          ['Switch to bypass permissions, so that it can try more things', 'This removes the safety checks. It does not solve the reason why the tries failed.'],
        ],
      ),
      again: q(
        'Your last prompt was "group the invoices by customer", and it made the page harder to use. Everything before it was good. What do you do?',
        ['Run /rewind and go back to the prompt before it', 'Every prompt creates a checkpoint. So you can remove the failed try and keep the good work.'],
        [
          ['Tell Claude clearly that it should not have done that', 'The failed try stays in the files and in the conversation. There it can confuse Claude the next time too.'],
          ['Run /clear, so that the last change goes away', '/clear starts a new conversation. The changed files stay exactly as they are.'],
          ['Delete the project folder and start again from the beginning', 'You would lose the good work too, and you do not need to. A checkpoint from before the bad prompt already exists.'],
        ],
      ),
    },

    /* ───────── Lesson 3 ───────── */
    {
      transcript: `Everything you write for Claude, in a prompt, in CLAUDE.md or in a skill, is a guideline. A guideline is a request. Claude usually follows it, but it may decide that it does not fit. Some rules must have no exceptions, such as never changing a closed month. For those you need a guarantee: a rule that Claude Code itself applies every time. It can be a permission rule, a hook, or a setting from your organisation.

Permission rules are in the file .claude/settings.json, in three lists: allow, ask and deny. Claude Code checks deny first, then ask, then allow. The first match counts. Deny rules work in every mode. A hook is a command of yours that Claude Code runs by itself at a fixed moment. For example, a Stop hook runs when Claude tries to finish. When a command ends, it gives a number called the exit code. If the hook ends with exit code 2, Claude goes back to work and sees your error message.

A subagent is a helper AI that does one part of the job and reports back. It has its own context window. Claude Code already has one called Explore, for large searches. You can make your own in .claude/agents, such as a reviewer that can only read. Subagents can work at the same time, and they give you an independent view. They are not smarter, and they cost tokens, the small pieces of text that usage is measured in.

A skill is a set of saved steps in a file called SKILL.md. Claude sees only its description, and reads the rest when a job needs it. You can also start it with its slash command. If a skill changes something outside your project, switch off automatic use.

MCP, the Model Context Protocol, is a shared way to connect AI apps to other tools and data. A server is a small program that gives Claude access to one system. Add one with claude mcp add, and check it with /mcp. Connect only servers you trust. Think carefully before you connect a system that can post entries or make payments.

Last, claude -p runs one job and then stops. Use it in scripts and in CI, a service that runs checks automatically. Nobody is there to answer, so decide everything before. List the tools with --allowedTools. Use --permission-mode dontAsk to refuse anything else. Limit the turns, the steps of the work, with --max-turns.`,
      steps: [
        step(
          'Your CLAUDE.md says: never edit a closed month. Claude follows this rule almost every time. But almost is not always.',
          'Claude reads what you write in a prompt, the memory file or a skill, a set of saved steps. It usually follows it, but it may decide that a guideline does not fit this case. For most of your preferences, that is useful. But a closed and reported month must not change without anybody knowing, even to correct a real mistake. Before the next step, decide how you would make sure of this rule.',
          {
            figure: fig(
              'window',
              'terminal',
              'invoicer: claude',
              `> the October total is 250.00 too high, fix it
~ Read data/closed/october.json
~ Edit data/closed/october.json {1}
# CLAUDE.md said: never edit data/closed/ {2}`,
              ['The total now looks right, but it is different from the total you reported.', 'The rule was there, but it was only a request. It could not stop the edit.'],
            ),
            predict: q(
              'The rule about closed months must work every time, with no exceptions. What makes sure of that?',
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
          'A guideline is like a policy, and a guarantee is like a control, such as a locked period. Use a guideline for most things, such as style and preferences, where an exception is sometimes right. Use a guarantee only when one exception does real harm, such as changing a closed month or reading payment keys. A hook is a command of yours that Claude Code runs by itself at a fixed moment. Use only a few of these rules, because somebody must keep each one up to date.',
          {
            figure: fig(
              'compare',
              'cards',
              'A policy or a control',
              `Guideline: Claude decides {1}
"Use formatAmount() for amounts"
"Keep the export simple"
Prompts, CLAUDE.md, skills
= Exceptions are possible
! Can be missed or lost
---
Guarantee: applied every time {2}
No edits to closed months
No reading of payment keys
Deny rules, hooks, your organisation's settings
= Claude cannot ignore it
! Use only a few`,
              ['For preferences, where an exception is sometimes right.', 'For rules that must have no exceptions.'],
            ),
          },
        ),
        step(
          'Permission rules and hooks are in the file .claude/settings.json. Share this file with the project, and everybody who works on the page has the same rules.',
          'Claude Code checks the rules in a fixed order: deny first, then ask, then allow, and the first match counts. Here the two checking commands run without asking, but git push, which sends your work out, asks first. Claude may not read the file with the passwords, and may not change the closed months. The hook runs the typecheck, which checks that the code fits together, every time Claude tries to finish. If the typecheck fails, a number called exit code two sends Claude back to work with the errors.',
          {
            code: `{
  "permissions": {
    "allow": ["Bash(npm test)", "Bash(npm run typecheck)"],
    "ask": ["Bash(git push *)"],
    "deny": [
      "Read(./.env)",
      "Edit(./data/closed/**)"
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
        null,
        null,
        step(
          'MCP connects Claude Code to other systems, such as a wiki or a task list. Add a server from your terminal, then check it with /mcp.',
          'The Model Context Protocol is a shared way to connect AI apps to other tools and data. A server is a small program that gives Claude access to one of these systems. A wiki with your finance manual is a good first one. Do not connect a system that can post entries or release payments, because a person should do that step. And connect only servers you trust, because the text they bring in can hide instructions from somebody else.',
          {
            figure: fig(
              'window',
              'terminal',
              'Terminal',
              `$ claude mcp add --transport http notion https://mcp.notion.com/mcp {1}
$ claude mcp add --transport http manual --scope project https://mcp.example.com/mcp {2}
$ claude mcp list
$ claude
> /mcp
# lists servers and their status; sign in to any that need it {3}`,
              ['A server on the internet. Only you can use it, in this project.', 'Project scope means your colleagues get the server too. It writes the file .mcp.json.', 'Read this list. Can anything here post entries or make payments?'],
            ),
          },
        ),
        null,
      ],
      check: q(
        'The invoices project keeps the keys for its bank connection in a file called .env. Claude must never read it. This rule must have no exceptions. Where do you put it?',
        [
          'In a deny rule in the project settings',
          "Claude Code applies deny rules itself, in every permission mode. A deny rule blocks Claude's file tools and the commands it knows, such as cat. But a script, or grep -r, can still reach the file. So for real secrets, also turn on the sandbox. It limits what commands can reach.",
        ],
        [
          ['In CLAUDE.md, as one clear line', 'CLAUDE.md is a guideline. Claude will almost always follow it, but almost is not enough for the keys to a bank connection.'],
          ['In a skill with a clear description', 'A skill is a set of steps that Claude chooses to read. It does not block anything.'],
          ['In the instructions of a reviewer subagent', 'These instructions are still a request to an AI, and they only work inside that one subagent.'],
        ],
      ),
      again: q(
        'Claude must never finish work on the invoices page while the typecheck fails. What makes sure of that?',
        ['A Stop hook in the settings that runs the typecheck', 'Claude Code runs the hook each time Claude tries to stop. Exit code 2 sends Claude back to work. There is one exception, so that it cannot go on for ever. After eight blocks in a row with no tool use in between, Claude Code ends the turn with a warning.'],
        [
          ['A line in CLAUDE.md that says: always run the typecheck', 'This is a good line to have, and Claude will usually follow it. But usually is not always.'],
          ['A skill that explains how to run the typecheck', 'A skill is a set of steps that Claude may read. It does not stop anything.'],
          ['A reminder at the end of each of your prompts', 'A reminder is still a request. And at month end you will forget to type it.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: workedFor('finance'),

  /* ───────── Guided practice: first in Claude Code itself, then written from scratch ───────── */
  practice: [
    taskFor('finance'),
    write(
      'Your team has a web page for expenses. The project has no CLAUDE.md. Write a short one (6 to 12 lines). This is what you know. The command npm test runs all the tests. The command npx vitest run with a file name runs just one file. The command npm run lint finds untidy code. The folder receipts/ holds the receipts that staff sent in, and nobody may change them. The tests need the practice database, and npm run testdb starts it. The page itself is in the folder web/.',
      `# CLAUDE.md
This is an expenses page for a finance team. Please write clean code and follow best practices.`,
      [
        ['Gives the exact command that runs all the tests', ['npm test', 'npm run test']],
        ['Says how to run just one test file, so that checks are fast', ['vitest']],
        ['Gives the command that finds untidy code', ['npm run lint', 'run lint']],
        ['Says that Claude must not touch the receipts folder', ['receipts']],
        ['Says what the tests need before they run', ['testdb', 'practice database', 'test database']],
      ],
      `# Commands
- All tests: npm test
- One test file: npx vitest run path/to/file.test.ts
- Find untidy code: npm run lint

# Off limits
- receipts/ holds the receipts staff have sent in: never edit or delete them

# Gotchas
- The tests need the practice database. Start it first with npm run testdb`,
      {
        hints: ['Start with the commands Claude needs to check its own work. Include the fast one, for just one file.', 'Then add what the code does not show: the folder Claude must not change, and what the tests need. You can leave out one of the facts.'],
        explain: 'A useful CLAUDE.md is short and exact. With the test and lint commands, Claude can prove its work. With the command for one file, each check is fast. Claude could not easily find out about the receipts and the practice database by itself. You can leave out that the page is in web/, because Claude sees it in seconds. A general line like "write clean code" changes nothing. Receipts are proof of real spending and must never change, so add a deny rule in the settings too.',
      },
    ),
  ],

  /* ───────── Scenario lab ───────── */
  scenario: {
    title: 'The import that keeps stopping',
    context:
      'Every night, 30 small programs read files from suppliers and banks into your finance system. Two or three stop each week because somebody changed the layout of a file, and the morning starts with repairs. Your manager wants Claude Code to run at night and mend any import that has stopped. A colleague has a draft: run claude with --dangerously-skip-permissions on the finance server, which also holds the keys for releasing payments, so the job never stalls waiting for approval. The CLAUDE.md in each project already says never touch payments and never change an amount.',
    decision: 'How do you set up the run?',
    figure: fig(
      'iso',
      'blocks',
      'The draft setup',
      `Finance server | holds payment keys | server | rust @1,1 {1}
Claude (bypass) | no approval checks | agent | teal @2,1 {2}
30 imports | every night | folder | slate @3,0
Payments | guarded by prose | lock | plum @3,2 {3}
Finance server -> Claude (bypass) : runs
Claude (bypass) -> 30 imports : edits, tests
Claude (bypass) -> Payments : could reach`,
      ['The keys sit on the same machine as the agent.', 'Bypass removes the checks that would stop a bad action.', 'Only a line in CLAUDE.md stands between the run and the payments.'],
    ),
    options: [
      ['Approve the draft: every CLAUDE.md already forbids payments and changed amounts', false, 'It works for three weeks. Then a supplier file has an amount with a stray letter in it, and Claude gets the import running again by reading that amount as zero. Nothing stops and nobody is told. The CLAUDE.md line was a guideline, and bypass mode had removed the checks that might have stopped it.'],
      ['Run claude -p for each import in a container without the payment keys, on sample files, with listed tools, dontAsk, deny rules, a turn cap, and pull requests a person approves; try three imports first', true, 'The trial shows that two imports have no test for the total, so you add one: rows and amounts in must equal rows and amounts out. From then on, the morning starts with a short list of proposed repairs, each with its test output attached. Nothing reaches the live system until a person approves it.'],
      ['Run it interactively in auto mode on your own laptop and leave it open overnight', false, 'Auto mode is a good default when you are there. At 2 a.m. it hits several blocked actions in a row, pauses and goes back to asking. In the morning nothing is mended, and your laptop sat signed in to the finance system all night.'],
      ['Drop the automation and keep mending the imports by hand', false, 'Safe, but every layout change still costs somebody a morning, and in month-end week that is when mistakes are made. The risk was in the setup, not in automating the task.'],
    ],
    debrief:
      'An unattended run needs what a person would otherwise supply: a definition of done, a check, hard limits on what it can touch, a stop condition and a human sign-off. Put the limits in configuration and environment (a container without the payment keys, pre-approved tools, dontAsk, deny rules, a turn cap), not in prose the model may weigh differently at 2 a.m. In finance, "it runs again" is not done: done means that what went in equals what came out. Start with a few imports, watch the first runs, then scale.',
  },

  /* ───────── Audio overview ───────── */
  overview: {
    title: 'Claude Code and the control total',
    lines: [
      ['A', "I have to say, Theo, I was nervous at first. I saw an AI agent change files on my computer. And that was the finance team's invoices page. Where should people start?"],
      ['B', 'With questions, not changes. Open Claude Code in the folder of that page. Ask what the code does, where the total comes from, and how the tests run. It reads the files by itself. You learn how the code works, and you see if the agent has understood it.'],
      ['A', 'And when it starts to change things, does it ask first?'],
      ['B', 'That depends on the mode. Most sessions in the terminal now start in auto mode. There, a second AI model checks each action and blocks the risky ones. If you want to approve everything yourself, press Shift Tab until you see manual. But you know what happens with a big pile of expense claims. After the tenth one, people sign without reading.'],
      ['A', 'So what makes the difference between a good session and a bad one?'],
      ['B', 'Mostly one thing: can the agent check its own work? If it has nothing to run, it stops when the work looks done. Imagine an agent that says all the tests passed, but it never ran a single one.'],
      ['A', 'I would not accept that for a reconciliation.'],
      ['B', 'Exactly. So use what you already know. Ask for a control total. The file must add up to the same total as the page. Ask Claude to write that as a test first. It fails, because nothing is built yet. Then Claude builds until it passes, and shows you the output. A summary only tells you something. The output proves it.'],
      ['A', 'I think of it like this. You give work to a new colleague who is very fast.'],
      ['B', 'Yes, and what do you give them? Handover notes. That is your project memory file. The exact test command. How amounts are stored. And that a credit note looks like a positive number until you read its type.'],
      ['A', 'And not a description of the whole ledger?'],
      ['B', 'No, they can look things up. Write only what Claude cannot find by looking. If the file gets too long, Claude follows each line less well.'],
      ['A', 'And what about the months that are already closed?'],
      ['B', 'You lock them. This is the important part. Everything in the memory file is like a policy. It is a request. Claude almost always follows it, but it may decide not to. Some rules can have no exceptions. Put those in a deny rule or a hook. Then Claude Code applies the rule every time, and the model cannot change that. You already know the difference between a policy and a control.'],
      ['A', 'What if it starts to do the wrong thing?'],
      ['B', 'Press Escape. Or press it twice, and go back to an earlier prompt, with the code and the conversation. And if you have corrected the same mistake twice, stop. Clear the session and write one better prompt.'],
      ['A', 'I liked the failing test in the worked example. The total was wrong by five hundred, and there was one credit note of two hundred and fifty.'],
      ['B', 'The difference is twice the amount, so the sign is wrong. Any accountant sees that in a second, and Claude needs you for that. But you do not change the expected total, and you do not add a plug. You fix the cause.'],
      ['A', 'And then every test passed, and there was still a problem.'],
      ['B', 'Right. You read the list of changes. You see that the customers type their own names. If a name starts with an equals sign, it runs as a formula when somebody opens the file. The totals were the same, so no check of the total could find this.'],
      ['A', 'One last question. Can it run at night when I am not there?'],
      ['B', "Yes, with claude dash p in a script. But then you decide everything before it starts. You list the tools it may use. You choose the don't ask mode. You limit the number of turns. You keep it away from the payment keys. And in the morning, a person approves the change."],
      ['A', 'So: explore, plan, give it a total to match, read what changed, and lock what is closed. That is the whole module.'],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'In a finance team, an agent worked on the invoices page. It also edited an invoice in a month that was already closed, and the reports no longer agreed. What makes sure that this cannot happen again?',
    ['A deny rule in the settings that blocks edits to closed months', 'Claude Code applies this rule in every mode, and the model cannot change that. It is a guarantee, not a request.'],
    [
      ['A line in the prompt: these are real figures, so please be careful', 'This is true, but it is only a request. The agent may still decide that editing the invoice is the right fix.'],
      ['A longer plan that describes the whole change in detail', 'A plan helps you agree how to do the job. It does not stop the agent from editing a file.'],
      ['A test that checks whether the totals on the page are right', 'This test is useful, because the totals were wrong too. But a test only tells you about a wrong total. It does not lock a file.'],
    ],
  ),
  own: write(
    'Think of one small finance tool or page at work, such as an export or an approvals list. Think of one change you would like. Write the first message you would give Claude Code. Say what should change, and give a check that passes or fails. Say what it must not touch. Ask for a plan first, and for proof at the end. Leave out client names and account numbers.',
    'The change:\nPass or fail:\nOff limits:\nFirst:\nAt the end:',
    [
      ['Says what should change', ['should', 'need', 'want', 'add ', 'make ', 'fix', 'show ', 'stop ', 'refuse', 'warn', 'remove', 'replace', 'sort', 'allow', 'create', 'update', 'build ', 'let ', 'flag']],
      ['Gives a check that passes or fails', ['test', 'typecheck', 'must match', 'matches', 'equal', 'same as', 'count', 'total', 'compare', 'agree', 'add up', 'screenshot', 'lint']],
      ['Says what Claude must not do or touch', ['do not', "don't", 'never', 'only ', 'without', 'leave ', 'ask me', 'ask before', 'must not', 'nothing else', 'no new']],
      ['Asks for a plan before any code', ['plan', 'no code yet', 'propose', 'before you change', 'before any code', 'before writing']],
      ['Asks for proof at the end', ['output', 'show me', 'paste', 'diff', 'evidence', 'list every', 'list what', 'before and after']],
    ],
    'The change: the approvals list should show how many days each invoice has been waiting.\nPass or fail: write a failing test first, with one invoice from today and one from ten days ago, then make it pass. The number of invoices on the list must be the same as before.\nOff limits: do not approve or change any invoice, and do not touch closed months.\nFirst: use plan mode and propose an approach. No code yet.\nAt the end: show me the test output and the diff.',
    { explain: 'With the check, Claude knows when the work is done. With the plan, you can correct it before any code is written. The last line asks for proof, not only a summary. If a limit must work every time, put it in a deny rule as well.' },
  ),
  ask: [
    answer('Can a tool built this way approve payments?', 'Keep that step with a person. Claude Code can help you build a page that lists what is waiting, checks amounts or finds duplicates. But when somebody approves a payment or posts an entry, they put their name to a decision. So the examples here stop before that step.', ['approve payments', 'approve payment', 'approve invoices', 'payments', 'pay suppliers', 'release payments', 'post entries', 'journal', 'journal entries', 'posting'], [3, 6]),
    answer('Can I use real invoices while I test?', 'It is better not to. Made-up customers and amounts are enough. Choose them so that the total is easy to check. For example, use a few invoices, one credit note, and one name with a comma in it. For anything real, use only a tool your company has approved for that kind of information.', ['real invoices', 'real data', 'client data', 'client information', 'customer data', 'client names', 'confidential', 'privacy', 'gdpr', 'account numbers', 'payroll', 'salaries'], [2, 3]),
    answer('How do I check the figures it produces?', 'Use a control total, written as a test. For the same filters, the file must add up to the total on the page, with credit notes included. Ask Claude to run it and paste the output. If the difference is twice an amount, look for a wrong sign.', ['check figures', 'check totals', 'check total', 'control total', 'totals', 'total wrong', 'figures', 'reconcile', 'reconciliation', 'numbers right', 'numbers wrong', 'difference amount'], [2, 5]),
    answer('What if the mistake is in a closed month?', "Then do not change the file, even if the total looks right afterwards. It would be different from what you reported. Tell the person who closed the month, and follow your company's own way of correcting it. Keep the deny rule in place.", ['closed month', 'closed months', 'closed period', 'previous month', 'last month', 'already reported', 'reopen'], [3, 1]),
    answer('What do I keep for an auditor?', 'This module cannot tell you what your auditors need, so ask them. But this way of working leaves useful records. Each change is a commit with a message. The pull request shows who reviewed the change and how it was tested. The diff shows every line.', ['auditor', 'auditors', 'audit', 'audit trail', 'records keep', 'evidence audit', 'compliance', 'internal control', 'controls'], [1, 7]),
  ],
})
