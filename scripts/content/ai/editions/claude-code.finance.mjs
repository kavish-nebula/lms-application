import { edition, step, wstep, q, order, gap, spot, sort, write, fig, answer } from '../../helpers.mjs'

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
  summary: 'Use Claude Code, Anthropic\'s agentic coding tool, to look after the small tools a finance team runs on, such as an invoices page, an expenses form or an approvals list: explore the code, plan and ship a real change, and keep the work safe with project memory, checks it can run and limits it cannot cross.',

  hook: {
    scenario: `It is Tuesday, and the finance team's invoices page is now yours. It is a small internal web page that lists every invoice and credit note, and the analyst who built it has moved on. Your finance manager writes: "Can we have a Download button that gives us the list as a spreadsheet file? Last month we retyped 214 lines by hand. Month end is Friday." You have never seen the code behind the page.

One colleague says, "Use Claude Code, it will be done in ten minutes." Another winces. Last month an agent "finished" a change to this page and reported that all its tests passed. The page then showed the wrong totals for a morning: the agent had never run them. It had also quietly edited an invoice in a month that was already closed, and somebody spent two days finding out why the reports no longer agreed.

You want the speed. You also have to put your name on the change.`,
    guess: q(
      'Before any teaching, a first guess. What most often separates a good Claude Code session from a bad one?',
      ['Whether the agent has a check it can run, such as tests', 'An agent stops when the work looks done. With something that passes or fails, like a total that must agree, it can find and fix its own mistakes before you see them.'],
      [
        ['How long and detailed the very first prompt is', 'Specific prompts help, but a long prompt with no way to check the result still ends with "looks done" rather than "is done".'],
        ['Whether you personally approve every single action', 'Approving everything feels safe, but like a pile of expense claims, after the tenth most people stop reading. Checks and hard rules do more than clicks.'],
        ['Which Claude model is selected for the session', 'The default model handles most coding well. A stronger model without a check still cannot prove its work.'],
      ],
    ),
    figure: fig(
      'iso',
      'blocks',
      'An agent with real reach into the invoices page',
      `You | task, limits, review | person | sand @0,1 {1}
Claude Code | agent in your terminal | agent | teal @1,1
Page code | reads and edits | folder | slate @2,0
Tests | do the totals agree? | test | green @2,1 {2}
Change to review | for a colleague | branch | plum @2,2
Closed months | already reported | lock | rust @3,0 {3}
You -> Claude Code : task and limits
Claude Code -> Page code : reads, edits
Claude Code -> Tests : runs checks
Claude Code -> Change to review : prepares
Page code -> Closed months : must not change`,
      ['You set the task and the limits, then judge what comes back.', 'A check it can run turns "looks done" into "is done".', 'A closed month needs a hard lock, not a polite request.'],
    ),
    say: 'Picture it. The invoices page is yours now, the code is unfamiliar, month end is Friday, and there is a tool that can read the whole project, change files and run commands for you. That is real power, and in finance a change that looks right and is slightly wrong is worse than no change at all. In this module you will learn to let the agent explore, agree a plan with it, give it a way to prove its work, and set limits it cannot cross.',
  },

  lessons: [
    /* ───────── Lesson 1 ───────── */
    {
      transcript: `Claude Code is an agentic coding tool. Unlike a chat window, it works inside your project: it reads files, searches the code, edits files and runs commands. It works in a loop of three phases, gather context, take action and verify results, and each result shapes its next move. You are part of the loop: press Escape at any time to stop it and redirect.

It runs in the terminal, the window where you type commands. Install it with the native installer (one line on macOS, Linux and WSL, and a PowerShell equivalent on Windows), then change into your project folder and run claude. You sign in on first use. Start in the right folder, because that folder is what Claude works on. That means the folder with the page's code, not the shared drive with payroll and contracts on it.

A project's folder, with the history of every change, is called a repository. In one you do not know, begin with questions: what does this do, where does the total on the page come from, how do the tests run. Tests are small programs that check the code does what it should. Reading inside your project needs no approval.

Changing things is different. The permission mode decides what Claude may do without asking. Manual asks before file edits and most commands. Accept edits lets file edits through. Plan researches and proposes without editing. Auto lets routine work run while a separate classifier model checks each action and blocks risky ones; most interactive terminal sessions now start in auto. Bypass permissions skips the checks and belongs only in a disposable container. Shift+Tab cycles the modes. Deny rules hold in every mode.

When a permission prompt appears, read the exact command before answering. Finally, read the diff, the list of every line that changed, before you accept any work.`,
      steps: [
        null,
        step(
          'It runs in the terminal, the window where you type commands. Install it with one line, then run claude inside the folder of the page you look after.',
          'On macOS, Linux or WSL, which is Linux inside Windows, the native installer is a single line, and on Windows there is a PowerShell version. Then move into the project folder and type claude. Be exact about that folder, because it is the workspace Claude can see and change. Choose the one with the invoices page in it, never the shared drive that also holds payroll.',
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
              ["Ask whoever looks after your company's computers before you install anything.", 'cd means "go to this folder". It holds the page, and no payroll files.', 'Sign in with a Claude plan or a Console account.'],
            ),
          },
        ),
        step(
          'Start with questions, not changes. Claude finds and reads the files it needs and explains the code in plain language.',
          'A project folder with its full history is called a repository, or repo. In one you do not know, start as you would with a spreadsheet you have inherited: find out where the numbers come from before you touch a cell. What does this page do, how is the total worked out, how do the tests run. Tests are small programs that check the code does what it should. The answer gives you a map, and a feel for whether the agent has understood.',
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
              ['It finds the relevant files itself.', 'A plain summary you can check against the page: does the total behave like that?', 'Note how the tests run: you will need this later.'],
            ),
          },
        ),
        step(
          'Reading is free. Before an edit or a command that is not read-only, Claude Code may stop and ask you. How often depends on the permission mode.',
          'Changing things is different from reading them. In Manual mode, every file edit and every command outside a short read-only list waits for your answer. Suppose you have asked Claude to add a test about credit notes and then run all the tests, which in this project is the command N P M test. Before you look at the next screen, decide what you expect to happen when it first wants to run it.',
          {
            predict: q(
              'You are in Manual mode. Claude has written a test about credit notes and now wants to run npm test, the command that runs all the tests, for the first time. What happens next?',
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
          'Treat this as you would an approval with your name on it: it only means something if you looked. So allow the safe, repetitive ones from now on, such as running the tests, and keep your attention for the rest. Read the command before you answer, every time. Saying no is not a dead end: tell Claude in your next message what you would like instead.',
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
              ['The exact command is shown. Read it before answering.', 'Saves a rule for this project, so test runs stop asking.', "Hands routine approvals to auto mode's classifier."],
            ),
          },
        ),
        null,
        step(
          'Before you accept any work, read the diff: the list of every line added or removed. The /diff command shows it, including Claude\'s edits.',
          'Claude\'s summary tells you what it meant to do. The diff tells you what it actually did, like an audit trail beside a covering email. Start with the list of files, then read the changed lines, and ask Claude to explain any you cannot follow. Here a file from a closed month was changed. If something has drifted, press Escape and redirect early, while the fix is still small.',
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
              ['Start with the list of files: plus is lines added, minus is lines removed.', 'One line altered in a month that has already been reported.', 'Stop and ask why before going any further.'],
            ),
          },
        ),
      ],
      check: q(
        'You want to be certain that Claude cannot edit a closed month. Which statement about permission modes is true?',
        ['Deny rules still block actions in every mode, even bypass', 'Deny rules are applied by Claude Code itself, so no mode can switch them off. A deny rule on the closed months holds whatever the mode.'],
        [
          ['Plan mode lets Claude edit files but not run commands', 'Plan mode is the other way round: Claude reads and may run commands to explore, but proposes edits instead of making them.'],
          ['Auto mode never blocks anything; it equals bypass', 'Auto mode has a classifier that blocks risky actions. Bypass skips those checks.'],
          ['Manual mode cannot run shell commands at all', 'Manual mode runs any command you approve. It asks first.'],
        ],
      ),
      again: q(
        'It is the last working day of the month. You want Claude to study the invoices page and suggest an approach, but not to edit any file until the books are closed. Which permission mode fits?',
        ['Plan mode, which researches and proposes without editing', 'Claude reads, explores and writes a proposal. The edits wait until you approve it.'],
        [
          ['Accept edits, because you can always undo them afterwards', 'Accept edits lets file changes through without asking, which is the opposite of what you want here.'],
          ['Auto mode, because its classifier will block every edit', 'The classifier blocks risky actions. Ordinary file edits go ahead.'],
          ['Bypass permissions, because nothing will interrupt you', 'Bypass skips the checks. It is the least suitable mode for a careful first look.'],
        ],
      ),
    },

    /* ───────── Lesson 2 ───────── */
    {
      transcript: `For anything bigger than a small fix, work in four moves: explore, plan, implement against a check, then commit, which means saving the change to the project's history. Exploring means Claude reads the relevant code before deciding anything. Planning means you see the approach while it is still cheap to change.

Plan mode makes this easy. Press Shift+Tab until the mode shows plan, or type /plan followed by the task. Claude explores, writes a plan and waits. You can approve it and let Claude work in auto mode, approve it and review each edit yourself, or keep planning and say what to change. Ctrl+G opens the plan in your text editor.

CLAUDE.md is project memory: a plain text file Claude reads at the start of every session. Keep it short. Include the exact commands that prove work is correct, places where the code misleads, and decisions that are not written anywhere in the project, such as how a credit note is stored. Leave out what Claude can see for itself. /init drafts a first version; /memory opens the file.

The most common failure is an agent that says done when nothing checked the work. Give it something that passes or fails. In finance you already have the best kind: a control total. The file must add up to the same figure as the page. Ask for the command and its output.

Everything in the session shares one context window. Use /clear between unrelated tasks, /compact with a focus in long ones, and /context to see what fills it.

Every prompt creates a checkpoint. Press Escape to stop a turn. Press Escape twice on an empty prompt, or run /rewind, to restore code, conversation or both. Changes made only by commands are not restored, so keep using git, the tool that records the project's history.`,
      steps: [
        null,
        step(
          'In plan mode Claude explores and writes a plan, but does not edit files with its tools until you approve. Enter it with Shift+Tab or /plan.',
          'CSV is a plain table file that any spreadsheet can open. In plan mode Claude reads files and runs commands to explore, then presents a plan and waits. You get three choices: approve and let it work in auto mode, approve but check each edit yourself, or keep planning and say what to change. Read this plan like a reviewer. It lists tests, but none of them compares a total. A plan is the cheapest place to notice.',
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
              ['/plan with a description starts planning on that task.', 'Claude edits nothing until you choose. A command it runs while planning can still change files.', 'Choose this to add: the file must agree with the page total.'],
            ),
          },
        ),
        step(
          'CLAUDE.md is project memory: a short file Claude reads at the start of every session. Write only what it cannot work out from the code.',
          'Think of it as handover notes for a new accountant: not a tour of the ledger, only what would trip them up. The exact commands that prove work is correct; the typecheck is an automatic check that the pieces of code fit together. How amounts are stored. That a credit note looks like a positive number. And what is closed. Every line takes a little attention on every task, so keep it short.',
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
          'You ask for the download and say nothing about how to test it. Claude edits four files and replies: Done.',
          'This is the most common way a session goes wrong, so predict it before you see it. An agent stops when the work looks finished, and looking finished is not the same as being finished. You would not sign a reconciliation because it looked tidy. Think about what Claude had to go on at this point, and what you would have wanted it to have.',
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
              ['A confident summary is not evidence.', 'Nothing that passes or fails has been run.'],
            ),
            predict: q(
              'Claude edited four files and says the download is done. It ran nothing. What is the most likely state of the work?',
              ['It may look right, but nothing has checked that it works', 'Without a test or a total to compare, the agent can only judge by appearance, so you become the check.'],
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
          'You already know the best check there is: a control total. The file and the page must add up to the same figure, for the same filters. Ask for a test of that which fails first, because the download does not exist yet. Then Claude builds until it passes, and shows you the commands with their output. When something breaks, it reads the difference and fixes it before telling you it is finished.',
          {
            figure: fig(
              'compare',
              'cards',
              'The same request, with and without a check',
              `bad: No way to check {1}
add a Download CSV button to the invoices page
! Done means it looks done
! You find the difference at month end
---
good: A check it can run {2}
add a Download CSV button to the invoices page.
write a failing test first: with the same filters, the
rows in the file must add up to the total on the page,
credit notes included. then make it pass. run npm test
and npm run typecheck and paste the output.
= Pass or fail, not opinion
= Evidence you can read in seconds`,
              ['Claude stops when the work looks finished.', 'It loops on real differences and shows its proof.'],
            ),
          },
        ),
        null,
        step(
          'Every prompt creates a checkpoint. Press Escape twice on an empty prompt, or run /rewind, to roll back code, conversation or both.',
          'Checkpoints make bold experiments cheap. Try grouping the invoices by customer, and if nobody can find anything any more, rewind to the prompt before. Two limits matter: files changed only by commands are not restored, and checkpoints do not replace git, the tool that records the project\'s history. And if you have corrected the same mistake twice, rewind or clear and write one better prompt rather than a third correction.',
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
              ['Pick the prompt you want to go back to.', 'Undo the file edits but keep what you learned in the chat.', 'Use git for anything a command changed.'],
            ),
          },
        ),
      ],
      check: q(
        'You have corrected Claude twice about how credit notes are counted, and the total is still wrong. What is the best next move?',
        ['Rewind or clear, then write one better prompt with what you learned', 'A third correction adds to a conversation that already holds two failed attempts. A fresh start, with one worked credit note in the prompt, usually works better.'],
        [
          ['Correct it a third time, in stronger and firmer words', 'Stronger wording rarely helps; the failed attempts stay in the conversation and keep pulling it off course.'],
          ['Add IMPORTANT in capitals to the CLAUDE.md file', 'Current models follow plain lines; shouting tends to make them over-apply a rule. It also does not fix this mistake.'],
          ['Switch to bypass permissions so it can try more things', 'That removes safety checks without addressing why the attempts failed.'],
        ],
      ),
      again: q(
        'Your last prompt, "group the invoices by customer", made the page harder to use. Everything before it was good. What do you do?',
        ['Run /rewind and go back to the prompt before it', 'Every prompt is a checkpoint, so you can drop the failed attempt and keep the good work.'],
        [
          ['Tell Claude firmly that it should not have done that', 'The failed attempt stays in the files and in the conversation, where it keeps pulling the next try off course.'],
          ['Run /clear, so that the last change disappears', '/clear starts a fresh conversation. The changed files stay exactly as they are.'],
          ['Delete the project folder and start from the beginning', 'That throws away the good work too, when an exact snapshot already exists.'],
        ],
      ),
    },

    /* ───────── Lesson 3 ───────── */
    {
      transcript: `Everything you write for the model, in a prompt, CLAUDE.md or a skill, is a guideline. Claude reads it and usually follows it, and it may decide a guideline does not apply. For most preferences that judgement is useful. For a rule with zero exceptions, such as never altering a closed month, use something Claude Code enforces itself: a permission rule, a hook, or a managed setting from your organisation.

Permission rules live in .claude/settings.json under allow, ask and deny. Claude Code checks deny first, then ask, then allow, and the first match wins. Deny rules hold in every permission mode. Hooks run your own commands at fixed points: before or after a tool call, when Claude tries to stop, when a session starts. A Stop hook that exits with code 2 sends Claude back to work with your error message.

Subagents are helpers with their own context window. The built-in Explore agent handles broad searches, and you can define your own in .claude/agents, for example a reviewer limited to read-only tools. They give you parallel work and a fresh pair of eyes, not a smarter answer, and they cost tokens.

Skills are saved procedures in SKILL.md files. Claude sees each skill's description and loads the full text only when a task needs it. You can run one yourself with its slash command, and switch off automatic use for anything with side effects.

MCP, the Model Context Protocol, connects Claude Code to other systems. Add a server with claude mcp add and check it with /mcp. Only connect servers you trust, and think twice before connecting anything that can post or pay.

Finally, claude -p runs one task and exits, for scripts and for CI, the service many teams use to run checks automatically. Decide everything up front: --allowedTools, --permission-mode dontAsk and --max-turns.`,
      steps: [
        step(
          'Your CLAUDE.md says closed months must never be edited. Claude follows that almost every time. Almost.',
          'Everything you write for the model, in a prompt, the memory file or a skill, is read and weighed. Claude usually follows it, and it is allowed to decide that a guideline does not apply here. For most preferences that judgement is a strength. But a month that has been closed and reported must not change quietly, even to put a real mistake right. Before the next step, decide how you would make this rule certain.',
          {
            figure: fig(
              'window',
              'terminal',
              'invoicer: claude',
              `> the October total is 250.00 too high, fix it
~ Read data/closed/october.json
~ Edit data/closed/october.json {1}
# CLAUDE.md said: never edit data/closed/ {2}`,
              ['The total now looks right, and no longer matches what was reported.', 'The rule was there. It was a request, not a lock.'],
            ),
            predict: q(
              'The rule about closed months must hold every time, with no exceptions. What makes it certain?',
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
          'You know this from your own controls: a policy asks people to do the right thing, and a locked period makes the wrong thing impossible. Use the left side for most things. Move a rule to the right only when one exception would really hurt, such as changing a closed month, reading the payment keys, or finishing while a check still fails. A hook is a command of yours that Claude Code runs at a fixed moment. Keep the set small, because someone has to maintain each one.',
          {
            figure: fig(
              'compare',
              'cards',
              'A policy or a control',
              `Guideline: Claude decides {1}
"Use formatAmount() for amounts"
"Keep the export simple"
Prompts, CLAUDE.md, skills
= Flexible, uses judgement
! Can be skipped or lost
---
Guarantee: Claude Code enforces {2}
No edits to closed months
No reading of payment keys
Deny rules, hooks, managed settings
= Enforced, not weighed
! Keep the set small`,
              ['For preferences that have sensible exceptions.', 'For rules with zero exceptions.'],
            ),
          },
        ),
        step(
          'Permission rules and hooks live in .claude/settings.json. Share the file with the project, and everyone who works on the page has the same limits.',
          'Rules are checked in a fixed order: deny first, then ask, then allow, and the first match wins. The two checking commands are pre-approved, and git push, which sends work off your machine, asks first. The file with the passwords and the closed months are off limits. The hook runs the typecheck whenever Claude tries to finish. Exit code two sends Claude back to work with the errors, so a failing check is not quietly left behind.',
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
          'The Model Context Protocol is an open standard for plugging tools and data into AI applications. The program that offers a system to Claude this way is called a server. A wiki with your finance manual is a sensible first one. A system that can post entries or release payments is not: keep that step with a person. And only connect servers you trust, because what they fetch can carry instructions written by someone else.',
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
              ['A remote server over HTTP, available to you in this project.', 'Project scope writes .mcp.json so your colleagues share it.', 'Look down this list: can anything here post or pay?'],
            ),
          },
        ),
        null,
      ],
      check: q(
        'The invoices project keeps its bank connection keys in a file called .env. Claude must never read it, with zero exceptions. Where does the rule belong?',
        [
          'In a deny rule in the project settings',
          "Claude Code applies deny rules itself, in every permission mode, whatever the model decides. It blocks Claude's file tools and shell commands it recognises, such as cat. A script or grep -r can still reach the file, so for real secrets also turn on the sandbox, which walls off what commands can reach.",
        ],
        [
          ['As a clear line in the CLAUDE.md file', 'CLAUDE.md is a guideline. Claude will almost always follow it, but almost is not enough for the keys to a bank connection.'],
          ['In a skill with a clear description', 'Skills are instructions Claude chooses to load. They do not block anything.'],
          ['In the system prompt of a reviewer subagent', 'A subagent prompt is still a request to a model, and it only applies inside that subagent.'],
        ],
      ),
      again: q(
        'Claude must never be able to finish work on the invoices page while the typecheck fails. What makes that certain?',
        ['A Stop hook in the settings that runs the typecheck', 'Claude Code runs the hook each time Claude tries to stop, and exit code 2 sends it back to work. The one exception is a safety valve: after eight blocks in a row with no tool use in between, Claude Code ends the turn with a warning.'],
        [
          ['A line in CLAUDE.md: always run the typecheck', 'A good line to have, and Claude will usually follow it. Usually is not certain.'],
          ['A skill that explains how to run the typecheck', 'A skill is a procedure Claude may load. It does not stop anything from happening.'],
          ['A reminder at the end of each of your prompts', 'A reminder is still a request, and at month end you will forget to type it.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: {
    problem:
      'The finance team needs a Download CSV button on its invoices page, invoicer. The file must respect the filters chosen on the page, agree with the total shown there, and open cleanly in a spreadsheet, whatever customers have typed as their names. Closed months must not change while you work on it. You have never seen the code. Take it from first question to a reviewed pull request with Claude Code.',
    steps: [
      wstep(
        'Give the session a memory first',
        'Before asking for anything, run /init and cut the draft down to a short CLAUDE.md: the commands for all tests, one test file and the typecheck, how amounts are stored, who may see the invoices, and the folder that is off limits. Add a deny rule for that folder in .claude/settings.json, because it must hold every time. Ten minutes here saves a correction in every future session, yours and your colleagues\'.',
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
* Every invoice address on the server uses requireSignIn {2}
* Amounts are stored in hundredths; use formatAmount()
* Tests use made-up customers and amounts
## Off limits
* data/closed/ holds closed months (also a deny rule) {3}`,
            ['Lets Claude check one file quickly while it works.', 'Nobody should be able to fetch the invoices without signing in.', 'A guideline here, backed by a guarantee in settings.'],
          ),
          say: 'We start with memory, not code. The init command drafts the file, and we cut it down to what Claude could not discover for itself: how to run a single test file, that invoices are only for people who have signed in, how amounts are stored, and the folder it must never touch. That last rule is also a deny rule, because a closed month cannot have exceptions.',
        },
      ),
      wstep(
        'Explore and plan before any code',
        'Use plan mode and ask Claude to read how the invoices page gets its list and its total, then propose an approach, with no code yet. It reads the page, the part of the server that sends the list (called a route) and the code for the filters, and proposes four steps. Reading a plan takes a minute; unpicking a wrong approach after 300 lines of code takes an afternoon in month-end week.',
        {
          think: q(
            'The memory file is in place. What should your first real prompt be?',
            ['Plan mode: read the invoices code and propose an approach', 'Exploring and planning first lets you correct the approach before any code exists.'],
            [
              ['Ask it to build the export and the button straight away', 'It might work, but you would be reviewing 300 lines instead of a four-step plan, and wrong assumptions are baked in.'],
              ["Paste last month's invoice list in so that it can see", 'Claude finds and reads the code itself. A real list adds customer names and amounts that the task does not need.'],
              ['Write the export yourself and ask Claude only for the button', 'You lose most of the speed, and Claude still has no plan for how the pieces fit.'],
            ],
          ),
          figure: fig(
            'window',
            'terminal',
            'invoicer: plan mode',
            `> /plan read how the invoices page gets its list and total, then propose a CSV export that keeps the current filters. no code yet {1}
~ Read web/src/pages/Invoices.tsx
~ Read server/routes/invoices.ts
~ Read server/lib/filters.ts
Plan:
1. An export route with requireSignIn and the same filters {2}
2. server/lib/toCsv.ts writes the rows, amounts as stored
3. A Download CSV button that passes the current filters
4. Tests: the helper and the export route
? Approve the plan:`,
            ['Explore first, and say clearly: no code yet.', 'The memory file is already paying off: sign-in and filters are reused.'],
          ),
          say: 'Plan mode keeps Claude reading and thinking instead of typing. The prompt names what to look at and says plainly, no code yet. Notice that the plan reuses the existing filters and asks people to sign in: the memory file is already paying off. Now read the plan the way you would review somebody\'s month-end file, line by line, and ask what the person opening it will see.',
        },
      ),
      wstep(
        'Correct the plan while it is still words',
        'Two things are wrong or missing. Step 2 writes amounts as they are stored, so 1,250.00 would arrive as 125000. And no test compares the file with the page, although that is the first thing you would do with it. You also know what makes it go wrong: credit notes, and customer names with commas in them. So you choose No, keep planning, and add these points, plus a request to write the tests first. Then approve with Yes, manually approve edits, so you can watch the first changes in this codebase.',
        {
          figure: fig(
            'window',
            'terminal',
            'invoicer: plan mode',
            `# You choose: No, keep planning {1}
> two changes. write amounts as 1250.00 using formatAmount(), no new libraries. and the file must add up to the total on the page for the same filters. write the tests first, with made-up data: three invoices, one credit note, and names with commas and double quotes {2}
Updated plan:
1. Tests first: toCsv.test.ts and export.test.ts, totals included
2. toCsv.ts: safe quoting, amounts via formatAmount()
3. Export route with requireSignIn and the page's filters
4. Download CSV button
# You choose: Yes, manually approve edits {3}`,
            ['Correcting the approach now costs one message.', 'A control total, and the cases only you know about.', 'Watch the first edits closely in a project that is new to you.'],
          ),
          say: 'This is the cheapest correction you will ever make. You know what a finance team does with a file like this: first of all, they check it against the total. Saying so before any code exists costs one message, and it gives Claude a finish line you both trust. And approving edits by hand at the start shows you how it behaves in this project.',
        },
      ),
      wstep(
        'Run the tests and fix the failure properly',
        'Claude writes the tests and runs them. Eleven fail, which is expected, because nothing is built yet: it proves they test something. It writes the helper and the route and runs everything again: one test still fails. The page says 48,120.00 and the file adds up to 48,620.00. You read that difference at once. It is 500.00, twice the made-up credit note of 250.00: the note was added instead of taken off. The page is right, so the code changes, not the test.',
        {
          think: q(
            'One test fails: the file is 500.00 higher than the page, and the test data has one credit note of 250.00. What do you tell Claude?',
            ['Write credit notes as negative in the helper and keep the test', 'The difference is twice the credit note, so its sign is wrong. The test found a real mistake, and the code should change to meet it.'],
            [
              ['Change the total the test expects, so that all the tests pass', 'That bakes the mistake into the test. Every file with a credit note in it would be wrong, and the tests would say it was right.'],
              ['Add an adjusting row of minus 500.00 at the end of the file', 'A plug makes this one total agree and hides the reason. The next file, with other credit notes, is wrong again.'],
              ['Skip that test for now and send the change for review', 'A skipped test is a known fault passed on deliberately, and the reviewer may not notice it.'],
            ],
          ),
          figure: fig(
            'window',
            'terminal',
            'invoicer: claude',
            `~ Write server/lib/toCsv.test.ts
~ Write server/routes/export.test.ts
$ npm test
! 11 failed, 25 passed: expected, nothing is built yet {1}
~ Write server/lib/toCsv.ts
~ Write server/routes/export.ts
~ Edit web/src/pages/Invoices.tsx
$ npm test
! FAIL export > file adds up to the page total {2}
!   expected: 48120.00
!   received: 48620.00
35 passed, 1 failed {3}`,
            ['Failing first: the tests define what done means.', 'A difference of 500.00: twice the credit note of 250.00.', 'Fix the code, never the expectation.'],
          ),
          say: 'Seeing the tests fail first is good news, because it proves they test something. After the building work one failure remains, and you can read it like any reconciling difference. Five hundred, with one credit note of two hundred and fifty. Twice the amount means the wrong sign. The tempting shortcuts are to change the expected total, or to add a plug. Do neither. Tell Claude to fix the helper, keep the test, and run everything again.',
        },
      ),
      wstep(
        'Read the diff for what the tests do not cover',
        'All 36 tests pass and the typecheck is clean. You run /diff anyway and go through every change. The files match the plan and no closed month was touched. Then one thing stops you: names are written exactly as customers typed them. A name that begins with an equals sign would run as a formula when a colleague opens the file in a spreadsheet. This is called CSV or formula injection. You ask Claude to put a single quote in front of any text field that starts with =, +, - or @, to leave the amount columns alone so credit notes stay negative numbers, to add a test, and to show the output.',
        {
          think: q(
            'All tests and the typecheck pass, and the totals agree. What do you do before committing?',
            ['Read the diff yourself, looking for what the tests miss', 'Passing tests prove only what the tests check. Your review covers what nobody thought to test.'],
            [
              ['Commit at once: the totals agree, so the change is correct', 'The total is a check on the amounts. It says nothing about the names, or about cases nobody wrote down.'],
              ['Ask Claude in the same session whether its code is good', 'It will usually say yes; it shares the assumptions it made while writing. A fresh reviewer, or you, sees more.'],
              ['Run all of the tests a second time to be quite sure', 'The same tests give the same answer. Repetition adds no new evidence.'],
            ],
          ),
          figure: fig(
            'window',
            'terminal',
            'invoicer: /diff',
            `> /diff
server/lib/toCsv.ts          +38
server/routes/export.ts      +21
web/src/pages/Invoices.tsx   +9 -1
+   return needsQuotes(value) ? quote(value) : value {1}
> customer names are typed by customers. a text field starting with = + - or @ runs as a formula in a spreadsheet. prefix those text fields with a single quote, leave amount columns alone so credit notes stay negative, add a test, then run npm test and npm run typecheck and show me the output {2}
~ Edit server/lib/toCsv.ts
~ Edit server/lib/toCsv.test.ts
$ npm test && npm run typecheck
= 37 passed. Typecheck clean. {3}`,
            ['Correct for commas and quotes, unsafe for formulas.', 'A precise instruction, including the exception for negative amounts.', 'Evidence, not a claim.'],
          ),
          say: 'Passing tests prove only what the tests check. The amounts agree, and the names are safe for commas and quotes. But names come straight from customers, and one that starts with an equals sign would run as a formula in your colleague\'s spreadsheet. Your instruction is precise, it leaves the amounts alone so credit notes stay negative, and it ends by asking for evidence.',
        },
      ),
      wstep(
        'Commit and open the pull request',
        'Ask Claude to create a branch (a separate copy of the work), commit with a message that explains why, and open a pull request that describes the change, the total check, the formula guard and how it was tested. Because your settings make git push ask first, you see exactly what leaves your machine. With the GitHub CLI signed in, Claude opens the pull request itself. GitHub is a website where teams keep and review code. A colleague still approves the merge, the moment the change joins the main copy: the person who made the change and the person who approves it stay two different people.',
        {
          figure: fig(
            'window',
            'terminal',
            'invoicer: claude',
            `> create a branch, commit with a clear message, push, and open a PR describing the change, the total check, the formula guard and the tests
$ git checkout -b feat/invoice-csv-export
$ git commit -m "Add CSV export to the invoices page"
? Bash command: git push -u origin feat/invoice-csv-export {1}
~ Open the pull request with gh pr create {2}
= Pull request #86 opened for review {3}`,
            ['Your ask rule makes sending the work a deliberate step.', 'With the GitHub CLI signed in, no extra setup is needed.', 'A second person still approves the merge.'],
          ),
          say: 'Committing is where your name goes on the work, so the message and the pull request should say what changed, why, and how it was checked. Because pushing is set to ask, you see exactly what is about to leave your machine. Claude opens the pull request with the GitHub command-line tool, and a colleague approves it. You would not approve your own payment run, and this is the same idea.',
        },
      ),
    ],
    yourTurn: 'Pick one small change to a finance tool your company lets you work on, or use a practice project with made-up figures. Run /init and trim the result to under 30 lines, use /plan before any code, ask for a failing test on a total first, and before you commit, read the diff and write down one thing the tests did not cover.',
  },

  /* ───────── Guided practice ───────── */
  practice: [
    q(
      'This morning one session handled the expense form, a slow supplier search and a new layout for the approvals list. Now you want to fix an unrelated mistake in the list of overdue invoices. What do you do first?',
      ['Run /clear, then describe the mistake in a fresh, specific prompt', 'A new task gets a clean context: it costs less per turn and Claude is not pulled toward three finished tasks.'],
      [
        ['Carry on: the window is large, so old tasks cost nothing', 'Every request sends the whole conversation, so old tasks cost tokens on every turn and can distract Claude.'],
        ['Run /compact with no focus and continue in this session', 'Compacting keeps a summary of all three old tasks. For unrelated work, a fresh start is cleaner and cheaper.'],
        ['Switch to bypass permissions so the fix goes faster', 'Speed is not the problem here. Bypass removes safety checks and does nothing about the cluttered context.'],
      ],
      {
        hints: ['Look at how much of the window the old conversation fills.', 'Which command starts a new conversation while keeping your project memory?'],
        figure: fig(
          'window',
          'terminal',
          'Context usage (simplified)',
          `> /context
Memory files        2%
Skills and tools    3%
Messages           61% {1}
Free space         34%
# expenses, suppliers and approvals are still in there {2}`,
          ["Most of the window is the morning's conversation.", 'None of it helps with overdue invoices.'],
        ),
      },
    ),
    order(
      'You want the expenses page to flag a claim that was entered twice. Put the moves of the session with Claude Code in a sensible order.',
      [
        'Ask how the expenses page works today',
        'Switch to plan mode and agree what counts as a duplicate',
        'Ask for failing tests, using made-up claims',
        'Let Claude build until the tests pass',
        'Read the diff for what the tests miss',
        'Commit and open a pull request for review',
      ],
      {
        hints: ['Nothing should be written before you understand the page and agree an approach.', 'Tests define done, so they come before the building; your review comes before the commit.'],
        explain: 'Explore, then plan, so a wrong idea of a duplicate is caught while it is still words. Tests come before the building so Claude has a finish line it can check, and made-up claims keep real ones out of it. Your own diff review comes after the tests pass, because green tests only prove what they check. The pull request is last, so a second person gets the final word.',
      },
    ),
    sort(
      'You are setting up Claude Code for the invoices page. Where does each instruction belong?',
      ['CLAUDE.md (a guideline)', 'Hook or deny rule (a guarantee)', 'Leave it out (Claude can see it)'],
      [
        ['Run one test file with npx vitest run <file>', 0],
        ['Never read .env, where the bank keys are', 1],
        ['A credit note is stored as a positive amount', 0],
        ['Block any edit to a closed month', 1],
        ['The page people see lives in web/', 2],
        ['Prefer formatAmount() when showing an amount', 0],
        ['Run the typecheck every time Claude tries to finish', 1],
        ['package.json lists the project\'s commands', 2],
      ],
      {
        hints: ['Ask of each line: could one exception cause real harm, or must it happen every single time?', 'Then ask: could Claude find this by reading the code, and would it look?'],
        explain: 'Commands, traps and preferences go in CLAUDE.md, where Claude can apply judgement. Rules with no exceptions, such as bank keys, closed months and the final check, go in deny rules or hooks that Claude Code enforces. Facts Claude reads in seconds, like where the page lives or the commands in package.json, only add noise.',
      },
    ),
    gap(
      'Complete the command for a job that tidies the expenses code every night with nobody there. It may read and edit files and run the lint check (an automatic check for untidy or risky code), must refuse anything else without asking, stops after 15 turns, and returns a result a program can read.',
      'claude [[-p|--print]] "fix the lint errors in expenses/" --allowedTools "Read,Edit,Bash(npm run lint)" --permission-mode [[dontAsk]] --max-turns [[15]] --output-format [[json]]',
      ['bypassPermissions', 'plan', 'yaml', '--headless', 'auto'],
      {
        hints: ['One flag makes Claude Code run once and exit instead of opening a session.', 'The mode that refuses anything not pre-approved is the one that never asks.'],
        explain: 'The -p flag (or --print) runs one task and exits. --permission-mode dontAsk refuses any call that would otherwise prompt, so only the tools listed in --allowedTools run. --max-turns 15 stops a run that goes in circles, and --output-format json gives the program one result object to read. Bypass permissions would allow everything not explicitly denied, which is the opposite of what an unattended job needs.',
      },
    ),
    spot(
      'Claude was asked to change the approvals list. Tap the line that should make you stop before accepting this work.',
      [
        '> ask for a second approver on invoices of 10,000.00 or more',
        '~ Read server/routes/approvals.ts',
        '~ Read shared/money.ts',
        '~ Write server/lib/second-approver.ts',
        '~ Edit server/routes/approvals.ts',
        'Done. Large invoices now need two approvers and all tests pass.',
      ],
      5,
      {
        hints: ['Compare what Claude says with what it actually did.', 'Look for a test command anywhere in the session.'],
        explain: 'Claude says all tests pass, but no test command was run in this session. That is a claim without evidence, about a control people will rely on. Ask it to run the tests and show the output, with one invoice of exactly 10,000.00 among them, and next time put the check in the prompt from the start.',
      },
    ),
    write(
      'Your team\'s expenses page has no CLAUDE.md. Write a short one (6 to 12 lines). What you know: npm test runs all the tests, and npx vitest run with a file name runs just one file. npm run lint finds untidy code. The folder receipts/ holds the receipts staff have sent in and must never be changed. The tests need the practice database, which npm run testdb starts. The page itself is in the folder web/.',
      `# CLAUDE.md
This is an expenses page for a finance team. Please write clean code and follow best practices.`,
      [
        ['Gives the exact command to run all the tests', ['npm test', 'npm run test']],
        ['Says how to run just one test file, so checks stay fast', ['vitest']],
        ['Gives the command that finds untidy code', ['npm run lint', 'run lint']],
        ['Marks the receipts folder as off limits', ['receipts']],
        ['Notes what the tests need before they run', ['testdb', 'practice database', 'test database']],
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
        hints: ['Start with the commands Claude needs to check its own work, including a fast way to run just one file.', 'Then add what the code cannot tell Claude: the folder it must not change and what the tests depend on. One of the facts you were given can be left out.'],
        explain: 'A useful CLAUDE.md is short and concrete. The test and lint commands let Claude prove its work, and the single-file command keeps that loop fast. The receipts and the practice database are things Claude could not reliably work out alone. That the page is in web/ can be left out: Claude sees it in seconds. Vague advice like "write clean code" changes nothing. Receipts are evidence, so back that line with a deny rule in settings.',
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
      ['A', "I'll be honest, Theo. The first time I watched an agent change files on my computer, mostly I felt nervous. And that was the finance team's invoices page. Where do people actually start?"],
      ['B', "With questions, not changes. Open Claude Code in the folder of that page and ask what the code does, where the total comes from, how the tests run. It reads the files itself. You get a map, and a feel for whether it understood."],
      ['A', 'And when it starts changing things, does it ask first?'],
      ['B', "Depends on the mode. Most terminal sessions now start in auto mode, where a separate model checks each action and blocks the risky ones. If you'd rather approve everything, Shift Tab gets you to manual. But you know how it goes with a stack of expense claims. After the tenth, people sign without reading."],
      ['A', 'So what really separates a good session from a bad one?'],
      ['B', "Mostly one thing. Whether it can check its own work. With nothing to run, it stops when the work looks done. Picture an agent telling you all the tests passed, in a session where it never ran a single one."],
      ['A', "I wouldn't accept that on a reconciliation."],
      ['B', "Exactly. So use what you know. Ask for a control total. The file has to add up to the same figure as the page. Get Claude to write that as a test first, watch it fail, then build until it passes, and paste the output back. A summary is a claim. Output is evidence."],
      ['A', "It's like handing work to a very fast new colleague."],
      ['B', "I like that. And what do you give them? Handover notes. That's your project memory file. The exact test command, how amounts are stored, and that a credit note looks like a positive number until you read its type."],
      ['A', 'Not a tour of the whole ledger?'],
      ['B', "No, they can look things up. Write only what they can't find by looking. The longer that file gets, the less each line gets followed."],
      ['A', 'And the months that are already closed?'],
      ['B', "Lock them. That's the big shift. Anything in the memory file is a policy. Claude follows it almost always, but it's allowed to judge. If a rule can't have exceptions, it goes in a deny rule or a hook, and Claude Code enforces it whatever the model decides. Policy and control, you already know the difference."],
      ['A', 'What about when it heads off in the wrong direction?'],
      ['B', "Press Escape. Or press it twice and rewind to an earlier prompt, code and conversation both. And if you've corrected the same thing twice, stop. Clear the session and write one better prompt."],
      ['A', 'I liked the failing test in the worked example. Out by five hundred, with one credit note of two hundred and fifty.'],
      ['B', "Twice the amount, so the sign's wrong. Any accountant sees that in a second, and that's the point. You bring the eye. And you don't change the expected figure, and you don't add a plug. You fix the cause."],
      ['A', 'And then everything was green, and there was still a problem.'],
      ['B', "Right. Reading the list of changes, you notice customer names come straight from customers. A name starting with an equals sign runs as a formula when somebody opens the file. The totals agreed perfectly, and no total would ever have caught it."],
      ['A', 'Last one. Can it run at night without me?'],
      ['B', "Yes, with claude dash p in a script. But then you decide everything up front: which tools it may use, the don't ask mode, a cap on turns, nowhere near the payment keys, and a person approving the change in the morning."],
      ['A', "So: explore, plan, give it a total to hit, read what changed, and lock what's closed. That's the whole module in one breath."],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'In a finance team, an agent working on the invoices page also edited an invoice in a month that was already closed, and the reports no longer agreed. What would make sure that it cannot happen again?',
    ['A deny rule in the settings that blocks edits to closed months', 'Claude Code enforces it in every mode, whatever the model decides. That is a guarantee, not a request.'],
    [
      ['A line in the prompt: these are real figures, so be careful', 'True, but it is a request. The agent may still decide that editing the invoice is the sensible fix.'],
      ['A longer plan that describes the whole change in detail', 'A plan helps you agree the approach. It does not stop a file from being edited.'],
      ['A test that checks whether the totals on the page are right', 'Worth having, because that failed too. But a test reports a wrong figure. It does not lock a file.'],
    ],
  ),
  own: write(
    'Think of one small finance tool or page at work, such as an export, an expenses form or an approvals list, and one change you would like. Write the first message you would give Claude Code: the change, a check that passes or fails, what is off limits, and a request for a plan and for evidence. Leave out client names and account numbers.',
    'The change:\nPass or fail:\nOff limits:\nFirst:\nAt the end:',
    [
      ['Says what should change', ['should', 'need', 'want', 'add ', 'make ', 'fix', 'show ', 'stop ', 'refuse', 'warn', 'remove', 'replace', 'sort', 'allow', 'create', 'update', 'build ', 'let ', 'flag']],
      ['Gives a check that passes or fails', ['test', 'typecheck', 'must match', 'matches', 'equal', 'same as', 'count', 'total', 'compare', 'agree', 'add up', 'screenshot', 'lint']],
      ['Rules something out', ['do not', "don't", 'never', 'only ', 'without', 'leave ', 'ask me', 'ask before', 'must not', 'nothing else', 'no new']],
      ['Asks for a plan before any code', ['plan', 'no code yet', 'propose', 'before you change', 'before any code', 'before writing']],
      ['Asks for evidence at the end', ['output', 'show me', 'paste', 'diff', 'evidence', 'list every', 'list what', 'before and after']],
    ],
    'The change: the approvals list should show how many days each invoice has been waiting.\nPass or fail: write a failing test first, with one invoice from today and one from ten days ago, then make it pass. The number of invoices on the list must be the same as before.\nOff limits: do not approve or change any invoice, and do not touch closed months.\nFirst: use plan mode and propose an approach. No code yet.\nAt the end: show me the test output and the diff.',
    { explain: 'The check gives Claude a finish line, the plan lets you correct it cheaply, and the last line asks for proof instead of a summary. If the limit must hold every single time, put it in a deny rule as well.' },
  ),
  ask: [
    answer('Can a tool built this way approve payments?', 'Keep that step with a person. Claude Code can help you build a page that lists what is waiting, checks amounts or flags duplicates. Approving a payment or posting an entry is a decision somebody puts their name to, so the examples here stop before it.', ['approve payments', 'approve payment', 'approve invoices', 'payments', 'pay suppliers', 'release payments', 'post entries', 'journal', 'journal entries', 'posting'], [3, 6]),
    answer('Can I use real invoices while I test?', 'Better not. Made-up customers and amounts are enough, and you can choose them so that the total is easy to check: a few invoices, one credit note, one awkward name. For anything real, use only a tool your company has approved for that kind of information.', ['real invoices', 'real data', 'client data', 'client information', 'customer data', 'client names', 'confidential', 'privacy', 'gdpr', 'account numbers', 'payroll', 'salaries'], [2, 3]),
    answer('How do I check the figures it produces?', 'With a control total, written as a test. For the same filters, the file must add up to the figure on the page, credit notes included. Ask Claude to run it and paste the output. If the difference is twice an amount, look for a wrong sign.', ['check figures', 'check totals', 'check total', 'control total', 'totals', 'total wrong', 'figures', 'reconcile', 'reconciliation', 'numbers right', 'numbers wrong', 'difference amount'], [2, 5]),
    answer('What if the mistake is in a closed month?', 'Then changing the file is not the fix, even if the figure looks right afterwards, because it no longer matches what was reported. Tell the person who closed the month and follow your company\'s own way of correcting it. Keep the deny rule in place.', ['closed month', 'closed months', 'closed period', 'previous month', 'last month', 'already reported', 'reopen'], [3, 1]),
    answer('What do I keep for an auditor?', 'This module cannot tell you what your auditors need, so ask them. What this way of working leaves behind is useful, though: each change is a commit with a message, the pull request shows who reviewed it and how it was tested, and the diff shows every line.', ['auditor', 'auditors', 'audit', 'audit trail', 'records keep', 'evidence audit', 'compliance', 'internal control', 'controls'], [1, 7]),
  ],
})
