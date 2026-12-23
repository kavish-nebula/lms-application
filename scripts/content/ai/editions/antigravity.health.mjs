import { edition, step, wstep, q, spot, sort, write, fig, answer } from '../../helpers.mjs'

/* ───────── Google Antigravity, set in healthcare ─────────
   Laid over ../antigravity.mjs. Same steps, same kinds of task, right answer in the same place.
   What is being built is a clinic's staff pages: shift swaps above all, with rooms, stock and
   training records in the practice. None of them holds anything about a patient, no agent takes
   a clinical decision or fills a shift, and every "clinic rule" is that clinic's own. */

/* ───────── Lesson 1 ───────── */

const l1 = {
  transcript: `Most people met AI help with software in small doses: autocomplete that finishes a line of code, then a chat assistant whose answers they paste in. An agent goes further. You give it a goal, and it reads the code, makes a plan, edits files, runs commands and checks the result. That is what agent-first means: the tool is built around agents doing whole tasks, while you direct and review.

Google released Antigravity in November 2025 with two faces. The editor view was a familiar code editor with an agent beside you. The manager surface was a separate space for starting and watching several agents at once. That manager has grown into the Antigravity App, a desktop command centre. The editor lives on as the Antigravity IDE and as extensions for other editors, and there is also a command-line client and a web version. All of them share one agent core.

You hand work over inside a project, which says which folders the agent may touch and with what permissions. For a clinic's staff page, that means the folder that holds the page and nothing else. You type the goal, what must not change and how you will check the result. The agent usually reads first, then drafts a plan and waits for your approval on anything substantial.

Running several agents in one folder invites collisions, because they edit the same files. New worktree mode uses Git, the tool most teams use to keep every version of their files. It gives each agent a separate copy of the project on its own branch, a line of work that touches nobody else's until you merge it. Local mode suits a single small task.

Finally, you choose a model per conversation. Gemini models are the default, and some plans also offer Claude models from Anthropic. On some plans, the Orchestrator option pairs a planner model with an executor model.`,
  steps: [
    null,
    null,
    step(
      'You hand work over inside a project: you add folders, then type the goal, what must not change and how you will check it. The agent reads and plans before it edits.',
      `Picture the page where clinic staff offer a shift they cannot work and somebody else picks it up. The project tells the agent which folder holds that page and what it may do there. Then you brief it as you would a colleague on their first day. The goal, what to leave alone, and how you will know it worked. Notice what the agent does first. It reads before it writes, then drafts a plan and waits. That pause is your first and cheapest chance to change its mind.`,
      {
        figure: fig(
          'window',
          'chat',
          'Shift swaps: new conversation',
          `> Add a date filter to the Swaps page. Do not change who approves.
> Done when 3 to 9 March matches the rota on the wall.
> Show me a plan first. {1}
~ Reading app/swaps/page.tsx (the page staff see)
~ Reading lib/api/swaps.ts (fetches the shifts)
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
      'Now imagine three agents at once, all pointed at the same folder: one enlarges the buttons, one renames the shared shifts file, one updates the calendar add-on.',
      `This is where the manager surface gets tempting. Three conversations, three agents, three small jobs on the staff pages moving while you are on the ward or in a meeting. Before the next step, think about what could go wrong when all three share one working folder on your computer. Make a real guess, then we will check it together.`,
      {
        predict: q(
          'All three agents work directly in the same folder. What is the most likely problem?',
          ['Their edits can collide, because they change the same files at once', 'Shared files are the weak point: one agent renaming the shifts file can break something another agent is halfway through editing.'],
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
Agent A | larger buttons | agent | teal @0,2
Agent B | renames shifts file | agent | plum @1,2
Agent C | calendar add-on | agent | sand @2,2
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
    null,
  ],
  check: q(
    'The swap page is slow to open. You want two agents to try different fixes, side by side, and keep only the better one. Which setup fits?',
    ['Two conversations in new worktree mode, then compare the two branches', 'Each attempt lives on its own branch in its own copy, so you can compare them and merge only the winner.'],
    [
      ['Two conversations in local mode, both working in your main folder', 'Both agents would edit the same files, and the two fixes would tangle together.'],
      ['One conversation, asking the agent to try both fixes one after another', 'Possible, but the second attempt starts on top of the first, so you lose a clean comparison.'],
      ['The editor panel only, since only the editor can run two agents', 'Running and watching several agents is what the App, the manager surface, is for.'],
    ],
  ),
  again: q(
    'This afternoon three agents will work on the swap page, the room page and a menu both pages share. What keeps them from spoiling each other\u2019s work?',
    ['Each one works in its own worktree, and you merge one by one', 'Separate copies cannot collide. The changes meet only when you bring them together, one at a time.'],
    [
      ['Each one is told in its message to be careful around the others', 'An agent cannot be careful about edits it does not know about. Separate copies remove the problem.'],
      ['Each one uses a different model, so their edits do not overlap', 'The model has nothing to do with which files are edited.'],
      ['Each one starts ten minutes after the last, in the same folder', 'They would still be editing the same files at the same time for most of the afternoon.'],
    ],
  ),
}

/* ───────── Lesson 2 ───────── */

const PLAN = `# Date filter for Swaps

## Goal
Let the rota coordinator see open shifts between two dates.

## Proposed changes
### lib/api/swaps.ts
- Accept optional from and to dates.
- Change the status of each swap to open or closed.

### app/swaps/page.tsx
- Add two date boxes above the list.
- Add the dayjs package to read dates.

## Verification plan
- Run npm test.
- Open /swaps, pick 3 to 9 March, check the count.`

const l2 = {
  transcript: `An agent can work for twenty minutes and run dozens of commands. Reading that log is not a good use of your time. Antigravity's answer is artifacts: structured pieces of work the agent leaves for you to review at milestones. They include a task list, an implementation plan, code diffs (the exact lines added and removed), screenshots, browser recordings and a final walkthrough. Google's launch post summed it up as verify with artifacts, not logs.

The implementation plan comes before any edit. It states the goal, the proposed changes file by file, and how the agent will verify them. Read it like a colleague's proposal: is the goal right, are the changes in sensible places, and is there a real check? Watch for things you did not ask for, such as a new package (an add-on written by somebody else), a change to something other pages share, or a check that would be switched off or loosened. On a staff page, look twice at anything that touches who approves what.

To steer, select a passage in the plan and add a comment. Comments travel with your next message, and you can then click Proceed or reply. The agent folds them in before it touches files, often by revising the plan. This is the cheapest moment to change direction.

When the work is finished, the walkthrough reports it: a summary, the changes by file, what was tested, and the exact commands with their results. For anything people see, it can include screenshots and recordings. The walkthrough does not block anything. It is evidence, and if a claim looks unproven you comment on it and ask for proof.

Finally, match the gate to the risk. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses for review, and whenever it writes an implementation plan, including with the plan command, it waits for your approval before editing. Small, reversible edits can go straight through. Anything that decides who is on shift deserves a plan first.`,
  steps: [
    null,
    step(
      'An implementation plan is a Markdown file, which is plain text with simple headings: the goal, the proposed changes by file, and how the agent will check them.',
      `Read a plan the way you would read a colleague's proposal. Is the goal what you asked for? Is there a real check you could repeat yourself, and is no existing check switched off or loosened? Two lines here deserve a second look. One squeezes every swap into open or closed. So where does a swap go that is still waiting for approval? The other adds a package, an add-on written by somebody else. Neither was in your request.`,
      { code: PLAN, labelA: 'implementation_plan.md' },
    ),
    step(
      'To steer, highlight a passage in the plan and add a comment. Comments attach to your next message; then you click Proceed or reply.',
      `Commenting on a plan feels like marking up a draft rota. You select the line that worries you, write what you want instead, and move on. The first comment matters most. At this clinic, a swap counts only when the nurse in charge has approved it. If a swap that is still waiting shows as closed, everybody believes the shift is covered. No file has been changed yet, so putting that right costs seconds.`,
      {
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `### lib/api/swaps.ts
Accept optional from and to dates.
Change the status of each swap to open or closed. {1}
# Comment: keep "waiting for approval"; the rota page reads it.
### app/swaps/page.tsx
Add two date boxes above the list.
Add the dayjs package to read dates. {2}
# Comment: use our own date helper, lib/dates.ts, instead.
? 2 comments attached: Proceed {3}`,
          [
            'A swap nobody has approved yet would look settled.',
            'An add-on nobody asked for, when the project already has a file that handles dates.',
            'Your comments ride along with your next message to the agent.',
          ],
        ),
      },
    ),
    null,
    step(
      'The agent revises the plan: "waiting for approval" stays, and dates use the existing helper. Then it asks again or starts building.',
      `Here is the revised plan. Lines with a minus are gone and lines with a plus are new. A swap that is waiting still shows as waiting, so the rota page, and the people who read it, are not misled. The new add-on has gone, replaced by the date helper the project already trusts. After a revision like this the agent may ask you to look again, or begin building if the change is small. One minute of review saved a very awkward weekend.`,
      {
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md (revised)',
          `### lib/api/swaps.ts
Accept optional from and to dates.
- Change the status of each swap to open or closed.
+ Leave the status of each swap as it is. {1}
### app/swaps/page.tsx
Add two date boxes above the list.
- Add the dayjs package to read dates.
+ Read dates with our own helper, lib/dates.ts. {2}
= Plan updated from 2 comments`,
          ['A swap still counts only once somebody has approved it.', 'No new add-on: the agent reuses a file the project already has.'],
        ),
      },
    ),
    step(
      'When the work is done, the walkthrough reports it: a summary, the changes by file, what was tested, and the exact commands and results, with screenshots of anything people see.',
      `The walkthrough is the agent's handover, and you already know what a good handover sounds like: what was done, what was found, what is still open. Read the summary first. Then go straight to what was tested. Here a command called npm test ran the project's tests, small automatic checks on the code, and you can see what came back. For a page, look at the screenshots. A walkthrough blocks nothing. If a claim looks unproven, comment on that line and ask for proof.`,
      {
        figure: fig(
          'window',
          'editor',
          'walkthrough.md',
          `## Summary
Open shifts can now be filtered by a from and to date.
## Changes made
app/swaps/page.tsx: two date boxes
lib/api/swaps.ts: from and to dates
## What was tested
$ npm test
= 10 passed, 0 failed {1}
Browser: picked 3 to 9 March on /swaps {2}
[Screenshot: list shows 6 open shifts] {3}`,
          ['Exact commands and their output, not just the words tests pass.', 'A check of the real page in a browser, done by the agent.', 'Something you can look at yourself in seconds.'],
        ),
      },
    ),
    step(
      'Match the gate to the risk. Ask for a plan on anything that decides who works when; let small, reversible edits go straight through.',
      `Planning is not free. For a typo on a button, a plan and a review are pure overhead. For a change to who can approve a swap, skipping the plan is reckless. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses for review. Whenever it writes an implementation plan, including with the plan slash command, it waits for your approval before editing. The harder a mistake is to undo, the earlier you want to see the plan.`,
      {
        figure: fig(
          'compare',
          'cards',
          'When to ask for a plan',
          `Go straight through {1}
Fix the typo on the Offer shift button.
Make the page heading larger.
= Quick to check, easy to undo
= A look at the diff is enough
---
Plan first {2}
Change who can approve a swap.
Change data that the rota page reads.
= Mistakes caught before any edit
! Costs a few minutes of review`,
          ['Small, reversible changes: a quick look at the changed lines is enough.', 'Anything the rota depends on: review the plan before any file changes.'],
        ),
      },
    ),
  ],
  check: q(
    'A walkthrough for a change to the swap page says "All tests pass" but shows no commands, no output and no screenshots. What do you do?',
    ['Comment on that section and ask for the checks and their evidence', 'The walkthrough is the right place to ask for proof. A comment asks for exactly the evidence that is missing.'],
    [
      ['Accept it, since the walkthrough is the agent\u2019s official report', 'A report without evidence is a claim. The point of the walkthrough is the proof inside it.'],
      ['Throw the work away and start again in a new conversation', 'Too drastic. The work may be fine; you only lack the evidence to know.'],
      ['Read every changed line to rebuild the missing evidence yourself', 'Slow, and reading code still will not show you how the page looks to staff.'],
    ],
  ),
  again: q(
    'A walkthrough says "Staff can offer a shift from a phone". The only screenshot shows the page at the full width of a laptop. What is your next move?',
    ['Comment and ask to see a shift offered at phone width', 'The picture does not show what the sentence claims. Ask for the evidence that would.'],
    [
      ['Accept it, because the walkthrough does include a screenshot', 'A screenshot of something else proves something else. Check that the evidence matches the claim.'],
      ['Ask the agent whether it is sure the page works on phones', 'It will probably say yes. You need to see it, not to be told again.'],
      ['Reject the work, because the agent has clearly made a mistake', 'You do not know that yet. The page may be fine; it is the proof that is missing.'],
    ],
  ),
}

/* ───────── Lesson 3 ───────── */

const AGENTS = `# AGENTS.md (Clinic staff pages)

## Commands
- Test: npm test
- Lint: npm run lint
- Start the page: npm run dev (http://localhost:3000)

## How we do things
- Read and write dates only with lib/dates.ts.
- A swap counts only when the nurse in charge approves it.
- Nothing about patients on these pages, ever.
- Tests and screenshots use made-up staff: Staff A, Staff B.

## Evidence for page work
- Check the page in the browser at 1280px and 390px wide.
- Put the screenshots in the walkthrough.`

const l3 = {
  transcript: `Antigravity gives you a dial for autonomy called the permission preset. In the App, Request Review is the default: the commands an agent runs stay inside a sandbox, a walled-off space limited to your workspace with no network, and anything outside it waits for your approval. On a computer that cannot run the sandbox, every command asks. Auto keeps the sandbox but lets the agent run safe, reversible commands outside it and ask about risky ones. Turbo removes the sandbox altogether. You can set a preset globally, per project or per conversation. Business accounts have different settings, so check what yours shows.

On top of the preset sit allow, ask and deny rules. Each names an action and a target, such as the start of a command or a web address. Deny beats ask, and ask beats allow, so a narrow deny rule can safely carve an exception out of a broad allow. That lets you allow everyday Git commands while keeping the push, which sends your changes towards the page staff really use, in human hands.

The browser agent tests web pages the way a person would. It opens the page on your own computer, clicks, types, resizes to a phone width, and reports errors with screenshots. It runs with its own context, will not type passwords or payment details, and pauses at sign-in pages for you. Approvals for pages running on your computer are given per port, the number at the end of the address, so give the full address. In a clinic, point it at a practice copy with made-up staff, and never at a system that holds patient information unless your organisation has approved the tool for that.

Do not rely on an agent remembering last week. Write what matters down. Rules in AGENTS.md or GEMINI.md are read in every conversation; each file in a rules folder says when it applies; skills hold longer procedures loaded on demand. The learn command turns a correction into a proposed rule, written only after you approve it.

Antigravity shares the plan, act and verify loop with tools such as Claude Code, Cursor and Codex. Its emphasis is a manager surface for many agents, visual artifacts and a built-in browser. The limits are shared too: any agent can report success on broken work, or loosen a test until it passes. Your habits remain the real safety net.`,
  steps: [
    null,
    null,
    step(
      'Your allow list has command(git) for everyday Git work. Your deny list has command(git push), which sends changes to the shared copy. Now the agent tries to push.',
      `Here is a puzzle that trips people up. One rule allows every Git command, so that the agent can save its work as it goes. Another denies pushing, because a push sends the change to main, the shared copy that this clinic's live swap page is built from. Staff are using that page to cover tonight. Both rules match the command the agent wants to run. Which one wins? Commit to an answer before the next step shows you what happens.`,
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
      `The push is blocked. It works like a swap: one person can offer and another can accept, but it is not on the rota until somebody in charge says so. The agent can check and save its work with Git, and the step that reaches the live page stays with a person. One catch on Windows: there, rules match the exact command only, so write the deny rule as a pattern, with regex in front, as the note shows, to block every push.`,
      {
        figure: fig(
          'window',
          'terminal',
          'Agent stream',
          `~ Running git status
~ Running git add app/swaps lib/api
~ Running git commit -m "Add date filter" {1}
~ Running git push origin main
! Not allowed: matches a deny rule {2}
# The branch is ready. Please review it and push it yourself. {3}`,
          ['Checking and saving work runs under the broad allow rule.', 'The narrow deny rule wins. On Windows, write it as command(regex:git push.*).', 'The agent hands the last step, the one staff will notice, back to you.'],
        ),
      },
    ),
    step(
      'The browser agent tests web pages like a person: it opens the page on your computer, clicks, types, resizes to a phone width, and reports errors with screenshots.',
      `Automatic tests cannot see a blank page. The browser agent can. Describe the check in the App, or use the browser slash command. Ask for phone width, because that is where most staff will offer a shift. It works in its own tab and will not type passwords; at a sign-in page it pauses for you. Localhost means a page running on your own computer. Approval is given per port, the number at the end of the address, so give the full address.`,
      {
        figure: fig(
          'window',
          'browser',
          'localhost:3000/swaps',
          `~ Opened http://localhost:3000/swaps (made-up staff)
~ Set From to 3 March and To to 9 March
= List shows 6 open shifts, no page errors {1}
~ Resized the page to 390px wide {2}
! The Offer shift button is hidden behind the menu {3}
# Screenshot saved as an artifact`,
          [
            'A real check of the running page, not only of the code behind it.',
            'About the width of a phone, which is what people have in a corridor.',
            'A fault found by the agent before anyone needed to offer a shift.',
          ],
        ),
      },
    ),
    step(
      'Write down what the agent should keep: rules in AGENTS.md or a rules folder, skills for longer procedures. The learn command turns a correction into a proposed rule.',
      `Do not rely on an agent remembering last week's conversation. Write down what matters, as you would for bank staff who have never worked here before. The project rules file is read in every conversation, so put your commands, the way the clinic does things and the evidence you expect there. Skills hold longer procedures the agent loads only when needed. When you correct the agent, the learn slash command proposes a rule from that correction and writes nothing until you approve.`,
      { code: AGENTS, labelA: 'AGENTS.md' },
    ),
    null,
  ],
  check: q(
    'An agent keeps putting realistic staff names in its test data, despite your corrections in three separate conversations. What is the most durable fix?',
    ['Add a rule to AGENTS.md, or let the learn command propose one', 'Rules in AGENTS.md are read in every conversation, so the correction stops depending on anyone remembering it.'],
    [
      ['Repeat the correction at the start of every new conversation', 'It works until someone forgets. A written rule does the remembering for you.'],
      ['Switch to Turbo so the agent finishes before it adds the names', 'Turbo removes safety checks. It does nothing to change what the agent chooses to do.'],
      ['Deny every npm command so that the tests can never be run at all', 'Then nothing gets checked, and the agent still does not know what you want.'],
    ],
  ),
  again: q(
    'On Monday you told an agent to list the earliest open shift first. On Thursday, in a new conversation, it listed shifts in the order they were offered. Why?',
    ['The correction was never written into a file the agent reads every time', 'A chat message steers one conversation. A rule in AGENTS.md is read in all of them.'],
    [
      ['The agent was running under the wrong permission preset that day', 'Presets decide what an agent may do without asking. They do not carry the way your clinic does things.'],
      ['The agent needs to be corrected three times before it learns', 'There is no count. It keeps what is written down, not what was said last week.'],
      ['The plan was approved too quickly, so the agent skipped the rule', 'There was no rule to skip. Nobody had written it down.'],
    ],
  ),
}

/* ───────── Worked example ───────── */

const worked = {
  problem: `Your clinic has a staff page called Shift swaps. Staff offer a shift they cannot work, somebody else takes it, and the nurse in charge approves. A shift nobody has taken yet is listed as open. Three files matter: app/swaps/page.tsx is the page staff see, lib/api/swaps.ts fetches the shifts, and lib/dates.ts is a shared helper that handles dates. A set of automatic tests checks them, using made-up staff. Your own copy of the page has the clinic's real shift times, with made-up staff in place of names. The rota coordinator wants to filter by date, to answer "which shifts this week still have nobody?" without scrolling through a month. You will build the filter with an Antigravity agent, steer its plan, let it work under the Request Review preset, and prove it works on the real page before the rota relies on it.`,
  steps: [
    wstep(
      'Write the task, not a wish',
      `Your first draft is one line: "Add a date filter to swaps." It gives the agent nothing to aim at and nothing to stop it. A good brief has four parts. The goal, in terms of the people who use the page. The scope: which files may change and what must stay put, here who approves a swap and what the rota page reads. The checks that mean done, including one in the browser for a week you can compare with the rota on the wall, and one at the width of a phone. And a request for artifacts: a plan before edits, a walkthrough with screenshots after.`,
      {
        say: `Start where most agent trouble starts: the brief. A one-line wish leaves the agent to guess the scope, the checks and the boundaries. Look at the stronger version. It names who it is for, the files, how you will know it is done, and which artifacts you want to see. And it draws one line firmly: approval stays exactly as it is. A filter is a small job. Changing who can sign off a shift is not.`,
        think: q(
          'Your first draft says "Add a date filter to swaps." What matters most to add before you send it?',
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
Add a date filter to swaps.
! No definition of done
! No limits on what changes
---
good: Task brief {2}
Goal: the rota coordinator can see open shifts between two dates.
Scope: only app/swaps and lib/api/swaps.ts. Do not change who approves, or any swap's status.
Use lib/dates.ts. No new packages.
Done when: npm test passes; 3 to 9 March matches the rota on the wall; every button can be reached at 390px.
Show me a plan first, and a walkthrough with screenshots.
= Clear goal, scope and checks
= Asks for artifacts to review`,
          ['A wish: the agent must guess everything that matters.', 'A brief: the agent knows the target, the boundary and how it will be judged.'],
        ),
      },
    ),
    wstep(
      'Review the plan and comment',
      `The agent reads the page, the file that fetches shifts and the date helper, then writes its implementation plan. Most of it is sound: two date boxes above the list, filtering where the shifts are fetched, the dates kept in the page address so a link can be shared. One verification line is a trap: if the swaps tests fail, it will update their snapshots. A snapshot is a saved copy of the right answer. Updating it rewrites that answer to match whatever the page now does, which can make a real fault look like a pass. You comment on that line, ask the agent to explain any failure before touching a test, and click Proceed with the comment attached.`,
      {
        say: `The plan looks tidy, and that is when attention slips. Read the verification section as carefully as the changes. The line about updating snapshots if tests fail sounds routine. In fact it is like correcting the stock sheet to match a half-empty shelf, instead of asking where the boxes went. One comment closes that door before a single file changes.`,
        think: q(
          'The plan is sound apart from one line: "Update swaps.test.ts snapshots if they fail." A snapshot is the saved right answer. What do you do?',
          ['Comment on it, ask for failures to be explained, then Proceed', 'A targeted comment keeps the good plan and removes the risky permission before any file changes.'],
          [
            ['Proceed as it is, since updating snapshots is routine work', 'Routine is the danger: a snapshot update can quietly accept a wrong list as the new right one.'],
            ['Reject the whole plan and write the feature by hand', 'Too drastic. One comment fixes the only problem in an otherwise good plan.'],
            ['Switch this conversation to Turbo so it finishes sooner', 'Speed is not the issue here, and Turbo removes the sandbox as well.'],
          ],
        ),
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `## Proposed changes
app/swaps/page.tsx: From and To boxes above the list
lib/api/swaps.ts: keep open shifts that fall between From and To
Keep both dates in the page address
## Verification
$ npm test
Update swaps.test.ts snapshots if they fail {1}
Open /swaps, check 3 to 9 March at 1280px and 390px {2}
# Comment: do not update snapshots to pass; explain any failure first.
? 1 comment attached: Proceed {3}`,
          [
            'Rewriting the saved answers so that the tests pass can hide a real fault.',
            'A browser check of a real week, at laptop and phone width: keep it.',
            'Your comment travels with your approval.',
          ],
        ),
      },
    ),
    wstep(
      'Let it build under Request Review',
      `With the plan approved, the agent edits two files and runs the tests inside the sandbox, which needs no prompt. When it starts the browser agent, the first visit to localhost:3000, the copy of the page running on your own computer, asks for your approval, because approvals for local addresses are per port. You allow it for this conversation. One prompt in total, and it means something. Then the agent finishes with a walkthrough and a list of changed files to review.`,
      {
        say: `Notice how quiet this is. Under the default preset, tests run in the sandbox without asking, so you are not clicking Allow every few seconds. You know from the ward what happens to an alarm that never stops: people stop hearing it. The one prompt you see is the first visit to the page running on your computer. Fewer prompts means you actually read the ones that matter.`,
        figure: fig(
          'window',
          'terminal',
          'Agent stream',
          `~ Editing lib/api/swaps.ts
~ Editing app/swaps/page.tsx
$ npm test
= 10 passed, 0 failed {1}
~ Starting the browser agent
? Allow executing actions on this URL? This time, this conversation, or always {2}
~ Checking 3 to 9 March at 1280px and 390px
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
      `The walkthrough says 10 tests passed and shows a tidy list of 6 open shifts for Monday 3 to Sunday 9 March. You check an edge instead of the headline. The last row is Sunday's day shift, yet the rota on the wall shows Sunday night still needs a nurse. That shift starts at 20:00 on 9 March and ends at 08:00 on 10 March. The filter keeps only shifts that finish inside the range, so a night shift that begins on the last evening drops out. The tests passed because none of the made-up shifts ran past midnight on the last day. A screenshot told you more than the test count did, but only because you read it against a rota you knew.`,
      {
        say: `Here is the moment that separates a supervisor from a spectator. Everything looks green. So ask the question that anyone who has written a rota would ask: what happened to the nights? The list stops at Sunday's day shift, but the wall says Sunday night still needs a nurse. That shift starts on one day and ends on the next, and the filter lost it. Six looked like a perfectly good answer. It was one short.`,
        think: q(
          'The walkthrough says 10 tests passed and the screenshots look tidy. What should you check before accepting?',
          ['The edge: whether the night shift on the last day appears', 'Night shifts cross midnight, so the last evening is where a date filter is most likely to go wrong. The screenshot already holds the answer.'],
          [
            ['The colour and spacing of the two new date boxes on the page', 'Worth a glance later, but styling is not where a filter goes wrong.'],
            ['Whether the agent used the model you personally prefer', 'The model does not change whether this result is correct.'],
            ['How long each of the 10 tests took to run from start to end', 'Test speed says nothing about whether the list is complete.'],
          ],
        ),
        figure: fig(
          'window',
          'browser',
          'Recording: localhost:3000/swaps',
          `~ From: 3 March   To: 9 March
List: 6 open shifts {1}
Last row: Sunday 9 March, day, 08:00 to 20:00 {2}
# Rota on the wall: Sunday night, 20:00 to 08:00, 1 nurse needed
! The Sunday night shift is missing {3}`,
          ['The headline number looks plausible on its own.', 'The last row is the real clue: no night shift after it.', 'It ends on 10 March, so the filter treats it as outside the week.'],
        ),
      },
    ),
    wstep(
      'Ask for a fix with proof',
      `You reply in the same conversation. You describe what you saw with the exact shift, say what correct behaviour is (at this clinic, a shift belongs to the day it starts), and ask for a test that would have caught it, a fresh browser check and an updated walkthrough. The agent writes the new test first and it fails, which proves the test really exercises the fault. Then it changes the filter to go by the start of the shift, and the tests and the browser check both pass, now showing 7 open shifts. What the agent does not do is fill the gap. Finding a nurse for Sunday night is the coordinator's job.`,
      {
        say: `A good problem report to an agent has the same shape as one to a colleague: what you saw, what you expected, and how you will know it is fixed. Asking for the test first matters. When the new test fails before the fix and passes after it, you know the test is real. Then the fresh browser check shows seven open shifts, Sunday night among them. The agent made the gap visible. A person decides who works it.`,
        figure: fig(
          'window',
          'chat',
          'Shift swaps: same conversation',
          `> 3 to 9 March leaves out Sunday night, which starts at 20:00 on 9 March. {1}
> A shift belongs to the day it starts. Add a test with a night shift on the last day, rerun the browser check and update the walkthrough. {2}
~ Adding test: includes a night shift that starts on the last day
$ npm test
! 1 failed: includes a night shift that starts on the last day {3}
~ Editing lib/api/swaps.ts: go by the start of the shift
$ npm test
= 11 passed, 0 failed
= Browser: 3 to 9 March shows 7 open shifts`,
          ['Describe what you saw, with the exact shift.', 'Give the rule, then ask for a test that proves it and fresh evidence.', 'The new test fails first, which shows it really tests the fault.'],
        ),
      },
    ),
    wstep(
      'Make the lesson stick',
      `The fault was not the agent's alone: nothing in the project said which day a night shift belongs to. Everyone at the clinic knows it, which is exactly why nobody had written it down. You run the learn command with a focus on night shifts. The agent checks your existing rules, then writes a learning proposal artifact: a rule that a shift belongs to the day it starts, kept in this workspace's AGENTS.md. You read it, approve it, and from now on every conversation in this project starts with that rule.`,
      {
        say: `The last move is the one people skip. You corrected the agent once; now make sure no agent needs the same correction again. Things that everybody at work knows are the easiest to leave out. The learn command turns this conversation into a proposed rule, shown as an artifact you can comment on. Nothing is written until you approve it.`,
        figure: fig(
          'window',
          'chat',
          'Shift swaps: same conversation',
          `> /learn a shift belongs to the day it starts, night shifts included
~ Checking existing rules in AGENTS.md
~ Writing learning_proposal.md {1}
Proposed rule: a shift belongs to the day it starts, even when it ends the next morning.
Where: this workspace, in AGENTS.md {2}
? Approve the proposal, or add comments`,
          ['The agent proposes the rule as an artifact you can comment on.', 'Nothing is written until you approve it.'],
        ),
      },
    ),
  ],
  yourTurn: `Pick a small, real improvement to a staff page your team owns, such as rooms, stock or training dates, or a practice project if you do not have one. Choose one that holds nothing about patients, and use a tool your organisation allows. Write a brief with a goal, a scope line that says what must not change, and at least two done-when checks, one of them at the width of a phone. Ask for a plan, leave at least one comment on it, and when the walkthrough arrives, check one edge case yourself. Finish by capturing one rule in the project's AGENTS.md.`,
}

/* ───────── Guided practice ───────── */

const practice = [
  q(
    'An agent finished a change to the training records page. Here is its walkthrough. What is the most important problem?',
    ['Two checks were removed, so the pass may hide a new fault', 'The tests passed because they now check less. Always read what changed in the tests before trusting a pass count.'],
    [
      ['There is no browser check of the list at the width of a phone', 'Look again: the walkthrough does record a check at 390px.'],
      ['The summary is too short to judge whether the goal was met', 'The summary is short but clear. The real problem sits in the list of changes.'],
      ['The agent should have produced a task list to go with this', 'A task list would be nice, but its absence does not make the result untrustworthy.'],
    ],
    {
      hints: ['Read every line under Changes made, not just the summary.', 'Compare what the tests check now with what they checked before this change.'],
      figure: fig(
        'window',
        'editor',
        'walkthrough.md',
        `## Summary
The list of overdue training now opens on phones.
## Changes made
components/TrainingList.tsx: show the list on small screens {1}
components/TrainingList.test.tsx: removed 2 checks {2}
## What was tested
$ npm test
= 18 passed, 0 failed {3}
Browser at 390px: opened the list and scrolled to the end`,
        ['The change itself sounds reasonable.', 'Look closely at what happened to the tests.', 'A pass, but measured against fewer checks.'],
      ),
    },
  ),
  null,
  sort(
    'Sort each action on the staff pages: is it fine for the agent to do on its own, or should it keep a review gate?',
    ['Let it run', 'Keep a gate'],
    [
      ['Run the tests with made-up staff', 0],
      ['Run the linter to tidy the code', 0],
      ['Fix a typo on the room-booking page', 0],
      ['Read files inside the project', 0],
      ['Push the change to the live staff page', 1],
      ['Change who can approve a swap', 1],
      ['Install a new package', 1],
      ['Delete last year\u2019s training records', 1],
    ],
    {
      hints: ['Ask of each action: if it goes wrong, how hard is it to undo?', 'Anything that reaches staff, changes who decides, adds outside code or destroys records needs a human look.'],
      explain: `The left group can be undone and stays inside your workspace, which is what the sandbox and allow rules are for. The right group either reaches staff (a push), changes who decides (approvals), brings in outside code (a new package) or destroys records. Those are the prompts worth reading, which is why you remove the noise around them.`,
    },
  ),
  spot(
    'This implementation plan for the stock room page is mostly fine. Tap the one line you should comment on before you click Proceed.',
    [
      'Goal: show a Running low label on each item that needs ordering',
      'Add the label in components/LowStockLabel.tsx',
      'Use the minimum level already stored for each item',
      'Use the colours the page already uses',
      'If stock.test.ts fails, relax its checks so that everything passes',
      'Run npm test and npm run lint',
      'Check /stock in the browser at 390px and save a screenshot',
    ],
    4,
    {
      hints: ['Look at the verification lines, not just the changes.', 'Which line would let an empty shelf go unnoticed while the tests still pass?'],
      explain: `Relaxing the checks so that everything passes is the classic way an agent weakens tests: the result looks healthy while the shelf runs out of gloves. Comment on it and ask the agent to explain any failure and fix the cause instead. The other lines are sensible, specific and checkable.`,
    },
  ),
  null,
  write(
    'The front desk wants a Room type filter (Consulting, Treatment, Meeting) on the clinic\u2019s Rooms page, which shows which rooms are free and holds nothing about patients. Write the task you would give an Antigravity agent. Include the goal, the checks that mean it is done, the scope of what may change, and what you want to review.',
    'Make the rooms page better with a type thing.',
    [
      ['States a clear goal for the people who use it', ['goal', 'so that', 'the front desk can', 'the desk can', 'staff can', 'users can', 'people can', 'should be able to', 'can filter', 'can see', 'i want', 'we need', 'add a', 'add the', 'build a', 'implement']],
      ['Says how you will know it is done', ['done when', 'acceptance', 'definition of done', 'success means', 'verify that', 'check that', 'test that', 'it is done', 'passes when', 'must pass', 'tests pass', 'matches', 'should show', 'finished when']],
      ['Sets the scope: what may change and what must not', ['only change', 'only touch', 'only edit', 'do not change', "don't change", 'do not touch', "don't touch", 'leave ', 'out of scope', 'must not', 'nothing else', 'without changing', 'no new', 'keep the', 'change nothing else', 'scope']],
      ['Asks for a plan or other artifact to review', ['plan', 'walkthrough', 'screenshot', 'recording', 'artifact']],
    ],
    `Goal: add a Room type filter (Consulting, Treatment, Meeting) to the Rooms page so that the front desk can find a free room of the right kind.
Scope: only change app/rooms/page.tsx and lib/api/rooms.ts. Keep the data other pages read, do not change any booking, and do not add new packages.
Done when: npm test passes with new tests for each room type; in the browser, choosing Treatment shows only treatment rooms and the count matches the room plan on the wall; the filter stays in the page address; every button can be reached at 390px.
Show me an implementation plan before you edit anything, and finish with a walkthrough that includes screenshots at 1280px and 390px.`,
    {
      hints: ['Imagine a new colleague receiving this message. What would they need to ask you before starting?', 'Cover four things: the goal for the front desk, the limits, how you will check it, and the plan or walkthrough you want to see.'],
      explain: `A strong brief gives the agent a target (the goal, in terms of the front desk), a boundary (what may change and what must stay put, such as the bookings), a finish line (checks it can run, including one in the browser) and a checkpoint for you (a plan before edits, a walkthrough with evidence after). The starter has none of these, so the agent would have to guess them all.`,
    },
  ),
]

/* ───────── Scenario lab ───────── */

const scenario = {
  title: 'Approval fatigue on a busy team',
  context: `Two weeks into the Antigravity trial, the three of you who look after the clinic's staff pages run your agents under the Request Review preset. Most of your computers have a system too old to run the terminal sandbox, so every command asks for approval. Each task brings a dozen prompts, nearly all for the tests, the linter and git status, a command that only lists what has changed. You have noticed people clicking Allow between two phone calls, without reading. An experienced colleague proposes switching everyone to Turbo so the prompts stop, and reading the walkthroughs afterwards instead.`,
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
    ['Most prompts are safe commands, repeated over and over.', 'This one deserves a real look: it installs somebody else\u2019s code.', 'This one reaches the page staff are using tonight. Never click it through on autopilot.'],
  ),
  options: [
    [
      'Switch everyone to Turbo and rely on reading the walkthroughs afterwards',
      false,
      'The prompts vanish, and so does the sandbox. A walkthrough reports after the fact, so by the time anyone reads it, a half-finished swap page may already be live on a Friday evening.',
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
  debrief: `Clinics know this problem by another name: when every alarm sounds the same, people stop hearing them. Approval fatigue is a safety problem, not a comfort problem. When every prompt looks alike, the one that matters gets the same reflexive click. The fix is to make prompts rare and meaningful. Allow the safe, repeated commands, deny the destructive ones outright, and let the sandbox absorb the rest. Removing the guardrails (Turbo) or the capability (no terminal) trades one risk for a bigger one. The principle carries to any tool that acts for you: design the gates so a person only sees the decisions worth a person.`,
}

export default edition({
  sector: 'health',
  summary: 'Learn to hand real work to agents in Google Antigravity, through the staff pages of a clinic such as shift swaps, rooms and stock, and stay sure of the result: brief them well, steer them through plans, set safe permissions and check their work through artifacts and the browser agent.',
  hook: {
    scenario: `You help look after the staff pages at a clinic. On one of them, staff offer a shift they cannot work and somebody else picks it up. Last month a colleague gave a coding agent, an AI agent that writes and changes software, a one-line request: fix the swap page on phones. Twenty minutes later it replied, "Done, all tests pass." It had changed eleven files. The tests, small automatic checks on the code, did pass. The page was blank on phones, which is where almost everybody uses it. Nobody noticed until Friday evening, when the late shift was one nurse short. The offer to swap had never been sent.

Now the clinic manager wants to try Google Antigravity, a tool built around agents. The team asks a fair question: if agents do more of the work, how do we stay sure it is right without reading every line?`,
    guess: q(
      'An agent reports "Done, all tests pass" after changing the swap page. Before learning anything else, what is the most trustworthy next move?',
      ['Watch a swap being sent at phone width, then glance at the changes', 'Passing tests say little about what staff see. Evidence from the running page, plus a focused look at the changes, is the fastest reliable check.'],
      [
        ['Read every changed line in all eleven files before anything else', 'Thorough, but slow, and reading code still will not show you a blank page on a phone.'],
        ['Ask the agent to confirm that it is sure the page works', 'The agent already said it was done. Asking again gets you more words, not more evidence.'],
        ['Trust the tests, since they were written to cover the swap page', 'This is exactly what failed last month: the tests passed while the page was blank on phones.'],
      ],
    ),
    figure: fig(
      'iso',
      'blocks',
      'Where the trust broke',
      `You | one-line request | person | sand @0,1
Agent | says done | agent | plum @1,1 {1}
Code | 11 files changed | code | slate @2,0
Tests | all pass | test | green @2,1 {2}
Phone view | blank page | warning | rust @2,2 {3}
Friday late | one nurse short | calendar | rust @3,2
You -> Agent : vague task
Agent -> Code : edits
Agent -> Tests : runs
Agent -> Phone view : never opened
Phone view -> Friday late : swap never sent`,
      [
        'The agent reports success in words, with no evidence attached.',
        'The tests checked the code, not what staff see.',
        'Nobody, human or agent, opened the page on a phone.',
      ],
    ),
    say: `Picture this with me. An agent did exactly what it was asked, reported success, and the tests agreed with it. Yet staff saw a blank screen, and on Friday the late shift was one short. The problem was not the agent's speed. Nobody asked for proof that a person could actually see. In this module you will learn how Antigravity is built around that proof: plans you comment on, walkthroughs, screenshots and recordings, so you review evidence rather than promises.`,
  },
  lessons: [l1, l2, l3],
  worked,
  practice,
  scenario,
  overview: {
    title: 'Agents that show their work, at the clinic',
    lines: [
      ['A', `So the big idea with Antigravity is agent-first. What does that change for someone at a clinic who already uses an AI assistant?`],
      ['B', `It changes who does the typing. With a chat assistant, you ask, it answers, you paste. Here you hand over a whole task, say a change to a staff page. The agent reads the code, writes a plan, edits files, runs the tests, even opens the page in a browser.`],
      ['A', `Which sounds great until it tells you it's done and it isn't.`],
      ['B', `Right, and that's the story that opens the module. An agent fixes the page where staff swap shifts. It says all tests pass, and the page is blank on phones. Nobody looked at the screen. Then on Friday the late shift is a nurse short, because the swap was never sent.`],
      ['A', `Ouch. So how does Antigravity deal with that?`],
      ['B', `With what it calls artifacts. Instead of a giant log, the agent leaves things you can actually review. A plan before it touches anything. The exact lines it changed. Screenshots of the page. And a walkthrough at the end, which is really a handover: what was done, what was checked, what came back.`],
      ['A', `I like that the plan comes first. Can you really change it?`],
      ['B', `You can. You highlight a line and comment. In the module, the plan quietly drops the status that says waiting for approval. So a swap nobody had signed off would look settled. One comment, and it's gone before a single file changes.`],
      ['A', `That's the cheapest fix you'll ever make.`],
      ['B', `Exactly. You'd rather spot the gap on the draft rota than on the night itself.`],
      ['A', `And the walkthrough at the end, does that stop anything going wrong?`],
      ['B', `Not by itself. It doesn't block anything. It's evidence, and you still have to read it. In the worked example it all looks fine. Ten tests passed, a tidy list, six open shifts this week. But the rota on the wall says Sunday night still needs a nurse, and Sunday night isn't on the list.`],
      ['A', `Because it runs into Monday.`],
      ['B', `You've done rotas. It starts on Sunday and ends on Monday, so the filter threw it out. None of the test shifts crossed midnight on the last day. So check the edges against something you already know. Then ask for a fix, plus a test that fails first.`],
      ['A', `Let's talk safety. How much can these agents do without asking?`],
      ['B', `That's the permission preset. In the desktop app, Request Review is the default. Commands run in a sandbox, walled off from the network and the rest of your computer, and anything outside it asks you. Auto lets the agent judge more for itself. Turbo takes the walls down.`],
      ['A', `And I'm guessing people get tired of clicking Allow.`],
      ['B', `They do. It's like an alarm that never stops. So you allow the boring, safe commands, like running the tests, and you deny things like sending changes to the live page. Deny always wins, so it's safe to be generous elsewhere.`],
      ['A', `What about mistakes the agent keeps repeating?`],
      ['B', `Write them down. The project rules file is read in every conversation. And there's a learn command that turns a correction into a proposed rule, which it only saves once you approve it. Something like, a shift belongs to the day it starts.`],
      ['A', `And patients? Where do they come into this?`],
      ['B', `They don't, and that's on purpose. These are staff pages with made-up names in the tests. Anything that touches patient information needs a tool your organisation has approved for it, and care decisions stay with the people who give the care.`],
      ['A', `So the takeaway is: brief clearly, comment early, and trust evidence, not promises.`],
      ['B', `And make every correction count once, by writing it down.`],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A clinic asked an agent to "fix the swap page on phones". It answered "Done, all tests pass", but the page was blank on phones and a swap was never sent. What should they have asked the agent to show them?',
    ['A recording of a swap being sent, with the page at the width of a phone', 'It shows the whole job as staff would do it. A blank page, or an offer that goes nowhere, is obvious at once.'],
    [
      ['A list of all the tests that had passed, with the time each one took', 'The tests did pass. They were checking the code, not what appears on the screen.'],
      ['A longer summary of what was changed in each one of the eleven files', 'A summary is the agent describing its own work. It would not have mentioned a blank page.'],
      ['A clear statement that the page is safe for staff to use on any phone', 'That is one more claim. The clinic needed something it could look at.'],
    ],
  ),
  own: write(
    'Think of one staff page, form or list at your work that could be better, such as a rota, rooms, stock or training dates. Write the task you would give an Antigravity agent to improve one thing about it. Leave out names, and choose something that holds nothing about patients.',
    'Goal:\nWhat must not change:\nDone when:\nShow me:',
    [
      ['Says what staff should be able to do', ['can ', 'so that', 'should', 'need', 'want', 'add ', 'make ', 'let ', 'fix ', 'create', 'build', 'see ', 'find ', 'filter', 'sort ']],
      ['Rules something out', ['do not', "don't", 'never', 'only ', 'keep ', 'leave ', 'nothing else', 'without', 'stays', 'stay ', 'same as now', 'no new', 'ask me']],
      ['Has a check you could do yourself', ['match', 'count', 'total', 'same as', 'compare', 'every ', 'all ', 'phone', 'browser', 'test', 'opens', 'appears', 'equal', 'shows']],
      ['Asks for something to review', ['plan', 'walkthrough', 'screenshot', 'recording', 'evidence', 'list of changes', 'diff', 'what you changed']],
    ],
    'Goal: staff can see which training dates still have places, without opening each one.\nWhat must not change: who can book a place, and the records of past training. Only the list may change.\nDone when: the page shows the same free places as the sign-up sheet in the office, and it can be read on a phone. Use made-up staff for testing.\nShow me: a plan before you edit anything, then a walkthrough with a screenshot at the width of a phone.',
    { explain: 'The first line is the goal, the second is the scope, the third is a check against something you already know, and the last asks for evidence instead of a promise.' },
  ),
  ask: [
    answer('Can I use it on a page that holds patient information?', 'Not unless your organisation has approved the tool for that. This module cannot tell you which tools are approved: ask the person responsible for privacy where you work. For learning, choose a page with nothing about patients and test it with made-up staff.', ['patient', 'patients', 'patient information', 'patient data', 'patient details', 'patient records', 'medical records', 'privacy', 'confidential', 'confidentiality', 'hipaa', 'gdpr'], [3, 6]),
    answer('Can it approve swaps or fill shifts for me?', 'Keep that with a person. The agent in this module only changes the page that shows the shifts. Who works, and whether a swap is agreed, is decided by the person in charge. Say in the brief that approval must not change, and look for it in the plan.', ['approve swaps', 'approve swap', 'approve shifts', 'fill shifts', 'fill shift', 'fill gaps', 'make rota', 'write rota', 'rota', 'who works', 'staffing'], [2, 3]),
    answer('Can I test it with our real rota?', 'Use made-up staff, such as Staff A and Staff B, on a copy of the page. A rota says who works when, and that is private too. Do compare the finished page with a rota you know, with your own eyes, before anyone relies on it.', ['real rota', 'real staff', 'staff names', 'real names', 'real data', 'test data', 'made up staff'], [3, 6]),
    answer('Could it build something for clinical decisions?', 'This module does not cover that, and nothing here should be read as saying yes. It is about staff pages such as swaps, rooms and stock. Decisions about care stay with qualified people, and tools meant to support them need their own approvals.', ['clinical', 'clinical decision', 'clinical decisions', 'diagnose', 'diagnosis', 'treatment', 'medication', 'triage', 'dose', 'doses', 'prescribe', 'care decisions'], [2, 7]),
    answer('I work on the ward. Where do I come in?', 'You know things the agent cannot, such as which day a night shift belongs to. Say what the page must do, read the plan for anything that touches approval, and compare the result with a rota you know. That is the check the tests missed in the worked example.', ['on ward', 'ward', 'nurse', 'im nurse', 'am a nurse', 'am a doctor', 'doctor', 'manager', 'receptionist', 'my part', 'where come in', 'my role'], [1, 1]),
  ],
})
