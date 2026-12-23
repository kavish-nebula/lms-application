import { edition, step, wstep, q, order, gap, spot, sort, write, fig, answer } from '../../helpers.mjs'

/* ───────── Claude Code, set in healthcare ─────────
   Laid over ../claude-code.mjs. Same steps, same kinds of task, right answer in the same place.
   What is being built is a clinic's own shift-swap page: a staff tool that holds no patient data.
   Nothing here makes, checks or advises on a clinical decision, every "clinic rule" is that
   clinic's own, and the rota shows shifts and made-up staff, never real people. */

export default edition({
  sector: 'health',
  summary: 'Use Claude Code, Anthropic\'s agentic coding tool, to look after the small staff tools a clinic runs on, such as a rota, a stock list or a training record: explore the code, plan and ship a real change, and keep the work safe with project memory, checks it can run and limits it cannot cross.',

  hook: {
    scenario: `It is Tuesday, and the clinic's shift-swap page is now yours. It is a small web page where staff at the clinic and its overnight ward trade shifts, and the colleague who built it has left. The nurse in charge writes: "Someone swapped from a night straight into a late yesterday, and nobody noticed until they turned up exhausted. Can the page warn us when a swap leaves too little rest? The next rota goes out on Friday." You have never seen the code behind it.

One colleague says, "Use Claude Code, it will be done in ten minutes." Another winces. Last month an agent "finished" a change to this page and reported that all its tests passed. The page then would not open for the whole night team: the agent had never run them. It had also quietly edited a rota that was already published, and two people came in on the wrong day.

You want the speed. You also have to put your name on the change.`,
    guess: q(
      'Before any teaching, a first guess. What most often separates a good Claude Code session from a bad one?',
      ['Whether the agent has a check it can run, such as tests', 'An agent stops when the work looks done. With something that passes or fails, it can find and fix its own mistakes before your colleagues meet them on shift.'],
      [
        ['How long and detailed the very first prompt is', 'Specific prompts help, but a long prompt with no way to check the result still ends with "looks done" rather than "is done".'],
        ['Whether you personally approve every single action', 'Approving everything feels safe, but after the tenth prompt most people stop reading, like an alarm that never stops. Checks and hard rules do more than clicks.'],
        ['Which Claude model is selected for the session', 'The default model handles most coding well. A stronger model without a check still cannot prove its work.'],
      ],
    ),
    figure: fig(
      'iso',
      'blocks',
      'An agent with real reach into the rota page',
      `You | task, limits, review | person | sand @0,1 {1}
Claude Code | agent in your terminal | agent | teal @1,1
Page code | reads and edits | folder | slate @2,0
Tests | pass or fail | test | green @2,1 {2}
Change to review | for a colleague | branch | plum @2,2
Published rotas | staff rely on them | lock | rust @3,0 {3}
You -> Claude Code : task and limits
Claude Code -> Page code : reads, edits
Claude Code -> Tests : runs checks
Claude Code -> Change to review : prepares
Page code -> Published rotas : must not change`,
      ['You set the task and the limits, then judge what comes back.', 'A check it can run turns "looks done" into "is done".', 'A rota people have planned around needs a hard lock, not a polite request.'],
    ),
    say: 'Picture it. The swap page is yours now, the code is unfamiliar, the rota goes out on Friday, and there is a tool that can read the whole project, change files and run commands for you. That is real power, and on a rota a small mistake means nobody on shift, or somebody too tired to be there. In this module you will learn to let the agent explore, agree a plan with it, give it a way to prove its work, and set limits it cannot cross.',
  },

  lessons: [
    /* ───────── Lesson 1 ───────── */
    {
      transcript: `Claude Code is an agentic coding tool. Unlike a chat window, it works inside your project: it reads files, searches the code, edits files and runs commands. It works in a loop of three phases, gather context, take action and verify results, and each result shapes its next move. You are part of the loop: press Escape at any time to stop it and redirect.

It runs in the terminal, the window where you type commands. Install it with the native installer (one line on macOS, Linux and WSL, and a PowerShell equivalent on Windows), then change into your project folder and run claude. You sign in on first use. Start in the right folder, because that folder is what Claude works on. In a clinic that means the folder with the page's code, not a shared drive where patient documents live.

A project's folder, with the history of every change, is called a repository. In one you do not know, begin with questions: what does this do, where is the swap page built, how do the tests run. Tests are small programs that check the code does what it should. Reading inside your project needs no approval.

Changing things is different. The permission mode decides what Claude may do without asking. Manual asks before file edits and most commands. Accept edits lets file edits through. Plan researches and proposes without editing. Auto lets routine work run while a separate classifier model checks each action and blocks risky ones; most interactive terminal sessions now start in auto. Bypass permissions skips the checks and belongs only in a disposable container. Shift+Tab cycles the modes. Deny rules hold in every mode.

When a permission prompt appears, read the exact command before answering. Finally, read the diff, the list of every line that changed, before you accept any work.`,
      steps: [
        null,
        step(
          'It runs in the terminal, the window where you type commands. Install it with one line, then run claude inside the folder of the page you look after.',
          'On macOS, Linux or WSL, which is Linux inside Windows, the native installer is a single line, and on Windows there is a PowerShell version. Then move into the project folder and type claude. Be exact about that folder, because it is the workspace Claude can see and change. Choose the one with the rota page in it, never a shared drive that also holds patient documents.',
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
              ['Ask whoever looks after the clinic\'s computers before you install anything.', 'cd means "go to this folder". It holds the page, and no patient files.', 'Sign in with a Claude plan or a Console account.'],
            ),
          },
        ),
        step(
          'Start with questions, not changes. Claude finds and reads the files it needs and explains the code in plain language.',
          'A project folder with its full history is called a repository, or repo. In one you do not know, start as you would on a new ward: ask how things work here before you touch anything. What does this page do, where is a swap handled, how do the tests run. Tests are small programs that check the code does what it should. The answer gives you a map, and a feel for whether the agent has understood.',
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
              ['It finds the relevant files itself.', 'A plain summary you can check against the page you use every week.', 'Note how the tests run: you will need this later.'],
            ),
          },
        ),
        step(
          'Reading is free. Before an edit or a command that is not read-only, Claude Code may stop and ask you. How often depends on the permission mode.',
          'Changing things is different from reading them. In Manual mode, every file edit and every command outside a short read-only list waits for your answer. Suppose you have asked Claude to add a test about night shifts and then run all the tests, which in this project is the command N P M test. Before you look at the next screen, decide what you expect to happen when it first wants to run it.',
          {
            predict: q(
              'You are in Manual mode. Claude has written a test about night shifts and now wants to run npm test, the command that runs all the tests, for the first time. What happens next?',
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
          'You know what happens to an alarm that sounds all day: people silence it without looking. Permission prompts are the same. So allow the safe, repetitive ones from now on, such as running the tests, and keep your attention for the rest. Read the command before you answer, every time. Saying no is not a dead end: tell Claude in your next message what you would like instead.',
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
              ['The exact command is shown. Read it before answering.', 'Saves a rule for this project, so test runs stop asking.', "Hands routine approvals to auto mode's classifier."],
            ),
          },
        ),
        null,
        step(
          'Before you accept any work, read the diff: the list of every line added or removed. The /diff command shows it, including Claude\'s edits.',
          'Claude\'s summary tells you what it meant to do. The diff tells you what it actually did, rather like the difference between a handover and the record itself. Start with the list of files, then read the changed lines, and ask Claude to explain any you cannot follow. Here a rota that staff already have was changed. If something has drifted, press Escape and redirect early, while the fix is still small.',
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
              ['Start with the list of files: plus is lines added, minus is lines removed.', 'Two shifts altered in a rota people have already planned around.', 'Stop and ask why before going any further.'],
            ),
          },
        ),
      ],
      check: q(
        'You want to be certain that Claude cannot edit a published rota. Which statement about permission modes is true?',
        ['Deny rules still block actions in every mode, even bypass', 'Deny rules are applied by Claude Code itself, so no mode can switch them off. A deny rule on the published rotas holds whatever the mode.'],
        [
          ['Plan mode lets Claude edit files but not run commands', 'Plan mode is the other way round: Claude reads and may run commands to explore, but proposes edits instead of making them.'],
          ['Auto mode never blocks anything; it equals bypass', 'Auto mode has a classifier that blocks risky actions. Bypass skips those checks.'],
          ['Manual mode cannot run shell commands at all', 'Manual mode runs any command you approve. It asks first.'],
        ],
      ),
      again: q(
        'It is a busy afternoon. You want Claude to study the swap page and suggest an approach, but not to edit any file until you have time to look. Which permission mode fits?',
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

CLAUDE.md is project memory: a plain text file Claude reads at the start of every session. Keep it short. Include the exact commands that prove work is correct, places where the code misleads, and decisions that are not written anywhere in the project, such as "the page warns, the nurse in charge decides". Leave out what Claude can see for itself. /init drafts a first version; /memory opens the file.

The most common failure is an agent that says done when nothing checked the work. Give it something that passes or fails, such as a test for the night shift that must turn green, and ask for the command and its output.

Everything in the session shares one context window. Use /clear between unrelated tasks, /compact with a focus in long ones, and /context to see what fills it.

Every prompt creates a checkpoint. Press Escape to stop a turn. Press Escape twice on an empty prompt, or run /rewind, to restore code, conversation or both. Changes made only by commands are not restored, so keep using git, the tool that records the project's history.`,
      steps: [
        null,
        step(
          'In plan mode Claude explores and writes a plan, but does not edit files with its tools until you approve. Enter it with Shift+Tab or /plan.',
          'In plan mode Claude reads files and runs commands to explore, then presents a plan and waits. You get three choices: approve and let it work in auto mode, approve but check each edit yourself, or keep planning and say what to change. Read step two of this plan. It would stop a swap outright. Is that how your clinic works at six in the morning, with one person off sick? A plan is where you catch that.',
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
              ['/plan with a description starts planning on that task.', 'Claude edits nothing until you choose. A command it runs while planning can still change files.', 'Choose this to say: warn, do not refuse.'],
            ),
          },
        ),
        step(
          'CLAUDE.md is project memory: a short file Claude reads at the start of every session. Write only what it cannot work out from the code.',
          'Think of it as the note you would leave for a bank nurse on their first shift: not a tour of the building, only what they could not guess. The exact commands that prove work is correct; the typecheck is an automatic check that the pieces of code fit together. What the clinic has decided. And the traps, like a night shift that ends on the next day. Every line takes a little attention on every task, so keep it short.',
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
          'You ask for the rest warning and say nothing about how to test it. Claude edits four files and replies: Done.',
          'This is the most common way a session goes wrong, so predict it before you see it. An agent stops when the work looks finished, and looking finished is not the same as being finished. Think about what Claude had to go on at this point, and what you would have wanted it to have. Then think who would find the mistake, and at what time of night.',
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
              ['A confident summary is not evidence.', 'Nothing that passes or fails has been run.'],
            ),
            predict: q(
              'Claude edited four files and says the page now warns about short rest. It ran nothing. What is the most likely state of the work?',
              ['It may look right, but nothing has checked that it works', 'Without a test to run, the agent can only judge by appearance, and the first real check would be a tired colleague.'],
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
          'The fix is to put a check into the request. Choose the shift most likely to go wrong, the night, and ask for a test that fails first, because the warning does not exist yet. Then Claude builds until it passes, and shows you the commands with their output. Now when something breaks, it reads the error and fixes it before telling you it is finished.',
          {
            figure: fig(
              'compare',
              'cards',
              'The same request, with and without a check',
              `bad: No way to check {1}
warn when a swap leaves someone too little rest
! Done means it looks done
! The night team becomes the test
---
good: A check it can run {2}
warn when a swap leaves less than 12 hours' rest.
write a failing test first: a night that ends at 08:00,
then a late that starts at 13:00 the same day, must warn.
then make it pass. run npm test and npm run typecheck
and paste the output when you finish.
= Pass or fail, not opinion
= Evidence you can read in seconds`,
              ['Claude stops when the work looks finished.', 'It loops on real failures and shows its proof.'],
            ),
          },
        ),
        null,
        step(
          'Every prompt creates a checkpoint. Press Escape twice on an empty prompt, or run /rewind, to roll back code, conversation or both.',
          'Checkpoints make bold experiments cheap. Try coloured shifts on the page, and if the night team cannot read them, rewind to the prompt before. Two limits matter: files changed only by commands are not restored, and checkpoints do not replace git, the tool that records the project\'s history. And if you have corrected the same mistake twice, rewind or clear and write one better prompt rather than a third correction.',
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
              ['Pick the prompt you want to go back to.', 'Undo the file edits but keep what you learned in the chat.', 'Use git for anything a command changed.'],
            ),
          },
        ),
      ],
      check: q(
        'You have corrected Claude twice about how a night shift is counted, and it is still wrong. What is the best next move?',
        ['Rewind or clear, then write one better prompt with what you learned', 'A third correction adds to a conversation that already holds two failed attempts. A fresh start, with one worked night shift in the prompt, usually works better.'],
        [
          ['Correct it a third time, in stronger and firmer words', 'Stronger wording rarely helps; the failed attempts stay in the conversation and keep pulling it off course.'],
          ['Add IMPORTANT in capitals to the CLAUDE.md file', 'Current models follow plain lines; shouting tends to make them over-apply a rule. It also does not fix this mistake.'],
          ['Switch to bypass permissions so it can try more things', 'That removes safety checks without addressing why the attempts failed.'],
        ],
      ),
      again: q(
        'Your last prompt, "show each kind of shift in its own colour", made the rota page harder to read. Everything before it was good. What do you do?',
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
      transcript: `Everything you write for the model, in a prompt, CLAUDE.md or a skill, is a guideline. Claude reads it and usually follows it, and it may decide a guideline does not apply. For most preferences that judgement is useful. For a rule with zero exceptions, such as never altering a rota staff already have, use something Claude Code enforces itself: a permission rule, a hook, or a managed setting from your organisation.

Permission rules live in .claude/settings.json under allow, ask and deny. Claude Code checks deny first, then ask, then allow, and the first match wins. Deny rules hold in every permission mode. Hooks run your own commands at fixed points: before or after a tool call, when Claude tries to stop, when a session starts. A Stop hook that exits with code 2 sends Claude back to work with your error message.

Subagents are helpers with their own context window. The built-in Explore agent handles broad searches, and you can define your own in .claude/agents, for example a reviewer limited to read-only tools. They give you parallel work and a fresh pair of eyes, not a smarter answer, and they cost tokens.

Skills are saved procedures in SKILL.md files. Claude sees each skill's description and loads the full text only when a task needs it. You can run one yourself with its slash command, and switch off automatic use for anything with side effects.

MCP, the Model Context Protocol, connects Claude Code to other systems. Add a server with claude mcp add and check it with /mcp. Only connect servers you trust, and connect nothing that holds patient information unless your organisation has approved it for that.

Finally, claude -p runs one task and exits, for scripts and for CI, the service many teams use to run checks automatically. Decide everything up front: --allowedTools, --permission-mode dontAsk and --max-turns.`,
      steps: [
        step(
          'Your CLAUDE.md says published rotas must never be edited. Claude follows that almost every time. Almost.',
          'Everything you write for the model, in a prompt, the memory file or a skill, is read and weighed. Claude usually follows it, and it is allowed to decide that a guideline does not apply here. For most preferences that judgement is a strength. But a rota that people have already planned their week around must not change behind their backs. Before the next step, decide how you would make this rule certain.',
          {
            figure: fig(
              'window',
              'terminal',
              'shift-swap: claude',
              `> Thursday shows nobody on the late shift, fix it
~ Read rota/published/week-32.json
~ Edit rota/published/week-32.json {1}
# CLAUDE.md said: never edit rota/published/ {2}`,
              ['It filled the gap with a name. Nobody has told that person.', 'The rule was there. It was a request, not a lock.'],
            ),
            predict: q(
              'The rule about published rotas must hold every time, with no exceptions. What makes it certain?',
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
          'It is the difference between a sign on the medicine room and the lock on its door. Use the sign for most things: style, wording, preferences that have sensible exceptions. Use the lock only when one exception would really hurt, such as altering a published rota, reading why someone is on leave, or finishing while a check still fails. A hook is a command of yours that Claude Code runs at a fixed moment. Keep the set small, because someone has to maintain each one.',
          {
            figure: fig(
              'compare',
              'cards',
              'A sign or a lock',
              `Guideline: Claude decides {1}
"Use plain words in messages"
"Warn, never block a swap"
Prompts, CLAUDE.md, skills
= Flexible, uses judgement
! Can be skipped or lost
---
Guarantee: Claude Code enforces {2}
No edits to published rotas
No reading of leave notes
Deny rules, hooks, managed settings
= Enforced, not weighed
! Keep the set small`,
              ['For preferences that have sensible exceptions.', 'For rules with zero exceptions.'],
            ),
          },
        ),
        step(
          'Permission rules and hooks live in .claude/settings.json. Share the file with the project, and everyone who looks after the page works within the same limits.',
          'Rules are checked in a fixed order: deny first, then ask, then allow, and the first match wins. The two checking commands are pre-approved, and git push, which sends work off your machine, asks first. Three things are off limits: the file with the passwords, the notes on why staff are away, and published rotas. The hook runs the typecheck whenever Claude tries to finish. Exit code two sends Claude back to work with the errors.',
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
          'The Model Context Protocol is an open standard for plugging tools and data into AI applications. The program that offers a system to Claude this way is called a server. A wiki with the clinic\'s staff handbook is a sensible first one. Only connect servers you trust: what they fetch can carry instructions written by someone else. And connect nothing that holds patient information unless your organisation has approved it for exactly that.',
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
              ['A remote server over HTTP, available to you in this project.', 'Project scope writes .mcp.json so your colleagues share it.', 'Look down this list: is there anything here that should not be?'],
            ),
          },
        ),
        null,
      ],
      check: q(
        'The project also holds staff/leave-notes/, where the reasons people are away are kept. Claude must never read it, with zero exceptions. Where does the rule belong?',
        [
          'In a deny rule in the project settings',
          "Claude Code applies deny rules itself, in every permission mode, whatever the model decides. It blocks Claude's file tools and shell commands it recognises, such as cat. A script or grep -r can still reach the file, so for private information also turn on the sandbox, which walls off what commands can reach. Better still, keep such notes out of the project.",
        ],
        [
          ['As a clear line in the CLAUDE.md file', 'CLAUDE.md is a guideline. Claude will almost always follow it, but almost is not enough for private information about colleagues.'],
          ['In a skill with a clear description', 'Skills are instructions Claude chooses to load. They do not block anything.'],
          ['In the system prompt of a reviewer subagent', 'A subagent prompt is still a request to a model, and it only applies inside that subagent.'],
        ],
      ),
      again: q(
        'Claude must never be able to finish work on the swap page while the typecheck fails. What makes that certain?',
        ['A Stop hook in the settings that runs the typecheck', 'Claude Code runs the hook each time Claude tries to stop, and exit code 2 sends it back to work. The one exception is a safety valve: after eight blocks in a row with no tool use in between, Claude Code ends the turn with a warning.'],
        [
          ['A line in CLAUDE.md: always run the typecheck', 'A good line to have, and Claude will usually follow it. Usually is not certain.'],
          ['A skill that explains how to run the typecheck', 'A skill is a procedure Claude may load. It does not stop anything from happening.'],
          ['A reminder at the end of each of your prompts', 'A reminder is still a request, and on a busy day you will forget to type it.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: {
    problem:
      'The clinic\'s shift-swap page saves a swap without looking at the shifts around it. It should warn when a swap leaves someone less than 12 hours of rest, which is this clinic\'s own rule, count night shifts correctly, and leave the decision to the nurse in charge. Published rotas must not change while you work on it. You have never seen its code. Take it from first question to a reviewed pull request with Claude Code.',
    steps: [
      wstep(
        'Give the session a memory first',
        'Before asking for anything, run /init and cut the draft down to a short CLAUDE.md: the commands for all tests, one test file and the typecheck, what the clinic has decided about swaps, and the folder that is off limits. Add a deny rule for that folder in .claude/settings.json, because it must hold every time. Ten minutes here saves a correction in every future session, yours and your colleagues\'.',
        {
          figure: fig(
            'window',
            'editor',
            'CLAUDE.md',
            `## Commands
* All tests: npm test
* One file: npx vitest run path/to/file.test.ts {1}
* Typecheck: npm run typecheck
## Decisions this clinic has made
* At least 12 hours between shifts is our own rule {2}
* Tests use made-up staff: Nurse A, Nurse B
* Shift names and times come from server/lib/shifts.ts
## Off limits
* rota/published/ holds rotas staff already have (also a deny rule) {3}`,
            ['Lets Claude check one file quickly while it works.', 'Decided in a meeting, so Claude could never find it in the code.', 'A guideline here, backed by a guarantee in settings.'],
          ),
          say: 'We start with memory, not code. The init command drafts the file, and we cut it down to what Claude could not discover for itself: how to run a single test file, the clinic\'s own rest rule, that tests use made-up staff, and the folder it must never touch. That last rule is also a deny rule, because people have already planned their week around those rotas.',
        },
      ),
      wstep(
        'Explore and plan before any code',
        'Use plan mode and ask Claude to read what happens when two people swap, then propose an approach, with no code yet. It reads the page, the part of the server that receives a swap (called a route) and the list of shifts, and proposes four steps. Reading a plan takes a minute; unpicking a wrong approach after 300 lines of code takes an afternoon you do not have.',
        {
          think: q(
            'The memory file is in place. What should your first real prompt be?',
            ['Plan mode: read the swap code and propose an approach', 'Exploring and planning first lets you correct the approach before any code exists.'],
            [
              ['Ask it to build the rest check and the warning straight away', 'It might work, but you would be reviewing 300 lines instead of a four-step plan, and wrong assumptions are baked in.'],
              ['Paste last month\'s rota into the prompt so it can see', 'Claude finds and reads the code itself. A real rota adds colleagues\' names and shifts that the task does not need.'],
              ['Write the rest check yourself and ask only for the message', 'You lose most of the speed, and Claude still has no plan for how the pieces fit.'],
            ],
          ),
          figure: fig(
            'window',
            'terminal',
            'shift-swap: plan mode',
            `> /plan read what happens when two people swap shifts, then propose how to spot a swap that leaves less than 12 hours' rest. no code yet {1}
~ Read web/src/pages/Swap.tsx
~ Read server/routes/swaps.ts
~ Read server/lib/shifts.ts
Plan:
1. server/lib/rest.ts: hours between two shifts, using shifts.ts {2}
2. The swap route refuses a swap that leaves less than 12 hours
3. The page shows "Swap not allowed"
4. Tests: the helper, and saving a swap
? Approve the plan:`,
            ['Explore first, and say clearly: no code yet.', 'The memory file is already paying off: the shift list is reused.'],
          ),
          say: 'Plan mode keeps Claude reading and thinking instead of typing. The prompt names what to look at and says plainly, no code yet. Notice that the plan reuses the existing list of shifts: the memory file is already paying off. Now read the plan the way you would read a new procedure, and picture it at six in the morning with someone off sick.',
        },
      ),
      wstep(
        'Correct the plan while it is still words',
        'Two things are wrong or missing. Steps 2 and 3 refuse the swap, but on a hard night the nurse in charge may have good reason to accept a short rest and arrange cover later. That is a person\'s decision, so the page should warn and pass it on. And you know the trap in every rota: a night shift starts on one day and ends on the next. So you choose No, keep planning, and add both points, plus a request to write the tests first. Then approve with Yes, manually approve edits, so you can watch the first changes in this codebase.',
        {
          figure: fig(
            'window',
            'terminal',
            'shift-swap: plan mode',
            `# You choose: No, keep planning {1}
> two changes. warn, never refuse: save the swap as "waiting for the nurse in charge" and show the hours of rest. a night runs 20:00 to 08:00 the next day. write the tests first, including a night followed by a late, with made-up staff {2}
Updated plan:
1. Tests first: rest.test.ts and a test for saving a swap
2. rest.ts: hours from the end of one shift to the next
3. The route marks a short-rest swap as waiting
4. The page shows the hours and who decides
# You choose: Yes, manually approve edits {3}`,
            ['Correcting the approach now costs one message.', 'Name the cases only someone who works shifts would know.', 'Watch the first edits closely in a project that is new to you.'],
          ),
          say: 'This is the cheapest correction you will ever make. You know two things Claude does not: here a person decides, not the page, and a night shift ends on the next day. Saying so before any code exists costs one message. Asking for the tests first gives Claude its finish line. And approving edits by hand at the start shows you how it behaves in this project.',
        },
      ),
      wstep(
        'Run the tests and fix the failure properly',
        'Claude writes the tests and runs them. Eight fail, which is expected, because nothing is built yet: it proves they test something. It writes the helper and the route and runs everything again: one test still fails. Nurse A works Monday night, which ends on Tuesday at 08:00, then a late on Tuesday at 13:00. That is 5 hours of rest. The helper says 29, because it ended the night on Monday morning. The test is right, so the code changes, not the test.',
        {
          think: q(
            'One test fails: after a night shift the helper counts 29 hours of rest instead of 5. What do you tell Claude?',
            ['Fix how the helper ends a night shift and keep the test as it is', 'The test holds a fact about real shifts. Changing the code to meet it is the whole point of writing it first.'],
            [
              ['Change what the test expects to 29 so that all the tests pass', 'That bakes the mistake into the test. The page would stay silent about the very swap that started all this.'],
              ['Rewind the whole feature and start again from the plan', 'The work is nearly right. One precise failure is cheap to fix where it is.'],
              ['Skip the night test for now, as most of the shifts are fine', 'A skipped test is a known fault passed on deliberately, and nights are exactly where people get too little rest.'],
            ],
          ),
          figure: fig(
            'window',
            'terminal',
            'shift-swap: claude',
            `~ Write server/lib/rest.test.ts
~ Write server/routes/swaps.test.ts
$ npm test
! 8 failed, 19 passed: expected, nothing is built yet {1}
~ Write server/lib/rest.ts
~ Edit server/routes/swaps.ts
~ Edit web/src/pages/Swap.tsx
$ npm test
! FAIL rest > Monday night, then Tuesday late {2}
!   expected: 5 hours, warn
!   received: 29 hours, no warning
26 passed, 1 failed {3}`,
            ['Failing first: the tests define what done means.', 'A precise failure: the night was ended on Monday instead of Tuesday.', 'Fix the code, never the expectation.'],
          ),
          say: 'Seeing the tests fail first is good news, because it proves they test something. After the building work one failure remains, and anyone who has worked nights can read it: the helper gives twenty nine hours of rest where there are only five, because it ended the night on the wrong day. The tempting shortcut is to change what the test expects. Do not. Tell Claude to fix the helper, keep the test, and run everything again.',
        },
      ),
      wstep(
        'Read the diff for what the tests do not cover',
        'All 27 tests pass and the typecheck is clean. You run /diff anyway and go through every change. The files match the plan and no rota was touched. Then one thing stops you: the check looks at the person who asked for the swap. But a swap moves two people. The colleague who agreed takes on a new shift as well, and nothing looks at their rest. You ask Claude to check both people, to name the one the warning is about, to add a test where only the colleague is short of rest, and to show the output.',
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
            'shift-swap: /diff',
            `> /diff
server/lib/rest.ts           +26
server/routes/swaps.ts       +13 -1
web/src/pages/Swap.tsx       +9 -1
+ const rest = restAround(swap.askedBy, swap.newShift) {1}
+ if (rest < 12) swap.status = 'waiting'
> a swap changes two people's shifts. check the colleague who agreed as well, and say which of them the warning is about. add a test where only the colleague is short of rest, then run npm test and npm run typecheck and show me the output {2}
~ Edit server/routes/swaps.ts
~ Edit server/routes/swaps.test.ts
$ npm test && npm run typecheck
= 28 passed. Typecheck clean. {3}`,
            ['Only the person who asked is checked.', 'A precise instruction, with the case that would prove it.', 'Evidence, not a claim.'],
          ),
          say: 'Passing tests prove only what the tests check. Reading the diff, the sums are right for the person who asked. But you have arranged swaps, and you know there are always two people in one. The colleague who kindly says yes may be the one left without sleep. Your instruction is precise, it describes the case that would prove it, and it ends by asking for evidence.',
        },
      ),
      wstep(
        'Commit and open the pull request',
        'Ask Claude to create a branch (a separate copy of the work), commit with a message that explains why, and open a pull request that describes the change, the night-shift case and how it was tested. Because your settings make git push ask first, you see exactly what leaves your machine. With the GitHub CLI signed in, Claude opens the pull request itself. GitHub is a website where teams keep and review code. A colleague who can read the code approves the merge, the moment the change joins the main copy, and the nurse in charge tries the page before staff rely on it.',
        {
          figure: fig(
            'window',
            'terminal',
            'shift-swap: claude',
            `> create a branch, commit with a clear message, push, and open a PR describing the change, the night-shift case and the tests
$ git checkout -b feat/rest-warning
$ git commit -m "Warn when a swap leaves short rest"
? Bash command: git push -u origin feat/rest-warning {1}
~ Open the pull request with gh pr create {2}
= Pull request #41 opened for review {3}`,
            ['Your ask rule makes sending the work a deliberate step.', 'With the GitHub CLI signed in, no extra setup is needed.', 'A person still approves the merge.'],
          ),
          say: 'Committing is where your name goes on the work, so the message and the pull request should say what changed, why, and how it was checked. Because pushing is set to ask, you see exactly what is about to leave your machine. A colleague reviews the code, and the nurse in charge tries the page. Those are two different checks, and a tool that staff rely on deserves both.',
        },
      ),
    ],
    yourTurn: 'Pick one small change to a staff tool your organisation lets you work on, one that holds no patient information, or use a practice project. Run /init and trim the result to under 30 lines, use /plan before any code, ask for a failing test first, and before you commit, read the diff and write down one thing the tests did not cover.',
  },

  /* ───────── Guided practice ───────── */
  practice: [
    q(
      'This morning one session handled the stock-room list, a slow search box and a new look for the training page. Now you want to fix an unrelated mistake in the monthly count of night shifts. What do you do first?',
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
# stock, search and training are still in the conversation {2}`,
          ["Most of the window is the morning's conversation.", 'None of it helps with counting night shifts.'],
        ),
      },
    ),
    order(
      'You want the training page to show whose fire-safety session is due. Put the moves of the session with Claude Code in a sensible order.',
      [
        'Ask how the training page works today',
        'Switch to plan mode and agree an approach',
        'Ask for failing tests, using made-up staff',
        'Let Claude build until the tests pass',
        'Read the diff for what the tests miss',
        'Commit and open a pull request for review',
      ],
      {
        hints: ['Nothing should be written before you understand the page and agree an approach.', 'Tests define done, so they come before the building; your review comes before the commit.'],
        explain: 'Explore, then plan, so a wrong approach is caught while it is still words. Tests come before the building so Claude has a finish line it can check, and made-up staff keep real records out of it. Your own diff review comes after the tests pass, because green tests only prove what they check. The pull request is last, so a colleague gets the final word.',
      },
    ),
    sort(
      'You are setting up Claude Code for the shift-swap page. Where does each instruction belong?',
      ['CLAUDE.md (a guideline)', 'Hook or deny rule (a guarantee)', 'Leave it out (Claude can see it)'],
      [
        ['Run one test file with npx vitest run <file>', 0],
        ['Never read the notes on why staff are away', 1],
        ['A night shift ends on the next day', 0],
        ['Block any edit to a published rota', 1],
        ['The page staff see lives in web/', 2],
        ['Prefer short messages a tired person can read', 0],
        ['Run the typecheck every time Claude tries to finish', 1],
        ['package.json lists the project\'s commands', 2],
      ],
      {
        hints: ['Ask of each line: could one exception cause real harm, or must it happen every single time?', 'Then ask: could Claude find this by reading the code, and would it look?'],
        explain: 'Commands, traps and preferences go in CLAUDE.md, where Claude can apply judgement. Rules with no exceptions, such as private notes, published rotas and the final check, go in deny rules or hooks that Claude Code enforces. Facts Claude reads in seconds, like where the page lives or the commands in package.json, only add noise.',
      },
    ),
    gap(
      'Complete the command for a job that tidies the stock-room page every night with nobody there. It may read and edit files and run the lint check (an automatic check for untidy or risky code), must refuse anything else without asking, stops after 15 turns, and returns a result a program can read.',
      'claude [[-p|--print]] "fix the lint errors in stock/" --allowedTools "Read,Edit,Bash(npm run lint)" --permission-mode [[dontAsk]] --max-turns [[15]] --output-format [[json]]',
      ['bypassPermissions', 'plan', 'yaml', '--headless', 'auto'],
      {
        hints: ['One flag makes Claude Code run once and exit instead of opening a session.', 'The mode that refuses anything not pre-approved is the one that never asks.'],
        explain: 'The -p flag (or --print) runs one task and exits. --permission-mode dontAsk refuses any call that would otherwise prompt, so only the tools listed in --allowedTools run. --max-turns 15 stops a run that goes in circles, and --output-format json gives the program one result object to read. Bypass permissions would allow everything not explicitly denied, which is the opposite of what an unattended job needs.',
      },
    ),
    spot(
      'Claude was asked to change the stock-room page. Tap the line that should make you stop before accepting this work.',
      [
        '> show gloves and dressings in red when fewer than 5 boxes are left',
        '~ Read web/src/pages/Stock.tsx',
        '~ Read server/lib/stock.ts',
        '~ Write server/lib/low-stock.ts',
        '~ Edit web/src/pages/Stock.tsx',
        'Done. Low stock now shows in red and all tests pass.',
      ],
      5,
      {
        hints: ['Compare what Claude says with what it actually did.', 'Look for a test command anywhere in the session.'],
        explain: 'Claude says all tests pass, but no test command was run in this session. That is a claim without evidence, and you would find out when the cupboard is empty. Ask it to run the tests and show the output, and next time put the check in the prompt from the start.',
      },
    ),
    write(
      'The clinic\'s room-booking page has no CLAUDE.md. Write a short one (6 to 12 lines). What you know: npm test runs all the tests, and npx vitest run with a file name runs just one file. npm run lint finds untidy code. The folder cleaning/ holds the signed cleaning records and must never be changed. The tests need the practice database, which npm run testdb starts. The page itself is in the folder web/.',
      `# CLAUDE.md
This is a room-booking page for a clinic. Please write clean code and follow best practices.`,
      [
        ['Gives the exact command to run all the tests', ['npm test', 'npm run test']],
        ['Says how to run just one test file, so checks stay fast', ['vitest']],
        ['Gives the command that finds untidy code', ['npm run lint', 'run lint']],
        ['Marks the cleaning records as off limits', ['cleaning']],
        ['Notes what the tests need before they run', ['testdb', 'practice database', 'test database']],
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
        hints: ['Start with the commands Claude needs to check its own work, including a fast way to run just one file.', 'Then add what the code cannot tell Claude: the folder it must not change and what the tests depend on. One of the facts you were given can be left out.'],
        explain: 'A useful CLAUDE.md is short and concrete. The test and lint commands let Claude prove its work, and the single-file command keeps that loop fast. The signed records and the practice database are things Claude could not reliably work out alone. That the page is in web/ can be left out: Claude sees it in seconds. Vague advice like "write clean code" changes nothing. If the cleaning records must never change, back the line with a deny rule in settings.',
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
      ['A', "I'll be honest, Theo. The first time I watched an agent change files on my computer, mostly I felt nervous. And I was only looking after a rota page. Where do people actually start?"],
      ['B', "With questions, not changes. Open Claude Code in the folder of that page and ask what the code does, what happens when two people swap a shift, how the tests run. It reads the files itself. You get a map, and a feel for whether it understood."],
      ['A', 'And when it starts changing things, does it ask first?'],
      ['B', "Depends on the mode. Most terminal sessions now start in auto mode, where a separate model checks each action and blocks the risky ones. If you'd rather approve everything, Shift Tab gets you to manual. But you know what happens with an alarm that never stops. After the tenth prompt, people click without reading."],
      ['A', 'So what really separates a good session from a bad one?'],
      ['B', "Mostly one thing. Whether it can check its own work. With nothing to run, it stops when the work looks done. Picture an agent telling you all the tests passed, in a session where it never ran a single one. And then the page won't open for the night team."],
      ['A', 'Ouch. So you ask for tests.'],
      ['B', "You ask for a failing test first. That's a small program that says what should happen, and fails because it doesn't yet. So, Monday night then Tuesday late must give a warning. Then the change, then the output pasted back. A summary is a claim. Output is evidence."],
      ['A', "It's like having someone very capable on their first shift with you."],
      ['B', "I like that. And what do you give them? A short note with what they couldn't guess. That's your project memory file. The exact test command, the clinic's own rest rule, and that a night shift ends on the next day."],
      ['A', 'Not a tour of the whole building?'],
      ['B', "No, they can find the rooms. Write only what they can't see by looking. The longer that file gets, the less each line gets followed."],
      ['A', 'And the doors they must never open?'],
      ['B', "Lock them. That's the big shift. Anything in the memory file is a sign on the door. Claude follows it almost always, but it's allowed to judge. If a rule can't have exceptions, like never touching a published rota, it goes in a deny rule or a hook, and Claude Code enforces it whatever the model decides."],
      ['A', 'What about when it heads off in the wrong direction?'],
      ['B', "Press Escape. Or press it twice and rewind to an earlier prompt, code and conversation both. And if you've corrected the same thing twice, stop. Clear the session and write one better prompt."],
      ['A', 'In the worked example, the tests passed and there was still a problem.'],
      ['B', "Right, the rest warning. The night shift was counted properly, everything green. But reading the list of changes, you notice it only checks the person who asked for the swap. There are two people in every swap. The colleague who said yes could be the one left with five hours between shifts, and nobody had written a test for that."],
      ['A', 'So the human job is what, exactly?'],
      ['B', "The parts only you can do. What the clinic has decided, the plan, the check, and the review with real shifts in mind. And the page only warns. Whether a short rest is acceptable tonight stays with the nurse in charge."],
      ['A', 'What about patient information? Should I worry?'],
      ['B', "Keep it out of the picture. Start in the folder of the staff tool, not on a shared drive. Use made-up people in tests. If a tool would ever touch patient information, your organisation has to have approved it for that first."],
      ['A', "So: explore, plan, give it a check, read what changed, and lock what matters. That's the whole module in one breath."],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'At a clinic, an agent working on the shift-swap page also edited a rota that staff had already been given, and two people came in on the wrong day. What would make sure that it cannot happen again?',
    ['A deny rule in the settings that blocks edits to published rotas', 'Claude Code enforces it in every mode, whatever the model decides. That is a guarantee, not a request.'],
    [
      ['A line in the prompt: people rely on this rota, so be careful', 'True, but it is a request. The agent may still decide that editing the rota is the sensible fix.'],
      ['A longer plan that describes the whole change in detail', 'A plan helps you agree the approach. It does not stop a file from being edited.'],
      ['A test that checks whether the swap page opens properly', 'Worth having, because that failed too. But it would pass while a published rota was being changed.'],
    ],
  ),
  own: write(
    'Think of one small staff tool or page at work, such as a rota, a stock list, room booking or training records, and one change you would like. Write the first message you would give Claude Code: the change, a check that passes or fails, what is off limits, and a request for a plan and for evidence. Leave out anything about a patient, and use no colleague\'s name.',
    'The change:\nPass or fail:\nOff limits:\nFirst:\nAt the end:',
    [
      ['Says what should change', ['should', 'need', 'want', 'add ', 'make ', 'fix', 'show ', 'stop ', 'refuse', 'warn', 'remove', 'replace', 'sort', 'allow', 'create', 'update', 'build ', 'let ']],
      ['Gives a check that passes or fails', ['test', 'typecheck', 'must match', 'matches', 'equal', 'same as', 'count', 'total', 'compare', 'screenshot', 'lint']],
      ['Rules something out', ['do not', "don't", 'never', 'only ', 'without', 'leave ', 'ask me', 'ask before', 'must not', 'nothing else', 'no new']],
      ['Asks for a plan before any code', ['plan', 'no code yet', 'propose', 'before you change', 'before any code', 'before writing']],
      ['Asks for evidence at the end', ['output', 'show me', 'paste', 'diff', 'evidence', 'list every', 'list what', 'before and after']],
    ],
    'The change: the stock page should show a warning when fewer than 5 boxes of gloves are left.\nPass or fail: write a failing test first, with 4 boxes and with 5, then make it pass. Run all the tests.\nOff limits: do not edit the real stock count, and do not order anything.\nFirst: use plan mode and propose an approach. No code yet.\nAt the end: show me the test output and the diff.',
    { explain: 'The check gives Claude a finish line, and 4 and 5 boxes test the exact edge. The plan lets you correct it cheaply, and the last line asks for proof instead of a summary. If the limit must hold every single time, put it in a deny rule as well.' },
  ),
  ask: [
    answer('Can I use it on something that holds patient information?', 'Only if your organisation has approved it for exactly that. This module cannot tell you whether it has: ask the person responsible for privacy where you work. The examples here are staff tools with no patient data. For learning and testing, use made-up people.', ['patient information', 'patient data', 'patient details', 'patient records', 'patient names', 'patient system', 'privacy', 'confidential', 'hipaa', 'gdpr', 'personal data', 'medical records'], [1, 2]),
    answer('Can I build a tool that gives clinical advice?', 'That is outside this module, and nothing here should be read as saying yes. It covers small staff tools such as rotas, stock and room booking. Software meant to support decisions about care has its own rules and approvals, and those decisions stay with qualified people.', ['clinical advice', 'clinical decision', 'clinical decisions', 'clinical tool', 'diagnose', 'diagnoses', 'diagnoses patients', 'diagnose patients', 'diagnosis', 'treatment', 'dose', 'dosage', 'triage', 'medical advice', 'medical device', 'symptoms'], [1, 1]),
    answer('Can it make the rota for us?', 'Claude Code can help you build or change the page that shows the rota, with checks such as enough rest between shifts. Who works when is still a decision for the person in charge. That is why the page in this module warns and passes the swap on, and never decides.', ['make rota', 'write rota', 'plan rota', 'rota', 'roster', 'shifts', 'shift', 'swap', 'staffing'], [2, 3]),
    answer('Who should check a change before staff rely on it?', 'Two people, for two reasons. Someone who can read the code reviews the pull request. Someone who does the work, such as the nurse in charge, tries the page with made-up shifts. Tests prove only what they check, and a person on the ward knows what nobody thought to test.', ['before staff', 'staff rely', 'review code', 'checks code', 'nurse charge', 'sign off', 'try page first'], [1, 7]),
    answer('Do I need permission from IT to use this?', 'Ask before you install anything on a work computer, and ask which AI tools are approved. Your organisation can also manage the settings, for example by switching off a permission mode. Claude Code enforces those managed settings itself.', ['need permission', 'permission install', 'it department', 'allowed work', 'approved tool', 'approved tools', 'work computer', 'install work'], [3, 2]),
  ],
})
