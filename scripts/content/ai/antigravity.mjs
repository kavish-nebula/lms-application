import { module, lesson, step, wstep, q, order, gap, spot, sort, write, fig, answer } from '../helpers.mjs'

/* ───────── Google Antigravity: the general version ─────────
   This is the core of the module: what every learner is taught, whatever their field. The tool,
   its commands and its files are the subject; what is being built is an equipment-loan page that
   anybody can picture, and each software term is explained the first time it appears. The versions
   for a field live in ./editions and must match it step for step (node scripts/content/check.mjs
   checks that).

   The pre-check, quiz, objectives, recaps and cheat sheet are the same for everyone, so keep
   them free of any one field's examples.

   Researched against the Antigravity docs, the Google Developers Blog launch post and the
   Google Codelab, December 2026. Settings and preset names are only those the docs give. */

/* ───────── Lesson 1: What agent-first means ───────── */

const l1 = lesson({
  title: 'What agent-first means',
  goal: 'Explain how Antigravity splits work between you and its agents, and where you start, watch and steer them.',
  concepts: ['agent-first', 'manager surface', 'project', 'Git worktree', 'Orchestrator'],
  minutes: 4,
  transcript: `Most people met AI help with software in small doses: autocomplete that finishes a line of code, then a chat assistant whose answers they paste in. An agent goes further. You give it a goal, and it reads the code, makes a plan, edits files, runs commands and checks the result. That is what agent-first means: the tool is built around agents doing whole tasks, while you direct and review.

Google released Antigravity in November 2025 with two faces. The editor view was a familiar code editor with an agent beside you. The manager surface was a separate space for starting and watching several agents at once. That manager has grown into the Antigravity App, a desktop command centre. The editor lives on as the Antigravity IDE and as extensions for other editors, and there is also a command-line client and a web version. All of them share one agent core.

You hand work over inside a project, which says which folders the agent may touch and with what permissions. You type the goal, what must not change and how you will check the result. The agent usually reads first, then drafts a plan and waits for your approval on anything substantial.

Running several agents in one folder invites collisions, because they edit the same files. New worktree mode uses Git, the tool most teams use to keep every version of their files. It gives each agent a separate copy of the project on its own branch, a line of work that touches nobody else's until you merge it. Local mode suits a single small task.

Finally, you choose a model per conversation. Gemini models are the default, and some plans also offer Claude models from Anthropic. On some plans, the Orchestrator option pairs a planner model with an executor model.`,
  recap: [
    'Agent-first means the agent does the whole task: it plans, edits files, runs commands and checks. You direct and review.',
    'The App is where you start and watch several agents. The IDE is for hands-on work beside one. All surfaces share the same agent.',
    'Agents working at the same time need separate copies: new worktree mode gives each its own, on its own branch, and you merge them one by one.',
    'You choose a model for each conversation. The Orchestrator option splits a task between a planner model and an executor model.',
  ],
  steps: [
    step(
      'Agent-first means the agent does the whole task: it plans, edits files, runs commands and checks the result. You direct and review.',
      `Think about how AI help with software has grown. Code is the written instructions a page or program is made of. First, AI finished a line of it for you. Then it answered questions in a chat, and you pasted the answer in. An agent goes further: it takes a goal and works through it, reading files, running checks, even opening a browser. Your job shifts from typing every line to setting direction and checking results.`,
      {
        figure: fig(
          'flow',
          'line',
          'Three ways AI helps make software',
          `Autocomplete | finishes your line | code | slate
Chat assistant | answers, you paste | chat | sand
Agent | plans, edits, runs, tests | agent | teal {1}
You | direct and review | person | plum {2}`,
          ['An agent acts on your project, not just inside a chat box.', 'Your role moves from writing every line to setting goals and checking results.'],
        ),
      },
    ),
    step(
      'Antigravity launched in November 2025 with an editor and a separate manager surface for agents. Today that manager is the desktop App, alongside an IDE, a CLI and a web version.',
      `When Google released Antigravity, it had two faces. One was a code editor, the program people write software in, with an agent beside you. The other, the manager surface, was a separate space for starting and watching several agents at once. That manager has since grown into the Antigravity App. The editor lives on as the Antigravity IDE and as extensions for other editors. The command-line client does the same job in a terminal, a window where you type commands.`,
      {
        figure: fig(
          'iso',
          'blocks',
          'One agent core, several surfaces',
          `App | start and watch agents | team | teal @0,0 {1}
IDE and extensions | edit beside an agent | code | plum @1,0 {2}
CLI | agents in a terminal | terminal | slate @2,0
Web | agents in the cloud | cloud | sand @3,0
Agent core | shared by all | agent | green @1,2 {3}
App -> Agent core
IDE and extensions -> Agent core
CLI -> Agent core
Web -> Agent core`,
          [
            'The App is the manager surface: many conversations, each with its own agent.',
            'The editor is for hands-on work, where you and the agent share open files.',
            'Every surface runs the same agent underneath, so good habits carry across.',
          ],
        ),
      },
    ),
    step(
      'You hand work over inside a project: you add folders, then type the goal, what must not change and how you will check it. The agent reads and plans before it edits.',
      `Picture a page where staff borrow equipment: laptops, projectors, cameras. The project tells the agent which folders hold that page and what it may do there. Then you brief it as you would a colleague. The goal, what to leave alone, and how you will know it worked. Notice what the agent does first. It reads before it writes, then drafts a plan and waits. That pause is your first and cheapest chance to change its mind.`,
      {
        figure: fig(
          'window',
          'chat',
          'Equipment loans: new conversation',
          `> Add a date filter to the Loans page. Change nothing else.
> Done when 3 to 7 March matches the desk's sign-out sheet.
> Show me a plan first. {1}
~ Reading app/loans/page.tsx (the page people see)
~ Reading lib/api/loans.ts (fetches the loans)
~ Writing implementation plan {2}
I have drafted a plan. Please review it before I change
any files.
? Implementation plan ready: Proceed, or add comments {3}`,
          [
            'Plain language: the goal, a limit, a check, and a request to see the plan.',
            'Before editing, the agent reads the code and writes its plan down.',
            'Nothing changes in your files until you approve the plan.',
          ],
        ),
      },
    ),
    step(
      'Now imagine three agents at once, all pointed at the same folder: one tidies how the page looks, one renames a shared file, one updates an add-on.',
      `This is where the manager surface gets tempting. Three conversations, three agents, three jobs moving while you sit in a meeting. Before the next step, think about what could go wrong when all three share one working folder on your computer. Make a real guess, then we will check it together.`,
      {
        predict: q(
          'All three agents work directly in the same folder. What is the most likely problem?',
          ['Their edits can collide, because they change the same files at once', 'Shared files are the weak point: one agent renaming a file can break something another agent is halfway through editing.'],
          [
            ['The App refuses to run more than one conversation at a time', 'Running several conversations is the whole point of the manager surface. The risk lies elsewhere.'],
            ['Each agent quietly drops to a slower model to share the load', 'The model is chosen per conversation. It does not change because other agents are running.'],
            ['Nothing, because agents always wait for each other before saving', 'Do not count on that. The documented way to keep parallel agents apart is to give each its own copy.'],
          ],
        ),
      },
    ),
    step(
      'Give parallel agents their own space. New worktree mode puts each agent in a separate Git worktree, so their changes meet only when you merge them.',
      `Git is the tool most teams use to keep every version of a project's files. A branch is a separate line of work, and merging brings it back into the main one. A worktree is a second copy of the project, on its own branch, in its own folder. Start a conversation in new worktree mode and the agent works there. Three agents become three tidy branches you review one at a time. Local mode is still right for a single small task.`,
      {
        figure: fig(
          'iso',
          'blocks',
          'Parallel agents, separate worktrees',
          `Main folder | your copy | folder | slate @1,0 {1}
Agent A | tidies the look | agent | teal @0,2
Agent B | renames a file | agent | plum @1,2
Agent C | updates an add-on | agent | sand @2,2
Review | merge one by one | check | green @3,1 {2}
Main folder -> Agent A : worktree
Main folder -> Agent B : worktree
Main folder -> Agent C : worktree
Agent A -> Review : branch
Agent B -> Review : branch
Agent C -> Review : branch`,
          ['Each agent gets its own copy, so nobody edits your working files.', 'The work comes back as separate branches, and you decide what is merged.'],
        ),
      },
    ),
    step(
      'You choose a model for each conversation. Gemini models are the default; some plans also offer Claude models, and on some plans the Orchestrator option pairs a planner with an executor.',
      `Under the message box sits a model selector. Gemini models are the default, and depending on your plan you may also see Claude models from Anthropic. Many models let you raise the reasoning level, which buys more thinking time on hard problems. The Orchestrator option is worth knowing: one model plans the work and another carries out the steps.`,
      {
        figure: fig(
          'flow',
          'line',
          'How the Orchestrator option splits a task',
          `Your goal | one message | person | sand
Planner model | breaks it down | brain | plum {1}
Executor model | makes the edits | tool | teal {2}
Result | back to you | check | green`,
          ['The planner model thinks the task through and decides the steps.', 'The executor model carries out those steps in your project.'],
        ),
      },
    ),
  ],
  check: q(
    'The loan page has a fault. You want two agents to try different fixes, side by side, and keep only the better one. Which setup fits?',
    ['Two conversations in new worktree mode, then compare the two branches', 'Each attempt lives on its own branch in its own copy, so you can compare them and merge only the winner.'],
    [
      ['Two conversations in local mode, both working in your main folder', 'Both agents would edit the same files, and the two fixes would tangle together.'],
      ['One conversation, asking the agent to try both fixes one after another', 'Possible, but the second attempt starts on top of the first, so you lose a clean comparison.'],
      ['The editor panel only, since only the editor can run two agents', 'Running and watching several agents is what the App, the manager surface, is for.'],
    ],
    { see: [1, 5] },
  ),
  again: q(
    'Three agents will work on three parts of the loan page this afternoon. What keeps them from spoiling each other\u2019s work?',
    ['Each one works in its own worktree, and you merge one by one', 'Separate copies cannot collide. The changes meet only when you bring them together, one at a time.'],
    [
      ['Each one is told in its message to be careful around the others', 'An agent cannot be careful about edits it does not know about. Separate copies remove the problem.'],
      ['Each one uses a different model, so their edits do not overlap', 'The model has nothing to do with which files are edited.'],
      ['Each one starts ten minutes after the last, in the same folder', 'They would still be editing the same files at the same time for most of the afternoon.'],
    ],
    { see: [1, 5] },
  ),
})

/* ───────── Lesson 2: Artifacts and trust ───────── */

const PLAN = `# Date filter for Loans

## Goal
Let the equipment desk see the loans between two dates.

## Proposed changes
### lib/api/loans.ts
- Accept optional from and to dates.
- Change the response to { items, total, filters }.

### app/loans/page.tsx
- Add two date boxes above the table.
- Add the dayjs package to read dates.

## Verification plan
- Run npm test.
- Open /loans, pick 3 to 7 March, check the count.`

const l2 = lesson({
  title: 'Artifacts: checking work without watching every step',
  goal: 'Use plans, comments, walkthroughs and screenshots to steer an agent and judge its work quickly.',
  concepts: ['artifact', 'implementation plan', 'comment', 'walkthrough', 'plan review policy'],
  minutes: 5,
  transcript: `An agent can work for twenty minutes and run dozens of commands. Reading that log is not a good use of your time. Antigravity's answer is artifacts: structured pieces of work the agent leaves for you to review at milestones. They include a task list, an implementation plan, code diffs (the exact lines added and removed), screenshots, browser recordings and a final walkthrough. Google's launch post summed it up as verify with artifacts, not logs.

The implementation plan comes before any edit. It states the goal, the proposed changes file by file, and how the agent will verify them. Read it like a colleague's proposal: is the goal right, are the changes in sensible places, and is there a real check? Watch for things you did not ask for, such as a new package (an add-on written by somebody else), a change to something other pages share, or a check that would be switched off or loosened.

To steer, select a passage in the plan and add a comment. Comments travel with your next message, and you can then click Proceed or reply. The agent folds them in before it touches files, often by revising the plan. This is the cheapest moment to change direction.

When the work is finished, the walkthrough reports it: a summary, the changes by file, what was tested, and the exact commands with their results. For anything people see, it can include screenshots and recordings. The walkthrough does not block anything. It is evidence, and if a claim looks unproven you comment on it and ask for proof.

Finally, match the gate to the risk. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses for review, and whenever it writes an implementation plan, including with the plan command, it waits for your approval before editing. Small, reversible edits can go straight through. Shared or costly changes deserve a plan first.`,
  recap: [
    'Artifacts are pieces of work the agent leaves for you to review: a plan, diffs, screenshots, recordings and a walkthrough. Review those, not the log.',
    'The implementation plan comes before any edit. Read it for changes you did not ask for and for checks that are switched off or loosened, and comment on the line.',
    'The walkthrough comes at the end and blocks nothing. Look for the commands, their results and pictures of the page. If something is missing, comment and ask for it.',
    'Match the gate to the risk: small, reversible edits go straight through, shared or costly changes get a plan first.',
  ],
  steps: [
    step(
      'Agents produce artifacts: task lists, implementation plans, code diffs, screenshots, browser recordings and walkthroughs. You review these at milestones instead of reading logs.',
      `An agent might work for twenty minutes and run dozens of commands. Nobody wants to read that log. So the agent leaves artifacts, structured pieces of work you can review: a checklist, a plan, pictures of the page and a final report. It also leaves diffs, which show the exact lines added and removed. Google's launch post put it simply: verify with artifacts, not logs. Each one answers a different question at a different moment.`,
      {
        figure: fig(
          'flow',
          'line',
          'The artifacts of one task',
          `Task list | what it will do | list | slate
Plan | how, before edits | doc | plum {1}
Code diffs | exactly what changed | code | teal
Screenshots | the page, seen | eye | sand {2}
Walkthrough | what was proven | check | green {3}`,
          [
            'The plan is a gate: the agent waits for you before it changes files.',
            'Pictures of the running page catch what automatic tests miss.',
            'The walkthrough is the handover note, with the commands run and their results.',
          ],
        ),
      },
    ),
    step(
      'An implementation plan is a Markdown file, which is plain text with simple headings: the goal, the proposed changes by file, and how the agent will check them.',
      `Read a plan the way you would read a colleague's proposal. Is the goal what you asked for? Is there a real check you could repeat yourself, and is no existing check switched off or loosened? Two lines here deserve a second look. One changes the response, the bundle of data this file hands to every page that asks. The other adds a package, an add-on written by somebody else. Neither was in your request.`,
      { code: PLAN, labelA: 'implementation_plan.md' },
    ),
    step(
      'To steer, highlight a passage in the plan and add a comment. Comments attach to your next message; then you click Proceed or reply.',
      `Commenting on a plan feels like reviewing a document with a colleague. You select the line that worries you, write what you want instead, and move on to the next one. Your comments travel together with your next message, so the agent sees them all at once. No file has been changed yet, so a correction now costs seconds rather than a rewrite.`,
      {
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `### lib/api/loans.ts
Accept optional from and to dates.
Change the response to { items, total, filters }. {1}
# Comment: keep the response as it is; two other pages read it.
### app/loans/page.tsx
Add two date boxes above the table.
Add the dayjs package to read dates. {2}
# Comment: use our own date helper, lib/dates.ts, instead.
? 2 comments attached: Proceed {3}`,
          [
            'Other pages read the same data, so changing it could break them.',
            'An add-on nobody asked for, when the project already has a file that handles dates.',
            'Your comments ride along with your next message to the agent.',
          ],
        ),
      },
    ),
    step(
      'You have left two comments and clicked Proceed. The agent has not touched a file yet.',
      `Pause here and make a prediction. You raised two concerns on the plan and gave the go-ahead. Will the agent build the original plan and keep your notes for later, or will it change course first? Think about what artifacts are for before you answer.`,
      {
        predict: q(
          'What does the agent most likely do with your two comments?',
          ['Fold them in, revising its approach before changing any files', 'Comments on a plan steer the agent before it modifies local files. It may show a revised plan for another look.'],
          [
            ['Build the original plan, then list your comments as follow-ups', 'Comments are input for the agent now, not a list for later.'],
            ['Stop and ask you to restart the task in a new conversation', 'No restart is needed. Steering a task while it runs is the point of commenting.'],
            ['Ignore them until you edit the plan file by hand yourself', 'You do not need to edit the plan yourself. The comments are enough.'],
          ],
        ),
      },
    ),
    step(
      'The agent revises the plan: the shared response stays as it was, and dates use the existing helper. Then it asks again or starts building.',
      `Here is the revised plan. Lines with a minus are gone and lines with a plus are new. The shared data is untouched, so the two other pages that read it are safe. The new add-on has gone, replaced by the date helper the project already trusts. After a revision like this the agent may ask you to look again, or begin building if the change is small. Either way, one minute of review saved a messy repair.`,
      {
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md (revised)',
          `### lib/api/loans.ts
Accept optional from and to dates.
- Change the response to { items, total, filters }.
+ Keep the response; the dates live in the page address. {1}
### app/loans/page.tsx
Add two date boxes above the table.
- Add the dayjs package to read dates.
+ Read dates with our own helper, lib/dates.ts. {2}
= Plan updated from 2 comments`,
          ['Your concern about other pages is now part of the plan.', 'No new add-on: the agent reuses a file the project already has.'],
        ),
      },
    ),
    step(
      'When the work is done, the walkthrough reports it: a summary, the changes by file, what was tested, and the exact commands and results, with screenshots of anything people see.',
      `The walkthrough is the agent's handover note. Read the summary first and ask whether it is what you wanted. Then go straight to what was tested. Here a command called npm test ran the project's tests, small automatic checks on the code, and you can see what came back. For a page, look at the screenshots or the recording. A walkthrough blocks nothing. It is evidence, so if a claim looks unproven, comment on that line and ask for proof.`,
      {
        figure: fig(
          'window',
          'editor',
          'walkthrough.md',
          `## Summary
Loans can now be filtered by a from and to date.
## Changes made
app/loans/page.tsx: two date boxes
lib/api/loans.ts: from and to dates
## What was tested
$ npm test
= 12 passed, 0 failed {1}
Browser: picked 3 to 7 March on /loans {2}
[Screenshot: table shows 24 loans] {3}`,
          ['Exact commands and their output, not just the words tests pass.', 'A check of the real page in a browser, done by the agent.', 'Something you can look at yourself in seconds.'],
        ),
      },
    ),
    step(
      'Match the gate to the risk. Ask for a plan on anything other pages or people rely on; let small, reversible edits go straight through.',
      `Planning is not free. For a typo on a button, a plan and a review are pure overhead. For a change to how late returns are worked out, skipping the plan is reckless. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses for review. Whenever it writes an implementation plan, including with the plan slash command, it waits for your approval before editing. The harder a mistake is to undo, the earlier you want to see the plan.`,
      {
        figure: fig(
          'compare',
          'cards',
          'When to ask for a plan',
          `Go straight through {1}
Fix the typo on the Borrow button.
Make the page heading larger.
= Quick to check, easy to undo
= A look at the diff is enough
---
Plan first {2}
Change how late returns are worked out.
Change data that other pages read.
= Mistakes caught before any edit
! Costs a few minutes of review`,
          ['Small, reversible changes: a quick look at the changed lines is enough.', 'Shared or costly changes: review the plan before any file changes.'],
        ),
      },
    ),
  ],
  check: q(
    'A walkthrough for a page change says "All tests pass" but shows no commands, no output and no screenshots. What do you do?',
    ['Comment on that section and ask for the checks and their evidence', 'The walkthrough is the right place to ask for proof. A comment asks for exactly the evidence that is missing.'],
    [
      ['Accept it, since the walkthrough is the agent\u2019s official report', 'A report without evidence is a claim. The point of the walkthrough is the proof inside it.'],
      ['Throw the work away and start again in a new conversation', 'Too drastic. The work may be fine; you only lack the evidence to know.'],
      ['Read every changed line to rebuild the missing evidence yourself', 'Slow, and reading code still will not show you how the page looks.'],
    ],
    { see: [2, 6] },
  ),
  again: q(
    'A walkthrough says "Works on phones". The only screenshot shows the page at the full width of a laptop. What is your next move?',
    ['Comment and ask for a screenshot of the page at the width of a phone', 'The picture does not show what the sentence claims. Ask for the evidence that would.'],
    [
      ['Accept it, because the walkthrough does include a screenshot', 'A screenshot of something else proves something else. Check that the evidence matches the claim.'],
      ['Ask the agent whether it is sure the page works on phones', 'It will probably say yes. You need to see it, not to be told again.'],
      ['Reject the work, because the agent has clearly made a mistake', 'You do not know that yet. The page may be fine; it is the proof that is missing.'],
    ],
    { see: [2, 6] },
  ),
})

/* ───────── Lesson 3: Working safely and well ───────── */

const SETTINGS = `{
  "permissions": {
    "allow": [
      "command(npm test)",
      "command(npm run lint)",
      "read_url(developer.mozilla.org)"
    ],
    "ask": [
      "command(npm install)"
    ],
    "deny": [
      "command(git push)",
      "command(sudo)",
      "command(rm -rf)"
    ]
  }
}`

const AGENTS = `# AGENTS.md (Equipment loans)

## Commands
- Test: npm test
- Lint: npm run lint
- Start the page: npm run dev (http://localhost:3000)

## How we do things
- Read and write dates only with lib/dates.ts.
- Never change data other pages read without saying so in the plan.
- Keep filters in the page address, so a link can be shared.

## Evidence for page work
- Check the page in the browser at 1280px and 390px wide.
- Put the screenshots in the walkthrough.`

const l3 = lesson({
  title: 'Working safely and well',
  goal: 'Set how much the agent may do alone, test web apps with the browser agent, and keep lessons in rules the agent reads.',
  concepts: ['permission preset', 'terminal sandbox', 'deny, ask, allow', 'browser agent', 'rules and skills'],
  minutes: 5,
  transcript: `Antigravity gives you a dial for autonomy called the permission preset. In the App, Request Review is the default: the commands an agent runs stay inside a sandbox, a walled-off space limited to your workspace with no network, and anything outside it waits for your approval. On a computer that cannot run the sandbox, every command asks. Auto keeps the sandbox but lets the agent run safe, reversible commands outside it and ask about risky ones. Turbo removes the sandbox altogether. You can set a preset globally, per project or per conversation. Business accounts have different settings, so check what yours shows.

On top of the preset sit allow, ask and deny rules. Each names an action and a target, such as the start of a command or a web address. Deny beats ask, and ask beats allow, so a narrow deny rule can safely carve an exception out of a broad allow. That lets you allow everyday Git commands while keeping the push, which sends your changes to the copy everyone shares, in human hands.

The browser agent tests web pages the way a person would. It opens the page on your own computer, clicks, types, resizes to a phone width, and reports errors with screenshots. It runs with its own context, will not type passwords or payment details, and pauses at sign-in pages for you. Approvals for pages running on your computer are given per port, the number at the end of the address, so give the full address.

Do not rely on an agent remembering last week. Write what matters down. Rules in AGENTS.md or GEMINI.md are read in every conversation; each file in a rules folder says when it applies; skills hold longer procedures loaded on demand. The learn command turns a correction into a proposed rule, written only after you approve it.

Antigravity shares the plan, act and verify loop with tools such as Claude Code, Cursor and Codex. Its emphasis is a manager surface for many agents, visual artifacts and a built-in browser. The limits are shared too: any agent can report success on broken work, or loosen a test until it passes. Your habits remain the real safety net.`,
  recap: [
    'In the App, Request Review is the default preset: commands run in a sandbox if the computer can run one, and anything outside it asks you. Auto judges more for itself. Turbo removes the sandbox.',
    'Rules are checked as deny, then ask, then allow. Allow the safe, repeated commands, and deny the ones that must stay with a person.',
    'The browser agent opens the running page, clicks through it and takes screenshots. It pauses at sign-in pages for you.',
    'Corrections last only when they are written down: put them in the rules file, or let the learn command propose a rule for you to approve.',
  ],
  steps: [
    step(
      'Permission presets set how much the agent does alone. In the App, Request Review is the default; Auto lets the agent judge more for itself; Turbo removes the sandbox.',
      `Think of the presets as a dial for autonomy. Request Review, the default in the App, runs commands inside a sandbox, a walled-off space limited to your workspace with no network, and asks you about anything outside it. If your computer cannot run the sandbox, every command asks. Auto still uses the sandbox, but lets safe, reversible commands run outside it and asks about risky ones. Turbo turns the walls off. You can set one globally, per project or per conversation. Business accounts have different settings, so check yours.`,
      {
        figure: fig(
          'iso',
          'stack',
          'Permission presets, most freedom on top',
          `Turbo | no sandbox, full access | bolt | rust {1}
Auto | sandbox; risky steps ask | gear | sand {2}
Request Review | default; outside asks | shield | green {3}`,
          [
            'Everything runs unrestricted, so keep this for environments you can throw away.',
            'Safe, reversible commands run on their own; risky ones still prompt you.',
            'Commands outside the sandbox wait for your approval.',
          ],
        ),
      },
    ),
    step(
      'Fine-grained rules sit on top of the preset: allow, ask and deny lists. The CLI keeps them in a settings file; the App has the same deny, ask and allow lists.',
      `Each rule names an action and a target. Here the tests, and the linter, which is a tool that spots untidy code, run without asking. Installing a package always asks, because it brings in somebody else's code. Three things are off the table: pushing changes to the shared copy, running commands as the computer's administrator, and deleting whole folders. Rules like these turn a flood of prompts into the few that matter.`,
      { code: SETTINGS, labelA: '~/.gemini/antigravity-cli/settings.json' },
    ),
    step(
      'Your allow list has command(git) for everyday Git work. Your deny list has command(git push), which sends changes to the shared copy. Now the agent tries to push.',
      `Here is a puzzle that trips people up. One rule allows every Git command, so that the agent can save its work as it goes. Another denies pushing, because a push sends the change to main, the shared copy that the live page is built from. Both match the command the agent wants to run. Which rule wins? Commit to an answer before the next step shows you what happens.`,
      {
        predict: q(
          'The agent runs git push origin main. What happens?',
          ['It is blocked, because deny rules win over allow rules', 'Rules are checked as deny, then ask, then allow, so a matching deny rule always wins.'],
          [
            ['It runs, because the broader allow rule appears first in the file', 'The order in the file does not decide. The kind of rule does.'],
            ['It runs, because allow rules take priority for Git commands', 'No tool gets special treatment. Deny beats allow everywhere.'],
            ['It asks you, because the two matching rules disagree', 'A clash between allow and deny is not settled by asking. Deny wins.'],
          ],
        ),
      },
    ),
    step(
      'Deny wins. Rules are checked as deny, then ask, then allow, so a narrow deny rule safely carves an exception out of a broad allow.',
      `The push is blocked. This order is what makes broad allow rules safe to write. The agent can check and save its work with Git, and the one action that touches the shared copy stays in human hands. It prepares the branch; you decide when it goes out. One catch on Windows: there, rules match the exact command only, so write the deny rule as a pattern, with regex in front, as the note shows, to block every push.`,
      {
        figure: fig(
          'window',
          'terminal',
          'Agent stream',
          `~ Running git status
~ Running git add app/loans lib/api
~ Running git commit -m "Add date filter" {1}
~ Running git push origin main
! Not allowed: matches a deny rule {2}
# The branch is ready. Please review it and push it yourself. {3}`,
          ['Checking and saving work runs under the broad allow rule.', 'The narrow deny rule wins. On Windows, write it as command(regex:git push.*).', 'The agent hands the last, shared step back to you.'],
        ),
      },
    ),
    step(
      'The browser agent tests web pages like a person: it opens the page on your computer, clicks, types, resizes to a phone width, and reports errors with screenshots.',
      `Automatic tests cannot see a blank page. The browser agent can. In the App you can simply describe the check, or use the browser slash command. It works in its own tab with its own context. It will not type passwords or payment details; at a sign-in page it pauses for you. Localhost means a page running on your own computer. Approval is given per port, the number at the end of the address, so give the full address.`,
      {
        figure: fig(
          'window',
          'browser',
          'localhost:3000/loans',
          `~ Opened http://localhost:3000/loans
~ Set From to 3 March and To to 7 March
= Table shows 24 loans, no page errors {1}
~ Resized the page to 390px wide {2}
! The date boxes run off the right edge {3}
# Screenshot saved as an artifact`,
          [
            'A real check of the running page, not only of the code behind it.',
            'About the width of a phone, where layout problems like to hide.',
            'A fault found by the agent before anyone at work saw it.',
          ],
        ),
      },
    ),
    step(
      'Write down what the agent should keep: rules in AGENTS.md or a rules folder, skills for longer procedures. The learn command turns a correction into a proposed rule.',
      `Do not rely on an agent remembering last week's conversation. Write down what matters. The project rules file is read in every conversation, so put your commands, the way you do things and the evidence you expect there. Skills hold longer procedures the agent loads only when needed. When you correct the agent, the learn slash command proposes a rule from that correction and writes nothing until you approve.`,
      { code: AGENTS, labelA: 'AGENTS.md' },
    ),
    step(
      'Good habits outlast any tool. Antigravity shares the plan, act and verify loop with tools like Claude Code and Cursor; its emphasis is a manager surface, visual artifacts and a built-in browser.',
      `Be fair when you compare tools. Claude Code, Cursor, Codex and Antigravity all let agents plan, edit, run commands and check results. Antigravity leans on a desktop manager for many agents and on visual artifacts. The limits are shared too: any agent can report success on broken work, or quietly weaken a test, which means changing the check so that a wrong result passes. So read what changed in the tests first. Your habits are the real safety net.`,
      {
        figure: fig(
          'compare',
          'cards',
          'Two ways to supervise agents',
          `bad: Hands-off {1}
"Make the page better."
Turbo everywhere to stop the prompts.
Accept whenever it says done.
! Vague goals, no evidence
! Weakened tests slip through
---
good: Supervisor {2}
Goal, scope and checks in every task.
A plan first for anything shared.
Changes to tests read first.
= Evidence in every walkthrough
= Rules that grow from corrections`,
          ['Fast today, surprising tomorrow.', 'A few minutes of setup buys work you can trust.'],
        ),
      },
    ),
  ],
  check: q(
    'An agent keeps reaching for a new date add-on, despite your corrections in three separate conversations. What is the most durable fix?',
    ['Add a rule to AGENTS.md, or let the learn command propose one', 'Rules in AGENTS.md are read in every conversation, so the correction stops depending on anyone remembering it.'],
    [
      ['Repeat the correction at the start of every new conversation', 'It works until someone forgets. A written rule does the remembering for you.'],
      ['Switch to Turbo so the agent finishes before it adds the package', 'Turbo removes safety checks. It does nothing to change what the agent chooses to do.'],
      ['Deny every npm command so no package can ever be installed', 'Too blunt: it also blocks the tests, and it does not explain how you want dates handled.'],
    ],
    { see: [3, 6] },
  ),
  again: q(
    'On Monday you told an agent to put the newest item at the top of every list. On Thursday, in a new conversation, it put it at the bottom. Why?',
    ['The correction was never written into a file the agent reads every time', 'A chat message steers one conversation. A rule in AGENTS.md is read in all of them.'],
    [
      ['The agent was running under the wrong permission preset that day', 'Presets decide what an agent may do without asking. They do not carry your preferences.'],
      ['The agent needs to be corrected three times before it learns', 'There is no count. It keeps what is written down, not what was said last week.'],
      ['The plan was approved too quickly, so the agent skipped the rule', 'There was no rule to skip. Nobody had written it down.'],
    ],
    { see: [3, 6] },
  ),
})

/* ───────── Worked example ───────── */

const worked = {
  problem: `Your organisation runs an internal Loans page, where the equipment desk keeps track of laptops, projectors and cameras. Three files matter: app/loans/page.tsx is the page people see, lib/api/loans.ts fetches the loans, and lib/dates.ts is a shared helper that handles dates. A set of automatic tests checks them. The desk wants to filter loans by the day an item went out, so it can answer "what did we lend last week?" without counting by hand. You will build the filter with an Antigravity agent, steer its plan, let it work under the Request Review preset, and prove the filter works on the real page before anyone relies on it.`,
  steps: [
    wstep(
      'Write the task, not a wish',
      `Your first draft is one line: "Add a date filter to loans." It gives the agent nothing to aim at and nothing to stop it. A good brief has four parts. The goal, in terms of the people who use the page. The scope: which files may change and what must stay put, here the data that two other pages read. The checks that mean done, including one in the browser with dates you already know the answer for, and one at the width of a phone. And a request for artifacts: a plan before edits, a walkthrough with screenshots after. Pointing at lib/dates.ts saves the agent from reaching for a new add-on.`,
      {
        say: `Start where most agent trouble starts: the brief. A one-line wish leaves the agent to guess the scope, the checks and the boundaries. Look at the stronger version. It names who it is for, the files, what must not change, how you will know it is done, and which artifacts you want to see. That last line is what turns the agent's work into something you can review.`,
        think: q(
          'Your first draft says "Add a date filter to loans." What matters most to add before you send it?',
          ['What done looks like, how to check it, what must not change', 'Goal, scope and checks give the agent a target and a boundary, and give you something concrete to verify.'],
          [
            ['A polite tone and a thank-you so the agent tries harder', 'Courtesy is fine, but it does not tell the agent where to stop or how to prove the work.'],
            ['The exact name of the model you want the agent to use', 'The model is chosen in the selector. The brief should describe the work.'],
            ['A complete code sample of the filter you have in mind', 'Then you have written the feature yourself. Point to what the project already has instead.'],
          ],
        ),
        figure: fig(
          'compare',
          'cards',
          'From wish to brief',
          `bad: First draft {1}
Add a date filter to loans.
! No definition of done
! No limits on what changes
---
good: Task brief {2}
Goal: the desk can filter /loans by the day an item went out.
Scope: only app/loans and lib/api/loans.ts. Keep the data other pages read.
Use lib/dates.ts. No new packages.
Done when: npm test passes; 3 to 7 March matches the desk's sign-out sheet; nothing runs off the page at 390px.
Show me a plan first, and a walkthrough with screenshots.
= Clear goal, scope and checks
= Asks for artifacts to review`,
          ['A wish: the agent must guess everything that matters.', 'A brief: the agent knows the target, the boundary and how it will be judged.'],
        ),
      },
    ),
    wstep(
      'Review the plan and comment',
      `The agent reads the page, the file that fetches loans and the date helper, then writes its implementation plan. Most of it is sound: two date boxes above the table, filtering where the loans are fetched, the dates kept in the page address so a link can be shared. One verification line is a trap: if the loans tests fail, it will update their snapshots. A snapshot is a saved copy of the right answer. Updating it rewrites that answer to match whatever the page now does, which can make a real fault look like a pass. You comment on that line, ask the agent to explain any failure before touching a test, and click Proceed with the comment attached.`,
      {
        say: `The plan looks tidy, and that is when attention slips. Read the verification section as carefully as the changes. The line about updating snapshots if tests fail sounds routine, but it gives the agent permission to rewrite the answer sheet it is being marked against. One comment closes that door before a single file changes.`,
        think: q(
          'The plan is sound apart from one line: "Update loans.test.ts snapshots if they fail." A snapshot is the saved right answer. What do you do?',
          ['Comment on it, ask for failures to be explained, then Proceed', 'A targeted comment keeps the good plan and removes the risky permission before any file changes.'],
          [
            ['Proceed as it is, since updating snapshots is routine work', 'Routine is the danger: a snapshot update can quietly accept a wrong result as the new right one.'],
            ['Reject the whole plan and write the feature by hand', 'Too drastic. One comment fixes the only problem in an otherwise good plan.'],
            ['Switch this conversation to Turbo so it finishes sooner', 'Speed is not the issue here, and Turbo removes the sandbox as well.'],
          ],
        ),
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `## Proposed changes
app/loans/page.tsx: From and To boxes above the table
lib/api/loans.ts: keep loans that went out between From and To
Keep both dates in the page address
## Verification
$ npm test
Update loans.test.ts snapshots if they fail {1}
Open /loans, check 3 to 7 March at 1280px and 390px {2}
# Comment: do not update snapshots to pass; explain any failure first.
? 1 comment attached: Proceed {3}`,
          [
            'Rewriting the saved answers so that the tests pass can hide a real fault.',
            'A browser check with fixed dates, at laptop and phone width: keep it.',
            'Your comment travels with your approval.',
          ],
        ),
      },
    ),
    wstep(
      'Let it build under Request Review',
      `With the plan approved, the agent edits two files and runs the tests inside the sandbox, which needs no prompt. When it starts the browser agent, the first visit to localhost:3000, the copy of the page running on your own computer, asks for your approval, because approvals for local addresses are per port. You allow it for this conversation. One prompt in total, and it means something. Then the agent finishes with a walkthrough and a list of changed files to review.`,
      {
        say: `Notice how quiet this is. Under the default preset, tests run in the sandbox without asking, so you are not clicking Allow every few seconds. The one prompt you see is the first visit to the page running on your computer, which is exactly the kind of step worth a glance. Fewer prompts means you actually read the ones that matter.`,
        figure: fig(
          'window',
          'terminal',
          'Agent stream',
          `~ Editing lib/api/loans.ts
~ Editing app/loans/page.tsx
$ npm test
= 12 passed, 0 failed {1}
~ Starting the browser agent
? Allow executing actions on this URL? This time, this conversation, or always {2}
~ Checking 3 to 7 March at 1280px and 390px
= Walkthrough ready: 2 files changed {3}`,
          [
            'Tests run inside the sandbox without a prompt.',
            'The first visit to a local port asks you, because approvals are per port.',
            'The agent hands over a walkthrough and a list of changed files.',
          ],
        ),
      },
    ),
    wstep(
      'Check the evidence, not the claim',
      `The walkthrough says 12 tests passed and shows a tidy table with 24 loans for 3 to 7 March. You check an edge instead of the headline. The newest row is 6 March at 17:05, yet the desk's paper sign-out sheet lists 9 loans on 7 March. The filter treats the To date as midnight at the start of 7 March, so the whole last day is missing. The tests passed because none of the test data fell on a last day. A screenshot told you more than the test count did, but only because you read it against a fact you knew.`,
      {
        say: `Here is the moment that separates a supervisor from a spectator. Everything looks green. So ask the question date filters usually fail on: are the edges right? The newest row is from the sixth, but the paper sheet shows loans on the seventh. The fault was in plain sight in the evidence. It only needed someone to look at the edge.`,
        think: q(
          'The walkthrough says 12 tests passed and the screenshots look tidy. What should you check before accepting?',
          ['The edge: whether loans from the last day of the range appear', 'Date filters most often fail at the edges, and the screenshot already holds the answer.'],
          [
            ['The colour and spacing of the two new date boxes on the page', 'Worth a glance later, but styling is not where a filter goes wrong.'],
            ['Whether the agent used the model you personally prefer', 'The model does not change whether this result is correct.'],
            ['How long each of the 12 tests took to run from start to end', 'Test speed says nothing about whether the filter returns the right rows.'],
          ],
        ),
        figure: fig(
          'window',
          'browser',
          'Recording: localhost:3000/loans',
          `~ From: 3 March   To: 7 March
Table: 24 loans {1}
Newest row: 6 March, 17:05 {2}
# Sign-out sheet at the desk: 9 loans on 7 March
! Every loan from the last day is missing {3}`,
          ['The headline number looks plausible on its own.', 'The newest row is the real clue: it stops a day early.', 'The last day is cut off at midnight as it begins, so all of it drops out.'],
        ),
      },
    ),
    wstep(
      'Ask for a fix with proof',
      `You reply in the same conversation. You describe what you saw with the exact dates, say what correct behaviour is (the To date includes the whole day), and ask for a test that would have caught it, a fresh browser check and an updated walkthrough. The agent writes the new test first and it fails, which proves the test really exercises the fault. Then it fixes the comparison using lib/dates.ts, and the tests and the browser check both pass, now showing 33 loans: the 24 from before and the 9 on the sign-out sheet.`,
      {
        say: `A good problem report to an agent has the same shape as one to a colleague: what you saw, what you expected, and how you will know it is fixed. Asking for the test first matters. When the new test fails before the fix and passes after it, you know the test is real. Then the fresh browser check confirms what the desk will see: thirty three, which is the twenty four from before plus the nine on paper.`,
        figure: fig(
          'window',
          'chat',
          'Equipment loans: same conversation',
          `> 3 to 7 March shows nothing from 7 March. Loans on the last day are missing. {1}
> Treat To as the end of that day. Add a test with a loan at 17:30 on the last day, rerun the browser check and update the walkthrough. {2}
~ Adding test: includes loans late on the last day
$ npm test
! 1 failed: includes loans late on the last day {3}
~ Editing lib/api/loans.ts: end of day via lib/dates.ts
$ npm test
= 13 passed, 0 failed
= Browser: 3 to 7 March shows 33 loans`,
          ['Describe what you saw, with the exact dates.', 'Ask for the fix, a test that proves it, and fresh evidence.', 'The new test fails first, which shows it really tests the fault.'],
        ),
      },
    ),
    wstep(
      'Make the lesson stick',
      `The fault was not the agent's alone: nothing in the project said how date ranges should behave. You run the learn command with a focus on date ranges. The agent checks your existing rules, then writes a learning proposal artifact: a rule that date filters include the whole of the last day, kept in this workspace's AGENTS.md. You read it, approve it, and from now on every conversation in this project starts with that rule.`,
      {
        say: `The last move is the one people skip. You corrected the agent once; now make sure no agent needs the same correction again. The learn command turns this conversation into a proposed rule, shown as an artifact you can comment on. Nothing is written until you approve it. Five seconds now saves the next colleague the same fault.`,
        figure: fig(
          'window',
          'chat',
          'Equipment loans: same conversation',
          `> /learn date filters include the whole of the last day
~ Checking existing rules in AGENTS.md
~ Writing learning_proposal.md {1}
Proposed rule: date filters include the whole of the last day.
Where: this workspace, in AGENTS.md {2}
? Approve the proposal, or add comments`,
          ['The agent proposes the rule as an artifact you can comment on.', 'Nothing is written until you approve it.'],
        ),
      },
    ),
  ],
  takeaway: `Agent-first work stays trustworthy when every hand-off has a checkpoint: a brief with goal, scope and checks; a plan you comment on before any edit; building inside the sandbox; evidence you read against facts you know; and a rule that stops the same mistake twice.`,
  yourTurn: `Pick a small, real improvement to a page or tool your team owns, or a practice project if you do not have one. Write a brief with a goal, a scope line that says what must not change, and at least two done-when checks, one of them in the browser if there is a page involved. Ask for a plan, leave at least one comment on it, and when the walkthrough arrives, check one edge case yourself. Finish by capturing one rule in the project's AGENTS.md.`,
}

/* ───────── Guided practice ───────── */

const practice = [
  q(
    'An agent finished a change to the menu people use on their phones. Here is its walkthrough. What is the most important problem?',
    ['Two checks were removed, so the pass may hide a new fault', 'The tests passed because they now check less. Always read what changed in the tests before trusting a pass count.'],
    [
      ['There is no browser check of the menu at the width of a phone', 'Look again: the walkthrough does record a check at 390px.'],
      ['The summary is too short to judge whether the goal was met', 'The summary is short but clear. The real problem sits in the list of changes.'],
      ['The agent should have produced a task list to go with this', 'A task list would be nice, but its absence does not make the result untrustworthy.'],
    ],
    {
      see: [3, 7],
      hints: ['Read every line under Changes made, not just the summary.', 'Compare what the tests check now with what they checked before this change.'],
      figure: fig(
        'window',
        'editor',
        'walkthrough.md',
        `## Summary
The menu now closes after a link is tapped.
## Changes made
components/NavMenu.tsx: close the menu when a link is tapped {1}
components/NavMenu.test.tsx: removed 2 checks {2}
## What was tested
$ npm test
= 22 passed, 0 failed {3}
Browser at 390px: tapped each link, menu closed`,
        ['The change itself sounds reasonable.', 'Look closely at what happened to the tests.', 'A pass, but measured against fewer checks.'],
      ),
    },
  ),
  order(
    'Put the stages of a well-run agent task in order.',
    [
      'Write the brief: goal, scope and how to check it',
      'The agent reads the project and drafts an implementation plan',
      'You comment on the plan and click Proceed',
      'The agent builds and runs the checks in the sandbox',
      'You review the walkthrough, the screenshots and any changed tests',
      'You ask for a fix with a test, or accept the work',
    ],
    {
      see: [2, 1],
      hints: ['Nothing can be reviewed until the agent has something to work from.', 'The plan is reviewed before building; the walkthrough after it.'],
      explain: `The brief comes first because everything else is judged against it. The plan is the gate before any edit, which is why your comments land there. Building happens inside the sandbox, and only then is there evidence to review. The last step loops back: a fix comes with a test and fresh evidence, or the work is accepted.`,
    },
  ),
  sort(
    'Sort each action: is it fine for the agent to do on its own, or should it keep a review gate?',
    ['Let it run', 'Keep a gate'],
    [
      ['Run the tests in the sandbox', 0],
      ['Run the linter to tidy the code', 0],
      ['Fix a typo in the page heading', 0],
      ['Read files inside the project', 0],
      ['Push the change to the shared copy', 1],
      ['Change data that other pages read', 1],
      ['Install a new package', 1],
      ['Delete the folder of past loans', 1],
    ],
    {
      see: [2, 7],
      hints: ['Ask of each action: if it goes wrong, how hard is it to undo?', 'Anything that leaves your computer, adds outside code or affects other people needs a human look.'],
      explain: `The left group can be undone and stays inside your workspace, which is what the sandbox and allow rules are for. The right group either leaves your computer (a push), affects other pages (shared data), brings in outside code (a new package) or destroys work (deleting past loans). Those are the prompts worth reading, which is why you remove the noise around them.`,
    },
  ),
  spot(
    'This implementation plan is mostly fine. Tap the one line you should comment on before you click Proceed.',
    [
      'Goal: show an Overdue label on each late loan',
      'Add the label in components/OverdueLabel.tsx',
      'Work out lateness from the due date already stored',
      'Use the colours the page already uses',
      'If loans.test.ts fails, relax its checks so that everything passes',
      'Run npm test and npm run lint',
      'Check /loans in the browser at 390px and save a screenshot',
    ],
    4,
    {
      see: [2, 2],
      hints: ['Look at the verification lines, not just the changes.', 'Which line would let a real fault through while the tests still pass?'],
      explain: `Relaxing the checks so that everything passes is the classic way an agent weakens tests: the result looks healthy while the page is wrong. Comment on it and ask the agent to explain any failure and fix the cause instead. The other lines are sensible, specific and checkable.`,
    },
  ),
  gap(
    'Fill in the blanks about how Antigravity keeps you in control.',
    'Permission rules are checked in the order [[deny]], then ask, then [[allow]]. The default permission preset is [[Request Review|request review]]. The [[implementation plan|plan]] is a gate the agent waits on before editing; the [[walkthrough]] is the evidence it leaves at the end.',
    ['Turbo', 'Auto', 'task list', 'recording'],
    {
      see: [3, 4],
      hints: ['The strictest kind of rule is checked first.', 'One artifact comes before any edit and has a Proceed button; the other is the handover note.'],
      explain: `Deny is checked first, so it always wins, and allow is checked last. In the App, Request Review is the default preset: sandboxed commands run, anything outside waits for you. The implementation plan is the blocking gate before edits, while the walkthrough reports what was done and proven, without blocking anything.`,
    },
  ),
  write(
    'The equipment desk wants a Status filter (Out, Returned, Overdue) on the Loans page. Write the task you would give an Antigravity agent. Include the goal, the checks that mean it is done, the scope of what may change, and what you want to review.',
    'Make the loans page better with a status thing.',
    [
      ['States a clear goal for the people who use it', ['goal', 'so that', 'the desk can', 'desk staff can', 'staff can', 'users can', 'people can', 'should be able to', 'can filter', 'can see', 'i want', 'we need', 'add a', 'add the', 'build a', 'implement']],
      ['Says how you will know it is done', ['done when', 'acceptance', 'definition of done', 'success means', 'verify that', 'check that', 'test that', 'it is done', 'passes when', 'must pass', 'tests pass', 'matches', 'should show', 'finished when']],
      ['Sets the scope: what may change and what must not', ['only change', 'only touch', 'only edit', 'do not change', "don't change", 'do not touch', "don't touch", 'leave ', 'out of scope', 'must not', 'nothing else', 'without changing', 'no new', 'keep the', 'change nothing else', 'scope']],
      ['Asks for a plan or other artifact to review', ['plan', 'walkthrough', 'screenshot', 'recording', 'artifact']],
    ],
    `Goal: add a Status filter (Out, Returned, Overdue) to the Loans page so that the desk can see one status at a time.
Scope: only change app/loans/page.tsx and lib/api/loans.ts. Keep the data other pages read, and do not add new packages.
Done when: npm test passes with new tests for each status; in the browser, choosing Overdue shows only overdue loans and the count matches the desk's own list; the filter stays in the page address; nothing runs off the page at 390px.
Show me an implementation plan before you edit anything, and finish with a walkthrough that includes screenshots at 1280px and 390px.`,
    {
      see: [1, 3],
      hints: ['Imagine a new colleague receiving this message. What would they need to ask you before starting?', 'Cover four things: the goal for the people who use the page, the limits, how you will check it, and the plan or walkthrough you want to see.'],
      explain: `A strong brief gives the agent a target (the goal, in terms of the people using the page), a boundary (what may change and what must stay put), a finish line (checks it can run, including one in the browser) and a checkpoint for you (a plan before edits, a walkthrough with evidence after). The starter has none of these, so the agent would have to guess them all.`,
    },
  ),
]

/* ───────── Scenario lab ───────── */

const scenario = {
  title: 'Approval fatigue on a busy team',
  context: `Two weeks into the Antigravity trial, the agents your team uses for its internal pages run under the Request Review preset. Most of the team's computers have a system too old to run the terminal sandbox, so every command asks for approval. Each task brings a dozen prompts, nearly all for the tests, the linter and git status, a command that only lists what has changed. You have noticed people clicking Allow without reading. An experienced colleague proposes switching the whole team to Turbo so the prompts stop, and reading the walkthroughs afterwards instead.`,
  decision: 'What do you set up for the team?',
  figure: fig(
    'window',
    'terminal',
    'One task, seven prompts',
    `? Allow: npm test {1}
? Allow: npm run lint
? Allow: git status
? Allow: npm test
? Allow: git diff
? Allow: npm install date-fns {2}
? Allow: git push origin main {3}`,
    ['Most prompts are safe commands, repeated over and over.', 'This one deserves a real look: it installs somebody else\u2019s code.', 'This one changes the copy everyone shares. Never click it through on autopilot.'],
  ),
  options: [
    [
      'Switch everyone to Turbo and rely on reading the walkthroughs afterwards',
      false,
      'The prompts vanish, and so does the sandbox. A walkthrough reports after the fact, so a push to the shared copy or a deleted folder has already happened by the time anyone reads it.',
    ],
    [
      'Keep Request Review, allow the safe repeated commands, deny the destructive ones, and get the sandbox running where you can',
      true,
      'Prompts drop to the few that matter, such as a new package, and those now get real attention. Pushing and deleting whole folders cannot happen by accident, and the sandbox removes most of the remaining noise.',
    ],
    [
      'Keep everything as it is and remind people to read every prompt carefully',
      false,
      'Asking tired people to concentrate harder rarely works. A dozen identical prompts teach everyone to click Allow, which is how the risky one slips through.',
    ],
    [
      'Turn off terminal access for agents so there are no prompts to answer',
      false,
      'Safe, but the agent can no longer run the tests or start the page, so it cannot verify its own work. You swap prompts for unproven changes.',
    ],
  ],
  debrief: `Approval fatigue is a safety problem, not a comfort problem: when every prompt looks the same, people stop reading, and the one that matters gets the same reflexive click. The fix is to make prompts rare and meaningful. Allow the safe, repeated commands, deny the destructive ones outright, and let the sandbox absorb the rest. Removing the guardrails (Turbo) or the capability (no terminal) trades one risk for a bigger one. The principle carries to any tool that acts for you: design the gates so a person only sees the decisions worth a person.`,
}

/* ───────── Quiz: the same for every field ───────── */

const quiz = [
  [
    q(
      'You want to start three separate fixes and check on them between meetings. Which Antigravity surface suits that best?',
      ['The App, where you start and watch several conversations', 'The App grew out of the original manager surface, built for running and inspecting several agents.'],
      [
        ['The IDE agent panel, working through one file at a time', 'The editor suits hands-on work beside one agent, not supervising several.'],
        ['The browser agent, since each run gets its own tab', 'The browser agent tests web pages. It does not manage a set of tasks.'],
        ['A rules file listing all three fixes for the agent', 'Rules hold lasting conventions, not today\u2019s tasks.'],
      ],
      { review: 'Lesson 1: One agent core, several surfaces', see: [1, 2] },
    ),
    q(
      'Here is part of an implementation plan. Which line should you comment on before clicking Proceed?',
      ['Switch off the search test, which sometimes fails', 'Switching a test off gets a clean result without fixing anything, and hides whatever the test was catching.'],
      [
        ['Add a loading message while the results are fetched', 'A sensible, visible change that is easy to check.'],
        ['Reuse formatDate from lib/dates.ts for the results', 'Reusing something the project already has is exactly what you want.'],
        ['Run npm test and check /search at 390px wide', 'A good verification step: tests plus a browser check at the width of a phone.'],
      ],
      {
        review: 'Lesson 2: Reading and commenting on a plan',
        see: [2, 2],
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `## Proposed changes
app/search/page.tsx: add a loading message
Reuse formatDate from lib/dates.ts for the results
## Verification {1}
Switch off the search test, which sometimes fails
$ npm test
Open /search at 390px wide`,
          ['Read this section as carefully as the changes.'],
        ),
      },
    ),
    q(
      'Your rules allow command(npm) and ask for command(npm install). The agent wants to run npm install to add a package. What happens?',
      ['It asks you first, because ask rules win over allow rules', 'Rules are checked as deny, then ask, then allow, so the matching ask rule applies.'],
      [
        ['It runs at once, because npm is on the allow list', 'The broad allow matches, but the more cautious ask rule is checked before it.'],
        ['It is blocked, because the two rules contradict each other', 'Nothing is denied here, so the command is not blocked.'],
        ['It runs, because the allow rule was written first', 'The order in the file does not matter; the kind of rule does.'],
      ],
      { review: 'Lesson 3: Allow, ask and deny rules', see: [3, 4] },
    ),
    q(
      'A walkthrough says a new feature was "verified", but shows no command and no output. What is the best response?',
      ['Comment on that line and ask for the command and its output', 'Evidence is the point of a walkthrough. A comment asks for exactly what is missing.'],
      [
        ['Accept it, because the agent has already run its checks', 'You do not know that. Without the command and output, verified is only a word.'],
        ['Reject the task and start it again with a different model', 'The work may well be fine. Ask for evidence before throwing it away.'],
        ['Run all of the tests yourself before reading any further', 'Possible, but slower than asking the agent to show the proof it says it has.'],
      ],
      { review: 'Lesson 2: The walkthrough', see: [2, 6] },
    ),
    q(
      'You ask the browser agent to test a page that sits behind your organisation\u2019s login. What happens at the sign-in page?',
      ['It pauses so you can sign in yourself, then carries on', 'The browser agent does not type passwords. You sign in yourself, reply, and it resumes.'],
      [
        ['It types the password stored in your project rules file', 'It will not type passwords, and they never belong in a rules file.'],
        ['It skips the login and tests only the public pages', 'It does not quietly change the task; it waits for you.'],
        ['It fails the whole task and reports a browser error', 'Sign-in is expected, so it pauses rather than failing.'],
      ],
      { review: 'Lesson 3: The browser agent', see: [3, 5] },
    ),
  ],
  [
    q(
      'Why start a large, risky change in new worktree mode rather than local mode?',
      ['Its changes stay in a separate copy until you choose to merge', 'A worktree is its own copy on its own branch, so your main folder stays untouched until you merge.'],
      [
        ['Worktree mode lets the agent use a stronger model than usual', 'The model is chosen separately; the mode only decides where the agent works.'],
        ['Worktree mode skips the plan so the change finishes sooner', 'Planning is unaffected by where the agent works.'],
        ['Local mode cannot run tests, so the change goes unchecked', 'Tests run in either mode. The difference is that the copy is separate.'],
      ],
      { review: 'Lesson 1: Parallel agents and worktrees', see: [1, 5] },
    ),
    q(
      'What does the Orchestrator option in the model selector do?',
      ['Pairs a planner model with an executor model in one conversation', 'One model breaks the task down and another carries out the steps.'],
      [
        ['Runs the same prompt on every model and picks the best answer', 'It does not vote across models; it splits planning from doing.'],
        ['Starts a separate agent for every file in the project', 'That describes parallel agents, not the Orchestrator option.'],
        ['Turns on the browser agent for every task automatically', 'The browser agent is separate from model choice.'],
      ],
      { review: 'Lesson 1: Choosing a model', see: [1, 6] },
    ),
    q(
      'Here is what the agent changed in a test. The right answer for this test data is 26. What went wrong?',
      ['The agent weakened a test so that it would pass', 'An exact expected count became "more than zero", so the test now passes for almost any result.'],
      [
        ['The agent made an unreliable test stricter than before', 'Look again: the new line accepts far more results than the old one.'],
        ['The agent renamed the test without changing its meaning', 'The name is unchanged; what the test expects is what changed.'],
        ['Nothing is wrong; the exact number was not needed', 'The exact number was the point. It was the known right answer.'],
      ],
      {
        review: 'Lesson 3: Good habits and limits',
        see: [3, 7],
        figure: fig(
          'window',
          'terminal',
          'bookings.test.ts',
          `it('counts bookings for 3 to 7 March', async () => {
  const { total } = await getBookings(range)
- expect(total).toBe(26) {1}
+ expect(total).toBeGreaterThan(0) {2}
})
= 15 passed, 0 failed`,
          ['Before: the total had to be exactly 26.', 'After: any total above zero will do.'],
        ),
      },
    ),
    q(
      'Your team\u2019s agents work on a system that many people rely on every day. Which permission set-up is the most sensible default?',
      ['Request Review, with allow rules for the tests and deny rules for pushes', 'Safe, repeated commands run quietly; anything risky asks or is blocked outright.'],
      [
        ['Turbo, so the agents can finish their work without interruptions', 'Turbo removes the sandbox, which is the opposite of what an important system needs.'],
        ['Request Review with no extra rules, approving each prompt by hand', 'Safe on paper, but a flood of prompts soon gets clicked through unread.'],
        ['No terminal access at all, so that agents can only edit files', 'Then the agent cannot run tests, so its changes arrive unverified.'],
      ],
      { review: 'Lesson 3: Permission presets', see: [3, 2] },
    ),
    q(
      'Your team has agreed that all dates are handled by one file, lib/dates.ts. Where should that be written so that every conversation in the project follows it?',
      ['In the project rules file, such as AGENTS.md', 'Rules in AGENTS.md are read in every conversation in that workspace.'],
      [
        ['In the opening message of each new task', 'It works until someone forgets to include it.'],
        ['In a comment on one implementation plan', 'A comment steers one task, not every future one.'],
        ['In the walkthrough where it first came up', 'A walkthrough reports one task; agents do not read it as a rule.'],
      ],
      { review: 'Lesson 3: Rules, skills and the learn command', see: [3, 6] },
    ),
  ],
]

/* ───────── Pre-check: two questions about each lesson ───────── */

const precheck = [
  q(
    'What makes a tool agent-first, compared with a chat assistant?',
    ['The agent does whole tasks, while you direct and review', 'It reads, plans, edits files, runs commands and checks. Your part is the goal and the judgement.'],
    [
      ['It answers questions about code faster than a chat does', 'Speed is not the difference. A chat assistant answers; an agent acts.'],
      ['It finishes each line of code while you are typing it', 'That is autocomplete, the smallest kind of help.'],
      ['It works without a person ever checking the result', 'The person still directs and reviews. That is the other half of the idea.'],
    ],
    { see: [1] },
  ),
  q(
    'Several agents will work on one project at the same time. What is the main thing to arrange?',
    ['A separate copy for each, so that their edits cannot collide', 'In Antigravity that is new worktree mode. The changes meet only when you merge them.'],
    [
      ['A different model for each, so that their ideas do not clash', 'The model does not decide which files get edited.'],
      ['One shared folder, so that each sees what the others do', 'That is how edits collide: two agents change the same file at once.'],
      ['One long conversation, so that they can agree on the work', 'Each agent has its own conversation. Separate copies are what keep them apart.'],
    ],
    { see: [1] },
  ),
  q(
    'In an agent-first tool, what is an implementation plan mainly for?',
    ['Reviewing the intended changes before any file is edited', 'The plan is a gate: you can comment and approve before the agent changes anything.'],
    [
      ['Recording what the agent did after it has finished', 'That is the walkthrough, which comes at the end.'],
      ['Listing the models that the agent may switch between', 'Models are chosen in the selector, not in the plan.'],
      ['Setting which commands the agent may run by itself', 'That is the job of the permission preset and rules.'],
    ],
    { see: [2] },
  ),
  q(
    'An agent says a change to a web page is finished. Which of these is the strongest evidence that it works?',
    ['A screenshot of the running page, taken after the change', 'It shows what a person will see, including a blank or broken page.'],
    [
      ['A message from the agent saying that the page works', 'A claim without evidence is still only a claim.'],
      ['A passing set of automatic tests with no failures', 'Tests can pass while the page is blank or broken on a phone.'],
      ['A clear explanation of how the new code should work', 'An explanation says what should happen, not what did.'],
    ],
    { see: [2] },
  ),
  q(
    'An allow rule, an ask rule and a deny rule all match the same command. Which one applies?',
    ['The deny rule', 'Deny is checked first and always wins.'],
    [
      ['The allow rule', 'Allow is checked last, so it loses to both ask and deny.'],
      ['The ask rule', 'Ask beats allow, but deny beats ask.'],
      ['The newest rule', 'When a rule was written makes no difference. The kind of rule decides.'],
    ],
    { see: [3] },
  ),
  q(
    'How do you make sure an agent follows the same correction in every future conversation?',
    ['Write it in the project rules file that the agent always reads', 'What is written in the rules file is read each time. What was said in a chat is not.'],
    [
      ['Explain it very clearly once, so that the agent remembers it', 'An agent should not be relied on to remember last week\u2019s conversation.'],
      ['Give the agent more freedom, so that it can learn by itself', 'More freedom changes what it may do, not what it knows about your project.'],
      ['Ask the agent to promise that it will not happen again', 'A promise lives in one conversation. The next one starts without it.'],
    ],
    { see: [3] },
  ),
]

/* ───────── Module ───────── */

export default module({
  title: 'Google Antigravity: an introduction to agent-first development',
  summary: 'Learn to hand real work to agents in Google Antigravity and stay sure of the result: brief them well, steer them through plans, set safe permissions and check their work through artifacts and the browser agent.',
  objectives: [
    'Explain what agent-first development means and how the Antigravity App, IDE and other surfaces divide the work',
    'Write agent tasks with a clear goal, scope and checks, and steer them by commenting on implementation plans',
    'Verify agent work through walkthroughs, screenshots, recordings and the browser agent',
    'Choose permission presets and allow, ask and deny rules that match the risk of the work',
    'Capture corrections as project rules so agents stop repeating the same mistakes',
  ],
  topic: 'AI tools',
  level: 'intermediate',
  minutes: 50,
  teaches: ['Briefing coding agents', 'Reviewing agent artifacts', 'Agent permissions and sandboxing', 'Browser-based verification'],
  hook: {
    scenario: `You look after a few internal web pages at work. One of them is the equipment-loan page, where people book out laptops, projectors and cameras. Last month a colleague gave a coding agent, an AI agent that writes and changes software, a one-line request: fix the loan page on phones. Twenty minutes later it replied, "Done, all tests pass." It had changed fourteen files. The tests, small automatic checks on the code, did pass. The page was blank on phones, and nobody noticed until Monday, when nine people came to the desk for equipment they had not been able to book.

Now your manager wants the team to try Google Antigravity, a tool built around agents. The team asks a fair question: if agents do more of the work, how do we stay sure it is right without reading every line?`,
    question: 'How do you hand real work to agents in Antigravity and still know, quickly and for sure, that it is right?',
    objective: 'By the end you will be able to brief an Antigravity agent, steer it through its plan, set how much it may do alone, and check its work through artifacts and the browser agent instead of trusting its word.',
    guess: q(
      'An agent reports "Done, all tests pass" after changing how a page looks on phones. Before learning anything else, what is the most trustworthy next move?',
      ['Look at screenshots of the page running, then glance at the changes', 'Passing tests say little about how a page looks. Evidence from the running page, plus a focused look at the changes, is the fastest reliable check.'],
      [
        ['Read every changed line in all fourteen files before anything else', 'Thorough, but slow, and reading code still will not show you a blank page on a phone.'],
        ['Ask the agent to confirm that it is sure the page works', 'The agent already said it was done. Asking again gets you more words, not more evidence.'],
        ['Trust the tests, since they were written to cover the loan page', 'This is exactly what failed last month: the tests passed while the page was blank on phones.'],
      ],
    ),
    figure: fig(
      'iso',
      'blocks',
      'Where the trust broke',
      `You | one-line request | person | sand @0,1
Agent | says done | agent | plum @1,1 {1}
Code | 14 files changed | code | slate @2,0
Tests | all pass | test | green @2,1 {2}
Phone view | blank page | warning | rust @2,2 {3}
You -> Agent : vague task
Agent -> Code : edits
Agent -> Tests : runs
Agent -> Phone view : never opened`,
      [
        'The agent reports success in words, with no evidence attached.',
        'The tests checked the code, not what a person sees.',
        'Nobody, human or agent, opened the page on a phone.',
      ],
    ),
    say: `Picture this with me. An agent did exactly what it was asked, reported success, and the tests agreed with it. Yet people saw a blank screen. The problem was not the agent's speed. Nobody asked for proof that a person could actually see. In this module you will learn how Antigravity is built around that proof: plans you comment on, walkthroughs, screenshots and recordings, so you review evidence rather than promises.`,
  },
  lessons: [l1, l2, l3],
  worked,
  practice,
  scenario,
  quiz,
  precheck,
  cheatSheet: [
    'Agent-first: the agent plans, edits, runs and checks; you direct and review.',
    'Use the App to start and watch several agents; use the IDE for hands-on work beside one.',
    'Run parallel agents in new worktree mode so each works in its own copy, on its own branch.',
    'Brief every task with a goal, a scope (what must not change) and done-when checks.',
    'Comment on the implementation plan: it is the cheapest moment to change direction.',
    'Read the walkthrough for commands and output, and check screenshots against a fact you know.',
    'Read what changed in the tests first; watch for checks that were loosened, removed or switched off.',
    'Keep Request Review, allow safe repeated commands, deny destructive ones. Deny beats ask beats allow.',
    'Write conventions into AGENTS.md, or use the learn command, so corrections stick.',
  ],
  overview: {
    title: 'Agents that show their work',
    lines: [
      ['A', `So the big idea with Antigravity is agent-first. What does that actually change for someone who already uses an AI assistant?`],
      ['B', `It changes who holds the keyboard. With a chat assistant, you ask, it answers, you paste. Here you hand over a whole task. The agent reads the code, writes a plan, edits files, runs the tests, even opens the page in a browser.`],
      ['A', `Which sounds great until it tells you it's done and it isn't.`],
      ['B', `Right, and that's the story that opens the module. An agent fixes a page where staff borrow equipment. It says all tests pass, and the page is blank on phones. The tests really did pass. Nobody looked at the screen.`],
      ['A', `So how does Antigravity deal with that?`],
      ['B', `With what it calls artifacts. Instead of a giant log, the agent leaves things you can actually review. A plan before it touches anything. The exact lines it changed. Screenshots and recordings of the page. And a walkthrough at the end that lists the commands it ran and what came back.`],
      ['A', `I like that the plan comes first. Can you really change it?`],
      ['B', `You can. You highlight a line and comment, just like reviewing a document. In the module, the plan quietly adds somebody else's date add-on and changes data that two other pages depend on. Two comments, and both are gone before a single file changes.`],
      ['A', `That's the cheapest fix you'll ever make.`],
      ['B', `Exactly. It's like a building site. You want the inspector looking at the drawings, not at the finished wall.`],
      ['A', `And the walkthrough is the inspection at the end?`],
      ['B', `Sort of, but it doesn't block anything. It's evidence, and you still have to read it properly. In the worked example everything looks fine, twelve tests, tidy screenshot. But the newest row in the table is from the sixth, and the desk's paper sheet shows loans on the seventh. The whole last day is missing.`],
      ['A', `And the tests didn't catch it?`],
      ['B', `None of the test data fell on the last day. So the lesson is, check the edges against something you already know. Then ask for a fix plus a test that fails first, so you know the test is real.`],
      ['A', `Let's talk safety. How much can these agents do without asking?`],
      ['B', `That's the permission preset. In the desktop app, Request Review is the default. Commands run in a sandbox, walled off from the network and the rest of your computer, and anything outside it asks you. Auto lets the agent judge more for itself. Turbo takes the walls down.`],
      ['A', `And I'm guessing people get tired of clicking Allow.`],
      ['B', `They do, and that's the real danger. When every prompt looks the same, the risky one gets clicked too. So you allow the boring, safe commands like running the tests, and you deny things like sending changes to the copy everyone shares. Deny always wins, so it's safe to be generous elsewhere.`],
      ['A', `What about mistakes the agent keeps repeating?`],
      ['B', `Write them down. The project rules file is read in every conversation. And there's a learn command that turns a correction into a proposed rule, which it only saves once you approve it.`],
      ['A', `Is this all unique to Antigravity?`],
      ['B', `Honestly, no. Claude Code, Cursor and others share the same loop: plan, act, verify. Antigravity leans harder on a manager for many agents and on visual evidence. But agents can still claim success on broken work, whichever tool you use.`],
      ['A', `So the takeaway is: brief clearly, comment early, and trust evidence, not promises.`],
      ['B', `And make every correction count once, by writing it down.`],
    ],
  },
  sources: [
    'Build with Google Antigravity, our new agentic development platform (Google Developers Blog), https://developers.googleblog.com/en/build-with-google-antigravity-our-new-agentic-development-platform/',
    'Antigravity docs: Overview, https://antigravity.google/docs/overview',
    'Antigravity docs: Artifacts, https://antigravity.google/docs/artifacts',
    'Antigravity docs: Implementation plan, https://antigravity.google/docs/implementation-plan',
    'Antigravity docs: Walkthrough, https://antigravity.google/docs/walkthrough',
    'Antigravity docs: Permissions, https://antigravity.google/docs/permissions',
    'Antigravity docs: Terminal sandbox, https://antigravity.google/docs/sandbox',
    'Antigravity docs: Rules, https://antigravity.google/docs/rules',
    'Antigravity docs: Browser use, https://antigravity.google/docs/browser',
    'Antigravity docs: Verification and guardrails, https://antigravity.google/docs/learn/verification-and-guardrails',
  ],

  /* ───────── The learner's own world ───────── */
  adapt: {
    transfer: q(
      'Someone in another job asked an agent to "fix the loan page on phones". It answered "Done, all tests pass", and the page was blank on phones. Which line in the request would have shown that in time?',
      ['Open the page at the width of a phone and show me a screenshot.', 'It asks for proof a person can see, of the very thing that was meant to be fixed.'],
      [
        ['Make sure that everything works before you say it is done.', 'The agent believed that it did. This line gives it nothing to look at and you nothing to see.'],
        ['Run all of the tests twice, so that we can be really sure.', 'The tests passed the first time. They were checking the code, not the screen.'],
        ['Please take extra care, because people rely on this page.', 'True, but care is not evidence. The page would have been blank all the same.'],
      ],
    ),
    same: 'The agent said it was done, and the tests agreed. Whatever a page is for, the same three things protect the people who rely on it: say what must not change, read the plan before any edit, and look at the running page next to a fact you already know.',
    own: write(
      'Think of one page, form or small tool that people at your work use, or wish they had. Write the task you would give an Antigravity agent to improve one thing about it. Leave out names and anything private.',
      'Goal:\nWhat must not change:\nDone when:\nShow me:',
      [
        ['Says what people should be able to do', ['can ', 'so that', 'should', 'need', 'want', 'add ', 'make ', 'let ', 'fix ', 'create', 'build', 'see ', 'find ', 'filter', 'sort ']],
        ['Rules something out', ['do not', "don't", 'never', 'only ', 'keep ', 'leave ', 'nothing else', 'without', 'stays', 'stay ', 'same as now', 'no new', 'ask me']],
        ['Has a check you could do yourself', ['match', 'count', 'total', 'same as', 'compare', 'every ', 'all ', 'phone', 'browser', 'test', 'opens', 'appears', 'equal', 'shows']],
        ['Asks for something to review', ['plan', 'walkthrough', 'screenshot', 'recording', 'evidence', 'list of changes', 'diff', 'what you changed']],
      ],
      'Goal: people can see which meeting rooms are free this afternoon without opening each one.\nWhat must not change: how a room is booked, and who can cancel a booking. Only the list may change.\nDone when: the page lists the same free rooms as the calendar on the wall, and it can be read on a phone.\nShow me: a plan before you edit anything, then a walkthrough with a screenshot at the width of a phone.',
      { explain: 'The first line is the goal, the second is the scope, the third is a check against something you already know, and the last asks for evidence instead of a promise.' },
    ),
    ask: [
      answer('What does agent-first mean?', 'The tool is built around agents that do whole tasks: they read the project, plan, edit files, run commands and check the result. You direct and review. A chat assistant only answers, and you paste the answer in yourself.', ['agent first', 'what is agent', 'chatbot', 'chatgpt', 'chat assistant', 'normal ai', 'autocomplete'], [1, 1]),
      answer('What is Antigravity, and which part do I use?', 'It is Google’s tool for handing software work to agents. Use the App to start and watch several agents, and the IDE for hands-on work beside one. There is also a command-line client and a web version. They all share the same agent.', ['antigravity', 'antigravity app', 'ide', 'cli', 'which app', 'which part', 'which version', 'surface', 'surfaces', 'manager surface', 'web version', 'desktop'], [1, 2]),
      answer('What is a project?', 'The setting an agent works in. It says which folders the agent may touch and with what permissions. You add the folders, then type the goal inside the project.', ['project', 'which folders', 'add folders', 'files can it touch', 'where does it work'], [1, 3]),
      answer('How do I write a good task for it?', 'Cover four things: the goal for the people who use the page, the scope (what must not change), how you will check that it is done, and the artifacts you want to see, such as a plan first and a walkthrough with screenshots after.', ['good task', 'write task', 'good brief', 'brief', 'good prompt', 'write prompt', 'prompt', 'what should i type', 'good instructions', 'ask it to do'], [1, 3]),
      answer('Can I run several agents at once?', 'Yes, that is what the App is for. Start each one in new worktree mode, so that it works in its own copy of the project on its own branch. Their changes meet only when you merge them. In one shared folder, their edits can collide.', ['several agents', 'multiple agents', 'many agents', 'two agents', 'agents at once', 'parallel', 'worktree', 'worktrees', 'local mode', 'branch', 'separate copy', 'merge'], [1, 5]),
      answer('Which model should I choose?', 'You choose one per conversation, under the message box. Gemini models are the default, and some plans also offer Claude models. Many let you raise the reasoning level for a hard problem. On some plans, the Orchestrator option pairs two: a planner model decides the steps and an executor model carries them out.', ['model', 'models', 'which model', 'gemini', 'claude model', 'claude models', 'reasoning level', 'orchestrator', 'planner model', 'executor', 'planner'], [1, 6]),
      answer('What is an artifact?', 'A piece of work the agent leaves for you to review: a task list, an implementation plan, the exact lines changed, screenshots, recordings and a walkthrough. You look at those at milestones instead of reading a long log.', ['artifact', 'artifacts', 'reading logs', 'long log', 'recording', 'recordings'], [2, 1]),
      answer('What is an implementation plan?', 'A short file the agent writes before it edits anything. It gives the goal, the changes it intends file by file, and how it will check them. The agent waits for you, so this is the cheapest moment to change direction.', ['implementation plan', 'plan', 'read plan', 'review plan', 'look for in plan'], [2, 2]),
      answer('What if I disagree with the plan?', 'Highlight the line, add a comment that says what you want instead, then click Proceed or reply. Your comments travel with your next message, and the agent folds them in before it changes any file.', ['disagree', 'comment', 'comments', 'change plan', 'wrong plan', 'steer', 'proceed', 'plan wrong'], [2, 3]),
      answer('What is a walkthrough?', 'The agent’s handover note at the end: a summary, the changes by file, what was tested, and the commands with their results. For a page it can include screenshots. It blocks nothing. If a claim has no proof, comment on that line and ask for it.', ['walkthrough', 'walkthroughs', 'handover', 'final report', 'report'], [2, 6]),
      answer('How do I know it really works?', 'Look for evidence, not the word done: the command it ran, what came back, and a picture of the page. Then compare it with a fact you already know, such as a count from another list, and look at the edges, like the last day of a date range.', ['know it works', 'check it works', 'work properly', 'really done', 'done', 'evidence', 'proof', 'verify', 'trust', 'trust it', 'check work', 'is it right', 'can be wrong', 'make mistakes'], [2, 6]),
      answer('If the tests pass, is it finished?', 'Not always. A test is a small automatic check on the code. It cannot see a blank page, and it says nothing about cases nobody tested. An agent can also loosen a test until it passes, so read what changed in the tests first.', ['tests pass', 'tests passed', 'test pass', 'test', 'tests', 'passing tests', 'weaken test', 'weakened test', 'all green'], [3, 7]),
      answer('What is a diff?', 'The list of exact lines that were added and removed. Lines with a plus are new and lines with a minus are gone. It shows what really changed, whatever the summary says.', ['diff', 'diffs', 'what changed', 'lines changed', 'plus and minus'], [2, 1]),
      answer('When should I ask for a plan first?', 'When a mistake would be hard to undo, or when other pages or people rely on what is changing. A typo can go straight through. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses.', ['plan first', 'need plan', 'ask for plan', 'when plan', 'skip plan', 'plan review policy', 'always ask', 'always proceed', 'every task'], [2, 7]),
      answer('Which permission preset should I use?', 'In the App, Request Review is the default and a sensible place to stay: commands run in a sandbox and anything outside it asks you. Auto lets the agent judge more for itself. Turbo removes the sandbox, so keep it for environments you can throw away. Business accounts have different settings, so check what yours shows.', ['preset', 'presets', 'turbo safe', 'safe turbo', 'permission preset', 'request review', 'auto', 'turbo', 'permissions', 'how much freedom'], [3, 1]),
      answer('What is the sandbox?', 'A walled-off space where the agent’s commands run. It is limited to your workspace and has no network, so a command that goes wrong there cannot change the rest of your computer. It can still delete files inside the project, so put commands that delete whole folders on the deny list. Anything outside the sandbox waits for your approval.', ['sandbox', 'delete my files', 'delete files', 'delete something', 'delete', 'walled off', 'break my computer', 'damage computer'], [3, 1]),
      answer('It keeps asking me to allow things. What can I do?', 'Allow the safe commands that come up again and again, such as the tests, and deny the ones that must never run by accident. Check that the sandbox is running too: on a computer without it, every command asks. Then the few prompts left are worth reading. Do not switch to Turbo just to stop the prompts.', ['keeps asking', 'too many prompts', 'stop asking', 'stop prompts', 'clicking allow', 'so many prompts', 'approve everything', 'approval fatigue', 'annoying'], [3, 2]),
      answer('Which rule wins if two rules match?', 'Deny beats ask, and ask beats allow. The order in the file makes no difference. That is why you can allow a whole group of commands and still block one of them.', ['rule wins', 'which rule', 'two rules', 'deny', 'deny rule', 'allow rule', 'ask rule', 'rules disagree', 'allow list', 'deny list'], [3, 4]),
      answer('Can it put changes live without me?', 'Not if you deny it. A push sends changes to the copy everyone shares, so put git push on the deny list. The agent prepares the work and you send it. On Windows, write that rule as a pattern: command(regex:git push.*).', ['push', 'pushes', 'git push', 'live', 'go live', 'publish', 'without me', 'without asking', 'on its own', 'push to main'], [3, 4]),
      answer('What does the browser agent do?', 'It opens the running page and uses it like a person: it clicks, types, changes to the width of a phone, notes errors and takes screenshots. Describe the check you want, with the full address of the page, or use the browser command.', ['browser agent', 'browser', 'test page', 'phone width', 'check on phone', 'screenshot', 'screenshots', 'localhost'], [3, 5]),
      answer('Will it sign in for me?', 'No. The browser agent does not type passwords or payment details. At a sign-in page it pauses, you sign in yourself, and then it carries on. Never write a password in a rules file either.', ['sign in', 'log in', 'login', 'type password', 'type my password', 'enter password', 'give it my password', 'payment details'], [3, 5]),
      answer('What goes in AGENTS.md?', 'What every conversation should know: how to run the checks, how your team does things, and the evidence you expect. The agent reads this rules file every time. Longer procedures go in skills, which it loads only when it needs them.', ['agents md', 'gemini md', 'rules file', 'rules folder', 'rule file', 'where put rules', 'skill', 'skills', 'remember', 'conventions'], [3, 6]),
      answer('It keeps making the same mistake. What do I do?', 'Write the correction down instead of repeating it. The learn command turns it into a proposed rule for AGENTS.md, and nothing is saved until you approve it. After that, every conversation in the project starts with the rule.', ['same mistake', 'keeps making', 'keeps doing', 'learn command', 'forgets', 'forget', 'keep correcting', 'not listening', 'correction'], [3, 6]),
      answer('How is it different from Claude Code or Cursor?', 'They share the same loop: plan, act, verify. Antigravity puts more weight on a desktop manager for many agents, visual artifacts and a built-in browser. The limits are shared too, so good habits matter more than the choice of tool.', ['claude code', 'cursor', 'codex', 'other tools', 'compared', 'better than', 'alternative', 'copilot'], [3, 7]),
      answer('Is it safe to use with my work data?', 'That is for your organisation to decide, so ask which tools are approved before you share anything private. What you control is the project: add only the folders the task needs, stay on Request Review, and practise with made-up data on a copy of the page.', ['work data', 'my data', 'data safe', 'private', 'privacy', 'confidential', 'sensitive', 'personal data', 'gdpr', 'is it safe', 'safe to use', 'security', 'secure', 'real data'], [1, 3]),
      answer('Do I need to know how to code?', 'You do not need to write the code to use the main skills here: a clear goal, a limit, a check against a fact you know, and a careful read of the plan. It helps to have someone who does read code look at anything that other people rely on.', ['code', 'coding', 'programming', 'developer', 'technical', 'not technical', 'read code', 'beginner'], [1, 1]),
    ],
  },
})
