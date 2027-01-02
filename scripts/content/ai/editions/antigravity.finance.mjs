import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { taskFor, workedFor } from '../scenes/antigravity.mjs'

/* ───────── Google Antigravity, set in finance ─────────
   Laid over ../antigravity.mjs. Same steps, same kinds of task, right answer in the same place.
   What is being built is a finance team's internal pages: expense claims above all, then
   invoices in the writing task. A person approves every claim and payment, every policy or limit shown is this
   company's own, and nothing here is accounting, tax or legal advice.

   The figures used throughout, for claims submitted from 1 to 31 March:
     page before the fix   41 claims   17,890
     claims on 31 March    17 claims    6,420
     expense ledger        58 claims   24,310 */

/* ───────── Lesson 1 ───────── */

const l1 = {
  transcript: `At first, AI helped with software in small ways. Autocomplete finished the line of code you were typing. Then came the chat assistant: you asked a question and pasted the answer into your work. An agent does more. You give it a goal. It reads the code, makes a plan, edits files, runs commands and checks the result. This is what agent-first means. The agent does the whole task, while you guide and check.

Google released Antigravity in November 2025. It had two parts. One was a code editor, the program people write software in, with an agent beside you. The other was the manager surface, a separate screen for starting and watching several agents. That screen is now the Antigravity App. The editor is now the Antigravity IDE, with extensions for other editors. There is also a command-line client, for people who type commands, and a web version. All of them use the same agent.

You give the agent its work inside a project. The project says which folders the agent may use and what it may do there. For an expense-claims page, that means the folder that holds the page, and not the ledger behind it. Then you write a brief, a short message that explains the job. Say the goal, what must not change and how you will check the result. The agent usually reads first. For bigger changes, it writes a plan and waits for your approval.

If several agents work in one folder, they may change the same file and spoil each other's work. New worktree mode prevents this. It uses Git, the tool most teams use to keep every version of their files. Each agent gets its own copy of the project on its own branch. A branch is a separate version of the project. To merge a branch means to add its changes to the main version. For one small task, use local mode: the agent works in your own folder.

You also choose an AI model, the program that reads your words and writes the answer. Gemini models are the normal choice, and some plans also offer Claude models from Anthropic. On some plans there is an Orchestrator option. A planner model plans the work, and an executor model does it.`,
  steps: [
    null,
    null,
    step(
      'You give the agent its work inside a project. First you add folders. Then you write the goal, what must not change and how you will check it.',
      'Imagine the page where staff send in expense claims and managers approve them. The project tells the agent which folder holds that page, and what it may do there. Then you write a brief, a short message that explains the job. You say the goal, what must not change, and which figure the result must agree to. Now look at what the agent does first. It reads the files, writes a plan and waits. This is the easiest moment to change something, because nothing has been built yet.',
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
            'The message uses plain words: the goal, a limit, a total to check, and a request to see the plan.',
            'The agent reads the code and writes its plan before it edits anything.',
            'Your files do not change until you approve the plan.',
          ],
        ),
      },
    ),
    step(
      'Now imagine three agents working in the same folder at the same time. One tidies the claims table. One renames the cost centre file. One updates the spreadsheet export.',
      'The App makes it easy to start many agents. Three agents can do three small jobs on the finance pages while you work on the close. But what could go wrong if all three work in one folder on your computer? Choose an answer, and then we will look at it together.',
      {
        predict: q(
          'All three agents work in the same folder. What is the most likely problem?',
          ['They may spoil each other’s work, because they change the same files', 'For example, one agent renames the cost centre file while another agent is still changing an export that uses it. Then the export can break.'],
          [
            ['The App does not allow more than one conversation at a time', 'The App was made for running several conversations. That is not the problem here.'],
            ['Each agent changes to a slower model, so that they share the work', 'You choose the model for each conversation. It does not change because other agents are running.'],
            ['There is no problem, because agents always wait for each other', 'You cannot be sure that they wait. Antigravity’s guide says to give each agent its own copy.'],
          ],
        ),
      },
    ),
    step(
      'Give each agent its own copy of the project. New worktree mode does this. The changes come together only when you merge them.',
      'Imagine three people typing in the same spreadsheet at the same time, and you see the problem. Git is the tool most teams use to keep every version of their files. A branch is a separate version of the project, and merging adds its changes to the main version. A worktree is a second copy of the project, in its own folder and on its own branch. Three agents then give you three branches to check one at a time. For one small task, use local mode: your own folder.',
      {
        figure: fig(
          'iso',
          'blocks',
          'Three agents, three separate copies',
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
          ['Each agent has its own copy, so no agent edits the files in your folder.', 'Each agent’s work comes back as a separate branch. You decide what to merge.'],
        ),
      },
    ),
    null,
  ],
  check: q(
    'The spreadsheet export leaves out the last row. You want two agents to try two different fixes, and you will keep only the better one. What do you set up?',
    ['Two conversations in new worktree mode, then compare the two branches', 'Each fix is in its own copy, on its own branch. You can compare them and merge only the better one.'],
    [
      ['Two conversations in local mode, both working in your own folder', 'Both agents would edit the same files. The two fixes would get mixed together.'],
      ['One conversation, where the agent tries one fix and then the other', 'This is possible. But the second fix would be built on top of the first, so you could not compare them fairly.'],
      ['The editor only, because only the editor can run two agents', 'That is not true. The App is the place to run and watch several agents.'],
    ],
  ),
  again: q(
    'This afternoon three agents will work on the claims page, the invoices page and a total that both pages use. How do you stop them from spoiling each other’s work?',
    ['Give each one its own worktree, and merge the work one by one', 'Agents in separate copies cannot spoil each other’s files. The changes come together only when you merge them.'],
    [
      ['Tell each one in its message to be careful with the others’ work', 'An agent does not know what the others are editing, so it cannot be careful. Separate copies solve the problem.'],
      ['Give each one a different model, so that they edit different files', 'The model does not decide which files an agent edits.'],
      ['Start each one ten minutes after the last one, in the same folder', 'They would still edit the same files at the same time for most of the afternoon.'],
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
  transcript: `An agent can work for twenty minutes and run dozens of commands. Every step goes into a log, a long record that takes too much time to read. So Antigravity gives you artifacts. An artifact is a document the agent makes so that you can check its work. There is a task list, an implementation plan, screenshots, browser recordings and a final report called the walkthrough. There are also code diffs, lists of the exact lines that were added and removed. Google's advice at the launch was to check the work with artifacts, not logs.

The implementation plan comes before any edit. It gives the goal, the changes in each file, and how the agent will check them. Read it as you would read a colleague's suggestion. Is the goal right? Are the changes in the right files? Is there a real check? Look for things you did not ask for. One example is a new package, ready-made code written by somebody else. Another is a change to data that other pages also use. A third is a test that is switched off or made easier to pass. On a finance page, look twice at any change to amounts, dates or who approves.

To change the plan, select a line and add a comment. Your comments go with your next message. Then click Proceed or write a reply. The agent uses your comments before it changes any file, and it often writes a new version of the plan. This is the easiest moment to change something, because nothing has been built yet.

When the work is finished, you get the walkthrough. It has a summary, the changes in each file, what was tested, and the exact commands with their results. For a page, it can include screenshots and recordings. The walkthrough does not stop the work or wait for you. It is there to show proof. If something has no proof, comment on that line and ask for it.

Finally, ask for a plan when the risk is high. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you. When the agent writes an implementation plan, for example after the plan command, it waits for your approval. A small change that is easy to undo does not need a plan. A change to a total or an approval needs one first.`,
  steps: [
    null,
    step(
      'An implementation plan is a short text file. It gives the goal, the changes in each file, and how the agent will check them.',
      "Read the plan as you would read a colleague's working paper. Is the goal the same as what you asked for? Is there a real check that you could repeat, and are the old checks still as strict as before? Now look closely at two lines. One line keeps only one approver's name for each claim, where there used to be a list. The other line adds a package, ready-made code written by somebody else. You did not ask for either of these changes.",
      { code: PLAN, labelA: 'implementation_plan.md' },
    ),
    step(
      'To change the plan, select a line and add a comment. The comments go with your next message. Then click Proceed or write a reply.',
      'This is like writing review notes on a reconciliation. You select the line that worries you, write what you want instead, and go to the next line. The first comment is the most important one. At this company, a claim over one thousand needs two approvers. If the page keeps only one name, nobody can show later that a second person approved the claim. No file has changed yet, so a correction takes only seconds now.',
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
            'It looks like a small tidy-up. But the record of the second approver would be lost.',
            'Nobody asked for this package. The project already has a file that handles dates.',
            'Your comments go to the agent with your next message.',
          ],
        ),
      },
    ),
    null,
    step(
      'The agent changes its plan. The list of approvers stays. For dates, it will use the project’s own date helper, a file that already handles dates.',
      "Here is the new version of the plan. A line with a minus is gone, and a line with a plus is new. Every approver is still recorded, so the company's two-person rule still works, and you can show that it does. The new package is gone, and the agent will use the project's own date helper instead. Now the agent may ask you to look again, or it may start building if the change is small. One minute of reading has saved you a long afternoon of explaining.",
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
          ['The page still records everyone who approved a claim.', 'There is no new package. The agent uses a file the project already has.'],
        ),
      },
    ),
    step(
      'When the work is finished, you get the walkthrough. It has a summary, the changes in each file, what was tested, and the commands with their results. For a page, it also has screenshots.',
      "The walkthrough is the agent's final report, but treat it as supporting documents, not as the conclusion. Read the summary first, and ask yourself if this is what you wanted. Then go to the part that says what was tested. Here the command npm test ran the project's tests, small automatic checks, and you can see the result. For a page, look at the screenshots, and at the total. The walkthrough does not stop the work. If something has no proof, comment on that line and ask for it.",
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
          ['You see the exact command and its result, not only the words “tests pass”.', 'The agent also checked the real page in a browser.', 'You can compare this figure with one you trust.'],
        ),
      },
    ),
    step(
      'Ask for a plan first when the change affects a total or an approval. A small change that is easy to undo does not need one.',
      'A plan takes time to write and to read. For a spelling mistake on a button, you do not need one. But if the agent changes how a claim is added up, it is dangerous to skip the plan. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you. When the agent writes an implementation plan, for example after the plan command, it waits for your approval. The harder a mistake is to undo, the earlier you want to see the plan.',
      {
        figure: fig(
          'compare',
          'cards',
          'When to ask for a plan',
          `No plan needed {1}
Correct the spelling on the Submit button.
Make the page heading larger.
= Quick to check, easy to undo
= A look at the diff is enough
---
Plan first {2}
Change how a claim is added up.
Change who can approve a claim.
= Mistakes found before any edit
! Takes a few minutes to read`,
          ['For a small change that is easy to undo, a quick look at the changed lines is enough.', 'For a change to amounts or approvals, read the plan before any file changes.'],
        ),
      },
    ),
  ],
  check: q(
    'A walkthrough for a change to the claims page says "All tests pass". It shows no commands, no results and no screenshots. What do you do?',
    ['Comment on that part and ask for the checks and their results', 'A comment asks for exactly the proof that is missing.'],
    [
      ['Accept it, because the walkthrough is the agent’s official report', 'Without proof, the report only tells you what the agent says. The proof is the reason to read it.'],
      ['Throw the work away and start again in a new conversation', 'That goes too far. The work may be fine. Only the proof is missing.'],
      ['Read every changed line and look for the proof yourself', 'That is slow. And the code will not show you the total on the page.'],
    ],
  ),
  again: q(
    'A walkthrough says "March agrees to the ledger". But the only screenshot shows the page filtered to February. What do you do next?',
    ['Comment and ask to see the March page, with the ledger total next to it', 'The picture does not show what the sentence says. Ask for a picture that does.'],
    [
      ['Accept it, because the walkthrough does include a screenshot', 'The screenshot shows February, so it proves nothing about March. Check that the proof matches the words.'],
      ['Ask the agent if it is sure that the two totals agree', 'It will probably say yes. You need to see both figures, not hear the same answer again.'],
      ['Reject the work, because the agent has clearly made a mistake', 'You do not know that yet. The filter may be fine. Only the proof is missing.'],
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
  transcript: `In Antigravity you choose how much the agent may do alone. This setting is called a permission preset. In the App, Request Review is the normal setting. The agent's commands run in a sandbox, a closed area with only your project and no network. The agent asks you before it does anything outside the sandbox. On a computer that cannot run the sandbox, it asks before every command. Auto also uses the sandbox. It runs safe commands outside it if they are easy to undo, and asks about the risky ones. Turbo has no sandbox at all. You can choose a preset for everything, for one project or for one conversation. Business accounts have different settings, so check what yours shows.

You can add rules to the preset: allow, ask and deny. Each rule names an action and what it applies to, such as a command or a web address. Allow lets the action run. Ask means the agent must ask you first. Deny blocks it. Deny wins over ask, and ask wins over allow. So you can allow all the everyday Git commands and still deny one of them, the push. A push sends your changes to the shared copy, and the live page is built from that copy. With this rule, only a person can do that. You know this idea from finance: the person who prepares the work does not also release it.

The browser agent tests web pages as a person would. It opens the page on your own computer, clicks, types, and makes the page as narrow as a phone. Then it reports errors and takes screenshots. It has its own context, the background facts for its job. It does not type passwords or payment details. At a sign-in page it stops and waits for you. Use a practice copy with made-up claims, not the live system. You approve each port, the number in an address such as localhost:3000. So always give the full address.

An agent may not remember what you said last week, so write down what matters. The agent reads the rules in AGENTS.md or GEMINI.md in every conversation. You can also keep rules in a rules folder, where each file says when it applies. Skills are longer instructions, and the agent opens them only when it needs them. The learn command turns your correction into a suggested rule. It saves the rule only after you approve it.

Other tools, such as Claude Code, Cursor and Codex, work in the same way: the agent plans, acts and checks. Antigravity gives special weight to an app for many agents, visual artifacts and a built-in browser. All these tools have the same limits. An agent can say that broken work is finished. It can also make a test easier to pass. So your own checking is what keeps the work safe.`,
  steps: [
    null,
    null,
    step(
      'You allow command(git), so the agent can use Git every day. You deny command(git push), which sends changes to the shared copy. Now the agent tries to push.',
      'Here is a question that many people get wrong. One rule allows every Git command, so that the agent can save its work. Another rule denies the push, the command that sends changes to main, the shared copy behind the live claims page. People are approving real claims on that page today. The agent now wants to push, and both rules match that command. Which rule wins? Choose your answer before the next step shows you what happens.',
      {
        predict: q(
          'The agent runs git push origin main. What happens?',
          ['The command is blocked, because deny rules win over allow rules', 'Antigravity checks deny rules first, then ask, then allow. If a deny rule matches, the command is blocked.'],
          [
            ['The command runs, because the allow rule comes first in the file', 'The place in the file does not matter. Only the kind of rule matters.'],
            ['The command runs, because allow rules always win for Git commands', 'Git commands are not special. Deny wins over allow for every tool.'],
            ['The agent asks you, because the two rules say different things', 'The agent does not ask when allow and deny both match. Deny wins.'],
          ],
        ),
      },
    ),
    step(
      'Deny wins. The deny rules are checked first, then ask, then allow. So you can allow many commands and still block one of them.',
      'The push is blocked. You already work this way with payments: one person prepares, and another person releases. The agent can check and save its work, but only a person can send it to the live page. On Windows a rule matches only the exact command, so write it as a pattern, as the note shows. This pattern blocks every kind of push.',
      {
        figure: fig(
          'window',
          'terminal',
          'What the agent did',
          `~ Running git status
~ Running git add app/claims lib/api
~ Running git commit -m "Add date filter" {1}
~ Running git push origin main
! Not allowed: matches a deny rule {2}
# The branch is ready. Please review it and push it yourself. {3}`,
          ['The allow rule lets the agent check and save its work.', 'The deny rule wins. On Windows, write it as a pattern: command(regex:git push.*).', 'The agent prepares the work, and a person releases it.'],
        ),
      },
    ),
    step(
      'The browser agent tests a web page as a person would. It opens the page, clicks, types and makes it as narrow as a phone. Then it reports errors with screenshots.',
      'Automatic tests cannot see that a total is cut off at the edge of the screen. The browser agent can, because it opens the page as a person would. In the App, describe the check you want, or start with the browser command. It works in its own tab. It does not type passwords or payment details, and at a sign-in page it waits. Localhost means a page on your own computer, here with made-up claims. You approve each port, the number in the address, so give the full one.',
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
            'This checks the real page, not only the code behind it.',
            'This is about as wide as a phone. A manager may approve a claim on one.',
            'A cut-off number is worse than no number, because it still looks like a real total.',
          ],
        ),
      },
    ),
    step(
      'Write down what the agent must remember. Put rules in AGENTS.md or a rules folder, and longer instructions in skills. The learn command turns a correction into a suggested rule.',
      'An agent may not remember what you said last month. So write down what matters, as you would for the person who covers the close when you are away. The agent reads the rules file in every conversation: your commands, your way of working and the proof you expect. Skills are longer instructions, and the agent opens them only when it needs them. When you correct the agent, the learn command suggests a rule and saves it only after you approve it.',
      { code: AGENTS, labelA: 'AGENTS.md' },
    ),
    null,
  ],
  check: q(
    'An agent keeps rounding each line before it adds up a claim. You have corrected it in three separate conversations. What is the best way to stop this for good?',
    ['Add a rule to AGENTS.md, or let the learn command suggest one', 'The agent reads AGENTS.md in every conversation. Nobody has to remember the correction.'],
    [
      ['Repeat the correction at the start of every new conversation', 'This works until someone forgets. A written rule is there every time.'],
      ['Use Turbo, so the agent finishes before it rounds the lines', 'Turbo removes the sandbox and its safety. It does not change what the agent chooses to do.'],
      ['Deny every npm command, so that the tests can never run', 'Then nobody checks the work. And the agent still does not know how you want totals to be added up.'],
    ],
  ),
  again: q(
    'On Monday you told an agent to show credits in brackets. On Thursday, in a new conversation, it showed them with a minus sign. Why?',
    ['The correction was never written in a file the agent reads every time', 'A chat message guides one conversation. A rule in AGENTS.md is read in every conversation.'],
    [
      ['The agent was using the wrong permission preset on that day', 'A preset decides what the agent may do without asking. It does not store the way your team works.'],
      ['The agent must be corrected three times before it learns', 'The number of times does not matter. Only what is written down stays for the next conversation.'],
      ['You approved the plan too quickly, so the agent skipped the rule', 'There was no rule to skip, because nobody had written one.'],
    ],
  ),
}

/* ───────── Worked example ───────── */

const worked = workedFor('finance')

/* ───────── Guided practice: first in Antigravity itself, then written from scratch ───────── */

const practice = [
  taskFor('finance'),
  write(
    'The accounts payable team wants a Status filter (Waiting, Approved, Rejected) on the internal Invoices page. Write the task you would give an Antigravity agent. Say the goal and how you will check that it is done. Say the scope: what may change and what must not. Then say what you want to see.',
    'Make the invoices page better with a status thing.',
    [
      ['States a clear goal for the people who use it', ['goal', 'so that', 'the team can', 'finance can', 'accounts payable can', 'staff can', 'users can', 'people can', 'should be able to', 'can filter', 'can see', 'i want', 'we need', 'add a', 'add the', 'build a', 'implement']],
      ['Says how you will know it is done', ['done when', 'acceptance', 'definition of done', 'success means', 'verify that', 'check that', 'test that', 'it is done', 'passes when', 'must pass', 'tests pass', 'matches', 'should show', 'finished when', 'agrees to']],
      ['Sets the scope: what may change and what must not', ['only change', 'only touch', 'only edit', 'do not change', "don't change", 'do not touch', "don't touch", 'leave ', 'out of scope', 'must not', 'nothing else', 'without changing', 'no new', 'keep the', 'change nothing else', 'scope']],
      ['Asks for a plan or another artifact to check', ['plan', 'walkthrough', 'screenshot', 'recording', 'artifact']],
    ],
    `Goal: add a Status filter (Waiting, Approved, Rejected) to the Invoices page so that accounts payable can see one status at a time.
Scope: only change app/invoices/page.tsx and lib/api/invoices.ts. Do not change any amount, any status or who can approve, and do not add new packages.
Done when: npm test passes with new tests for each status; in the browser, the count and total for the three statuses add up to the count and total with no filter; the filter stays in the page address; the full total can be read at 390px.
Show me an implementation plan before you edit anything, and finish with a walkthrough that includes screenshots at 1280px and 390px.`,
    {
      hints: ['Imagine that a new colleague gets this message. What would they need to ask you before they start?', 'Write four things. Say the goal for the team, and what must not change. Say which total or count must agree. Then ask for the plan or walkthrough you want to see.'],
      explain: 'A strong brief has four parts. The goal says what the team should be able to do. The scope says what may change and what must not, such as amounts and approvals. The checks say when the work is done, and some of them are totals that must agree. The last part says what you want to see: a plan first, then a walkthrough with proof. The first message had none of these, so the agent would have to guess them all.',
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
  summary: 'Learn to give real work to AI agents in Google Antigravity and to be sure of the result. The examples are internal finance pages, such as expense claims and invoices. You will write clear tasks, comment on plans and set safe permissions. You will check the work with artifacts and the browser agent.',
  hook: hookFor('antigravity', 'finance'),
  lessons: [l1, l2, l3],
  worked,
  practice,
  scenario,
  overview: {
    title: 'Agents that show you proof, in finance',
    lines: [
      ['A', 'So the big idea with Antigravity is called agent-first. What does that change for someone in finance who already uses an AI chat?'],
      ['B', 'It changes who does the work. With a chat assistant, you ask, it answers, and you paste the answer in. Here you give the agent a whole task, for example a change to the expense claims page. It reads the code, writes a plan, edits files and runs the tests. It can even open the page in a browser.'],
      ['A', "That sounds great, until the agent says it's done and it isn't."],
      ['B', 'Yes, and the module starts with a story like that. Someone asks an agent to stop an error on the approval page. It says all tests pass, and the error is gone. But the step that asks for a second approver is gone too. The team finds out at month end. Six large claims have only one name on them.'],
      ['A', "That's bad. So how does Antigravity help with that?"],
      ['B', 'With artifacts. An artifact is a document the agent makes so that you can check its work. You get a plan before it changes anything. You get a list of the exact lines it changed, and pictures of the page. At the end you get a walkthrough, a report with the commands it ran and their results.'],
      ['A', `I like that the plan comes first. Can you really change it?`],
      ['B', "You can. You select a line and write a comment, like a review note. In the module, the plan keeps only one approver's name, not a list. It looks like a small tidy-up. You write one comment, and that change is gone before the agent edits a single file."],
      ['A', 'And that takes a minute, not a day.'],
      ['B', "Exactly. It's better to question a journal before it's posted than after."],
      ['A', `And the walkthrough at the end, is that my sign-off?`],
      ['B', "No, think of it as your supporting documents. It doesn't stop anything, so you have to read it with care. In the worked example everything looks fine. Twenty tests pass, and there's a clear total for March. But that total is more than six thousand below the ledger."],
      ['A', 'I can guess. The last day of the month.'],
      ['B', "Yes, you've done a close before. The filter stopped at midnight, when the thirty-first began. And that's the day most claims come in. The test data had no claim on the last day. So compare the page with something the agent didn't make. Then ask for a fix and a new test. The new test should fail before the fix."],
      ['A', "And the agent shouldn't just change a number until the total is right."],
      ['B', 'Never. Say it in the brief: do not change any amount to make the totals agree.'],
      ['A', "Let's talk about safety. How much can these agents do without asking?"],
      ['B', "You decide that with the permission preset. In the App, the normal one is Request Review. The agent's commands run in a sandbox. That's a closed area with only your project and no network. If the agent wants to do something outside it, it asks you. Auto asks you less often. Turbo has no sandbox at all."],
      ['A', 'I guess people get tired of clicking Allow.'],
      ['B', 'They do, like an approver with two hundred items waiting. After a while, they stop reading. So allow the safe commands, like running the tests. And deny the dangerous ones, like sending changes to the live page. Deny always wins. The agent prepares, and a person releases.'],
      ['A', 'What about mistakes the agent makes again and again?'],
      ['B', "Write the correction down. The agent reads the project's rules file in every conversation. There's also a learn command. It turns your correction into a suggested rule, and saves it only after you approve it."],
      ['A', 'So write a clear task, comment early, and ask for proof.'],
      ['B', 'Yes. And when you correct the agent, save it as a rule, before the next month end.'],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A finance team asked an agent to "stop the error on the approval page". The error stopped. But the agent had also removed the step that asks for a second approver on large claims. Which extra line in the request would have shown that in time?',
    ['Send a large claim through, and show me that it still asks for two people.', 'It names the thing that must not change, and it asks to see it working. If the step is missing, you see it at once.'],
    [
      ['Make sure that the error is really gone before you say it is done.', 'The error was gone. This line says nothing about the other things the page must still do.'],
      ['Run all of the tests twice, so that we can be really sure.', 'The tests would pass twice. No test checked the second approver.'],
      ['Please take extra care, because this page deals with people\u2019s money.', 'That is true, but being careful is not proof. Nobody would have seen that the step was missing.'],
    ],
  ),
  own: write(
    'Think of one internal page, form or list your finance team uses, such as claims, invoices or a month-end checklist. Write a task for an Antigravity agent to improve one thing in it. Leave out names, client details and account numbers.',
    'Goal:\nWhat must not change:\nDone when:\nShow me:',
    [
      ['Says what the team should be able to do', ['can ', 'so that', 'should', 'need', 'want', 'add ', 'make ', 'let ', 'fix ', 'create', 'build', 'see ', 'find ', 'filter', 'sort ']],
      ['Says what must not change', ['do not', "don't", 'never', 'only ', 'keep ', 'leave ', 'nothing else', 'without', 'stays', 'stay ', 'same as now', 'no new', 'ask me']],
      ['Has a check you could do yourself', ['match', 'agree', 'add up', 'count', 'total', 'ledger', 'same as', 'compare', 'every ', 'all ', 'shows', 'phone', 'browser', 'test', 'opens', 'appears', 'equal', 'zero']],
      ['Asks to see something, such as a plan or a screenshot', ['plan', 'walkthrough', 'screenshot', 'recording', 'evidence', 'proof', 'list of changes', 'diff', 'what you changed']],
    ],
    'Goal: the team can see which month-end tasks are still open, without asking each person.\nWhat must not change: who can mark a task as done, and the date it was marked. Only the list may change.\nDone when: the open and finished tasks add up to the full number on the checklist, and tasks due on the last day of the month appear.\nShow me: a plan before you edit anything, then a walkthrough with a screenshot of the list for last month.',
    { explain: 'The first line is the goal. The second is the scope. The third is a check with numbers that must agree. The last one asks for proof, not a promise.' },
  ),
  ask: [
    answer('Can it approve claims or payments?', 'Leave that to a person. In this module the agent changes the page, and people approve the claims. Say in the brief that approvals must not change. Then look for this in the plan, and try a made-up claim over the limit yourself.', ['approve claims', 'approve claim', 'approve payments', 'approve payment', 'approve invoices', 'make payments', 'pay suppliers', 'release payments', 'approver', 'approvers', 'second approver', 'approval limit'], [2, 3]),
    answer('Can I use our real claims or supplier data?', 'Build and test with made-up figures on a copy of the page. Real claims hold names and amounts, and supplier records hold bank details. Your organisation decides which tools may see them. So ask before you connect anything real.', ['real claims', 'real data', 'supplier data', 'client data', 'client information', 'bank details', 'live data', 'confidential', 'sensitive', 'privacy', 'account numbers', 'test data'], [3, 5]),
    answer('How do I check a total on the page?', 'Agree it to something the agent did not make, such as the ledger for the same dates. If the two figures are different, look at the first and last day first. The last day of the month is often missing. Ask the agent to find the cause. Never ask it to adjust the amount.', ['total', 'totals', 'check total', 'ledger', 'reconcile', 'reconciliation', 'does not agree', 'doesnt agree', 'difference', 'add up', 'month end', 'last day'], [2, 6]),
    answer('Is it safe to change a page during the close?', 'Your team decides that, and this module shows you how to lower the risk. Work on a separate copy. Keep git push on the deny list, so the agent cannot send anything to the live page. A person chooses when a change goes out. A short wait is often better than a problem at month end.', ['during close', 'close', 'closing', 'busy period', 'year end', 'change live page', 'live system'], [3, 4]),
    answer('Can I keep the plan and walkthrough for the auditors?', 'Yes, they are useful to keep. They show what you asked for, what you commented on, what was tested and the results. But your organisation and its auditors decide if they count as audit evidence.', ['audit', 'auditor', 'auditors', 'audit trail', 'keep records', 'record keeping', 'documentation', 'sox', 'compliance'], [2, 1]),
  ],
})
