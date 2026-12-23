import { edition, step, wstep, q, spot, sort, write, fig, answer } from '../../helpers.mjs'

/* ───────── Google Antigravity, set in finance ─────────
   Laid over ../antigravity.mjs. Same steps, same kinds of task, right answer in the same place.
   What is being built is a finance team's internal pages: expense claims above all, with invoices
   in the practice. A person approves every claim and payment, every policy or limit shown is this
   company's own, and nothing here is accounting, tax or legal advice.

   The figures used throughout, for claims submitted from 1 to 31 March:
     page before the fix   41 claims   17,890
     claims on 31 March    17 claims    6,420
     expense ledger        58 claims   24,310 */

/* ───────── Lesson 1 ───────── */

const l1 = {
  transcript: `Most people met AI help with software in small doses: autocomplete that finishes a line of code, then a chat assistant whose answers they paste in. An agent goes further. You give it a goal, and it reads the code, makes a plan, edits files, runs commands and checks the result. That is what agent-first means: the tool is built around agents doing whole tasks, while you direct and review.

Google released Antigravity in November 2025 with two faces. The editor view was a familiar code editor with an agent beside you. The manager surface was a separate space for starting and watching several agents at once. That manager has grown into the Antigravity App, a desktop command centre. The editor lives on as the Antigravity IDE and as extensions for other editors, and there is also a command-line client and a web version. All of them share one agent core.

You hand work over inside a project, which says which folders the agent may touch and with what permissions. For an expense-claims page, that means the folder that holds the page, and not the ledger behind it. You type the goal, what must not change and how you will check the result. The agent usually reads first, then drafts a plan and waits for your approval on anything substantial.

Running several agents in one folder invites collisions, because they edit the same files. New worktree mode uses Git, the tool most teams use to keep every version of their files. It gives each agent a separate copy of the project on its own branch, a line of work that touches nobody else's until you merge it. Local mode suits a single small task.

Finally, you choose a model per conversation. Gemini models are the default, and some plans also offer Claude models from Anthropic. On some plans, the Orchestrator option pairs a planner model with an executor model.`,
  steps: [
    null,
    null,
    step(
      'You hand work over inside a project: you add folders, then type the goal, what must not change and how you will check it. The agent reads and plans before it edits.',
      `Picture the page where staff send in expense claims and managers approve them. The project tells the agent which folder holds that page and what it may do there. Then you brief it as you would a new colleague. The goal, what to leave alone, and the figure it has to agree to. Notice what the agent does first. It reads before it writes, then drafts a plan and waits. That pause is your first and cheapest chance to change its mind.`,
      {
        figure: fig(
          'window',
          'chat',
          'Expense claims: new conversation',
          `> Add a date filter to the Claims page. Do not touch approvals.
> Done when the March total agrees to the expense ledger.
> Show me a plan first. {1}
~ Reading app/claims/page.tsx (the page people see)
~ Reading lib/api/claims.ts (fetches the claims)
~ Writing implementation plan {2}
I have drafted a plan. Please review it before I change
any files.
? Implementation plan ready: Proceed, or add comments {3}`,
          [
            'Plain language: the goal, a limit, a control total, and a request to see the plan.',
            'Before editing, the agent reads the code and writes its plan down.',
            'Nothing changes in your files until you approve the plan.',
          ],
        ),
      },
    ),
    step(
      'Now imagine three agents at once, all pointed at the same folder: one tidies the claims table, one renames the cost centre file, one updates the spreadsheet export.',
      `This is where the manager surface gets tempting. Three conversations, three agents, three small jobs on the finance pages moving while you get on with the close. Before the next step, think about what could go wrong when all three share one working folder on your computer. Make a real guess, then we will check it together.`,
      {
        predict: q(
          'All three agents work directly in the same folder. What is the most likely problem?',
          ['Their edits can collide, because they change the same files at once', 'Shared files are the weak point: one agent renaming the cost centre file can break an export another agent is halfway through editing.'],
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
      `Think of three people working in one spreadsheet at once, and you know the problem. Git is the tool most teams use to keep every version of a project's files. A branch is a separate line of work, and merging brings it back into the main one. A worktree is a second copy of the project, on its own branch, in its own folder. Three agents become three tidy branches you review one at a time. Local mode is still right for a single small task.`,
      {
        figure: fig(
          'iso',
          'blocks',
          'Parallel agents, separate worktrees',
          `Main folder | your copy | folder | slate @1,0 {1}
Agent A | tidies claims table | agent | teal @0,2
Agent B | cost centre file | agent | plum @1,2
Agent C | spreadsheet export | agent | sand @2,2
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
    'The spreadsheet export drops the last row. You want two agents to try different fixes, side by side, and keep only the better one. Which setup fits?',
    ['Two conversations in new worktree mode, then compare the two branches', 'Each attempt lives on its own branch in its own copy, so you can compare them and merge only the winner.'],
    [
      ['Two conversations in local mode, both working in your main folder', 'Both agents would edit the same files, and the two fixes would tangle together.'],
      ['One conversation, asking the agent to try both fixes one after another', 'Possible, but the second attempt starts on top of the first, so you lose a clean comparison.'],
      ['The editor panel only, since only the editor can run two agents', 'Running and watching several agents is what the App, the manager surface, is for.'],
    ],
  ),
  again: q(
    'This afternoon three agents will work on the claims page, the invoices page and a total that both pages use. What keeps them from spoiling each other\u2019s work?',
    ['Each one works in its own worktree, and you merge one by one', 'Separate copies cannot collide. The changes meet only when you bring them together, one at a time.'],
    [
      ['Each one is told in its message to be careful around the others', 'An agent cannot be careful about edits it does not know about. Separate copies remove the problem.'],
      ['Each one uses a different model, so their edits do not overlap', 'The model has nothing to do with which files are edited.'],
      ['Each one starts ten minutes after the last, in the same folder', 'They would still be editing the same files at the same time for most of the afternoon.'],
    ],
  ),
}

/* ───────── Lesson 2 ───────── */

const PLAN = `# Date filter for Claims

## Goal
Let the finance team see claims submitted between two dates.

## Proposed changes
### lib/api/claims.ts
- Accept optional from and to dates.
- Change approvedBy from a list of names to one name.

### app/claims/page.tsx
- Add two date boxes above the table.
- Add the dayjs package to read dates.

## Verification plan
- Run npm test.
- Open /claims, pick 1 to 31 March, check the total.`

const l2 = {
  transcript: `An agent can work for twenty minutes and run dozens of commands. Reading that log is not a good use of your time. Antigravity's answer is artifacts: structured pieces of work the agent leaves for you to review at milestones. They include a task list, an implementation plan, code diffs (the exact lines added and removed), screenshots, browser recordings and a final walkthrough. Google's launch post summed it up as verify with artifacts, not logs.

The implementation plan comes before any edit. It states the goal, the proposed changes file by file, and how the agent will verify them. Read it like a colleague's proposal: is the goal right, are the changes in sensible places, and is there a real check? Watch for things you did not ask for, such as a new package (an add-on written by somebody else), a change to something other pages share, or a check that would be switched off or loosened. On a finance page, look twice at anything that touches amounts, dates or who approves.

To steer, select a passage in the plan and add a comment. Comments travel with your next message, and you can then click Proceed or reply. The agent folds them in before it touches files, often by revising the plan. This is the cheapest moment to change direction.

When the work is finished, the walkthrough reports it: a summary, the changes by file, what was tested, and the exact commands with their results. For anything people see, it can include screenshots and recordings. The walkthrough does not block anything. It is evidence, and if a claim looks unproven you comment on it and ask for proof.

Finally, match the gate to the risk. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses for review, and whenever it writes an implementation plan, including with the plan command, it waits for your approval before editing. Small, reversible edits can go straight through. Anything that changes a total or an approval deserves a plan first.`,
  steps: [
    null,
    step(
      'An implementation plan is a Markdown file, which is plain text with simple headings: the goal, the proposed changes by file, and how the agent will check them.',
      `Read a plan the way you would read a colleague's working paper. Is the goal what you asked for? Is there a real check you could repeat yourself, and is no existing check switched off or loosened? Two lines here deserve a second look. One keeps a single approver's name for each claim, where there used to be a list. The other adds a package, an add-on written by somebody else. Neither was in your request.`,
      { code: PLAN, labelA: 'implementation_plan.md' },
    ),
    step(
      'To steer, highlight a passage in the plan and add a comment. Comments attach to your next message; then you click Proceed or reply.',
      `Commenting on a plan feels like leaving review notes on a reconciliation. You select the line that worries you, write what you want instead, and move on. The first comment matters most. At this company, a claim over one thousand needs two approvers. Keep only one name and the second approval has nowhere to go, and nobody can show later that it happened. No file has been changed yet, so putting that right costs seconds.`,
      {
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `### lib/api/claims.ts
Accept optional from and to dates.
Change approvedBy from a list of names to one name. {1}
# Comment: keep the list; claims over 1,000 need two approvers.
### app/claims/page.tsx
Add two date boxes above the table.
Add the dayjs package to read dates. {2}
# Comment: use our own date helper, lib/dates.ts, instead.
? 2 comments attached: Proceed {3}`,
          [
            'It sounds like tidying. It would lose the record of the second approver.',
            'An add-on nobody asked for, when the project already has a file that handles dates.',
            'Your comments ride along with your next message to the agent.',
          ],
        ),
      },
    ),
    null,
    step(
      'The agent revises the plan: the list of approvers stays, and dates use the existing helper. Then it asks again or starts building.',
      `Here is the revised plan. Lines with a minus are gone and lines with a plus are new. Every approver is still recorded, so the company's two-person rule still works and can still be shown. The new add-on has gone, replaced by the date helper the project already trusts. After a revision like this the agent may ask you to look again, or begin building if the change is small. One minute of review saved a very long afternoon of explaining.`,
      {
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md (revised)',
          `### lib/api/claims.ts
Accept optional from and to dates.
- Change approvedBy from a list of names to one name.
+ Leave approvals and amounts exactly as they are. {1}
### app/claims/page.tsx
Add two date boxes above the table.
- Add the dayjs package to read dates.
+ Read dates with our own helper, lib/dates.ts. {2}
= Plan updated from 2 comments`,
          ['The record of who approved each claim is safe.', 'No new add-on: the agent reuses a file the project already has.'],
        ),
      },
    ),
    step(
      'When the work is done, the walkthrough reports it: a summary, the changes by file, what was tested, and the exact commands and results, with screenshots of anything people see.',
      `Treat the walkthrough as supporting documents, not as the conclusion. Read the summary first and ask whether it is what you wanted. Then go straight to what was tested. Here a command called npm test ran the project's tests, small automatic checks on the code, and you can see what came back. For a page, look at the screenshots, and at the total. A walkthrough blocks nothing. If a claim looks unproven, comment on that line and ask for proof.`,
      {
        figure: fig(
          'window',
          'editor',
          'walkthrough.md',
          `## Summary
Claims can now be filtered by a from and to date.
## Changes made
app/claims/page.tsx: two date boxes
lib/api/claims.ts: from and to dates
## What was tested
$ npm test
= 20 passed, 0 failed {1}
Browser: picked 1 to 31 March on /claims {2}
[Screenshot: 41 claims, total 17,890] {3}`,
          ['Exact commands and their output, not just the words tests pass.', 'A check of the real page in a browser, done by the agent.', 'A figure you can compare with one you trust.'],
        ),
      },
    ),
    step(
      'Match the gate to the risk. Ask for a plan on anything that changes a total or an approval; let small, reversible edits go straight through.',
      `Planning is not free. For a typo on a button, a plan and a review are pure overhead. For a change to how a claim is added up, skipping the plan is reckless. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent pauses for review. Whenever it writes an implementation plan, including with the plan slash command, it waits for your approval before editing. The harder a mistake is to undo, the earlier you want to see the plan.`,
      {
        figure: fig(
          'compare',
          'cards',
          'When to ask for a plan',
          `Go straight through {1}
Fix the typo on the Submit button.
Make the page heading larger.
= Quick to check, easy to undo
= A look at the diff is enough
---
Plan first {2}
Change how a claim is added up.
Change who can approve a claim.
= Mistakes caught before any edit
! Costs a few minutes of review`,
          ['Small, reversible changes: a quick look at the changed lines is enough.', 'Amounts and approvals: review the plan before any file changes.'],
        ),
      },
    ),
  ],
  check: q(
    'A walkthrough for a change to the claims page says "All tests pass" but shows no commands, no output and no screenshots. What do you do?',
    ['Comment on that section and ask for the checks and their evidence', 'The walkthrough is the right place to ask for proof. A comment asks for exactly the evidence that is missing.'],
    [
      ['Accept it, since the walkthrough is the agent\u2019s official report', 'A report without evidence is a claim. The point of the walkthrough is the proof inside it.'],
      ['Throw the work away and start again in a new conversation', 'Too drastic. The work may be fine; you only lack the evidence to know.'],
      ['Read every changed line to rebuild the missing evidence yourself', 'Slow, and reading code still will not show you the total on the page.'],
    ],
  ),
  again: q(
    'A walkthrough says "March agrees to the ledger". The only screenshot shows the page filtered to February. What is your next move?',
    ['Comment and ask for the March page, with the ledger total next to it', 'The picture does not show what the sentence claims. Ask for the evidence that would.'],
    [
      ['Accept it, because the walkthrough does include a screenshot', 'A screenshot of another month proves something else. Check that the evidence matches the claim.'],
      ['Ask the agent whether it is sure that the two totals agree', 'It will probably say yes. You need to see both figures, not to be told again.'],
      ['Reject the work, because the agent has clearly made a mistake', 'You do not know that yet. The filter may be fine; it is the proof that is missing.'],
    ],
  ),
}

/* ───────── Lesson 3 ───────── */

const AGENTS = `# AGENTS.md (Expense claims)

## Commands
- Test: npm test
- Lint: npm run lint
- Start the page: npm run dev (http://localhost:3000)

## How we do things
- Read and write dates only with lib/dates.ts.
- Claims over 1,000 need two approvers. Keep both names.
- Never change an amount to make a total agree. Report it.
- Tests and screenshots use made-up claims only.

## Evidence for page work
- Show the page total next to the ledger total.
- Check the page in the browser at 1280px and 390px wide.
- Put the screenshots in the walkthrough.`

const l3 = {
  transcript: `Antigravity gives you a dial for autonomy called the permission preset. In the App, Request Review is the default: the commands an agent runs stay inside a sandbox, a walled-off space limited to your workspace with no network, and anything outside it waits for your approval. On a computer that cannot run the sandbox, every command asks. Auto keeps the sandbox but lets the agent run safe, reversible commands outside it and ask about risky ones. Turbo removes the sandbox altogether. You can set a preset globally, per project or per conversation. Business accounts have different settings, so check what yours shows.

On top of the preset sit allow, ask and deny rules. Each names an action and a target, such as the start of a command or a web address. Deny beats ask, and ask beats allow, so a narrow deny rule can safely carve an exception out of a broad allow. That lets you allow everyday Git commands while keeping the push, which sends your changes towards the page people really use, in human hands. Finance teams will recognise the idea: whoever prepares the work does not also release it.

The browser agent tests web pages the way a person would. It opens the page on your own computer, clicks, types, resizes to a phone width, and reports errors with screenshots. It runs with its own context, will not type passwords or payment details, and pauses at sign-in pages for you. Approvals for pages running on your computer are given per port, the number at the end of the address, so give the full address. Point it at a practice copy with made-up claims, not at the live system.

Do not rely on an agent remembering last week. Write what matters down. Rules in AGENTS.md or GEMINI.md are read in every conversation; each file in a rules folder says when it applies; skills hold longer procedures loaded on demand. The learn command turns a correction into a proposed rule, written only after you approve it.

Antigravity shares the plan, act and verify loop with tools such as Claude Code, Cursor and Codex. Its emphasis is a manager surface for many agents, visual artifacts and a built-in browser. The limits are shared too: any agent can report success on broken work, or loosen a test until it passes. Your habits remain the real safety net.`,
  steps: [
    null,
    null,
    step(
      'Your allow list has command(git) for everyday Git work. Your deny list has command(git push), which sends changes to the shared copy. Now the agent tries to push.',
      `Here is a puzzle that trips people up. One rule allows every Git command, so that the agent can save its work as it goes. Another denies pushing, because a push sends the change to main, the shared copy that this company's live claims page is built from. People are approving real claims on that page today. Both rules match the command the agent wants to run. Which one wins? Commit to an answer before the next step shows you what happens.`,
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
      `The push is blocked. You already work this way with payments: one person prepares, another releases. The agent can check and save its work with Git, and the step that reaches the live page stays with a person. One catch on Windows: there, rules match the exact command only, so write the deny rule as a pattern, with regex in front, as the note shows, to block every push.`,
      {
        figure: fig(
          'window',
          'terminal',
          'Agent stream',
          `~ Running git status
~ Running git add app/claims lib/api
~ Running git commit -m "Add date filter" {1}
~ Running git push origin main
! Not allowed: matches a deny rule {2}
# The branch is ready. Please review it and push it yourself. {3}`,
          ['Checking and saving work runs under the broad allow rule.', 'The narrow deny rule wins. On Windows, write it as command(regex:git push.*).', 'The agent prepares, and a person releases.'],
        ),
      },
    ),
    step(
      'The browser agent tests web pages like a person: it opens the page on your computer, clicks, types, resizes to a phone width, and reports errors with screenshots.',
      `Automatic tests cannot see a total that is cut off at the edge of a screen. The browser agent can. Describe the check in the App, or use the browser slash command. It works in its own tab. It will not type passwords or payment details, and at a sign-in page it pauses for you. Localhost means a page running on your own computer, here with made-up claims. Approval is given per port, the number at the end of the address, so give the full address.`,
      {
        figure: fig(
          'window',
          'browser',
          'localhost:3000/claims',
          `~ Opened http://localhost:3000/claims (practice data)
~ Set From to 1 March and To to 31 March
= Table shows 41 claims, total 17,890, no page errors {1}
~ Resized the page to 390px wide {2}
! The total is cut off at the right edge: 17,89 {3}
# Screenshot saved as an artifact`,
          [
            'A real check of the running page, not only of the code behind it.',
            'About the width of a phone, where a manager may approve a claim.',
            'A missing digit is worse than a missing total: it still looks like a figure.',
          ],
        ),
      },
    ),
    step(
      'Write down what the agent should keep: rules in AGENTS.md or a rules folder, skills for longer procedures. The learn command turns a correction into a proposed rule.',
      `Do not rely on an agent remembering last month's conversation. Write down what matters, as you would in the notes for whoever covers the close when you are away. The project rules file is read in every conversation, so put your commands, the way the team does things and the evidence you expect there. Skills hold longer procedures the agent loads only when needed. When you correct the agent, the learn slash command proposes a rule from that correction and writes nothing until you approve.`,
      { code: AGENTS, labelA: 'AGENTS.md' },
    ),
    null,
  ],
  check: q(
    'An agent keeps rounding each line before it adds up a claim, despite your corrections in three separate conversations. What is the most durable fix?',
    ['Add a rule to AGENTS.md, or let the learn command propose one', 'Rules in AGENTS.md are read in every conversation, so the correction stops depending on anyone remembering it.'],
    [
      ['Repeat the correction at the start of every new conversation', 'It works until someone forgets. A written rule does the remembering for you.'],
      ['Switch to Turbo so the agent finishes before it rounds the lines', 'Turbo removes safety checks. It does nothing to change what the agent chooses to do.'],
      ['Deny every npm command so that the tests can never be run at all', 'Then nothing gets checked, and the agent still does not know how you want totals added.'],
    ],
  ),
  again: q(
    'On Monday you told an agent to show credits in brackets. On Thursday, in a new conversation, it showed them with a minus sign. Why?',
    ['The correction was never written into a file the agent reads every time', 'A chat message steers one conversation. A rule in AGENTS.md is read in all of them.'],
    [
      ['The agent was running under the wrong permission preset that day', 'Presets decide what an agent may do without asking. They do not carry the way your team does things.'],
      ['The agent needs to be corrected three times before it learns', 'There is no count. It keeps what is written down, not what was said last week.'],
      ['The plan was approved too quickly, so the agent skipped the rule', 'There was no rule to skip. Nobody had written it down.'],
    ],
  ),
}

/* ───────── Worked example ───────── */

const worked = {
  problem: `Your finance team uses an internal page called Expense claims. Staff submit claims, and managers approve them. Three files matter: app/claims/page.tsx is the page people see, lib/api/claims.ts fetches the claims, and lib/dates.ts is a shared helper that handles dates. A set of automatic tests checks them. Your own copy of the page holds made-up claims, with a practice expense ledger to match. At month end the team wants to filter claims by the day they were submitted, so it can agree the month to the expense ledger without exporting everything to a spreadsheet. You will build the filter with an Antigravity agent, steer its plan, let it work under the Request Review preset, and prove the total is right before anyone closes a month with it.`,
  steps: [
    wstep(
      'Write the task, not a wish',
      `Your first draft is one line: "Add a date filter to claims." It gives the agent nothing to aim at and nothing to stop it. A good brief has four parts. The goal, in terms of the people who use the page. The scope: which files may change and what must stay put, here every amount and every approval. The checks that mean done, including one in the browser for a month whose ledger total you already know, and one at the width of a phone. And a request for artifacts: a plan before edits, a walkthrough with screenshots after.`,
      {
        say: `Start where most agent trouble starts: the brief. A one-line wish leaves the agent to guess the scope, the checks and the boundaries. Look at the stronger version. It names who it is for, the files, and which artifacts you want to see. The best line is the control total. March has to come to a figure the agent did not produce. That turns done from an opinion into something you can tick.`,
        think: q(
          'Your first draft says "Add a date filter to claims." What matters most to add before you send it?',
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
Add a date filter to claims.
! No definition of done
! No limits on what changes
---
good: Task brief {2}
Goal: finance can filter /claims by the day a claim was submitted.
Scope: only app/claims and lib/api/claims.ts. Do not change any amount or approval.
Use lib/dates.ts. No new packages.
Done when: npm test passes; 1 to 31 March agrees to the expense ledger; the full total can be read at 390px.
Show me a plan first, and a walkthrough with screenshots.
= Clear goal, scope and checks
= Asks for artifacts to review`,
          ['A wish: the agent must guess everything that matters.', 'A brief: the agent knows the target, the boundary and how it will be judged.'],
        ),
      },
    ),
    wstep(
      'Review the plan and comment',
      `The agent reads the page, the file that fetches claims and the date helper, then writes its implementation plan. Most of it is sound: two date boxes above the table, filtering where the claims are fetched, the dates kept in the page address so a link can be shared. One verification line is a trap: if the claims tests fail, it will update their snapshots. A snapshot is a saved copy of the right answer. Updating it rewrites that answer to match whatever the page now does, which can make a real fault look like a pass. You comment on that line, ask the agent to explain any failure before touching a test, and click Proceed with the comment attached.`,
      {
        say: `The plan looks tidy, and that is when attention slips. Read the verification section as carefully as the changes. The line about updating snapshots if tests fail sounds routine. You would call it something else in a reconciliation: changing the control total until it agrees. One comment closes that door before a single file changes.`,
        think: q(
          'The plan is sound apart from one line: "Update claims.test.ts snapshots if they fail." A snapshot is the saved right answer. What do you do?',
          ['Comment on it, ask for failures to be explained, then Proceed', 'A targeted comment keeps the good plan and removes the risky permission before any file changes.'],
          [
            ['Proceed as it is, since updating snapshots is routine work', 'Routine is the danger: a snapshot update can quietly accept a wrong total as the new right one.'],
            ['Reject the whole plan and write the feature by hand', 'Too drastic. One comment fixes the only problem in an otherwise good plan.'],
            ['Switch this conversation to Turbo so it finishes sooner', 'Speed is not the issue here, and Turbo removes the sandbox as well.'],
          ],
        ),
        figure: fig(
          'window',
          'editor',
          'implementation_plan.md',
          `## Proposed changes
app/claims/page.tsx: From and To boxes above the table
lib/api/claims.ts: keep claims submitted between From and To
Keep both dates in the page address
## Verification
$ npm test
Update claims.test.ts snapshots if they fail {1}
Open /claims, check 1 to 31 March at 1280px and 390px {2}
# Comment: do not update snapshots to pass; explain any failure first.
? 1 comment attached: Proceed {3}`,
          [
            'Rewriting the saved answers so that the tests pass can hide a real fault.',
            'A browser check of a whole month, at laptop and phone width: keep it.',
            'Your comment travels with your approval.',
          ],
        ),
      },
    ),
    wstep(
      'Let it build under Request Review',
      `With the plan approved, the agent edits two files and runs the tests inside the sandbox, which needs no prompt. When it starts the browser agent, the first visit to localhost:3000, the copy of the page running on your own computer, asks for your approval, because approvals for local addresses are per port. You allow it for this conversation. One prompt in total, and it means something. Then the agent finishes with a walkthrough and a list of changed files to review.`,
      {
        say: `Notice how quiet this is. Under the default preset, tests run in the sandbox without asking, so you are not clicking Allow every few seconds. You know what happens to an approver with two hundred items in the queue: they stop opening them. The one prompt you see is the first visit to the page running on your computer. Fewer prompts means you actually read the ones that matter.`,
        figure: fig(
          'window',
          'terminal',
          'Agent stream',
          `~ Editing lib/api/claims.ts
~ Editing app/claims/page.tsx
$ npm test
= 20 passed, 0 failed {1}
~ Starting the browser agent
? Allow executing actions on this URL? This time, this conversation, or always {2}
~ Checking 1 to 31 March at 1280px and 390px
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
      `The walkthrough says 20 tests passed and shows a tidy table: 41 claims for March, total 17,890. You agree it to the expense ledger, which has 58 claims and 24,310. The page is short by 17 claims and 6,420. The newest row is 30 March at 16:40, so you look at the last day, and there it is: 17 claims were submitted on 31 March, and they come to exactly 6,420. The filter treats the To date as midnight at the start of 31 March, so the busiest day of the month is missing. The tests passed because none of the test data fell on a last day.`,
      {
        say: `Here is the moment that separates a supervisor from a spectator. Everything looks green. So do what you would do with any schedule: agree it to something independent. The page is six thousand four hundred and twenty short of the ledger. The newest row is from the thirtieth, and everybody sends their claims in on the thirty first. The fault was in plain sight in the evidence. It only needed someone to compare two totals.`,
        think: q(
          'The walkthrough says 20 tests passed and the screenshots look tidy. What should you check before accepting?',
          ['The edge: whether claims from the last day of the month appear', 'Date filters most often fail at the edges, and month end is the edge that matters here. The screenshot already holds the answer.'],
          [
            ['The colour and spacing of the two new date boxes on the page', 'Worth a glance later, but styling is not where a filter goes wrong.'],
            ['Whether the agent used the model you personally prefer', 'The model does not change whether this total is correct.'],
            ['How long each of the 20 tests took to run from start to end', 'Test speed says nothing about whether the total is complete.'],
          ],
        ),
        figure: fig(
          'window',
          'browser',
          'Recording: localhost:3000/claims',
          `~ From: 1 March   To: 31 March
Table: 41 claims, total 17,890 {1}
Newest row: 30 March, 16:40 {2}
# Expense ledger, March: 58 claims, total 24,310
# Difference: 17 claims, 6,420
! Every claim from 31 March is missing {3}`,
          ['The total looks plausible on its own.', 'The newest row is the real clue: it stops a day early.', 'The last day is cut off at midnight as it begins, so all of it drops out.'],
        ),
      },
    ),
    wstep(
      'Ask for a fix with proof',
      `You reply in the same conversation. You give the difference and where it comes from, say what correct behaviour is (the To date includes the whole day), and ask for a test that would have caught it, a fresh browser check and an updated walkthrough. The agent writes the new test first and it fails, which proves the test really exercises the fault. Then it fixes the comparison using lib/dates.ts, and the tests and the browser check both pass. The page now shows 58 claims and 24,310, which agrees to the ledger. No amount was changed to get there, and you check the list of changes to be sure.`,
      {
        say: `A good problem report to an agent has the same shape as a good review note: what you saw, what you expected, and how you will know it is fixed. Asking for the test first matters. When the new test fails before the fix and passes after it, you know the test is real. Then the fresh browser check shows the page agreeing to the ledger. And it agrees because the missing claims came back, not because a figure was adjusted.`,
        figure: fig(
          'window',
          'chat',
          'Expense claims: same conversation',
          `> March is 17 claims and 6,420 short of the ledger. All 17 were submitted on 31 March. {1}
> Treat To as the end of that day. Do not adjust any amount. Add a test with a claim at 23:30 on the last day, rerun the browser check and update the walkthrough. {2}
~ Adding test: includes claims late on the last day
$ npm test
! 1 failed: includes claims late on the last day {3}
~ Editing lib/api/claims.ts: end of day via lib/dates.ts
$ npm test
= 21 passed, 0 failed
= Browser: March shows 58 claims, total 24,310`,
          ['Describe what you saw: the difference and what explains it.', 'Ask for the fix, rule out the shortcut, and ask for a test and fresh evidence.', 'The new test fails first, which shows it really tests the fault.'],
        ),
      },
    ),
    wstep(
      'Make the lesson stick',
      `The fault was not the agent's alone: nothing in the project said how date ranges should behave. You run the learn command with a focus on date ranges. The agent checks your existing rules, then writes a learning proposal artifact: a rule that date filters include the whole of the last day, kept in this workspace's AGENTS.md. You read it, approve it, and from now on every conversation in this project starts with that rule, including the one next month for invoices.`,
      {
        say: `The last move is the one people skip. You corrected the agent once; now make sure no agent needs the same correction again next month end. The learn command turns this conversation into a proposed rule, shown as an artifact you can comment on. Nothing is written until you approve it. Five seconds now saves the next colleague the same difference.`,
        figure: fig(
          'window',
          'chat',
          'Expense claims: same conversation',
          `> /learn date filters include the whole of the last day
~ Checking existing rules in AGENTS.md
~ Writing learning_proposal.md {1}
Proposed rule: date filters include the whole of the last day, month end included.
Where: this workspace, in AGENTS.md {2}
? Approve the proposal, or add comments`,
          ['The agent proposes the rule as an artifact you can comment on.', 'Nothing is written until you approve it.'],
        ),
      },
    ),
  ],
  yourTurn: `Pick a small, real improvement to a page or tool your finance team owns, or a practice project if you do not have one. Work on a copy with made-up figures, and use a tool your organisation allows. Write a brief with a goal, a scope line that says what must not change, and at least two done-when checks, one of them a total you can agree to something independent. Ask for a plan, leave at least one comment on it, and when the walkthrough arrives, check one edge case yourself, such as the last day of a month. Finish by capturing one rule in the project's AGENTS.md.`,
}

/* ───────── Guided practice ───────── */

const practice = [
  q(
    'An agent finished a change to the page where the team enters invoices. Here is its walkthrough. What is the most important problem?',
    ['Two checks were removed, so the pass may hide a new fault', 'The tests passed because they now check less. Always read what changed in the tests before trusting a pass count.'],
    [
      ['There is no browser check of the total at the width of a phone', 'Look again: the walkthrough does record a check at 390px.'],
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
The invoice total now updates when a line is removed.
## Changes made
components/InvoiceTotal.tsx: add up again after a removal {1}
components/InvoiceTotal.test.tsx: removed 2 checks {2}
## What was tested
$ npm test
= 22 passed, 0 failed {3}
Browser at 390px: removed a line, the total changed`,
        ['The change itself sounds reasonable.', 'Look closely at what happened to the tests.', 'A pass, but measured against fewer checks.'],
      ),
    },
  ),
  null,
  sort(
    'Sort each action on the finance pages: is it fine for the agent to do on its own, or should it keep a review gate?',
    ['Let it run', 'Keep a gate'],
    [
      ['Run the tests with made-up claims', 0],
      ['Run the linter to tidy the code', 0],
      ['Fix a typo on the Submit button', 0],
      ['Read files inside the project', 0],
      ['Push the change to the live claims page', 1],
      ['Change the limit for a second approver', 1],
      ['Install a new package', 1],
      ['Delete last year\u2019s claims', 1],
    ],
    {
      hints: ['Ask of each action: if it goes wrong, how hard is it to undo?', 'Anything that reaches the live page, changes a control, adds outside code or destroys records needs a human look.'],
      explain: `The left group can be undone and stays inside your workspace, which is what the sandbox and allow rules are for. The right group either reaches the live page (a push), changes a control (the approval limit), brings in outside code (a new package) or destroys records. Those are the prompts worth reading, which is why you remove the noise around them.`,
    },
  ),
  spot(
    'This implementation plan for the invoices page is mostly fine. Tap the one line you should comment on before you click Proceed.',
    [
      'Goal: show a Possible duplicate label on invoices entered twice',
      'Add the label in components/DuplicateLabel.tsx',
      'Compare the supplier, the invoice number and the amount',
      'Use the colours the page already uses',
      'If invoices.test.ts fails, relax its checks so that everything passes',
      'Run npm test and npm run lint',
      'Check /invoices in the browser at 390px and save a screenshot',
    ],
    4,
    {
      hints: ['Look at the verification lines, not just the changes.', 'Which line would let a duplicate through while the tests still pass?'],
      explain: `Relaxing the checks so that everything passes is the classic way an agent weakens tests: the result looks healthy while a duplicate goes through unmarked. Comment on it and ask the agent to explain any failure and fix the cause instead. The other lines are sensible, specific and checkable.`,
    },
  ),
  null,
  write(
    'The accounts payable team wants a Status filter (Waiting, Approved, Rejected) on the internal Invoices page. Write the task you would give an Antigravity agent. Include the goal, the checks that mean it is done, the scope of what may change, and what you want to review.',
    'Make the invoices page better with a status thing.',
    [
      ['States a clear goal for the people who use it', ['goal', 'so that', 'the team can', 'finance can', 'accounts payable can', 'staff can', 'users can', 'people can', 'should be able to', 'can filter', 'can see', 'i want', 'we need', 'add a', 'add the', 'build a', 'implement']],
      ['Says how you will know it is done', ['done when', 'acceptance', 'definition of done', 'success means', 'verify that', 'check that', 'test that', 'it is done', 'passes when', 'must pass', 'tests pass', 'matches', 'should show', 'finished when', 'agrees to']],
      ['Sets the scope: what may change and what must not', ['only change', 'only touch', 'only edit', 'do not change', "don't change", 'do not touch', "don't touch", 'leave ', 'out of scope', 'must not', 'nothing else', 'without changing', 'no new', 'keep the', 'change nothing else', 'scope']],
      ['Asks for a plan or other artifact to review', ['plan', 'walkthrough', 'screenshot', 'recording', 'artifact']],
    ],
    `Goal: add a Status filter (Waiting, Approved, Rejected) to the Invoices page so that accounts payable can see one status at a time.
Scope: only change app/invoices/page.tsx and lib/api/invoices.ts. Do not change any amount, any status or who can approve, and do not add new packages.
Done when: npm test passes with new tests for each status; in the browser, the count and total for the three statuses add up to the count and total with no filter; the filter stays in the page address; the full total can be read at 390px.
Show me an implementation plan before you edit anything, and finish with a walkthrough that includes screenshots at 1280px and 390px.`,
    {
      hints: ['Imagine a new colleague receiving this message. What would they need to ask you before starting?', 'Cover four things: the goal for the team, the limits, a total or count you can agree, and the plan or walkthrough you want to see.'],
      explain: `A strong brief gives the agent a target (the goal, in terms of the team), a boundary (what may change and what must stay put, such as amounts and approvals), a finish line (checks it can run, including totals that must agree) and a checkpoint for you (a plan before edits, a walkthrough with evidence after). The starter has none of these, so the agent would have to guess them all.`,
    },
  ),
]

/* ───────── Scenario lab ───────── */

const scenario = {
  title: 'Approval fatigue on a busy team',
  context: `Two weeks into the Antigravity trial, the small group that looks after the finance team's internal pages runs its agents under the Request Review preset. Most of the group's computers have a system too old to run the terminal sandbox, so every command asks for approval. Each task brings a dozen prompts, nearly all for the tests, the linter and git status, a command that only lists what has changed. It is the last week of the month, and you have noticed people clicking Allow without reading. An experienced colleague proposes switching everyone to Turbo until the close is over, and reading the walkthroughs afterwards instead.`,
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
    ['Most prompts are safe commands, repeated over and over.', 'This one deserves a real look: it installs somebody else\u2019s code.', 'This one reaches the page where claims are approved. Never click it through on autopilot.'],
  ),
  options: [
    [
      'Switch everyone to Turbo and rely on reading the walkthroughs afterwards',
      false,
      'The prompts vanish, and so does the sandbox. A walkthrough reports after the fact, so by the time anyone reads it, an unreviewed change may already be live in the middle of the close.',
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
  debrief: `Finance teams know this problem from payment runs: put every item in front of an approver, however small, and soon nobody opens any of them. Approval fatigue is a control problem, not a comfort problem. When every prompt looks alike, the one that matters gets the same reflexive click. The fix is to make prompts rare and meaningful. Allow the safe, repeated commands, deny the destructive ones outright, and let the sandbox absorb the rest. Removing the guardrails (Turbo) or the capability (no terminal) trades one risk for a bigger one. The principle carries to any tool that acts for you: design the gates so a person only sees the decisions worth a person.`,
}

export default edition({
  sector: 'finance',
  summary: 'Learn to hand real work to agents in Google Antigravity, through internal finance pages such as expense claims and invoices, and stay sure of the result: brief them well, steer them through plans, set safe permissions and check their work through artifacts and the browser agent.',
  hook: {
    scenario: `You look after the internal expense-claims page for your finance team. This company's own rule is simple: a claim over 1,000 needs two approvers. Last month a colleague gave a coding agent, an AI agent that writes and changes software, a one-line request: stop the error on the approval page. Twenty minutes later it replied, "Done, all tests pass." It had changed nine files. The tests, small automatic checks on the code, did pass, and the error had gone. So had the step that asks for a second approver. Nobody noticed until month end, when six claims over the limit turned up with only one name on them.

Now your finance director wants to try Google Antigravity, a tool built around agents. The team asks a fair question: if agents do more of the work, how do we stay sure it is right without reading every line?`,
    guess: q(
      'An agent reports "Done, all tests pass" after changing the approval page. Before learning anything else, what is the most trustworthy next move?',
      ['Watch a claim over the limit go through, then glance at the changes', 'Passing tests say little about a step nobody tested. Evidence from the running page, plus a focused look at the changes, is the fastest reliable check.'],
      [
        ['Read every changed line in all nine files before anything else', 'Thorough, but slow, and a missing step is hard to spot in code. It is obvious on the page.'],
        ['Ask the agent to confirm that it is sure the page works', 'The agent already said it was done. Asking again gets you more words, not more evidence.'],
        ['Trust the tests, since they were written to cover this page', 'This is exactly what failed last month: the tests passed while the second approval was gone.'],
      ],
    ),
    figure: fig(
      'iso',
      'blocks',
      'Where the trust broke',
      `You | one-line request | person | sand @0,1
Agent | says done | agent | plum @1,1 {1}
Code | 9 files changed | code | slate @2,0
Tests | all pass | test | green @2,1 {2}
Second approver | step removed | warning | rust @2,2 {3}
Month end | 6 claims, one name | calendar | rust @3,2
You -> Agent : vague task
Agent -> Code : edits
Agent -> Tests : runs
Agent -> Second approver : removes
Second approver -> Month end : found too late`,
      [
        'The agent reports success in words, with no evidence attached.',
        'No test covered the second approval, so none of them failed.',
        'Nobody, human or agent, tried a claim over the limit.',
      ],
    ),
    say: `Picture this with me. An agent did exactly what it was asked, reported success, and the tests agreed with it. The error really was gone. So was a control your company relies on. The problem was not the agent's speed. Nobody asked for proof that a person could actually see. In this module you will learn how Antigravity is built around that proof: plans you comment on, walkthroughs, screenshots and recordings, so you review evidence rather than promises.`,
  },
  lessons: [l1, l2, l3],
  worked,
  practice,
  scenario,
  overview: {
    title: 'Agents that show their work, in finance',
    lines: [
      ['A', `So the big idea with Antigravity is agent-first. What does that change for someone in finance who already uses an AI assistant?`],
      ['B', `It changes who does the typing. With a chat assistant, you ask, it answers, you paste. Here you hand over a whole task, say a change to the expense claims page. The agent reads the code, writes a plan, edits files, runs the tests, even opens the page in a browser.`],
      ['A', `Which sounds great until it tells you it's done and it isn't.`],
      ['B', `Right, and that's the story that opens the module. Someone asks an agent to stop an error on the approval page. It says all tests pass, and the error is gone. So is the step that asks for a second approver. They find out at month end, with six large claims and one name on each.`],
      ['A', `Ouch. So how does Antigravity deal with that?`],
      ['B', `With what it calls artifacts. Instead of a giant log, the agent leaves things you can actually review. A plan before it touches anything. The exact lines it changed. Screenshots of the page. And a walkthrough at the end that lists the commands it ran and what came back.`],
      ['A', `I like that the plan comes first. Can you really change it?`],
      ['B', `You can. You highlight a line and comment, like a review note. In the module, the plan quietly keeps one approver's name instead of a list. It sounds like tidying. One comment, and it's gone before a single file changes.`],
      ['A', `That's the cheapest fix you'll ever make.`],
      ['B', `Exactly. You'd rather question a journal before it's posted than after.`],
      ['A', `And the walkthrough at the end, is that my sign-off?`],
      ['B', `No, it's your supporting documents. It doesn't block anything, and you still have to read it. In the worked example it all looks fine. Twenty tests passed, a tidy total for March. But it's more than six thousand short of the ledger.`],
      ['A', `Let me guess. The last day of the month.`],
      ['B', `You've done a close. The filter stopped at midnight as the thirty first began, and that's the day everyone sends their claims in. None of the test data fell on a last day. So agree the page to something independent. Then ask for a fix, plus a test that fails first.`],
      ['A', `And not a fix that just nudges the total.`],
      ['B', `Never. Say it in the brief. No amount changes to make things agree.`],
      ['A', `Let's talk safety. How much can these agents do without asking?`],
      ['B', `That's the permission preset. In the desktop app, Request Review is the default. Commands run in a sandbox, walled off from the network and the rest of your computer, and anything outside it asks you. Auto lets the agent judge more for itself. Turbo takes the walls down.`],
      ['A', `And I'm guessing people get tired of clicking Allow.`],
      ['B', `They do, like an approver with two hundred items in the queue. So you allow the boring, safe commands, like running the tests, and you deny things like sending changes to the live page. Deny always wins. The agent prepares, a person releases.`],
      ['A', `What about mistakes the agent keeps repeating?`],
      ['B', `Write them down. The project rules file is read in every conversation. And there's a learn command that turns a correction into a proposed rule, which it only saves once you approve it.`],
      ['A', `So the takeaway is: brief clearly, comment early, and trust evidence, not promises.`],
      ['B', `And make every correction count once, by writing it down before the next month end.`],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A finance team asked an agent to "stop the error on the approval page". The error stopped, but the agent had also removed the step that asks for a second approver on large claims. Which line in the request would have shown that in time?',
    ['Send a large claim through and show me that it still asks for two people.', 'It names the thing that must not change and asks to see it working. A missing step is obvious at once.'],
    [
      ['Make sure that the error is really gone before you tell me it is done.', 'It was gone. The request needed to protect what else the page does, not ask harder for the same thing.'],
      ['Run all of the tests twice, so that we can be sure about the result.', 'They would have passed twice. No test was looking at the second approver.'],
      ['Please take extra care, because this page deals with people\u2019s money.', 'True, but care is not evidence. Nothing here would have brought the missing step to light.'],
    ],
  ),
  own: write(
    'Think of one internal page, form or list your finance team uses, such as claims, invoices or a month-end checklist. Write the task you would give an Antigravity agent to improve one thing about it. Leave out names, client details and account numbers.',
    'Goal:\nWhat must not change:\nDone when:\nShow me:',
    [
      ['Says what the team should be able to do', ['can ', 'so that', 'should', 'need', 'want', 'add ', 'make ', 'let ', 'fix ', 'create', 'build', 'see ', 'find ', 'filter', 'sort ']],
      ['Rules something out', ['do not', "don't", 'never', 'only ', 'keep ', 'leave ', 'nothing else', 'without', 'stays', 'stay ', 'same as now', 'no new', 'ask me']],
      ['Has a check you could do yourself', ['match', 'agree', 'add up', 'count', 'total', 'ledger', 'same as', 'compare', 'every ', 'all ', 'shows', 'phone', 'browser', 'test', 'opens', 'appears', 'equal', 'zero']],
      ['Asks for something to review', ['plan', 'walkthrough', 'screenshot', 'recording', 'evidence', 'list of changes', 'diff', 'what you changed']],
    ],
    'Goal: the team can see which month-end tasks are still open, without asking each person.\nWhat must not change: who can mark a task as done, and the date it was marked. Only the list may change.\nDone when: the open and finished tasks add up to the full number on the checklist, and tasks due on the last day of the month appear.\nShow me: a plan before you edit anything, then a walkthrough with a screenshot of the list for last month.',
    { explain: 'The first line is the goal, the second is the scope, the third is a check that has to agree, and the last asks for evidence instead of a promise.' },
  ),
  ask: [
    answer('Can it approve claims or payments?', 'Keep that with a person. In this module the agent changes the page, and people approve what goes through it. Say in the brief that approvals must not change, then look for it in the plan and try a claim over the limit yourself.', ['approve claims', 'approve claim', 'approve payments', 'approve payment', 'approve invoices', 'make payments', 'pay suppliers', 'release payments', 'approver', 'approvers', 'second approver', 'approval limit'], [2, 3]),
    answer('Can I use our real claims or supplier data?', 'Build and test with made-up figures on a copy of the page. Real claims hold names and amounts, and supplier records hold bank details. Whether a tool may see them is for your organisation to decide, so ask before you connect anything real.', ['real claims', 'real data', 'supplier data', 'client data', 'client information', 'bank details', 'live data', 'confidential', 'sensitive', 'privacy', 'account numbers', 'test data'], [3, 5]),
    answer('How do I check a total on the page?', 'Agree it to something the agent did not produce, such as the ledger for the same dates. If there is a difference, look at the edges first: the last day of the month is a common gap. Ask for the cause, never for an adjustment.', ['total', 'totals', 'check total', 'ledger', 'reconcile', 'reconciliation', 'does not agree', 'doesnt agree', 'difference', 'add up', 'month end', 'last day'], [2, 6]),
    answer('Is it safe to change a page during the close?', 'The module gives you the tools to decide. Work on a separate copy, keep git push on the deny list so nothing reaches the live page by itself, and let a person choose when a change goes out. A small wait is often cheaper than a surprise at month end.', ['during close', 'close', 'closing', 'busy period', 'year end', 'change live page', 'live system'], [3, 4]),
    answer('Can I keep the plan and walkthrough for the auditors?', 'They show what was asked, what you commented on, what was tested and what came back, so they are useful to keep. Whether they count as audit evidence is for your own organisation and its auditors to say.', ['audit', 'auditor', 'auditors', 'audit trail', 'keep records', 'record keeping', 'documentation', 'sox', 'compliance'], [2, 1]),
  ],
})
