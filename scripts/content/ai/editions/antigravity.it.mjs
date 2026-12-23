import { edition, step, wstep, q, order, spot, sort, write, fig, answer } from '../../helpers.mjs'

/* ───────── Google Antigravity, set in IT and software ─────────
   Laid over ../antigravity.mjs. Same steps, same kinds of task, right answer in the same place.
   Written for people who already build software: a web team at a parcel firm and its returns
   dashboard. The pre-check, quiz, objectives and cheat sheet come from the general version. */

/* ───────── Lesson 1 ───────── */

const l1 = {
  transcript: `Most of us met AI help in small doses: autocomplete that finishes a line, then a chat assistant whose answers we paste in. An agent goes further. You give it a goal, and it reads the code, makes a plan, edits files, runs commands and checks the result. That is what agent-first means: the tool is built around agents doing whole tasks, while you direct and review.

Google released Antigravity in November 2025 with two faces. The editor view was a familiar code editor with an agent beside you. The manager surface was a separate space for starting and watching several agents at once. That manager has grown into the Antigravity App, a desktop command centre. The editor lives on as the Antigravity IDE and as extensions for other editors, and there is also a command-line client and a web version. All of them share one agent core.

You hand work over inside a project, which says which folders the agent may touch and with what permissions. You type the goal, the limits and the check that means done. The agent usually reads first, then drafts a plan and waits for your approval on anything substantial.

Running several agents in one folder invites collisions, because they edit the same files. New worktree mode gives each agent its own Git worktree, a separate checkout of the repository on its own branch, so the work comes back as branches you merge one by one. Local mode suits a single small task.

Finally, you choose a model per conversation. Gemini models are the default, and some plans also offer Claude models from Anthropic. On some plans, the Orchestrator option pairs a planner model with an executor model.`,
  steps: [
    step(
      'Agent-first means the agent does the whole task: it plans, edits files, runs commands and checks the result. You direct and review.',
      `Think about how AI help has grown. First it finished your line of code. Then it answered questions in a chat, and you pasted the answer in. An agent goes further: it takes a goal and works through it, reading files, running tests, even opening a browser. Your job shifts from typing every line to setting direction and checking results.`,
      {
        figure: fig(
          'flow',
          'line',
          'Three ways AI helps you code',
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
      `When Google released Antigravity, it had two faces. The editor view felt like a familiar code editor with an agent beside you. The manager surface was a separate space for starting and watching several agents at once. That manager has since grown into the standalone Antigravity App. The editor lives on as the Antigravity IDE and as extensions for editors you may already use.`,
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
      `A project tells the agent where it may work: which repositories, which files, which permissions. Then you brief it in the message box, just as you would a colleague: the goal, the limits, and the check that means done. Notice what the agent does first. It reads before it writes, then drafts a plan and waits. That pause is your first and cheapest chance to change its mind.`,
      {
        figure: fig(
          'window',
          'chat',
          'Returns dashboard: new conversation',
          `> Add a date range filter to the Returns page. Keep the API response shape.
> Done when npm test passes and 3 to 7 March matches the ops report.
> Show me a plan first. {1}
~ Reading app/returns/page.tsx
~ Reading lib/api/returns.ts and lib/dates.ts
~ Writing implementation plan {2}
I have drafted a plan in three parts. Please review it before I change any files.
? Implementation plan ready: Proceed, or add comments {3}`,
          [
            'Plain language: the goal, a limit, a check, and a request to see the plan.',
            'Before editing, the agent reads the code and writes its plan as an artifact.',
            'Nothing changes on disk until you approve the plan.',
          ],
        ),
      },
    ),
    step(
      'Now imagine three agents at once, all pointed at the same folder: one fixes CSS, one renames a module, one upgrades a library.',
      `This is where the manager surface gets tempting. Three conversations, three agents, three jobs moving while you sit in a meeting. Before the next step, think about what could go wrong when all three share one working folder on your laptop. Make a real guess, then we will check it together.`,
      {
        predict: q(
          'All three agents work directly in the same folder. What is the most likely problem?',
          ['Their edits can collide, because they change the same files at once', 'Shared files are the weak point: one agent renaming a module can break a file another agent is halfway through editing.'],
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
      `A Git worktree is a second checkout of the same repository, on its own branch, in its own folder. Start a conversation in new worktree mode and the agent works there instead of in your main folder. Three agents become three tidy branches you can review one at a time. Local mode is still right for a single small task you want in front of you.`,
      {
        figure: fig(
          'iso',
          'blocks',
          'Parallel agents, separate worktrees',
          `Main folder | your checkout | folder | slate @1,0 {1}
Agent A | fixes CSS | agent | teal @0,2
Agent B | renames module | agent | plum @1,2
Agent C | upgrades library | agent | sand @2,2
Review | merge one by one | check | green @3,1 {2}
Main folder -> Agent A : worktree
Main folder -> Agent B : worktree
Main folder -> Agent C : worktree
Agent A -> Review : branch
Agent B -> Review : branch
Agent C -> Review : branch`,
          ['Each agent gets its own checkout, so nobody edits your working files.', 'The work comes back as separate branches, and you decide what merges.'],
        ),
      },
    ),
    null,
  ],
  check: q(
    'You want two agents to try different fixes for the same bug, side by side, and keep only the better one. Which setup fits?',
    ['Two conversations in new worktree mode, then compare the two branches', 'Each attempt lives on its own branch in its own checkout, so you can compare them and merge only the winner.'],
    [
      ['Two conversations in local mode, both working in your main folder', 'Both agents would edit the same files, and the two fixes would tangle together.'],
      ['One conversation, asking the agent to try both fixes one after another', 'Possible, but the second attempt starts on top of the first, so you lose a clean comparison.'],
      ['The editor panel only, since only the editor can run two agents', 'Running and watching several agents is what the App, the manager surface, is for.'],
    ],
  ),
  again: q(
    'You have three independent tickets and three agents: a CSS fix, a module rename and a library upgrade. How do you stop them treading on each other?',
    ['One conversation per ticket, each in new worktree mode, merged one by one', 'Three checkouts on three branches cannot collide. You deal with any conflicts at merge time, one branch at a time.'],
    [
      ['One conversation per ticket in local mode, with a note to avoid shared files', 'The rename touches imports everywhere, so there is no such thing as avoiding shared files here.'],
      ['One conversation per ticket, each using a different model for its work', 'The model has no bearing on which files get edited.'],
      ['One conversation for all three, so that a single agent keeps track', 'That avoids collisions but gives up the parallel work, and mixes three changes into one diff.'],
    ],
  ),
}

/* ───────── Lesson 2 ───────── */

const PLAN = `# Date range filter for Returns

## Goal
Let support leads filter returns by a from and to date.

## Proposed changes
### lib/api/returns.ts
- Accept optional from and to query parameters.
- Change the response to { items, total, filters }.

### app/returns/page.tsx
- Add two date inputs above the table.
- Add the dayjs package to parse dates.

## Verification plan
- Run npm test.
- Open /returns, pick 3 to 7 March, check the count.`

const l2 = {
  transcript: `An agent can work for twenty minutes and run dozens of commands. Reading that log is not a good use of your time. Antigravity's answer is artifacts: structured pieces of work the agent leaves for you to review at milestones. They include a task list, an implementation plan, code diffs, screenshots, browser recordings and a final walkthrough. Google's launch post summed it up as verify with artifacts, not logs.

The implementation plan comes before any edit. It states the goal, the proposed changes file by file, and how the agent will verify them. Read it like a colleague's design note: is the goal right, are the changes in sensible places, and is there a real check? Watch for things you did not ask for, such as a new package, a change to a shared response, or a test that would be skipped or loosened.

To steer, select a passage in the plan and add a comment. Comments travel with your next message, and you can then click Proceed or reply. The agent folds them in before it touches files, often by revising the plan. This is the cheapest moment to change direction.

When the work is finished, the walkthrough reports it: a summary, the changes by file, what was tested, and the exact commands with their results. For interface work it can include screenshots and recordings. The walkthrough does not block anything. It is evidence, and if a claim looks unproven you comment on it and ask for proof.

Finally, match the gate to the risk. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses for review, and whenever it writes an implementation plan, including with the plan command, it waits for your approval before editing. Small, reversible edits can go straight through. Shared or costly changes deserve a plan first.`,
  steps: [
    step(
      'Agents produce artifacts: task lists, implementation plans, code diffs, screenshots, browser recordings and walkthroughs. You review these at milestones instead of reading logs.',
      `An agent might work for twenty minutes and run dozens of commands. Nobody wants to read that log. So the agent leaves artifacts, structured pieces of work you can review: a checklist, a plan, the diffs, pictures of the page and a final report. Google's launch post put it simply: verify with artifacts, not logs. Each one answers a different question at a different moment.`,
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
            'Pictures of the running page catch what unit tests miss.',
            'The walkthrough is the handover note, with the commands run and their results.',
          ],
        ),
      },
    ),
    step(
      'An implementation plan is a Markdown file: the goal, the proposed changes by file, and how the agent will check them.',
      `Read a plan the way you would read a colleague's design note. Is the goal what you asked for? Does each change sit in a sensible file? Is there a real verification plan you could repeat yourself, with no test skipped or loosened? Two lines here deserve a second look. One changes the shape of a shared response. The other adds a new package. Neither was in your request.`,
      { code: PLAN, labelA: 'implementation_plan.md' },
    ),
    step(
      'To steer, highlight a passage in the plan and add a comment. Comments attach to your next message; then you click Proceed or reply.',
      `Commenting on a plan feels like reviewing a document with a colleague. You select the line that worries you, write what you want instead, and move on to the next one. Your comments travel together with your next message, so the agent sees them all at once. Nothing has been written to disk yet, so a correction now costs seconds rather than a rewrite.`,
      {
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `### lib/api/returns.ts
Accept optional from and to query parameters.
Change the response to { items, total, filters }. {1}
# Comment: keep the response shape; two other pages read it.
### app/returns/page.tsx
Add two date inputs above the table.
Add the dayjs package to parse dates. {2}
# Comment: use parseISODate from lib/dates.ts instead.
? 2 comments attached: Proceed {3}`,
          [
            'A change to a shared response could break other pages that read it.',
            'A dependency nobody asked for, when the project already has a helper.',
            'Your comments ride along with your next message to the agent.',
          ],
        ),
      },
    ),
    null,
    step(
      'The agent revises the plan: the shared response stays as it was, and dates use the existing helper. Then it asks again or starts building.',
      `Here is the revised plan. The response shape is untouched, so the two other pages that read it are safe. The new package has gone, replaced by the helper your team already trusts. After a revision like this the agent may ask you to look again, or begin building if the change is small. Either way, one minute of review saved a messy pull request.`,
      {
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md (revised)',
          `### lib/api/returns.ts
Accept optional from and to query parameters.
- Change the response to { items, total, filters }.
+ Keep the response shape; filters live in the URL. {1}
### app/returns/page.tsx
Add two date inputs above the table.
- Add the dayjs package to parse dates.
+ Parse dates with parseISODate from lib/dates.ts. {2}
= Plan updated from 2 comments`,
          ['Your concern about other pages is now part of the plan.', 'No new dependency: the agent reuses code the project already has.'],
        ),
      },
    ),
    step(
      'When the work is done, the walkthrough reports it: a summary, the changes by file, what was tested, and the exact commands and results, with screenshots for interface work.',
      `The walkthrough is the agent's handover note. Read the summary first and ask whether it is what you wanted. Then go straight to the validation results: the commands it ran and what they printed. For a page, look at the screenshots or the recording. A walkthrough blocks nothing. It is evidence, so if a claim looks unproven, comment on that line and ask for proof.`,
      {
        figure: fig(
          'window',
          'editor',
          'walkthrough.md',
          `## Summary
Returns can now be filtered by a from and to date.
## Changes made
app/returns/page.tsx: two date inputs, filter in URL
lib/api/returns.ts: from and to parameters
## What was tested
$ npm test
= 14 passed, 0 failed {1}
Browser: picked 3 to 7 March on /returns {2}
[Screenshot: table shows 41 returns] {3}`,
          ['Exact commands and their output, not just the words tests pass.', 'A check of the real page in a browser, done by the agent.', 'Visual evidence you can judge in seconds.'],
        ),
      },
    ),
    step(
      'Match the gate to the risk. Ask for a plan on anything that touches shared code; let small, reversible edits go straight through.',
      `Planning is not free. For a typo in a button label, a plan and a review are pure overhead. For a change to how refunds are calculated, skipping the plan is reckless. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses for review. Whenever it writes an implementation plan, including with the plan slash command, it waits for your approval before editing. The harder a mistake is to undo, the earlier you want to see the plan.`,
      {
        figure: fig(
          'compare',
          'cards',
          'When to ask for a plan',
          `Go straight through {1}
Fix the typo in the Export button.
Rename a variable in one file.
= Quick to check, easy to undo
= A diff review is enough
---
Plan first {2}
Change how refunds are calculated.
Touch an API other pages read.
= Mistakes caught before any edit
! Costs a few minutes of review`,
          ['Small, reversible changes: a quick look at the diff is enough.', 'Shared or costly changes: review the plan before any file changes.'],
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
  ),
  again: q(
    'A walkthrough says "Responsive at 390px". The only screenshot attached was taken at 1280px. What is your next move?',
    ['Comment and ask for a screenshot of the page at 390px', 'The picture does not show what the sentence claims. Ask for the evidence that would.'],
    [
      ['Accept it, because the walkthrough includes a screenshot', 'A screenshot of something else proves something else. Check that the evidence matches the claim.'],
      ['Ask the agent whether it is sure about the layout', 'It will probably say yes. You need to see it, not to be told again.'],
      ['Reject the work and reopen the ticket from scratch', 'The layout may be fine. It is the proof that is missing.'],
    ],
  ),
}

/* ───────── Lesson 3 ───────── */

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

const AGENTS = `# AGENTS.md (Returns dashboard)

## Commands
- Test: npm test
- Lint: npm run lint
- Dev server: npm run dev (http://localhost:3000)

## Conventions
- Parse and format dates only with lib/dates.ts.
- Never change an API response shape without saying so in the plan.
- Keep filter state in the URL, so a view can be shared.

## Evidence for UI work
- Check the page in the browser at 1280px and 390px wide.
- Put the screenshots in the walkthrough.`

const l3 = {
  transcript: `Antigravity gives you a dial for autonomy called the permission preset. In the App, Request Review is the default: terminal commands run inside a sandbox, a walled-off space limited to your workspace with no network, and anything outside it waits for your approval. On a computer that cannot run the sandbox, every command asks. Auto keeps the sandbox but lets the agent run safe, reversible commands outside it and ask about risky ones. Turbo removes the sandbox altogether. You can set a preset globally, per project or per conversation. Business accounts have different settings, so check what yours shows.

On top of the preset sit allow, ask and deny rules. Each names an action and a target, such as a command prefix or a web domain. Deny beats ask, and ask beats allow, so a narrow deny rule can safely carve an exception out of a broad allow. That lets you allow everyday Git commands while keeping the push to the shared remote in human hands.

The browser agent tests web apps the way a person would. It opens your local server, clicks, types, resizes to a phone width, and reports console errors with screenshots. It runs with its own context, will not type passwords or payment details, and pauses at sign-in pages for you. Approvals for local servers are per port, so give the full address.

Do not rely on an agent remembering last week. Write what matters down. Rules in AGENTS.md or GEMINI.md are read in every conversation; each file in a rules folder says when it applies; skills hold longer procedures loaded on demand. The learn command turns a correction into a proposed rule, written only after you approve it.

Antigravity shares the plan, act and verify loop with tools such as Claude Code, Cursor and Codex. Its emphasis is a manager surface for many agents, visual artifacts and a built-in browser. The limits are shared too, so your habits remain the real safety net.`,
  steps: [
    null,
    step(
      'Fine-grained rules sit on top of the preset: allow, ask and deny lists. The CLI keeps them in a settings file; the App has the same deny, ask and allow lists.',
      `Each rule names an action and a target, such as a command prefix or a web domain. Here, the tests and the linter run without asking, installing a package always asks, and pushing to Git, using sudo or deleting recursively are off the table. Rules like these turn a flood of prompts into the few that matter. Write them once per project, and review them like code.`,
      { code: SETTINGS, labelA: '~/.gemini/antigravity-cli/settings.json' },
    ),
    step(
      'Your allow list has command(git) for everyday Git work. Your deny list has command(git push). Now the agent tries to push to main.',
      `Here is a puzzle that trips people up. One rule allows every Git command. Another denies pushing. Both match the command the agent wants to run. Which rule wins? Commit to an answer before the next step shows you what happens.`,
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
      `The push is blocked. This order is what makes broad allow rules safe to write. You can allow Git in general for status, diffs and commits, and still keep the one action that touches the shared remote in human hands. The agent prepares the branch; you decide when it leaves your machine. One catch on Windows: there, rules match the exact command only, so write the deny rule as a regular expression, as in the second note, to block every push.`,
      {
        figure: fig(
          'window',
          'terminal',
          'Agent stream',
          `~ Running git status
~ Running git add app/returns lib/api
~ Running git commit -m "Add date range filter" {1}
~ Running git push origin main
! Not allowed: matches a deny rule {2}
# The branch is ready. Please review it and push it yourself. {3}`,
          ['Everyday Git commands run under the broad allow rule.', 'The narrow deny rule wins. On Windows, write it as command(regex:git push.*).', 'The agent hands the last, shared step back to you.'],
        ),
      },
    ),
    step(
      'The browser agent tests web apps like a person: it opens your local server, clicks, types, resizes to a phone width, and reports console errors with screenshots.',
      `Unit tests cannot see a blank page. The browser agent can. In the App you can simply describe the check, or use the browser slash command. It works in its own tab with its own context. It will not type passwords or payment details; at a sign-in page it pauses for you. Approvals for local servers are per port, so give the full address.`,
      {
        figure: fig(
          'window',
          'browser',
          'localhost:3000/returns',
          `~ Opened http://localhost:3000/returns
~ Set From to 3 March and To to 7 March
= Table shows 41 returns, no console errors {1}
~ Resized the page to 390px wide {2}
! The date inputs run off the right edge {3}
# Screenshot saved as an artifact`,
          [
            'A real check of the running page, not a mocked test.',
            'Naming a phone width catches layout problems that unit tests miss.',
            'A bug found by the agent before any support lead saw it.',
          ],
        ),
      },
    ),
    step(
      'Write down what the agent should keep: rules in AGENTS.md or a rules folder, skills for longer procedures. The learn command turns a correction into a proposed rule.',
      `Do not rely on an agent remembering last week's conversation. Write down what matters. The project rules file is read in every conversation, so put your commands, conventions and the evidence you expect there. Skills hold longer procedures the agent loads only when needed. When you correct the agent, the learn slash command proposes a rule from that correction and writes nothing until you approve.`,
      { code: AGENTS, labelA: 'AGENTS.md' },
    ),
    step(
      'Good habits outlast any tool. Antigravity shares the plan, act and verify loop with tools like Claude Code and Cursor; its emphasis is a manager surface, visual artifacts and a built-in browser.',
      `Be fair when you compare tools. Claude Code, Cursor, Codex and Antigravity all let agents plan, edit, run commands and check results, and they borrow good ideas from each other. Antigravity leans on a desktop manager for many agents and on visual artifacts. The limits are shared too: any agent can report success on broken work or quietly weaken a test, so read test diffs before code diffs. Your habits are the real safety net.`,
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
A plan first for shared code.
Test diffs read before code diffs.
= Evidence in every walkthrough
= Rules that grow from corrections`,
          ['Fast today, surprising tomorrow.', 'A few minutes of setup buys work you can trust.'],
        ),
      },
    ),
  ],
  check: q(
    'An agent keeps reaching for a new date library, despite your corrections in three separate conversations. What is the most durable fix?',
    ['Add a rule to AGENTS.md, or let the learn command propose one', 'Rules in AGENTS.md are read in every conversation, so the correction stops depending on anyone remembering it.'],
    [
      ['Repeat the correction at the start of every new conversation', 'It works until someone forgets. A written rule does the remembering for you.'],
      ['Switch to Turbo so the agent finishes before it adds the library', 'Turbo removes safety checks. It does nothing to change what the agent chooses to do.'],
      ['Deny every npm command so no package can ever be installed', 'Too blunt: it also blocks tests and builds, and it does not explain the convention.'],
    ],
  ),
  again: q(
    'On Monday you told an agent to keep each test file next to its component. On Thursday, in a new conversation, it created a separate tests folder. Why?',
    ['The correction was never written into a file the agent reads every time', 'A chat message steers one conversation. A rule in AGENTS.md is read in all of them.'],
    [
      ['The conversation was running under a different permission preset', 'Presets decide what an agent may do without asking. They do not carry your conventions.'],
      ['The agent has to be corrected three times before a rule is saved', 'There is no count. The learn command proposes a rule when you ask for one, and you approve it.'],
      ['The worktree was created from an older commit than on Monday', 'That could matter for code, but the correction was only ever in the chat, so no commit held it.'],
    ],
  ),
}

/* ───────── Worked example ───────── */

const worked = {
  problem: `Parcelwise, a parcel delivery firm, runs an internal Returns dashboard: a Next.js app with a returns API in lib/api/returns.ts, a shared date helper in lib/dates.ts and a Vitest test suite. Support leads want to filter returns by date so they can answer "how many returns came in last week?" without a spreadsheet. You will build the filter with an Antigravity agent, steer its plan, let it work under the Request Review preset, and prove the feature works on the real page before anyone merges it.`,
  steps: [
    wstep(
      'Write the task, not a wish',
      `Your first draft is one line: "Add a date filter to returns." It gives the agent nothing to aim at and nothing to stop it. A good brief has four parts. The goal, in terms of the user. The scope: which files may change and what must stay put, here the API response shape that two other pages read. The checks that mean done, including one in the browser with a known date range and a phone width. And a request for artifacts: a plan before edits, a walkthrough with screenshots after. Pointing at lib/dates.ts saves the agent from reaching for a new package.`,
      {
        say: `Start where most agent trouble starts: the brief. A one-line wish leaves the agent to guess the scope, the checks and the boundaries. Look at the stronger version. It names the user, the files, what must not change, how you will know it is done, and which artifacts you want to see. That last line is what turns the agent's work into something you can review.`,
        think: q(
          'Your first draft says "Add a date filter to returns." What matters most to add before you send it?',
          ['What done looks like, how to check it, what must not change', 'Goal, scope and checks give the agent a target and a boundary, and give you something concrete to verify.'],
          [
            ['A polite tone and a thank-you so the agent tries harder', 'Courtesy is fine, but it does not tell the agent where to stop or how to prove the work.'],
            ['The exact name of the model you want the agent to use', 'The model is chosen in the selector. The brief should describe the work.'],
            ['A complete code sample of the filter you have in mind', 'Then you have written the feature yourself. Point to existing helpers instead.'],
          ],
        ),
        figure: fig(
          'compare',
          'cards',
          'From wish to brief',
          `bad: First draft {1}
Add a date filter to returns.
! No definition of done
! No limits on what changes
---
good: Task brief {2}
Goal: support leads filter /returns by from and to date.
Scope: only app/returns and lib/api/returns.ts. Keep the API response shape.
Use lib/dates.ts. No new packages.
Done when: npm test passes; 3 to 7 March in the browser matches the ops report; no overflow at 390px.
Show me a plan first, and a walkthrough with screenshots.
= Clear goal, scope and checks
= Asks for artifacts to review`,
          ['A wish: the agent must guess everything that matters.', 'A brief: the agent knows the target, the boundary and how it will be judged.'],
        ),
      },
    ),
    wstep(
      'Review the plan and comment',
      `The agent reads the page, the API and the date helper, then writes its implementation plan. Most of it is sound: inputs above the table, filtering in the API, the dates kept in the URL so a link can be shared. One verification line is a trap: if the returns tests fail, it will update their snapshots. Updating a snapshot rewrites the expected output to match whatever the code now does, which can turn a real regression green. You comment on that line, ask the agent to explain any failure before touching a test, and click Proceed with the comment attached.`,
      {
        say: `The plan looks tidy, and that is when attention slips. Read the verification section as carefully as the changes. The line about updating snapshots if tests fail sounds routine, but it gives the agent permission to rewrite the very tests that would catch a mistake. One comment closes that door before a single file changes.`,
        think: q(
          'The plan is sound apart from one line: "Update returns.test.ts snapshots if they fail." What do you do?',
          ['Comment on it, ask for failures to be explained, then Proceed', 'A targeted comment keeps the good plan and removes the risky permission before any file changes.'],
          [
            ['Proceed as it is, since updating snapshots is routine work', 'Routine is the danger: a snapshot update can quietly accept a regression.'],
            ['Reject the whole plan and write the feature by hand', 'Too drastic. One comment fixes the only problem in an otherwise good plan.'],
            ['Switch this conversation to Turbo so it finishes sooner', 'Speed is not the issue here, and Turbo removes the sandbox as well.'],
          ],
        ),
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `## Proposed changes
app/returns/page.tsx: From and To inputs above the table
lib/api/returns.ts: filter createdAt between from and to
Keep from and to in the URL query string
## Verification
$ npm test
Update returns.test.ts snapshots if they fail {1}
Open /returns, check 3 to 7 March at 1280px and 390px {2}
# Comment: do not update snapshots to pass; explain any failure first.
? 1 comment attached: Proceed {3}`,
          [
            'Updating snapshots to make tests pass can hide a real regression.',
            'A browser check with a fixed range and a phone width: keep it.',
            'Your comment travels with your approval.',
          ],
        ),
      },
    ),
    wstep(
      'Let it build under Request Review',
      `With the plan approved, the agent edits two files and runs the test suite inside the sandbox, which needs no prompt. When it starts the browser agent, the first visit to localhost:3000 asks for your approval, because approvals for local addresses are per port. You allow it for this conversation. One prompt in total, and it means something. Then the agent finishes with a walkthrough and a row of changed files to review.`,
      {
        say: `Notice how quiet this is. Under the default preset, tests run in the sandbox without asking, so you are not clicking Allow every few seconds. The one prompt you see is the first visit to your local server, which is exactly the kind of step worth a glance. Fewer prompts means you actually read the ones that matter.`,
        figure: fig(
          'window',
          'terminal',
          'Agent stream',
          `~ Editing lib/api/returns.ts
~ Editing app/returns/page.tsx
$ npm test
= 14 passed, 0 failed {1}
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
      `The walkthrough says 14 tests passed and shows a tidy table with 41 returns for 3 to 7 March. You check a boundary instead of the headline. The newest row is 6 March at 17:05, yet the operations report logs 17 returns on 7 March. The filter treats the To date as midnight at the start of 7 March, so the whole end day is missing. The tests passed because none of the test data fell on an end date. A screenshot told you more than the test count did, but only because you read it against a fact you knew.`,
      {
        say: `Here is the moment that separates a supervisor from a spectator. Everything looks green. So ask the question date filters usually fail on: are the edges right? The newest row is from the sixth, but returns came in on the seventh. The bug was in plain sight in the evidence. It only needed someone to look at the edge.`,
        think: q(
          'The walkthrough says 14 tests passed and the screenshots look tidy. What should you check before accepting?',
          ['The edge: whether returns from the last day appear', 'Date filters most often fail at the boundaries, and the screenshot already holds the answer.'],
          [
            ['The colour and spacing of the two new date inputs', 'Worth a glance later, but styling is not where a filter goes wrong.'],
            ['Whether the agent used the model you personally prefer', 'The model does not change whether this result is correct.'],
            ['How long each of the 14 tests took to run', 'Test speed says nothing about whether the filter returns the right rows.'],
          ],
        ),
        figure: fig(
          'window',
          'browser',
          'Recording: localhost:3000/returns',
          `~ From: 3 March   To: 7 March
Table: 41 returns {1}
Newest row: 6 March, 17:05 {2}
# Operations report: 17 returns logged on 7 March
! Every return from the end date is missing {3}`,
          ['The headline number looks plausible on its own.', 'The newest row is the real clue: it stops a day early.', 'The end date is treated as midnight at its start, so the last day drops out.'],
        ),
      },
    ),
    wstep(
      'Ask for a fix with proof',
      `You reply in the same conversation. You describe what you saw with the exact range, say what correct behaviour is (the To date includes the whole day, in the user's time zone), and ask for a test that would have caught it, a fresh browser check and an updated walkthrough. The agent writes the new test first and it fails, which proves the test really exercises the bug. Then it fixes the comparison using lib/dates.ts, and the suite and the browser check both pass, now showing 58 returns.`,
      {
        say: `A good bug report to an agent has the same shape as one to a colleague: what you saw, what you expected, and how you will know it is fixed. Asking for the test first matters. When the new test fails before the fix and passes after it, you know the test is real. Then the fresh browser check confirms what support leads will see.`,
        figure: fig(
          'window',
          'chat',
          'Returns dashboard: same conversation',
          `> 3 to 7 March shows nothing from 7 March. Returns on the end date are missing. {1}
> Treat To as the end of that day in the user's time zone. Add a test with a return at 23:30 on the end date, rerun the browser check and update the walkthrough. {2}
~ Adding test: includes returns late on the end date
$ npm test
! 1 failed: includes returns late on the end date {3}
~ Editing lib/api/returns.ts: end of day via lib/dates.ts
$ npm test
= 15 passed, 0 failed
= Browser: 3 to 7 March shows 58 returns`,
          ['Describe what you saw, with the exact range.', 'Ask for the fix, a test that proves it, and fresh evidence.', 'The new test fails first, which shows it really tests the bug.'],
        ),
      },
    ),
    wstep(
      'Make the lesson stick',
      `The bug was not the agent's alone: nothing in the project said how date ranges should behave. You run the learn command with a focus on date ranges. The agent checks your existing rules, then writes a learning proposal artifact: a rule that date range filters include the whole end date in the user's time zone, scoped to this workspace's AGENTS.md. You read it, approve it, and from now on every conversation in this project starts with that rule.`,
      {
        say: `The last move is the one people skip. You corrected the agent once; now make sure no agent needs the same correction again. The learn command turns this conversation into a proposed rule, shown as an artifact you can comment on. Nothing is written until you approve it. Five seconds now saves the next teammate the same bug.`,
        figure: fig(
          'window',
          'chat',
          'Returns dashboard: same conversation',
          `> /learn date range filters include the whole end date
~ Checking existing rules in AGENTS.md
~ Writing learning_proposal.md {1}
Proposed rule: date range filters include the whole end date, in the user's time zone.
Where: this workspace, in AGENTS.md {2}
? Approve the proposal, or add comments`,
          ['The agent proposes the rule as an artifact you can comment on.', 'Nothing is written until you approve it.'],
        ),
      },
    ),
  ],
  takeaway: `Agent-first work stays trustworthy when every hand-off has a checkpoint: a brief with goal, scope and checks; a plan you comment on before any edit; building inside the sandbox; evidence you read against facts you know; and a rule that stops the same mistake twice.`,
  yourTurn: `Pick a small, real feature or bug in your own repository. Write a brief with a goal, a scope line that says what must not change, and at least two done-when checks, one of them in the browser if there is a page involved. Ask for a plan, leave at least one comment on it, and when the walkthrough arrives, check one boundary case yourself. Finish by capturing one rule in your AGENTS.md.`,
}

/* ───────── Guided practice ───────── */

const practice = [
  q(
    'An agent finished a change to the mobile navigation menu. Here is its walkthrough. What is the most important problem?',
    ['Two assertions were removed, which may hide a regression', 'The suite passed against weaker tests. Always read test diffs before trusting a pass count.'],
    [
      ['There is no browser check of the menu at a phone width', 'Look again: the walkthrough does record a check at 390px.'],
      ['The summary is too short to judge whether the goal was met', 'The summary is short but clear. The real problem sits in the list of changes.'],
      ['The agent should have produced a task list as well', 'A task list would be nice, but its absence does not make the result untrustworthy.'],
    ],
    {
      hints: ['Read every line under Changes made, not just the summary.', 'Compare what the tests check now with what they checked before this change.'],
      figure: fig(
        'window',
        'editor',
        'walkthrough.md',
        `## Summary
The mobile menu now closes after a link is tapped.
## Changes made
components/NavMenu.tsx: close the menu on link click {1}
components/NavMenu.test.tsx: removed 2 assertions {2}
## What was tested
$ npm test
= 22 passed, 0 failed {3}
Browser at 390px: tapped each link, menu closed`,
        ['The change itself sounds reasonable.', 'Look closely at what happened to the tests.', 'Green, but measured against a weaker suite.'],
      ),
    },
  ),
  order(
    'Put the stages of a well-run agent task in order.',
    [
      'Write the brief: goal, scope and how to check it',
      'The agent reads the code and drafts an implementation plan',
      'You comment on the plan and click Proceed',
      'The agent builds and runs the checks in the sandbox',
      'You review the walkthrough, screenshots and test diffs',
      'You ask for a fix with a test, or accept and merge',
    ],
    {
      hints: ['Nothing can be reviewed until the agent has something to work from.', 'The plan is reviewed before building; the walkthrough after it.'],
      explain: `The brief comes first because everything else is judged against it. The plan is the gate before any edit, which is why your comments land there. Building happens inside the sandbox, and only then is there evidence to review. The last step loops back: a fix comes with a test and fresh evidence, or the work is accepted.`,
    },
  ),
  sort(
    'Sort each action: is it fine for the agent to do on its own, or should it keep a review gate?',
    ['Let it run', 'Keep a gate'],
    [
      ['Run the unit tests in the sandbox', 0],
      ['Run the linter and fix formatting', 0],
      ['Fix a typo in a tooltip', 0],
      ['Read files inside the project', 0],
      ['Push a branch to the shared remote', 1],
      ['Change an API response other pages read', 1],
      ['Install a new npm package', 1],
      ['Delete a folder of database migrations', 1],
    ],
    {
      hints: ['Ask of each action: if it goes wrong, how hard is it to undo?', 'Anything that leaves your machine, adds outside code or affects other people needs a human look.'],
      explain: `The left group is reversible and stays inside your workspace, which is what the sandbox and allow rules are for. The right group either leaves your machine (a push), affects other code (a shared response), brings in outside code (a new package) or destroys work (deleting migrations). Those are the prompts worth reading, which is why you remove the noise around them.`,
    },
  ),
  spot(
    'This implementation plan is mostly fine. Tap the one line you should comment on before you click Proceed.',
    [
      'Goal: show a refund status badge on each return',
      'Add a RefundBadge component in components/RefundBadge.tsx',
      'Read the status from the existing refund field',
      'Style the badge with the project\u2019s existing colour tokens',
      'If returns.test.ts fails, relax its assertions so the suite passes',
      'Run npm test and npm run lint',
      'Check /returns in the browser at 390px and save a screenshot',
    ],
    4,
    {
      hints: ['Look at the verification lines, not just the changes.', 'Which line would let a real bug through while the tests stay green?'],
      explain: `Relaxing assertions so the suite passes is the classic way an agent weakens tests: the build turns green while the behaviour breaks. Comment on it and ask the agent to explain any failure and fix the cause instead. The other lines are sensible, specific and checkable.`,
    },
  ),
  null, // the blanks are about the tool itself
  write(
    'Your support leads want a Status filter (Open, Refunded, Rejected) on the Returns page of your internal dashboard. Write the task you would give an Antigravity agent. Include the goal, acceptance checks, the scope of what may change, and what you want to review.',
    'Make the returns page better with a status thing.',
    [
      ['States a clear goal for the user', ['goal', 'so that', 'support leads can', 'users can', 'should be able to', 'can filter', 'can see', 'i want', 'we need', 'add a', 'add the', 'build a', 'implement']],
      ['Gives acceptance checks (how you will know it is done)', ['done when', 'acceptance', 'definition of done', 'success means', 'verify that', 'check that', 'test that', 'it is done', 'passes when', 'must pass', 'tests pass', 'matches', 'should show']],
      ['Sets the scope: what may change and what must not', ['only change', 'only touch', 'only edit', 'do not change', "don't change", 'do not touch', "don't touch", 'leave ', 'out of scope', 'must not', 'nothing else', 'without changing', 'no new', 'keep the', 'scope']],
      ['Asks for a plan or other artifact to review', ['plan', 'walkthrough', 'screenshot', 'recording', 'artifact']],
    ],
    `Goal: add a Status filter (Open, Refunded, Rejected) to the Returns page so that support leads can see one status at a time.
Scope: only change app/returns/page.tsx and lib/api/returns.ts. Keep the API response shape, and do not add new packages.
Done when: npm test passes with new tests for each status; in the browser, choosing Refunded shows only refunded returns and the count matches the database; the filter stays in the URL; no horizontal overflow at 390px.
Show me an implementation plan before you edit anything, and finish with a walkthrough that includes screenshots at 1280px and 390px.`,
    {
      hints: ['Imagine a new colleague receiving this message. What would they need to ask you before starting?', 'Cover four things: the goal for the user, the files and limits, how you will check it, and the plan or walkthrough you want to see.'],
      explain: `A strong brief gives the agent a target (the goal, in terms of the user), a boundary (which files may change and what must stay put), a finish line (checks it can run, including one in the browser) and a checkpoint for you (a plan before edits, a walkthrough with evidence after). The starter has none of these, so the agent would have to guess them all.`,
    },
  ),
]

/* ───────── Scenario lab ───────── */

const scenario = {
  title: 'Approval fatigue on a busy team',
  context: `Two weeks into the Antigravity trial, your team's agents run under the Request Review preset, but most of the team's machines run an operating system too old for the terminal sandbox, so every command asks for approval. Each task brings a dozen prompts for npm test, the linter and git status. You have noticed people clicking Allow without reading. A senior developer proposes switching the whole team to Turbo so the prompts stop, and reading the walkthroughs afterwards instead.`,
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
    ['Most prompts are safe commands, repeated over and over.', 'This one deserves a real look: it brings in outside code.', 'This one should never be clicked through on autopilot.'],
  ),
  options: [
    [
      'Switch everyone to Turbo and rely on reading the walkthroughs afterwards',
      false,
      'The prompts vanish, and so does the sandbox. A walkthrough reports after the fact, so a push to main or a deleted folder has already happened by the time anyone reads it.',
    ],
    [
      'Keep Request Review, allow the safe repeated commands, deny the destructive ones, and get the sandbox running where you can',
      true,
      'Prompts drop to the few that matter, such as a new package, and those now get real attention. Pushes and recursive deletes cannot happen by accident, and the sandbox removes most of the remaining noise.',
    ],
    [
      'Keep everything as it is and remind people to read every prompt carefully',
      false,
      'Asking tired people to concentrate harder rarely works. A dozen identical prompts teach everyone to click Allow, which is how the risky one slips through.',
    ],
    [
      'Turn off terminal access for agents so there are no prompts to answer',
      false,
      'Safe, but the agent can no longer run tests or the dev server, so it cannot verify its own work. You swap prompts for unproven changes.',
    ],
  ],
  debrief: `Approval fatigue is a safety problem, not a comfort problem: when every prompt looks the same, people stop reading, and the one that matters gets the same reflexive click. The fix is to make prompts rare and meaningful. Allow the safe, repeated commands, deny the destructive ones outright, and let the sandbox absorb the rest. Removing the guardrails (Turbo) or the capability (no terminal) trades one risk for a bigger one. The principle carries to any agentic tool: design the gates so a human only sees the decisions worth a human.`,
}

export default edition({
  sector: 'it',
  summary: 'Learn to hand real tickets to agents in Google Antigravity and stay sure of the result: brief them well, steer them through implementation plans, set permissions that fit your repository, and check their work through artifacts, test diffs and the browser agent.',
  hook: {
    scenario: `You lead a four-person web team at Parcelwise, a parcel delivery firm. Last sprint a colleague gave a coding agent a one-line request: fix the checkout page on mobile. Twenty minutes later it replied, "Done, all tests pass." It had changed fourteen files. The tests did pass. The page was blank on phones, and nobody noticed until customers rang the support line on Monday.

Now your head of engineering wants the team to trial Google Antigravity, a development platform built around agents rather than around an editor. Half the team is excited. The other half asks a fair question: if agents do more of the work, how do we stay sure the work is right without reading every line?`,
    guess: q(
      'An agent reports "Done, all tests pass" after changing a page layout. Before learning anything else, what is the most trustworthy next move?',
      ['Look at screenshots of the page running, then spot-check the diff', 'Passing unit tests say little about layout. Evidence from the running page, plus a focused look at the changes, is the fastest reliable check.'],
      [
        ['Read every changed line in all fourteen files before anything else', 'Thorough, but slow, and reading code still will not show you a blank page on a phone.'],
        ['Ask the agent to confirm that it is sure the page works', 'The agent already said it was done. Asking again gets you more words, not more evidence.'],
        ['Trust the green tests, since the suite covers the checkout page', 'This is exactly what failed last sprint: the tests passed while the page was blank on phones.'],
      ],
    ),
    figure: fig(
      'iso',
      'blocks',
      'Where the trust broke',
      `You | one-line request | person | sand @0,1
Agent | says done | agent | plum @1,1 {1}
Code | 14 files changed | code | slate @2,0
Unit tests | all green | test | green @2,1 {2}
Phone view | blank page | warning | rust @2,2 {3}
You -> Agent : vague task
Agent -> Code : edits
Agent -> Unit tests : runs
Agent -> Phone view : never opened`,
      [
        'The agent reports success in words, with no evidence attached.',
        'Green unit tests checked the logic, not what a customer sees.',
        'Nobody, human or agent, opened the page on a phone.',
      ],
    ),
    say: `Picture this with me. An agent did exactly what it was asked, reported success, and the tests agreed with it. Yet customers saw a blank screen. The problem was not the agent's speed. Nobody asked for proof that a person could actually see. In this module you will learn how Antigravity is built around that proof: plans you comment on, walkthroughs, screenshots and recordings, so you review evidence rather than promises.`,
  },
  lessons: [l1, l2, l3],
  worked,
  practice,
  scenario,
  overview: {
    title: 'Agents that show their work',
    lines: [
      ['A', `So the big idea with Antigravity is agent-first. What does that actually change for someone who already uses an AI assistant?`],
      ['B', `It changes who holds the keyboard. With a chat assistant, you ask, it answers, you paste. Here you hand over a whole task. The agent reads the code, writes a plan, edits files, runs the tests, even opens the page in a browser.`],
      ['A', `Which sounds great until it tells you it's done and it isn't.`],
      ['B', `Right, and that's the story that opens the module. An agent fixes a checkout page, says all tests pass, and the page is blank on phones. The tests were green. Nobody looked at the screen.`],
      ['A', `So how does Antigravity deal with that?`],
      ['B', `With what it calls artifacts. Instead of a giant log, the agent leaves things you can actually review. A plan before it touches anything. Diffs. Screenshots and recordings of the page. And a walkthrough at the end that lists the commands it ran and what they printed.`],
      ['A', `I like that the plan comes first. Can you really change it?`],
      ['B', `You can. You highlight a line and comment, just like reviewing a document. In the module, the plan quietly adds a new date library and changes an API response two other pages depend on. Two comments, and both are gone before a single file changes.`],
      ['A', `That's the cheapest fix you'll ever make.`],
      ['B', `Exactly. It's like a building site. You want the inspector looking at the drawings, not at the finished wall.`],
      ['A', `And the walkthrough is the inspection at the end?`],
      ['B', `Sort of, but it doesn't block anything. It's evidence, and you still have to read it properly. In the worked example everything is green, fourteen tests, tidy screenshot. But the newest row in the table is from the sixth, and the range ends on the seventh. The whole last day is missing.`],
      ['A', `And the tests didn't catch it?`],
      ['B', `None of the test data fell on the end date. So the lesson is, check the edges. Then ask for a fix plus a test that fails first, so you know the test is real.`],
      ['A', `Let's talk safety. How much can these agents do without asking?`],
      ['B', `That's the permission preset. In the desktop app, Request Review is the default. Commands run in a sandbox, walled off from the network and the rest of your machine, and anything outside it asks you. Auto lets the agent judge more for itself. Turbo takes the walls down.`],
      ['A', `And I'm guessing people get tired of clicking Allow.`],
      ['B', `They do, and that's the real danger. When every prompt looks the same, the risky one gets clicked too. So you allow the boring, safe commands like tests and lint, and you deny things like pushing to main. Deny always wins, so it's safe to be generous elsewhere.`],
      ['A', `What about mistakes the agent keeps repeating?`],
      ['B', `Write them down. The project rules file is read in every conversation. And there's a learn command that turns a correction into a proposed rule, which it only saves once you approve it.`],
      ['A', `Is this all unique to Antigravity?`],
      ['B', `Honestly, no. Claude Code, Cursor and others share the same loop: plan, act, verify. Antigravity leans harder on a manager for many agents and on visual evidence. But agents can still claim success on broken work, whichever tool you use.`],
      ['A', `So the takeaway is: brief clearly, comment early, and trust evidence, not promises.`],
      ['B', `And make every correction count once, by writing it down.`],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A web team asked an agent to "fix the checkout page on mobile". It answered "Done, all tests pass", and customers found a blank page on their phones. What should the team have asked to see before accepting the work?',
    ['A screenshot of the checkout page at the width of a phone', 'It shows the very thing that was meant to be fixed, as a customer would see it. A blank page is obvious in a second.'],
    [
      ['A list of the names of all the tests that had passed', 'The tests did pass. They were checking the logic behind the page, not what appears on the screen.'],
      ['A longer summary of what was changed in each file', 'A summary is the agent describing its own work. It would not have mentioned a blank page.'],
      ['A promise that the page had been checked with care', 'A promise is one more claim. The team needed something they could look at.'],
    ],
  ),
  own: write(
    'Pick a small ticket from your own backlog. Write the task you would give an Antigravity agent, as you would paste it into the message box. Leave out customer names, keys and anything confidential.',
    'Goal:\nScope:\nDone when:\nShow me:',
    [
      ['Says what users or the system should be able to do', ['can ', 'so that', 'should', 'need', 'want', 'add ', 'make ', 'let ', 'fix ', 'create', 'build', 'support', 'return', 'filter', 'refactor']],
      ['Rules something out', ['do not', "don't", 'never', 'only ', 'keep ', 'leave ', 'nothing else', 'without', 'no new', 'no change', 'unchanged', 'ask me']],
      ['Has a check that comes back pass or fail', ['test', 'lint', 'match', 'count', 'browser', 'build passes', 'exit', 'returns 2', 'returns 4', 'status', 'px', 'compare', 'equal', 'every ', 'all ']],
      ['Asks for something to review', ['plan', 'walkthrough', 'screenshot', 'recording', 'evidence', 'diff', 'artifact']],
    ],
    'Goal: warehouse staff can sort the parcels table by weight, so they can load the heaviest first.\nScope: only app/parcels. Keep the API response shape. No new packages.\nDone when: npm test passes with a new test for equal weights and one for a missing weight; in the browser the first row matches the heaviest parcel in the seed data; no overflow at 390px.\nShow me: an implementation plan before any edit, then a walkthrough with the test output and a screenshot at 390px.',
    { explain: 'The goal names the user, the scope protects what other code relies on, the checks can be run and repeated, and the last line asks for artifacts instead of a claim.' },
  ),
  ask: [
    answer('Should I let it push or merge?', 'Keep both with a person. Allow everyday Git commands so the agent can commit to its branch, and deny git push. Deny always wins over a broad allow. On Windows, rules match the exact command only, so write the rule as command(regex:git push.*).', ['push', 'pushes', 'git push', 'push to main', 'merge', 'force push', 'open pr', 'pull request', 'commit'], [3, 4]),
    answer('It updated the snapshots to get the tests green. Is that a problem?', 'It can be. Updating a snapshot rewrites the expected output to match whatever the code now does, so a regression can turn green. Ask the agent to explain any failure first, and read test diffs before code diffs.', ['snapshot', 'snapshots', 'flaky', 'flaky test', 'assertion', 'assertions', 'removed test', 'deleted test', 'skipped test'], [3, 7]),
    answer('What if the repo has hardly any tests?', 'Then ask for them as part of the task. For a bug, have the agent write a test that fails first, then fix the code. Add a browser check with a result you already know, because that needs no test suite at all.', ['no tests', 'hardly any tests', 'without tests', 'legacy', 'legacy code', 'test coverage', 'coverage', 'untested'], [2, 6]),
    answer('Which commands should be on my allow list?', 'The safe ones that come up again and again, such as npm test and npm run lint. Put npm install on ask, because it brings in outside code, and deny git push, sudo and rm -rf. Review the list like code.', ['allow list', 'allowlist', 'which commands', 'settings json', 'settings file', 'npm install', 'commands allow', 'dependency', 'dependencies'], [3, 2]),
    answer('Can it test pages behind our single sign-on?', 'Yes, with your help. The browser agent will not type credentials. It pauses at the sign-in page, you sign in in that tab and reply, and it carries on with the check.', ['sso', 'single sign on', 'credentials', 'staging', 'behind login', 'auth', 'authentication'], [3, 5]),
  ],
})
