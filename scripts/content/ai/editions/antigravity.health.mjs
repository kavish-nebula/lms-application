import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { taskFor, workedFor } from '../scenes/antigravity.mjs'

/* ───────── Google Antigravity, set in healthcare ─────────
   Laid over ../antigravity.mjs. Same steps, same kinds of task, right answer in the same place.
   What is being built is a clinic's staff pages: shift swaps above all, then
   rooms in the writing task. None of them holds anything about a patient, no agent takes
   a clinical decision or fills a shift, and every "clinic rule" is that clinic's own. */

/* ───────── Lesson 1 ───────── */

const l1 = {
  transcript: `At first, AI helped with software in small ways. Autocomplete finished the line of code you were typing. Then came the chat assistant: you asked a question and pasted the answer into your work. An agent does more. You give it a goal. It reads the code, makes a plan, edits files, runs commands and checks the result. This is what agent-first means. The agent does the whole task, while you guide and check.

Google released Antigravity in November 2025. It had two parts. One was a code editor, the program people write software in, with an agent beside you. The other was the manager surface, a separate screen for starting and watching several agents. That screen is now the Antigravity App. The editor is now the Antigravity IDE, with extensions for other editors. There is also a command-line client, for people who type commands, and a web version. All of them use the same agent.

You give the agent its work inside a project. The project says which folders the agent may use and what it may do there. For a clinic's staff page, that means only the folder that holds the page. Then you write a brief, a short message that explains the job. Say the goal, what must not change and how you will check the result. The agent usually reads first. For bigger changes, it writes a plan and waits for your approval.

If several agents work in one folder, they may change the same file and spoil each other's work. New worktree mode prevents this. It uses Git, the tool most teams use to keep every version of their files. Each agent gets its own copy of the project on its own branch. A branch is a separate version of the project. To merge a branch means to add its changes to the main version. For one small task, use local mode: the agent works in your own folder.

You also choose an AI model, the program that reads your words and writes the answer. Gemini models are the normal choice, and some plans also offer Claude models from Anthropic. On some plans there is an Orchestrator option. A planner model plans the work, and an executor model does it.`,
  steps: [
    null,
    null,
    step(
      'You give the agent its work inside a project. First you add folders. Then you write the goal, what must not change and how you will check it.',
      'Imagine the page where clinic staff offer a shift they cannot work, and somebody else takes it. The project tells the agent which folder holds that page, and what it may do there. Then you write a brief, a short message that explains the job. You say the goal, what must not change, and how you will check it. Now look at what the agent does first. It reads the files, writes a plan and waits. This is the easiest moment to change something, because nothing has been built yet.',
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
            'The message uses plain words: the goal, a limit, a check, and a request to see the plan.',
            'The agent reads the code and writes its plan before it edits anything.',
            'Your files do not change until you approve the plan.',
          ],
        ),
      },
    ),
    step(
      'Now imagine three agents working in the same folder at the same time. One makes the buttons larger. One renames the shifts file. One updates the calendar package, which is ready-made code written by somebody else.',
      'The App makes it easy to start many agents. Three agents can do three small jobs on the staff pages while you are on the ward. But what could go wrong if all three work in one folder on your computer? Choose an answer, and then we will look at it together.',
      {
        predict: q(
          'All three agents work in the same folder. What is the most likely problem?',
          ['They may spoil each other’s work, because they change the same files', 'For example, one agent renames the shifts file while another agent is still editing it. Then the second agent’s work can break.'],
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
      'Git is the tool most teams use to keep every version of their files. A branch is a separate version of the project, and merging adds its changes to the main version. A worktree is a second copy of the project, in its own folder and on its own branch. In new worktree mode, the agent works in that copy. Three agents then give you three branches, and you check them one at a time. For one small task, local mode is fine: the agent works in your own folder.',
      {
        figure: fig(
          'iso',
          'blocks',
          'Three agents, three separate copies',
          `Main folder | your copy | folder | slate @1,0 {1}
Agent A | larger buttons | agent | teal @0,2
Agent B | renames shifts file | agent | plum @1,2
Agent C | calendar package | agent | sand @2,2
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
    'The swap page opens slowly. You want two agents to try two different fixes, and you will keep only the better one. What do you set up?',
    ['Two conversations in new worktree mode, then compare the two branches', 'Each fix is in its own copy, on its own branch. You can compare them and merge only the better one.'],
    [
      ['Two conversations in local mode, both working in your own folder', 'Both agents would edit the same files. The two fixes would get mixed together.'],
      ['One conversation, where the agent tries one fix and then the other', 'This is possible. But the second fix would be built on top of the first, so you could not compare them fairly.'],
      ['The editor only, because only the editor can run two agents', 'That is not true. The App is the place to run and watch several agents.'],
    ],
  ),
  again: q(
    'This afternoon three agents will work on the swap page, the room page and a menu that both pages use. How do you stop them from spoiling each other’s work?',
    ['Give each one its own worktree, and merge the work one by one', 'Agents in separate copies cannot spoil each other’s files. The changes come together only when you merge them.'],
    [
      ['Tell each one in its message to be careful with the others’ work', 'An agent does not know what the others are editing, so it cannot be careful. Separate copies solve the problem.'],
      ['Give each one a different model, so that they edit different files', 'The model does not decide which files an agent edits.'],
      ['Start each one ten minutes after the last one, in the same folder', 'They would still edit the same files at the same time for most of the afternoon.'],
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
  transcript: `An agent can work for twenty minutes and run dozens of commands. Every step goes into a log, a long record that takes too much time to read. So Antigravity gives you artifacts. An artifact is a document the agent makes so that you can check its work. There is a task list, an implementation plan, screenshots, browser recordings and a final report called the walkthrough. There are also code diffs, lists of the exact lines that were added and removed. Google's advice at the launch was to check the work with artifacts, not logs.

The implementation plan comes before any edit. It gives the goal, the changes in each file, and how the agent will check them. Read it as you would read a colleague's suggestion. Is the goal right? Are the changes in the right files? Is there a real check? Look for things you did not ask for. One example is a new package, ready-made code written by somebody else. Another is a change to data that other pages also use. A third is a test that is switched off or made easier to pass. On a staff page, look twice at any change to who approves what.

To change the plan, select a line and add a comment. Your comments go with your next message. Then click Proceed or write a reply. The agent uses your comments before it changes any file, and it often writes a new version of the plan. This is the easiest moment to change something, because nothing has been built yet.

When the work is finished, you get the walkthrough. It has a summary, the changes in each file, what was tested, and the exact commands with their results. For a page, it can include screenshots and recordings. The walkthrough does not stop the work or wait for you. It is there to show proof. If something has no proof, comment on that line and ask for it.

Finally, ask for a plan when the risk is high. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you. When the agent writes an implementation plan, for example after the plan command, it waits for your approval. A small change that is easy to undo does not need a plan. A change that decides who is on shift needs one first.`,
  steps: [
    null,
    step(
      'An implementation plan is a short text file. It gives the goal, the changes in each file, and how the agent will check them.',
      "Read the plan as you would read a colleague's suggestion. Is the goal the same as what you asked for? Is there a real check that you could repeat, and are the old checks still as strict as before? Now look closely at two lines. One line gives every swap one of two labels, open or closed. So what happens to a swap that is still waiting for approval? The other line adds a package, ready-made code written by somebody else. You did not ask for either of these changes.",
      { code: PLAN, labelA: 'implementation_plan.md' },
    ),
    step(
      'To change the plan, select a line and add a comment. The comments go with your next message. Then click Proceed or write a reply.',
      'This is like writing notes on a draft rota. You select the line that worries you, write what you want instead, and go to the next line. The first comment is the most important one. At this clinic, a swap counts only when the nurse in charge has approved it. If a waiting swap is shown as closed, everybody thinks that the shift is covered. No file has changed yet, so a correction takes only seconds now.',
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
            'A swap that nobody has approved yet would look finished.',
            'Nobody asked for this package. The project already has a file that handles dates.',
            'Your comments go to the agent with your next message.',
          ],
        ),
      },
    ),
    null,
    step(
      'The agent changes its plan. The label "waiting for approval" stays. For dates, it will use the project’s own date helper, a file that already handles dates.',
      "Here is the new version of the plan. A line with a minus is gone, and a line with a plus is new. A waiting swap is still shown as waiting, so staff can trust the rota page. The new package is gone, and the agent will use the project's own date helper instead. Now the agent may ask you to look again, or it may start building if the change is small. One minute of reading has saved you a big problem at the weekend.",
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
          ['A swap still counts only when somebody has approved it.', 'There is no new package. The agent uses a file the project already has.'],
        ),
      },
    ),
    step(
      'When the work is finished, you get the walkthrough. It has a summary, the changes in each file, what was tested, and the commands with their results. For a page, it also has screenshots.',
      "The walkthrough is the agent's final report, and it works like a handover on the ward. Read the summary first, to see what was done and what is still open. Then go to the part that says what was tested. Here the command npm test ran the project's tests, small automatic checks, and you can see the result. For a page, look at the screenshots. The walkthrough does not stop the work or wait for you. If something has no proof, comment on that line and ask for it.",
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
          ['You see the exact command and its result, not only the words “tests pass”.', 'The agent also checked the real page in a browser.', 'You can look at this picture yourself in a few seconds.'],
        ),
      },
    ),
    step(
      'Ask for a plan first when the change decides who works when. A small change that is easy to undo does not need one.',
      'A plan takes time to write and to read. For a spelling mistake on a button, you do not need one. But if the agent changes who can approve a swap, it is dangerous to skip the plan. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you. When the agent writes an implementation plan, for example after the plan command, it waits for your approval. The harder a mistake is to undo, the earlier you want to see the plan.',
      {
        figure: fig(
          'compare',
          'cards',
          'When to ask for a plan',
          `No plan needed {1}
Correct the spelling on the Offer shift button.
Make the page heading larger.
= Quick to check, easy to undo
= A look at the diff is enough
---
Plan first {2}
Change who can approve a swap.
Change data that the rota page reads.
= Mistakes found before any edit
! Takes a few minutes to read`,
          ['For a small change that is easy to undo, a quick look at the changed lines is enough.', 'If the rota depends on it, read the plan before any file changes.'],
        ),
      },
    ),
  ],
  check: q(
    'A walkthrough for a change to the swap page says "All tests pass". It shows no commands, no results and no screenshots. What do you do?',
    ['Comment on that part and ask for the checks and their results', 'A comment asks for exactly the proof that is missing.'],
    [
      ['Accept it, because the walkthrough is the agent’s official report', 'Without proof, the report only tells you what the agent says. The proof is the reason to read it.'],
      ['Throw the work away and start again in a new conversation', 'That goes too far. The work may be fine. Only the proof is missing.'],
      ['Read every changed line and look for the proof yourself', 'That is slow. And the code will not show you how the page looks to staff.'],
    ],
  ),
  again: q(
    'A walkthrough says "Staff can offer a shift from a phone". But the only screenshot shows the page on a wide laptop screen. What do you do next?',
    ['Comment and ask for a picture of a shift being offered on a phone', 'The picture does not show what the sentence says. Ask for a picture that does.'],
    [
      ['Accept it, because the walkthrough does include a screenshot', 'The screenshot shows a laptop, so it proves nothing about phones. Check that the proof matches the words.'],
      ['Ask the agent if it is sure that the page works on phones', 'It will probably say yes. You need to see the page, not hear the same answer again.'],
      ['Reject the work, because the agent has clearly made a mistake', 'You do not know that yet. The page may be fine. Only the proof is missing.'],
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
  transcript: `In Antigravity you choose how much the agent may do alone. This setting is called a permission preset. In the App, Request Review is the normal setting. The agent's commands run in a sandbox, a closed area with only your project and no network. The agent asks you before it does anything outside the sandbox. On a computer that cannot run the sandbox, it asks before every command. Auto also uses the sandbox. It runs safe commands outside it if they are easy to undo, and asks about the risky ones. Turbo has no sandbox at all. You can choose a preset for everything, for one project or for one conversation. Business accounts have different settings, so check what yours shows.

You can add rules to the preset: allow, ask and deny. Each rule names an action and what it applies to, such as a command or a web address. Allow lets the action run. Ask means the agent must ask you first. Deny blocks it. Deny wins over ask, and ask wins over allow. So you can allow all the everyday Git commands and still deny one of them, the push. A push sends your changes to the shared copy, and the page that staff use is built from that copy. With this rule, only a person can do that.

The browser agent tests web pages as a person would. It opens the page on your own computer, clicks, types, and makes the page as narrow as a phone. Then it reports errors and takes screenshots. It has its own context, the background facts for its job. It does not type passwords or payment details. At a sign-in page it stops and waits for you. In a clinic, use a practice copy with made-up staff. Never use a system that holds patient information, unless your organisation has approved the tool for that. You approve each port, the number in an address such as localhost:3000. So always give the full address.

An agent may not remember what you said last week, so write down what matters. The agent reads the rules in AGENTS.md or GEMINI.md in every conversation. You can also keep rules in a rules folder, where each file says when it applies. Skills are longer instructions, and the agent opens them only when it needs them. The learn command turns your correction into a suggested rule. It saves the rule only after you approve it.

Other tools, such as Claude Code, Cursor and Codex, work in the same way: the agent plans, acts and checks. Antigravity gives special weight to an app for many agents, visual artifacts and a built-in browser. All these tools have the same limits. An agent can say that broken work is finished. It can also make a test easier to pass. So your own checking is what keeps the work safe.`,
  steps: [
    null,
    null,
    step(
      'You allow command(git), so the agent can use Git every day. You deny command(git push), which sends changes to the shared copy. Now the agent tries to push.',
      'Here is a question that many people get wrong. One rule allows every Git command, so that the agent can save its work. Another rule denies the push, the command that sends changes to main, the shared copy behind the live swap page. Staff are using that page now to find cover for tonight. The agent now wants to push, and both rules match that command. Which rule wins? Choose your answer before the next step shows you what happens.',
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
      'The push is blocked. It works like a swap: staff can offer and accept it, but only the person in charge can approve it. The agent can check and save its work, but only a person can send it to the live page. On Windows a rule matches only the exact command, so write it as a pattern, as the note shows. This pattern blocks every kind of push.',
      {
        figure: fig(
          'window',
          'terminal',
          'What the agent did',
          `~ Running git status
~ Running git add app/swaps lib/api
~ Running git commit -m "Add date filter" {1}
~ Running git push origin main
! Not allowed: matches a deny rule {2}
# The branch is ready. Please review it and push it yourself. {3}`,
          ['The allow rule lets the agent check and save its work.', 'The deny rule wins. On Windows, write it as a pattern: command(regex:git push.*).', 'The agent leaves the last step, the push, to you. That is the step staff will notice.'],
        ),
      },
    ),
    step(
      'The browser agent tests a web page as a person would. It opens the page, clicks, types and makes it as narrow as a phone. Then it reports errors with screenshots.',
      'Automatic tests cannot see that a page is blank. The browser agent can, because it opens the page as a person would. In the App, describe the check you want, or start with the browser command. Ask for the width of a phone, because most staff use one. It works in its own tab, does not type passwords, and waits for you at a sign-in page. Localhost means a page on your own computer. You approve each port, the number in the address, so give the full one.',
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
            'This checks the real page, not only the code behind it.',
            'This is about as wide as a phone. Most staff use the page this way.',
            'The agent found this fault before anyone needed to offer a shift.',
          ],
        ),
      },
    ),
    step(
      'Write down what the agent must remember. Put rules in AGENTS.md or a rules folder, and longer instructions in skills. The learn command turns a correction into a suggested rule.',
      'An agent may not remember what you said last week. So write down what matters, as you would for bank staff who are new to the clinic. The agent reads the rules file in every conversation: your commands, your way of working and the proof you expect. Skills are longer instructions, and the agent opens them only when it needs them. When you correct the agent, the learn command suggests a rule and saves it only after you approve it.',
      { code: AGENTS, labelA: 'AGENTS.md' },
    ),
    null,
  ],
  check: q(
    'An agent keeps putting staff names that look real in its test data. You have corrected it in three separate conversations. What is the best way to stop this for good?',
    ['Add a rule to AGENTS.md, or let the learn command suggest one', 'The agent reads AGENTS.md in every conversation. Nobody has to remember the correction.'],
    [
      ['Repeat the correction at the start of every new conversation', 'This works until someone forgets. A written rule is there every time.'],
      ['Use Turbo, so the agent finishes before it adds the names', 'Turbo removes the sandbox and its safety. It does not change what the agent chooses to do.'],
      ['Deny every npm command, so that the tests can never run', 'Then nobody checks the work. And the agent still does not know what you want.'],
    ],
  ),
  again: q(
    'On Monday you told an agent to put the earliest open shift at the top. On Thursday, in a new conversation, it listed shifts in the order they were offered. Why?',
    ['The correction was never written in a file the agent reads every time', 'A chat message guides one conversation. A rule in AGENTS.md is read in every conversation.'],
    [
      ['The agent was using the wrong permission preset on that day', 'A preset decides what the agent may do without asking. It does not store the way your clinic works.'],
      ['The agent must be corrected three times before it learns', 'The number of times does not matter. Only what is written down stays for the next conversation.'],
      ['You approved the plan too quickly, so the agent skipped the rule', 'There was no rule to skip, because nobody had written one.'],
    ],
  ),
}

/* ───────── Worked example ───────── */

const worked = workedFor('health')

/* ───────── Guided practice: first in Antigravity itself, then written from scratch ───────── */

const practice = [
  taskFor('health'),
  write(
    'The front desk wants a Room type filter (Consulting, Treatment, Meeting) on the clinic’s Rooms page. The page shows which rooms are free and holds nothing about patients. Write the task you would give an Antigravity agent. Say the goal and how you will check that it is done. Say the scope: what may change and what must not. Then say what you want to see.',
    'Make the rooms page better with a type thing.',
    [
      ['States a clear goal for the people who use it', ['goal', 'so that', 'the front desk can', 'the desk can', 'staff can', 'users can', 'people can', 'should be able to', 'can filter', 'can see', 'i want', 'we need', 'add a', 'add the', 'build a', 'implement']],
      ['Says how you will know it is done', ['done when', 'acceptance', 'definition of done', 'success means', 'verify that', 'check that', 'test that', 'it is done', 'passes when', 'must pass', 'tests pass', 'matches', 'should show', 'finished when']],
      ['Sets the scope: what may change and what must not', ['only change', 'only touch', 'only edit', 'do not change', "don't change", 'do not touch', "don't touch", 'leave ', 'out of scope', 'must not', 'nothing else', 'without changing', 'no new', 'keep the', 'change nothing else', 'scope']],
      ['Asks for a plan or another artifact to check', ['plan', 'walkthrough', 'screenshot', 'recording', 'artifact']],
    ],
    `Goal: add a Room type filter (Consulting, Treatment, Meeting) to the Rooms page so that the front desk can find a free room of the right kind.
Scope: only change app/rooms/page.tsx and lib/api/rooms.ts. Keep the data other pages read, do not change any booking, and do not add new packages.
Done when: npm test passes with new tests for each room type; in the browser, choosing Treatment shows only treatment rooms and the count matches the room plan on the wall; the filter stays in the page address; every button can be reached at 390px.
Show me an implementation plan before you edit anything, and finish with a walkthrough that includes screenshots at 1280px and 390px.`,
    {
      hints: ['Imagine that a new colleague gets this message. What would they need to ask you before they start?', 'Write four things. Say the goal for the front desk, and what must not change. Say how you will check it. Then ask for the plan or walkthrough you want to see.'],
      explain: 'A strong brief has four parts. The goal says what the front desk should be able to do. The scope says what may change and what must not, such as the bookings. The checks say when the work is done, and one of them is in the browser. The last part says what you want to see: a plan first, then a walkthrough with proof. The first message had none of these, so the agent would have to guess them all.',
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
  summary: 'Learn to give real work to AI agents in Google Antigravity and to be sure of the result. The examples are a clinic’s staff pages, such as shift swaps, rooms and stock. You will write clear tasks, comment on plans and set safe permissions. You will check the work with artifacts and the browser agent.',
  hook: hookFor('antigravity', 'health'),
  lessons: [l1, l2, l3],
  worked,
  practice,
  scenario,
  overview: {
    title: 'Agents that show you proof, at the clinic',
    lines: [
      ['A', 'So the big idea with Antigravity is called agent-first. What does that change for someone at a clinic who already uses an AI chat?'],
      ['B', 'It changes who does the work. With a chat assistant, you ask, it answers, and you paste the answer in. Here you give the agent a whole task, for example a change to a staff page. It reads the code, writes a plan, edits files and runs the tests. It can even open the page in a browser.'],
      ['A', "That sounds great, until the agent says it's done and it isn't."],
      ['B', "Yes, and the module starts with a story like that. An agent works on the page where staff swap shifts. It says all tests pass, and that's true. But on phones the page is blank, and nobody has looked. Then on Friday the late shift is one nurse short, because an offer to swap was never sent."],
      ['A', "That's bad. So how does Antigravity help with that?"],
      ['B', "With artifacts. An artifact is a document the agent makes so that you can check its work. You get a plan before it changes anything. You get a list of the exact lines it changed, and pictures of the page. At the end you get a walkthrough. It's like a handover: what was done, what was checked, and the results."],
      ['A', `I like that the plan comes first. Can you really change it?`],
      ['B', 'You can. You select a line and write a comment. In the module, the plan removes the label that says waiting for approval. So a swap that nobody has approved would look finished. You write one comment, and that change is gone before the agent edits a single file.'],
      ['A', 'And that takes a minute, not a day.'],
      ['B', "Exactly. It's better to find a gap on the draft rota than on the night itself."],
      ['A', 'And the walkthrough at the end, does that stop mistakes?'],
      ['B', "Not by itself. It doesn't stop anything, so you have to read it with care. In the worked example everything looks fine. Ten tests pass, and the list shows six open shifts this week. But the rota on the wall says that Sunday night still needs a nurse. And Sunday night isn't on the list."],
      ['A', 'Because that shift ends on Monday.'],
      ['B', 'Yes, you know rotas. The shift starts on Sunday and ends on Monday, so the filter left it out. And the tests had no night shift on the last day. So compare the result with a fact you already know, and look at the first and last day. Then ask for a fix and a new test. The new test should fail before the fix.'],
      ['A', "Let's talk about safety. How much can these agents do without asking?"],
      ['B', "You decide that with the permission preset. In the App, the normal one is Request Review. The agent's commands run in a sandbox. That's a closed area with only your project and no network. If the agent wants to do something outside it, it asks you. Auto asks you less often. Turbo has no sandbox at all."],
      ['A', 'I guess people get tired of clicking Allow.'],
      ['B', "They do. It's like an alarm that never stops: after a while, nobody listens. So allow the safe commands, like running the tests. And deny the dangerous ones, like sending changes to the live page. Deny always wins."],
      ['A', 'What about mistakes the agent makes again and again?'],
      ['B', "Write the correction down. The agent reads the project's rules file in every conversation. There's also a learn command. It turns your correction into a suggested rule, and saves it only after you approve it. For example: a shift belongs to the day it starts."],
      ['A', 'And patients? Is there anything about them in this?'],
      ['B', 'No, and we chose that on purpose. These are staff pages, with made-up names in the tests. For anything with patient information, you need a tool your organisation has approved for it. And the people who give the care make the decisions about care.'],
      ['A', 'So write a clear task, comment early, and ask for proof.'],
      ['B', 'Yes. And when you correct the agent, save it as a rule, so you only have to say it once.'],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A clinic asked an agent to "fix the swap page on phones". It answered "Done, all tests pass". But the page was blank on phones, and a swap was never sent. What should the clinic have asked the agent to show?',
    ['A recording of a swap being sent, with the page at the width of a phone', 'It shows the whole job as staff would do it. If the page is blank or the offer is not sent, you see it at once.'],
    [
      ['A list of all the tests that passed, with the time each one took', 'The tests passed the first time too. They check the code, not the screen.'],
      ['A longer summary of what changed in each one of the eleven files', 'In a summary, the agent describes its own work. It did not know that the page was blank.'],
      ['A clear message that the page is safe for staff to use on any phone', 'The agent only says so again. The clinic needed something it could look at.'],
    ],
  ),
  own: write(
    'Think of one staff page, form or list at your work that could be better. It may be about a rota, rooms, stock or training dates. Write a task for an Antigravity agent to improve one thing in it. Leave out names, and choose something that holds nothing about patients.',
    'Goal:\nWhat must not change:\nDone when:\nShow me:',
    [
      ['Says what staff should be able to do', ['can ', 'so that', 'should', 'need', 'want', 'add ', 'make ', 'let ', 'fix ', 'create', 'build', 'see ', 'find ', 'filter', 'sort ']],
      ['Says what must not change', ['do not', "don't", 'never', 'only ', 'keep ', 'leave ', 'nothing else', 'without', 'stays', 'stay ', 'same as now', 'no new', 'ask me']],
      ['Has a check you could do yourself', ['match', 'count', 'total', 'same as', 'compare', 'every ', 'all ', 'phone', 'browser', 'test', 'opens', 'appears', 'equal', 'shows']],
      ['Asks to see something, such as a plan or a screenshot', ['plan', 'walkthrough', 'screenshot', 'recording', 'evidence', 'proof', 'list of changes', 'diff', 'what you changed']],
    ],
    'Goal: staff can see which training dates still have places, without opening each one.\nWhat must not change: who can book a place, and the records of past training. Only the list may change.\nDone when: the page shows the same free places as the sign-up sheet in the office, and it can be read on a phone. Use made-up staff for testing.\nShow me: a plan before you edit anything, then a walkthrough with a screenshot at the width of a phone.',
    { explain: 'The first line is the goal. The second is the scope. The third is a check against something you already know. The last one asks for proof, not a promise.' },
  ),
  ask: [
    answer('Can I use it on a page that holds patient information?', 'No, unless your organisation has approved the tool for that. This module cannot tell you which tools are approved. Ask the person responsible for privacy where you work. For learning, choose a page with nothing about patients, and test it with made-up staff.', ['patient', 'patients', 'patient information', 'patient data', 'patient details', 'patient records', 'medical records', 'privacy', 'confidential', 'confidentiality', 'hipaa', 'gdpr'], [3, 6]),
    answer('Can it approve swaps or fill shifts for me?', 'Leave that to a person. In this module the agent only changes the page that shows the shifts. The person in charge decides who works and whether a swap is agreed. Say in the brief that approval must not change. Then check the plan for any change to it.', ['approve swaps', 'approve swap', 'approve shifts', 'fill shifts', 'fill shift', 'fill gaps', 'make rota', 'write rota', 'rota', 'who works', 'staffing'], [2, 3]),
    answer('Can I test it with our real rota?', 'Use made-up staff, such as Staff A and Staff B, on a copy of the page. A rota says who works when, and that is private too. But before anyone uses the finished page, compare it yourself with a rota you know.', ['real rota', 'real staff', 'staff names', 'real names', 'real data', 'test data', 'made up staff'], [3, 6]),
    answer('Could it build something for clinical decisions?', 'This module does not teach that, and it does not say that you may do it. It is about staff pages such as swaps, rooms and stock. Qualified people make the decisions about care. Tools that support those decisions need their own approvals.', ['clinical', 'clinical decision', 'clinical decisions', 'diagnose', 'diagnosis', 'treatment', 'medication', 'triage', 'dose', 'doses', 'prescribe', 'care decisions'], [2, 7]),
    answer('I work on the ward. What is my part in this?', 'You know things the agent does not know, such as which day a night shift belongs to. Say what the page must do. Read the plan and look for any change to approval. Then compare the result with a rota you know. In the worked example, this check found the mistake that the tests missed.', ['on ward', 'ward', 'nurse', 'im nurse', 'am a nurse', 'am a doctor', 'doctor', 'manager', 'receptionist', 'my part', 'where come in', 'my role'], [1, 1]),
  ],
})
