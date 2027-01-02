import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { taskFor, workedFor } from '../scenes/claude-code.mjs'

/* ───────── Claude Code, set in healthcare ─────────
   Laid over ../claude-code.mjs. Same steps, same kinds of task, right answer in the same place.
   What is being built is a clinic's own shift-swap page: a staff tool that holds no patient data.
   Nothing here makes, checks or advises on a clinical decision, every "clinic rule" is that
   clinic's own, and the rota shows shifts and made-up staff, never real people. */

export default edition({
  sector: 'health',
  summary: "Use Claude Code, Anthropic's AI agent for working on code, to look after a clinic's small staff tools. Examples are a rota, a stock list or a training record. You will explore the code, plan a real change and build it. You will also keep the work safe, with project memory, checks that Claude can run, and limits it cannot cross.",

  hook: hookFor('claude-code', 'health'),

  lessons: [
    /* ───────── Lesson 1 ───────── */
    {
      transcript: `Claude Code is an agent: an AI that can take steps by itself until the job is done. It works inside your project folder, in a loop with three parts. It looks: it reads files and searches the code. It acts: it edits files and runs commands. It checks the result, and uses it to choose the next step. You are part of the loop too. Press Escape at any time to stop it, then tell it what to do instead.

Claude Code runs in the terminal, the window where you type commands to the computer. You install it with one line. There is one line for macOS, Linux and WSL (Linux inside Windows), and another for Windows PowerShell. Then go to your project folder and run claude. The first time, you sign in. Start in the right folder, because Claude works on the files there. In a clinic, that is the folder with the page's code. It is not a shared drive with patient documents.

A project folder with the history of every change is called a repository. If the code is new to you, ask questions first. What does this do? Where is the swap page built? How do the tests run? A test is a small check that runs by itself and shows that something still works. Claude can read inside your project without asking you.

Changing things is different. The permission mode decides what Claude may do without asking you. Manual asks before file edits and most commands. Accept edits lets Claude edit files. Plan writes a plan and edits nothing. Auto lets normal work run. A second AI model, called the classifier, checks each action and blocks the risky ones. Most sessions in the terminal now start in auto. Bypass permissions skips the checks. Use it only in a container, a closed space that you can delete afterwards. Shift+Tab changes the mode. A deny rule blocks an action in every mode.

When Claude asks for permission, read the exact command before you answer. Before you accept any work, read the diff. It is the list of every line that was added or removed.`,
      steps: [
        null,
        step(
          'Claude Code runs in the terminal, the window where you type commands to the computer. Install it with one line. Then go to the folder of the page you look after, and run claude.',
          'You install it with one line of text, and there is a line for Mac, Linux and Windows. Then go to your project folder and type claude. Start in the right folder, because Claude can see and change the files in that folder. Choose the folder with the rota page in it, never a shared drive that also holds patient documents.',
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
$ cd ~/code/shift-swap {2}
$ claude
# first run: sign in through your browser {3}`,
              ["Before you install anything, ask the person who looks after the clinic's computers.", 'cd means "go to this folder". It holds the page, and no patient files.', 'Sign in with a Claude plan or a Console account.'],
            ),
          },
        ),
        step(
          'Start with questions, not changes. Claude finds and reads the files it needs. Then it explains the code in simple words.',
          'A project folder with the history of every change is called a repository, or repo. When the code is new, do as you would on a new ward: ask questions before you touch anything. Ask what the page does, where a swap is handled and how the tests run. A test is a small check that runs by itself and shows that something still works. From the answers you learn how the code works, and you see if Claude has understood it.',
          {
            figure: fig(
              'window',
              'terminal',
              'shift-swap: claude',
              `> what does this project do, and what happens when two people swap a shift?
~ Search "swap" in web/ and server/ {1}
~ Read package.json
~ Read web/src/pages/Swap.tsx
~ Read server/routes/swaps.ts
A shift-swap app. web/ is the page staff see; server/ {2}
is the part that receives and saves each swap.
Two people agree a swap and it is saved at once.
Nothing looks at the shifts before or after it.
npm test runs all the tests. {3}`,
              ['It finds the right files by itself.', 'A simple summary. You use this page every week, so you can check it.', 'Remember this command. You will need it later.'],
            ),
          },
        ),
        step(
          'Claude can read without asking. Before an edit, or a command that does more than read, it may stop and ask you. The permission mode decides how often it asks.',
          'Reading needs no permission, but changing things is different. In Manual mode, Claude waits for your answer before every file edit and before most commands. Imagine you asked for a night-shift test, and now Claude wants to run all tests with N P M test. Before you look at the next screen, decide what you think will happen.',
          {
            predict: q(
              'You are in Manual mode. Claude has written a test about night shifts. Now it wants to run npm test for the first time. This command runs all the tests. What happens next?',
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
          'You know what happens when an alarm sounds all day: people switch it off without looking. The same can happen with permission questions. So allow safe, repeated commands from now on, such as the tests, and look carefully at the others. Read the command every time before you answer. You can also say no, and then tell Claude in your next message what you want instead.',
          {
            figure: fig(
              'window',
              'terminal',
              'shift-swap: claude',
              `~ Write server/lib/rest.test.ts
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
          "Claude's summary tells you what it wanted to do. The diff tells you what it really did, just as the record tells you more than the handover. Start with the list of files, then read the changed lines, and ask Claude to explain what is unclear. Here, Claude changed a rota that staff already have. If something is wrong, press Escape early and say what you want, while it is still easy to fix.",
          {
            figure: fig(
              'window',
              'terminal',
              'shift-swap: /diff',
              `> /diff
web/src/pages/Swap.tsx         +6 -0 {1}
server/routes/swaps.ts         +12 -1
server/lib/rest.ts             +26 -0
rota/published/week-32.json    +2 -2 {2}
+ const rest = restBefore(person, newShift)
+ if (rest < 12) warnings.push(shortRest(person, rest))
# A published rota changed? You never asked for that. {3}`,
              ['Start with the list of files. Plus means lines added, minus means lines removed.', 'Two shifts changed in a rota that people already use to plan their week.', 'Stop here, and ask why before you do anything else.'],
            ),
          },
        ),
      ],
      check: q(
        'You want to be sure that Claude cannot edit a published rota. Which sentence about permission modes is true?',
        ['Deny rules still block actions in every mode, even in bypass', 'Claude Code itself applies the deny rules, so no mode can switch them off. A deny rule for the published rotas works in every mode.'],
        [
          ['In plan mode, Claude can edit files but cannot run commands', 'It is the other way round. In plan mode Claude reads and may run commands to explore, but it does not edit your files. It writes a plan.'],
          ['Auto mode never blocks anything, so it is the same as bypass', 'In auto mode, a second AI model blocks risky actions. Bypass skips those checks.'],
          ['In Manual mode, Claude cannot run any commands', 'In Manual mode, Claude can run any command that you approve. It asks first.'],
        ],
      ),
      again: q(
        'It is a busy afternoon. You want Claude to study the swap page and suggest how to do the job. It must not edit any file until you have time to look. Which permission mode is right?',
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

CLAUDE.md is project memory. It is a simple text file that Claude reads at the start of every session, which means every new conversation. Keep it short. Write the exact commands that show the work is correct. Add places where the code is confusing, and decisions that are not written in the project. One example is "the page warns, the nurse in charge decides". Leave out what Claude can see for itself. Use /init to write a first version and /memory to open the file.

The most common problem is an agent that says "done" when nothing has checked the work. So give Claude a check that passes or fails. It can be a test for the night shift that fails now and must pass at the end. Ask to see the command and its output.

The context window is how much text Claude can keep in mind at one time. Everything in the session goes into it. Use /clear between different jobs. In a long session, use /compact to make it shorter, and say what to keep. The command /context shows what fills the window.

Every prompt creates a checkpoint, a saved point you can go back to. Press Escape to stop Claude. To go back, press Escape twice on an empty prompt, or run /rewind. You can bring back the code, the conversation or both. Files changed only by commands do not come back. So keep using git, the tool that records the project's history.`,
      steps: [
        null,
        step(
          'In plan mode Claude explores and writes a plan. It does not edit your files until you approve. Start it with Shift+Tab or /plan.',
          'In plan mode, Claude reads files and runs commands to explore, then shows you a plan and waits. You have three choices: approve and let it work, approve but check each edit, or say what to change. Now read step two of this plan. It refuses the swap completely. Is that how your clinic works at six in the morning, when one person is off sick? You can find a problem like this in the plan, before any code is written.',
          {
            figure: fig(
              'window',
              'terminal',
              'shift-swap: plan mode',
              `> /plan warn when a swap leaves someone too little rest {1}
~ Read web/src/pages/Swap.tsx
~ Read server/routes/swaps.ts
Plan:
1. Add a helper that works out the hours between shifts
2. Refuse a swap that leaves less than 12 hours
3. Show a message on the page
4. Tests for the helper and for saving a swap
? Approve the plan: {2}
1. Yes, and use auto mode
2. Yes, manually approve edits
3. No, keep planning {3}`,
              ['Type /plan and then the job. Claude starts to plan it.', 'Claude edits nothing until you choose. But a command it runs while it plans can still change files.', 'Choose this to say: warn, do not refuse.'],
            ),
          },
        ),
        step(
          'CLAUDE.md is project memory. Claude reads this short file at the start of every session, which means every new conversation. Write only what Claude cannot see in the code.',
          'It is like a note for a new bank nurse: not the whole building, only what they cannot guess. Write down the commands that prove the work, such as the typecheck, which checks that the code fits together. Add what the clinic has decided. Add what often goes wrong, such as a night shift that ends on the next day. Claude reads every line of this file for every job, so keep it short.',
          {
            code: `# Commands
- Install: npm install
- All tests: npm test
- One test file: npx vitest run path/to/file.test.ts
- Typecheck: npm run typecheck

# Decisions this clinic has made
- At least 12 hours between shifts is our own rule
- The page warns; the nurse in charge decides. Never block a swap
- Tests use made-up staff: Nurse A, Nurse B

# Gotchas
- A night shift, 20:00 to 08:00, ends on the next day
- rota/published/ holds rotas staff already have: never edit it`,
          },
        ),
        step(
          'You ask for the rest warning. You do not say how to test it. Claude edits four files and answers: Done.',
          'This is the most common problem with an agent, so try to guess what is wrong here. An agent stops when the work looks finished, but that does not mean it is finished. Think about what Claude knew at this point, and what else it needed from you. Then think who would find the mistake, and at what time of night.',
          {
            figure: fig(
              'window',
              'terminal',
              'shift-swap: claude',
              `> warn when a swap leaves someone too little rest
~ Write server/lib/rest.ts
~ Edit server/routes/swaps.ts
~ Edit web/src/pages/Swap.tsx
~ Edit web/src/messages.ts
Done. The page now warns about short rest. {1}
# No test or typecheck was run. {2}`,
              ['Claude sounds sure, but that proves nothing.', 'No check was run, so nothing passed or failed.'],
            ),
            predict: q(
              'Claude says the page now warns about short rest. It ran no checks. What is probably true?',
              ['It may look right, but nothing has checked that it works', 'Claude had no test or other check to run. So it could only judge how the work looks. The first person to find a mistake would be a tired colleague.'],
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
          'The answer is to put a check in your request. Choose the most difficult shift, the night, and ask for a test that fails first, because nothing is built yet. Then Claude builds until the test passes, and shows you the commands with their output. Now, if something breaks, Claude reads the error and fixes it before it says it is finished.',
          {
            figure: fig(
              'compare',
              'cards',
              'The same request, without and with a check',
              `bad: No check {1}
warn when a swap leaves someone too little rest
! "Done" means it looks done
! The night team has to do the testing
---
good: A check Claude can run {2}
warn when a swap leaves less than 12 hours' rest.
write a failing test first: a night that ends at 08:00,
then a late that starts at 13:00 the same day, must warn.
then make it pass. run npm test and npm run typecheck
and paste the output when you finish.
= It passes or it fails
= You can read the proof in seconds`,
              ['Claude stops when the work looks finished.', 'Claude keeps fixing until the test passes, and shows you the output.'],
            ),
          },
        ),
        null,
        step(
          'Every prompt creates a checkpoint, a saved point you can go back to. Press Escape twice on an empty prompt, or run /rewind. You can bring back the code, the conversation or both.',
          "With checkpoints, you can safely try a new idea. Try coloured shifts on the page, and if the night team cannot read them, go back to the prompt before. But files changed only by commands do not come back, so you still need git, which keeps the project's history. If you have corrected the same mistake twice, go back or clear, and write one better prompt. Do not write a third correction.",
          {
            figure: fig(
              'window',
              'terminal',
              'shift-swap: /rewind',
              `> /rewind
? Rewind to: "show each kind of shift in its own colour" {1}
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
        'You have corrected Claude twice about how to count a night shift, and it is still wrong. What should you do next?',
        ['Go back or clear, then write one better prompt with what you learned', 'The conversation already holds two failed tries. A third correction only adds to them. A new start usually works better, with one night shift as an example in the prompt.'],
        [
          ['Correct it a third time, and use stronger words', 'Stronger words rarely help. The failed tries stay in the conversation and keep confusing Claude.'],
          ['Add IMPORTANT in capital letters to the CLAUDE.md file', "Today's models follow normal sentences. With capital letters, they often use a rule where it does not fit. It also does not fix this mistake."],
          ['Switch to bypass permissions, so that it can try more things', 'This removes the safety checks. It does not solve the reason why the tries failed.'],
        ],
      ),
      again: q(
        'Your last prompt was "show each kind of shift in its own colour". It made the rota page harder to read. Everything before it was good. What do you do?',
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
      transcript: `Everything you write for Claude, in a prompt, in CLAUDE.md or in a skill, is a guideline. A guideline is a request. Claude usually follows it, but it may decide that it does not fit. Some rules must have no exceptions, such as never changing a rota that staff already have. For those you need a guarantee: a rule that Claude Code itself applies every time. It can be a permission rule, a hook, or a setting from your organisation.

Permission rules are in the file .claude/settings.json, in three lists: allow, ask and deny. Claude Code checks deny first, then ask, then allow. The first match counts. Deny rules work in every mode. A hook is a command of yours that Claude Code runs by itself at a fixed moment. For example, a Stop hook runs when Claude tries to finish. When a command ends, it gives a number called the exit code. If the hook ends with exit code 2, Claude goes back to work and sees your error message.

A subagent is a helper AI that does one part of the job and reports back. It has its own context window. Claude Code already has one called Explore, for large searches. You can make your own in .claude/agents, such as a reviewer that can only read. Subagents can work at the same time, and they give you an independent view. They are not smarter, and they cost tokens, the small pieces of text that usage is measured in.

A skill is a set of saved steps in a file called SKILL.md. Claude sees only its description, and reads the rest when a job needs it. You can also start it with its slash command. If a skill changes something outside your project, switch off automatic use.

MCP, the Model Context Protocol, is a shared way to connect AI apps to other tools and data. A server is a small program that gives Claude access to one system. Add one with claude mcp add, and check it with /mcp. Connect only servers you trust. Connect nothing that holds patient information, unless your organisation has approved it for that.

Last, claude -p runs one job and then stops. Use it in scripts and in CI, a service that runs checks automatically. Nobody is there to answer, so decide everything before. List the tools with --allowedTools. Use --permission-mode dontAsk to refuse anything else. Limit the turns, the steps of the work, with --max-turns.`,
      steps: [
        step(
          'Your CLAUDE.md says: never edit a published rota. Claude follows this rule almost every time. But almost is not always.',
          'Claude reads what you write in a prompt, the memory file or a skill, a set of saved steps. It usually follows it, but it may decide that a guideline does not fit this case. For most of your preferences, that is useful. But people have already planned their week with this rota, so it must not change without anybody telling them. Before the next step, decide how you would make sure of this rule.',
          {
            figure: fig(
              'window',
              'terminal',
              'shift-swap: claude',
              `> Thursday shows nobody on the late shift, fix it
~ Read rota/published/week-32.json
~ Edit rota/published/week-32.json {1}
# CLAUDE.md said: never edit rota/published/ {2}`,
              ['It put a name in the empty shift. Nobody has told that person.', 'The rule was there, but it was only a request. It could not stop the edit.'],
            ),
            predict: q(
              'The rule about published rotas must work every time, with no exceptions. What makes sure of that?',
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
          'A guideline is like a sign on the medicine room, and a guarantee is like the lock on its door. Use the sign for most things, such as style and preferences, where an exception is sometimes right. Use the lock only when one exception does real harm, such as changing a published rota or reading leave notes. A hook is a command of yours that Claude Code runs by itself at a fixed moment. Use only a few of these rules, because somebody must keep each one up to date.',
          {
            figure: fig(
              'compare',
              'cards',
              'A sign or a lock',
              `Guideline: Claude decides {1}
"Use plain words in messages"
"Warn, never block a swap"
Prompts, CLAUDE.md, skills
= Exceptions are possible
! Can be missed or lost
---
Guarantee: applied every time {2}
No edits to published rotas
No reading of leave notes
Deny rules, hooks, your organisation's settings
= Claude cannot ignore it
! Use only a few`,
              ['For preferences, where an exception is sometimes right.', 'For rules that must have no exceptions.'],
            ),
          },
        ),
        step(
          'Permission rules and hooks are in the file .claude/settings.json. Share this file with the project, and everybody who looks after the page has the same rules.',
          'Claude Code checks the rules in this order: deny first, then ask, then allow, and the first match counts. The two checking commands run without asking, but git push, which sends your work out, asks first. Claude must not touch three things: the passwords, the notes on why staff are away, and published rotas. The hook runs the typecheck, which checks that the code fits together, every time Claude tries to finish. If the typecheck fails, a number called exit code two sends Claude back to work with the errors.',
          {
            code: `{
  "permissions": {
    "allow": ["Bash(npm test)", "Bash(npm run typecheck)"],
    "ask": ["Bash(git push *)"],
    "deny": [
      "Read(./.env)",
      "Read(./staff/leave-notes/**)",
      "Edit(./rota/published/**)"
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
          "The Model Context Protocol is a shared way to connect AI apps to other tools and data. A server is a small program that gives Claude access to one of these systems. A wiki with the clinic's staff handbook is a good first one. Connect only servers you trust, because the text they bring in can hide instructions from somebody else. And connect nothing that holds patient information, unless your organisation has approved it for exactly that.",
          {
            figure: fig(
              'window',
              'terminal',
              'Terminal',
              `$ claude mcp add --transport http notion https://mcp.notion.com/mcp {1}
$ claude mcp add --transport http handbook --scope project https://mcp.example.com/mcp {2}
$ claude mcp list
$ claude
> /mcp
# lists servers and their status; sign in to any that need it {3}`,
              ['A server on the internet. Only you can use it, in this project.', 'Project scope means your colleagues get the server too. It writes the file .mcp.json.', 'Read this list. Is there anything here that should not be connected?'],
            ),
          },
        ),
        null,
      ],
      check: q(
        'The project also has the folder staff/leave-notes/, which says why people are away. Claude must never read it. This rule must have no exceptions. Where do you put it?',
        [
          'In a deny rule in the project settings',
          "Claude Code applies deny rules itself, in every permission mode. A deny rule blocks Claude's file tools and the commands it knows, such as cat. But a script, or grep -r, can still reach the file. So for private information, also turn on the sandbox. It limits what commands can reach. It is even better to keep such notes out of the project.",
        ],
        [
          ['In CLAUDE.md, as one clear line', 'CLAUDE.md is a guideline. Claude will almost always follow it, but almost is not enough for private information about colleagues.'],
          ['In a skill with a clear description', 'A skill is a set of steps that Claude chooses to read. It does not block anything.'],
          ['In the instructions of a reviewer subagent', 'These instructions are still a request to an AI, and they only work inside that one subagent.'],
        ],
      ),
      again: q(
        'Claude must never finish work on the swap page while the typecheck fails. What makes sure of that?',
        ['A Stop hook in the settings that runs the typecheck', 'Claude Code runs the hook each time Claude tries to stop. Exit code 2 sends Claude back to work. There is one exception, so that it cannot go on for ever. After eight blocks in a row with no tool use in between, Claude Code ends the turn with a warning.'],
        [
          ['A line in CLAUDE.md that says: always run the typecheck', 'This is a good line to have, and Claude will usually follow it. But usually is not always.'],
          ['A skill that explains how to run the typecheck', 'A skill is a set of steps that Claude may read. It does not stop anything.'],
          ['A reminder at the end of each of your prompts', 'A reminder is still a request. And on a busy day you will forget to type it.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: workedFor('health'),

  /* ───────── Guided practice: first in Claude Code itself, then written from scratch ───────── */
  practice: [
    taskFor('health'),
    write(
      'The clinic has a web page for booking rooms. The project has no CLAUDE.md. Write a short one (6 to 12 lines). This is what you know. The command npm test runs all the tests. The command npx vitest run with a file name runs just one file. The command npm run lint finds untidy code. The folder cleaning/ holds the signed cleaning records, and nobody may change them. The tests need the practice database, and npm run testdb starts it. The page itself is in the folder web/.',
      `# CLAUDE.md
This is a room-booking page for a clinic. Please write clean code and follow best practices.`,
      [
        ['Gives the exact command that runs all the tests', ['npm test', 'npm run test']],
        ['Says how to run just one test file, so that checks are fast', ['vitest']],
        ['Gives the command that finds untidy code', ['npm run lint', 'run lint']],
        ['Says that Claude must not touch the cleaning records', ['cleaning']],
        ['Says what the tests need before they run', ['testdb', 'practice database', 'test database']],
      ],
      `# Commands
- All tests: npm test
- One test file: npx vitest run path/to/file.test.ts
- Find untidy code: npm run lint

# Off limits
- cleaning/ holds the signed cleaning records: never edit or delete them

# Gotchas
- The tests need the practice database. Start it first with npm run testdb`,
      {
        hints: ['Start with the commands Claude needs to check its own work. Include the fast one, for just one file.', 'Then add what the code does not show: the folder Claude must not change, and what the tests need. You can leave out one of the facts.'],
        explain: 'A useful CLAUDE.md is short and exact. With the test and lint commands, Claude can prove its work. With the command for one file, each check is fast. Claude could not easily find out about the signed records and the practice database by itself. You can leave out that the page is in web/, because Claude sees it in seconds. A general line like "write clean code" changes nothing. If the cleaning records must never change, add a deny rule in the settings too.',
      },
    ),
  ],

  /* ───────── Scenario lab ───────── */
  scenario: {
    title: 'The Sunday night run',
    context:
      'Your group of clinics runs 30 small staff pages, from rotas and room booking to stock and training records. None of them holds patient information. Each relies on ready-made pieces of other people\'s code, called dependencies, that need regular updates. Your manager wants Claude Code to update them every Sunday night and fix any tests that break. A colleague has a draft: run claude with --dangerously-skip-permissions on the shared office server, which is also connected to the drive with patient letters, so the job never stalls waiting for approval. Every CLAUDE.md already says never open the shared drive and never change the main copy directly.',
    decision: 'How do you set up the run?',
    figure: fig(
      'iso',
      'blocks',
      'The draft setup',
      `Office server | also reaches the drive | server | rust @1,1 {1}
Claude (bypass) | no approval checks | agent | teal @2,1 {2}
30 staff pages | Sunday night | folder | slate @3,0
Patient letters | guarded by prose | lock | plum @3,2 {3}
Office server -> Claude (bypass) : runs
Claude (bypass) -> 30 staff pages : edits, tests
Claude (bypass) -> Patient letters : could open`,
      ['The job needs none of what this machine can reach.', 'Bypass removes the checks that would stop a bad action.', 'Only a line in CLAUDE.md stands between the run and private letters.'],
    ),
    options: [
      ['Approve the draft: every CLAUDE.md already forbids the shared drive and changing the main copy', false, 'It works for three weeks. Then a test fails because a sample file is missing, and Claude goes looking for one on the drive. Real patient letters are now in an agent\'s session and its output. The CLAUDE.md line was a guideline, and bypass mode had removed the checks that would have stopped it.'],
      ['Run claude -p for each page in a container with no connection to the drive, with listed tools, dontAsk, deny rules, a turn cap, and pull requests a person approves; try three pages first', true, 'The trial shows that two pages need a setting nobody had written down, which you add to their CLAUDE.md. From then on, Monday starts with a short list of pull requests, each with its test output attached. The run cannot open a patient letter, because the drive is not there.'],
      ['Run it interactively in auto mode on your own laptop and leave it open overnight', false, 'Auto mode is a good default when you are there. At 2 a.m. it hits several blocked actions in a row, pauses and goes back to asking. On Monday 9 of 30 pages are done, and your laptop sat unlocked and signed in to everything all night.'],
      ['Drop the automation and keep updating the pages by hand', false, 'Safe, but the updates slip for weeks again, because the clinic always comes first, and security fixes land late. The risk was in the setup, not in automating the task.'],
    ],
    debrief:
      'An unattended run needs what a person would otherwise supply: a definition of done, a check, hard limits on what it can touch, a stop condition and a human sign-off. Put the limits in configuration and environment (a container that cannot reach patient information, pre-approved tools, dontAsk, deny rules, a turn cap), not in prose the model may weigh differently at 2 a.m. What it cannot reach, it cannot leak. Start with a few pages, watch the first runs, then scale.',
  },

  /* ───────── Audio overview ───────── */
  overview: {
    title: 'Claude Code and the shift-swap page',
    lines: [
      ['A', 'I have to say, Theo, I was nervous at first. I saw an AI agent change files on my computer. And I was only looking after a rota page. Where should people start?'],
      ['B', 'With questions, not changes. Open Claude Code in the folder of that page. Ask what the code does, what happens when two people swap a shift, and how the tests run. It reads the files by itself. You learn how the code works, and you see if the agent has understood it.'],
      ['A', 'And when it starts to change things, does it ask first?'],
      ['B', 'That depends on the mode. Most sessions in the terminal now start in auto mode. There, a second AI model checks each action and blocks the risky ones. If you want to approve everything yourself, press Shift Tab until you see manual. But you know what happens with an alarm that never stops. After ten questions, many people say yes without reading.'],
      ['A', 'So what makes the difference between a good session and a bad one?'],
      ['B', 'Mostly one thing: can the agent check its own work? If it has nothing to run, it stops when the work looks done. Imagine an agent that says all the tests passed, but it never ran a single one. And then the page does not open for the night team.'],
      ['A', 'That is bad. So you ask for tests.'],
      ['B', 'You ask for a failing test first. A test is a small check that says what should happen. Here, Monday night and then Tuesday late must give a warning. It fails, because nothing is built yet. Then Claude makes the change, and shows you the output. A summary only tells you something. The output proves it.'],
      ['A', 'I think of it like this. A very good new colleague is on their first shift with you.'],
      ['B', "Yes, and what do you give them? A short note with the things they could not guess. That is your project memory file. The exact test command. The clinic's own rule about rest. And that a night shift ends on the next day."],
      ['A', 'And not a plan of the whole building?'],
      ['B', 'No, they can find the rooms. Write only what Claude cannot find by looking. If the file gets too long, Claude follows each line less well.'],
      ['A', 'And what about the doors they must never open?'],
      ['B', 'You lock them. This is the important part. Everything in the memory file is like a sign on the door. It is a request. Claude almost always follows it, but it may decide not to. Some rules can have no exceptions, like never changing a published rota. Put those in a deny rule or a hook. Then Claude Code applies the rule every time, and the model cannot change that.'],
      ['A', 'What if it starts to do the wrong thing?'],
      ['B', 'Press Escape. Or press it twice, and go back to an earlier prompt, with the code and the conversation. And if you have corrected the same mistake twice, stop. Clear the session and write one better prompt.'],
      ['A', 'In the worked example, the tests passed and there was still a problem.'],
      ['B', 'Right, the rest warning. The night shift was counted correctly, and every test passed. But then you read the list of changes. You see that the page only checks the person who asked for the swap. There are two people in every swap. The colleague who said yes could have only five hours between shifts. No test found this, because nobody had written one for it.'],
      ['A', 'So what exactly is the job of the person?'],
      ['B', 'The parts that only you can do. You say what the clinic has decided. You agree the plan. You ask for the check. And you review the work, and think about real shifts. Also, the page only warns. The nurse in charge decides if a short rest is acceptable tonight.'],
      ['A', 'What about patient information? Should I worry?'],
      ['B', 'Keep it away from this work. Start in the folder of the staff tool, not on a shared drive. Use made-up people in tests. If a tool would ever touch patient information, your organisation must approve it for that first.'],
      ['A', 'So: explore, plan, give it a check, read what changed, and lock what must not change. That is the whole module.'],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'At a clinic, an agent worked on the shift-swap page. It also edited a rota that staff already had, and two people came in on the wrong day. What makes sure that this cannot happen again?',
    ['A deny rule in the settings that blocks edits to published rotas', 'Claude Code applies this rule in every mode, and the model cannot change that. It is a guarantee, not a request.'],
    [
      ['A line in the prompt: people use this rota, so please be careful', 'This is true, but it is only a request. The agent may still decide that editing the rota is the right fix.'],
      ['A longer plan that describes the whole change in detail', 'A plan helps you agree how to do the job. It does not stop the agent from editing a file.'],
      ['A test that checks whether the swap page opens properly', 'This test is useful, because the page also failed to open. But it would still pass while the agent changes a published rota.'],
    ],
  ),
  own: write(
    "Think of one small staff tool or page at work, such as a rota, a stock list or room booking. Think of one change you would like. Write the first message you would give Claude Code. Say what should change, and give a check that passes or fails. Say what it must not touch. Ask for a plan first, and for proof at the end. Leave out anything about a patient, and use no colleague's name.",
    'The change:\nPass or fail:\nOff limits:\nFirst:\nAt the end:',
    [
      ['Says what should change', ['should', 'need', 'want', 'add ', 'make ', 'fix', 'show ', 'stop ', 'refuse', 'warn', 'remove', 'replace', 'sort', 'allow', 'create', 'update', 'build ', 'let ']],
      ['Gives a check that passes or fails', ['test', 'typecheck', 'must match', 'matches', 'equal', 'same as', 'count', 'total', 'compare', 'screenshot', 'lint']],
      ['Says what Claude must not do or touch', ['do not', "don't", 'never', 'only ', 'without', 'leave ', 'ask me', 'ask before', 'must not', 'nothing else', 'no new']],
      ['Asks for a plan before any code', ['plan', 'no code yet', 'propose', 'before you change', 'before any code', 'before writing']],
      ['Asks for proof at the end', ['output', 'show me', 'paste', 'diff', 'evidence', 'list every', 'list what', 'before and after']],
    ],
    'The change: the stock page should show a warning when fewer than 5 boxes of gloves are left.\nPass or fail: write a failing test first, with 4 boxes and with 5, then make it pass. Run all the tests.\nOff limits: do not edit the real stock count, and do not order anything.\nFirst: use plan mode and propose an approach. No code yet.\nAt the end: show me the test output and the diff.',
    { explain: 'With the check, Claude knows when the work is done. The numbers 4 and 5 test the exact point where the warning starts. With the plan, you can correct it before any code is written. The last line asks for proof, not only a summary. If a limit must work every time, put it in a deny rule as well.' },
  ),
  ask: [
    answer('Can I use it on something that holds patient information?', 'Only if your organisation has approved it for exactly that. This module cannot tell you if it has. Ask the person responsible for privacy where you work. The examples here are staff tools with no patient data. For learning and testing, use made-up people.', ['patient information', 'patient data', 'patient details', 'patient records', 'patient names', 'patient system', 'privacy', 'confidential', 'hipaa', 'gdpr', 'personal data', 'medical records'], [1, 2]),
    answer('Can I build a tool that gives clinical advice?', 'That is outside this module, and nothing here says yes to it. The module is about small staff tools, such as rotas, stock and room booking. Software that supports decisions about care has its own rules and approvals. Those decisions stay with qualified people.', ['clinical advice', 'clinical decision', 'clinical decisions', 'clinical tool', 'diagnose', 'diagnoses', 'diagnoses patients', 'diagnose patients', 'diagnosis', 'treatment', 'dose', 'dosage', 'triage', 'medical advice', 'medical device', 'symptoms'], [1, 1]),
    answer('Can it make the rota for us?', 'Claude Code can help you build or change the page that shows the rota. It can add checks, such as enough rest between shifts. But the person in charge still decides who works when. That is why the page in this module warns and passes the swap on. It never decides.', ['make rota', 'write rota', 'plan rota', 'rota', 'roster', 'shifts', 'shift', 'swap', 'staffing'], [2, 3]),
    answer('Who should check a change before staff use it?', 'Two people, for two reasons. Somebody who can read the code reviews the pull request, the request to accept a change. Somebody who does the work, such as the nurse in charge, tries the page with made-up shifts. Tests prove only what they check. A person on the ward knows what nobody thought to test.', ['before staff', 'staff rely', 'review code', 'checks code', 'nurse charge', 'sign off', 'try page first'], [1, 7]),
    answer('Do I need permission from IT to use this?', 'Ask before you install anything on a work computer, and ask which AI tools are approved. Your organisation can also control the settings. For example, it can switch off a permission mode. Claude Code itself applies those settings every time.', ['need permission', 'permission install', 'it department', 'allowed work', 'approved tool', 'approved tools', 'work computer', 'install work'], [3, 2]),
  ],
})
