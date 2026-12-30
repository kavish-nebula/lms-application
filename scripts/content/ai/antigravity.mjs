import { module, lesson, step, q, write, fig, answer } from '../helpers.mjs'
import { hookFor } from './hooks.mjs'
import { taskFor, workedFor } from './scenes/antigravity.mjs'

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
  goal: 'Explain which work the agent does and which work stays with you. Know where to start, watch and correct agents.',
  concepts: ['agent-first', 'manager surface', 'project', 'Git worktree', 'Orchestrator'],
  minutes: 4,
  transcript: `At first, AI helped with software in small ways. Autocomplete finished the line of code you were typing. Then came the chat assistant: you asked a question and pasted the answer into your work. An agent does more. You give it a goal. It reads the code, makes a plan, edits files, runs commands and checks the result. This is what agent-first means. The agent does the whole task, while you guide and check.

Google released Antigravity in November 2025. It had two parts. One was a code editor, the program people write software in, with an agent beside you. The other was the manager surface, a separate screen for starting and watching several agents. That screen is now the Antigravity App. The editor is now the Antigravity IDE, with extensions for other editors. There is also a command-line client, for people who type commands, and a web version. All of them use the same agent.

You give the agent its work inside a project. The project says which folders the agent may use and what it may do there. Then you write a brief, a short message that explains the job. Say the goal, what must not change and how you will check the result. The agent usually reads first. For bigger changes, it writes a plan and waits for your approval.

If several agents work in one folder, they may change the same file and spoil each other's work. New worktree mode prevents this. It uses Git, the tool most teams use to keep every version of their files. Each agent gets its own copy of the project on its own branch. A branch is a separate version of the project. To merge a branch means to add its changes to the main version. For one small task, use local mode: the agent works in your own folder.

You also choose an AI model, the program that reads your words and writes the answer. Gemini models are the normal choice, and some plans also offer Claude models from Anthropic. On some plans there is an Orchestrator option. A planner model plans the work, and an executor model does it.`,
  recap: [
    'Agent-first means that the agent does the whole task: it plans, edits files, runs commands and checks. You guide and check.',
    'Use the App to start and watch several agents. Use the IDE when you want to work on the code yourself, with one agent beside you. Both use the same agent.',
    'Agents that work at the same time need separate copies of the project. New worktree mode gives each agent its own copy on its own branch. You merge the branches one by one.',
    'You choose a model for each conversation. With the Orchestrator option, a planner model plans the task and an executor model does it.',
  ],
  steps: [
    step(
      'Agent-first means that the agent does the whole task. It plans, edits files, runs commands and checks the result. You guide and check.',
      'AI help with software has grown step by step. Code is the set of written instructions that makes a page or program work. At first, AI only finished the line of code you were typing. Then it answered questions in a chat, and you pasted the answer into your work. An agent does more: it gets a goal, then reads files, runs checks and can even open a browser. So your job changes from writing every line to setting the goal and checking the result.',
      {
        figure: fig(
          'flow',
          'line',
          'Three ways AI helps make software',
          `Autocomplete | finishes your line | code | slate
Chat assistant | answers, you paste | chat | sand
Agent | plans, edits, runs, tests | agent | teal {1}
You | guide and check | person | plum {2}`,
          ['An agent works on your real project files. It does not only answer in a chat.', 'You no longer write every line. You set the goal and check the result.'],
        ),
      },
    ),
    step(
      'Antigravity came out in November 2025 with an editor and a separate screen for many agents. That screen is now the App. There is also an IDE, a command-line client (CLI) and a web version.',
      'When Google released Antigravity, it had two parts. One was a code editor, the program people write software in, with an agent beside you. The other was the manager surface, a separate screen for starting and watching several agents. That screen is now the Antigravity App. The editor is now the Antigravity IDE, and there are extensions for other editors too. The command-line client does the same job in a terminal, the window where you type commands to the computer.',
      {
        figure: fig(
          'iso',
          'blocks',
          'One agent, four ways to use it',
          `App | start and watch agents | team | teal @0,0 {1}
IDE and extensions | edit beside an agent | code | plum @1,0 {2}
CLI | agents in a terminal | terminal | slate @2,0
Web | agents in the cloud | cloud | sand @3,0
Agent core | the same for all | agent | green @1,2 {3}
App -> Agent core
IDE and extensions -> Agent core
CLI -> Agent core
Web -> Agent core`,
          [
            'In the App you can have many conversations, each with its own agent.',
            'The editor is for working on the code yourself. You and the agent see the same open files.',
            'All four use the same agent. What you learn in one also works in the others.',
          ],
        ),
      },
    ),
    step(
      'You give the agent its work inside a project. First you add folders. Then you write the goal, what must not change and how you will check it.',
      'Imagine a page where staff borrow equipment, such as laptops and cameras. The project tells the agent which folders hold that page, and what it may do there. Then you write a brief, a short message that explains the job. You say the goal, what must not change, and how you will check the result. Now look at what the agent does first. It reads the files, then writes a plan and waits for you. This is the easiest moment to change something, because nothing has been built yet.',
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
            'The message uses plain words: the goal, a limit, a check, and a request to see the plan.',
            'The agent reads the code and writes its plan before it edits anything.',
            'Your files do not change until you approve the plan.',
          ],
        ),
      },
    ),
    step(
      'Now imagine three agents working in the same folder at the same time. One improves how the page looks. One renames a shared file. One updates a package, which is ready-made code written by somebody else.',
      'The App makes it easy to start many agents. Three agents can do three jobs while you sit in a meeting. But what could go wrong if all three work in one folder on your computer? Choose an answer, and then we will look at it together.',
      {
        predict: q(
          'All three agents work in the same folder. What is the most likely problem?',
          ['They may spoil each other’s work, because they change the same files', 'For example, one agent renames a file while another agent is still editing it. Then the second agent’s work can break.'],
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
Agent A | improves the look | agent | teal @0,2
Agent B | renames a file | agent | plum @1,2
Agent C | updates a package | agent | sand @2,2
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
    step(
      'You choose an AI model for each conversation. Gemini models are the normal choice, and some plans also offer Claude models. With the Orchestrator option, two models share the work.',
      'Under the message box, you can choose the AI model, the program that reads your words and writes the answer. Gemini models are the normal choice, and some plans also offer Claude models from Anthropic. With many models you can raise the reasoning level, so the model thinks longer about a hard problem. On some plans there is also the Orchestrator option, where one model plans the work and another does it.',
      {
        figure: fig(
          'flow',
          'line',
          'How the Orchestrator option shares a task',
          `Your goal | one message | person | sand
Planner model | plans the steps | brain | plum {1}
Executor model | does the steps | tool | teal {2}
Result | back to you | check | green`,
          ['The planner model thinks about the task and decides the steps.', 'The executor model does those steps in your project.'],
        ),
      },
    ),
  ],
  check: q(
    'The loan page has a fault. You want two agents to try two different fixes, and you will keep only the better one. What do you set up?',
    ['Two conversations in new worktree mode, then compare the two branches', 'Each fix is in its own copy, on its own branch. You can compare them and merge only the better one.'],
    [
      ['Two conversations in local mode, both working in your own folder', 'Both agents would edit the same files. The two fixes would get mixed together.'],
      ['One conversation, where the agent tries one fix and then the other', 'This is possible. But the second fix would be built on top of the first, so you could not compare them fairly.'],
      ['The editor only, because only the editor can run two agents', 'That is not true. The App is the place to run and watch several agents.'],
    ],
    { see: [1, 5] },
  ),
  again: q(
    'Three agents will work on three parts of the loan page this afternoon. How do you stop them from spoiling each other’s work?',
    ['Give each one its own worktree, and merge the work one by one', 'Agents in separate copies cannot spoil each other’s files. The changes come together only when you merge them.'],
    [
      ['Tell each one in its message to be careful with the others’ work', 'An agent does not know what the others are editing, so it cannot be careful. Separate copies solve the problem.'],
      ['Give each one a different model, so that they edit different files', 'The model does not decide which files an agent edits.'],
      ['Start each one ten minutes after the last one, in the same folder', 'They would still edit the same files at the same time for most of the afternoon.'],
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
  goal: 'Use plans, comments, walkthroughs and screenshots to guide an agent and to check its work quickly.',
  concepts: ['artifact', 'implementation plan', 'comment', 'walkthrough', 'plan review policy'],
  minutes: 5,
  transcript: `An agent can work for twenty minutes and run dozens of commands. Every step goes into a log, a long record that takes too much time to read. So Antigravity gives you artifacts. An artifact is a document the agent makes so that you can check its work. There is a task list, an implementation plan, screenshots, browser recordings and a final report called the walkthrough. There are also code diffs, lists of the exact lines that were added and removed. Google's advice at the launch was to check the work with artifacts, not logs.

The implementation plan comes before any edit. It gives the goal, the changes in each file, and how the agent will check them. Read it as you would read a colleague's suggestion. Is the goal right? Are the changes in the right files? Is there a real check? Look for things you did not ask for. One example is a new package, ready-made code written by somebody else. Another is a change to data that other pages also use. A third is a test that is switched off or made easier to pass.

To change the plan, select a line and add a comment. Your comments go with your next message. Then click Proceed or write a reply. The agent uses your comments before it changes any file, and it often writes a new version of the plan. This is the easiest moment to change something, because nothing has been built yet.

When the work is finished, you get the walkthrough. It has a summary, the changes in each file, what was tested, and the exact commands with their results. For a page, it can include screenshots and recordings. The walkthrough does not stop the work or wait for you. It is there to show proof. If something has no proof, comment on that line and ask for it.

Finally, ask for a plan when the risk is high. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you. When the agent writes an implementation plan, for example after the plan command, it waits for your approval. A small change that is easy to undo does not need a plan. A change that other people or pages depend on needs one first.`,
  recap: [
    'Artifacts are documents the agent makes so that you can check its work. Examples are a plan, diffs, screenshots and the walkthrough. Read those, not the log.',
    'The implementation plan comes before any edit. Look for changes you did not ask for. Look for tests that are switched off or made easier to pass. Then comment on that line.',
    'The walkthrough comes at the end and does not wait for you. Look for the commands, their results and pictures of the page. If something is missing, comment and ask for it.',
    'Ask for a plan first when other people or pages depend on the change. A small change that is easy to undo does not need one.',
  ],
  steps: [
    step(
      'An artifact is a document the agent makes so that you can check its work. Examples are plans, code diffs, screenshots, recordings and walkthroughs. You read these, not the log.',
      "An agent may work for twenty minutes and run dozens of commands. Every step goes into a log, a long record that nobody wants to read. So the agent also makes artifacts, documents for you to check: a checklist, a plan, pictures and a final report. It also gives you diffs, lists of the exact lines it added and removed. Google's advice at the launch was simple: check the work with artifacts, not logs. Each artifact helps you at a different moment of the job.",
      {
        figure: fig(
          'flow',
          'line',
          'The artifacts of one task',
          `Task list | what it will do | list | slate
Plan | how, before edits | doc | plum {1}
Code diffs | exactly what changed | code | teal
Screenshots | how the page looks | eye | sand {2}
Walkthrough | what was checked | check | green {3}`,
          [
            'After the plan, the agent stops. It waits for you before it changes files.',
            'Pictures of the real page show faults that automatic tests cannot see.',
            'The walkthrough is the final report. It shows the commands and their results.',
          ],
        ),
      },
    ),
    step(
      'An implementation plan is a short text file. It gives the goal, the changes in each file, and how the agent will check them.',
      "Read the plan as you would read a colleague's suggestion. Is the goal the same as what you asked for? Is there a real check that you could repeat, and are the old checks still as strict as before? Now look closely at two lines. One changes the response, the data that this file sends to every page that asks for it. The other adds a package, ready-made code written by somebody else. You did not ask for either of these changes.",
      { code: PLAN, labelA: 'implementation_plan.md' },
    ),
    step(
      'To change the plan, select a line and add a comment. The comments go with your next message. Then click Proceed or write a reply.',
      'This is like commenting on a document from a colleague. You select the line that worries you, write what you want instead, and go to the next line. All your comments go to the agent together, with your next message. No file has changed yet, so a correction takes seconds now and saves a lot of work later.',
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
            'Two other pages use the same data. If it changes, those pages could break.',
            'Nobody asked for this package. The project already has a file that handles dates.',
            'Your comments go to the agent with your next message.',
          ],
        ),
      },
    ),
    step(
      'You wrote two comments and clicked Proceed. The agent has not changed any file yet.',
      'Stop here and guess what happens next. You wrote two comments on the plan, and then you clicked Proceed. Will the agent build its first plan and keep your comments for later, or will it change the plan first? Think about why the agent shows you a plan, and then choose an answer.',
      {
        predict: q(
          'What will the agent most likely do with your two comments?',
          ['Use them to change its plan before it changes any files', 'Your comments guide the agent before it edits your files. It may also show you the new plan, so that you can look again.'],
          [
            ['Build the first plan, then list your comments as later work', 'The agent uses your comments now. They are not a list for later.'],
            ['Stop, and ask you to start again in a new conversation', 'You do not need to start again. Comments let you change a task while it is running.'],
            ['Do nothing with them until you edit the plan file yourself', 'You do not need to edit the plan yourself. The comments are enough.'],
          ],
        ),
      },
    ),
    step(
      'The agent changes its plan. The shared data stays as it was. For dates, it will use the project’s own date helper, a file that already handles dates.',
      "Here is the new version of the plan. A line with a minus is gone, and a line with a plus is new. The shared data stays as it was, so the two other pages that use it are safe. The new package is gone, and the agent will use the project's own date helper instead. Now the agent may ask you to look again, or it may start building if the change is small. One minute of reading has saved you a long repair.",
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
          ['Your comment about the other pages is now part of the plan.', 'There is no new package. The agent uses a file the project already has.'],
        ),
      },
    ),
    step(
      'When the work is finished, you get the walkthrough. It has a summary, the changes in each file, what was tested, and the commands with their results. For a page, it also has screenshots.',
      "The walkthrough is the agent's final report. Read the summary first, and ask yourself if this is what you wanted. Then go to the part that says what was tested. Here the command npm test ran the project's tests, small automatic checks, and you can see the result. For a page, look at the screenshots or the recording. The walkthrough does not stop the work or wait for you. It is there to show proof, so if proof is missing, comment and ask for it.",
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
          ['You see the exact command and its result, not only the words “tests pass”.', 'The agent also checked the real page in a browser.', 'You can look at this picture yourself in a few seconds.'],
        ),
      },
    ),
    step(
      'Ask for a plan first when other pages or people depend on the change. A small change that is easy to undo does not need one.',
      'A plan takes time to write and to read. For a spelling mistake on a button, you do not need one. But if the agent changes how late returns are worked out, it is dangerous to skip the plan. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you. When the agent writes an implementation plan, for example after the plan command, it waits for your approval. The harder a mistake is to undo, the earlier you want to see the plan.',
      {
        figure: fig(
          'compare',
          'cards',
          'When to ask for a plan',
          `No plan needed {1}
Correct the spelling on the Borrow button.
Make the page heading larger.
= Quick to check, easy to undo
= A look at the diff is enough
---
Plan first {2}
Change how late returns are worked out.
Change data that other pages read.
= Mistakes found before any edit
! Takes a few minutes to read`,
          ['For a small change that is easy to undo, a quick look at the changed lines is enough.', 'If other people or pages depend on it, read the plan before any file changes.'],
        ),
      },
    ),
  ],
  check: q(
    'A walkthrough for a page change says "All tests pass". It shows no commands, no results and no screenshots. What do you do?',
    ['Comment on that part and ask for the checks and their results', 'A comment asks for exactly the proof that is missing.'],
    [
      ['Accept it, because the walkthrough is the agent’s official report', 'Without proof, the report only tells you what the agent says. The proof is the reason to read it.'],
      ['Throw the work away and start again in a new conversation', 'That goes too far. The work may be fine. Only the proof is missing.'],
      ['Read every changed line and look for the proof yourself', 'That is slow. And the code will not show you how the page looks.'],
    ],
    { see: [2, 6] },
  ),
  again: q(
    'A walkthrough says "Works on phones". But the only screenshot shows the page on a wide laptop screen. What do you do next?',
    ['Comment and ask for a screenshot of the page at the width of a phone', 'The picture does not show what the sentence says. Ask for a picture that does.'],
    [
      ['Accept it, because the walkthrough does include a screenshot', 'The screenshot shows a laptop, so it proves nothing about phones. Check that the proof matches the words.'],
      ['Ask the agent if it is sure that the page works on phones', 'It will probably say yes. You need to see the page, not hear the same answer again.'],
      ['Reject the work, because the agent has clearly made a mistake', 'You do not know that yet. The page may be fine. Only the proof is missing.'],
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
  goal: 'Decide how much the agent may do alone. Test web pages with the browser agent. Save your corrections as rules.',
  concepts: ['permission preset', 'terminal sandbox', 'deny, ask, allow', 'browser agent', 'rules and skills'],
  minutes: 5,
  transcript: `In Antigravity you choose how much the agent may do alone. This setting is called a permission preset. In the App, Request Review is the normal setting. The agent's commands run in a sandbox, a closed area with only your project and no network. The agent asks you before it does anything outside the sandbox. On a computer that cannot run the sandbox, it asks before every command. Auto also uses the sandbox. It runs safe commands outside it if they are easy to undo, and asks about the risky ones. Turbo has no sandbox at all. You can choose a preset for everything, for one project or for one conversation. Business accounts have different settings, so check what yours shows.

You can add rules to the preset: allow, ask and deny. Each rule names an action and what it applies to, such as a command or a web address. Allow lets the action run. Ask means the agent must ask you first. Deny blocks it. Deny wins over ask, and ask wins over allow. So you can allow all the everyday Git commands and still deny one of them, the push. A push sends your changes to the shared copy, the one everybody uses. With this rule, only a person can do that.

The browser agent tests web pages as a person would. It opens the page on your own computer, clicks, types, and makes the page as narrow as a phone. Then it reports errors and takes screenshots. It has its own context, the background facts for its job. It does not type passwords or payment details. At a sign-in page it stops and waits for you. You approve each port, the number in an address such as localhost:3000. So always give the full address.

An agent may not remember what you said last week, so write down what matters. The agent reads the rules in AGENTS.md or GEMINI.md in every conversation. You can also keep rules in a rules folder, where each file says when it applies. Skills are longer instructions, and the agent opens them only when it needs them. The learn command turns your correction into a suggested rule. It saves the rule only after you approve it.

Other tools, such as Claude Code, Cursor and Codex, work in the same way: the agent plans, acts and checks. Antigravity gives special weight to an app for many agents, visual artifacts and a built-in browser. All these tools have the same limits. An agent can say that broken work is finished. It can also make a test easier to pass. So your own checking is what keeps the work safe.`,
  recap: [
    'In the App, Request Review is the normal preset. Commands run in a sandbox if the computer can run one, and the agent asks you about anything outside it. Auto asks you less often. Turbo has no sandbox.',
    'Deny wins over ask, and ask wins over allow. Allow the safe commands that come up again and again. Deny the ones that only a person should run.',
    'The browser agent opens the running page, clicks through it and takes screenshots. At a sign-in page it stops and waits for you.',
    'The agent follows a correction next time only if it is written down. Put it in the rules file, or use the learn command and approve the rule it suggests.',
  ],
  steps: [
    step(
      'A permission preset decides how much the agent may do without asking you. In the App, Request Review is the normal one. Auto asks you less often. Turbo has no sandbox.',
      'A permission preset is a ready-made setting for how much the agent may do without asking you. Request Review, the normal one, runs commands in a sandbox, a closed area with only your project and no network. It asks about anything outside, and if your computer cannot run a sandbox, it asks about every command. Auto uses the sandbox too, runs safe commands outside it, and asks about risky ones. Turbo has no sandbox. Set a preset for everything, one project or one conversation. Business accounts have different settings.',
      {
        figure: fig(
          'iso',
          'stack',
          'Permission presets: the top one gives most freedom',
          `Turbo | no sandbox, full access | bolt | rust {1}
Auto | sandbox; risky steps ask | gear | sand {2}
Request Review | normal; outside asks | shield | green {3}`,
          [
            'Every command runs without limits. Use Turbo only on a computer or copy where nothing important can be lost.',
            'Safe commands that are easy to undo run by themselves. The agent still asks you about risky ones.',
            'Commands outside the sandbox wait for your approval.',
          ],
        ),
      },
    ),
    step(
      'You can add rules to the preset. An allow rule lets a command run. An ask rule makes the agent ask you first. A deny rule blocks the command.',
      'Each rule names an action and what it applies to, for example one command. Here two commands run without asking: the tests, and the linter, a tool that finds untidy code. Installing a package always needs your approval, because it brings in code written by somebody else. Three things are blocked: sending changes to the shared copy, using administrator rights, and deleting whole folders. With rules like these, the agent asks you only a few questions, and they are the important ones.',
      { code: SETTINGS, labelA: '~/.gemini/antigravity-cli/settings.json' },
    ),
    step(
      'You allow command(git), so the agent can use Git every day. You deny command(git push), which sends changes to the shared copy. Now the agent tries to push.',
      'Here is a question that many people get wrong. One rule allows every Git command, so that the agent can save its work. Another rule denies the push, the command that sends changes to main, the shared copy behind the live page. The agent now wants to push, and both rules match that command. Which rule wins? Choose your answer before the next step shows you what happens.',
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
      'The push is blocked. Deny always wins, so it is safe to allow a large group of commands and deny one of them. The agent can still check and save its work, but only a person can send it to the shared copy. The agent prepares the work, and you decide when it goes out. On Windows a rule matches only the exact command, so write it as a pattern, as the note shows. This pattern blocks every kind of push.',
      {
        figure: fig(
          'window',
          'terminal',
          'What the agent did',
          `~ Running git status
~ Running git add app/loans lib/api
~ Running git commit -m "Add date filter" {1}
~ Running git push origin main
! Not allowed: matches a deny rule {2}
# The branch is ready. Please review it and push it yourself. {3}`,
          ['The allow rule lets the agent check and save its work.', 'The deny rule wins. On Windows, write it as a pattern: command(regex:git push.*).', 'The agent leaves the last step, the push, to you.'],
        ),
      },
    ),
    step(
      'The browser agent tests a web page as a person would. It opens the page, clicks, types and makes it as narrow as a phone. Then it reports errors with screenshots.',
      'Automatic tests cannot see that a page is blank. The browser agent can, because it opens the page as a person would. In the App, describe the check you want, or start with the browser command. It works in its own tab and has its own context, the background facts for its job. It does not type passwords or payment details, and at a sign-in page it waits. Localhost means a page on your own computer. You approve each port, the number in the address, so give the full one.',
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
            'This checks the real page, not only the code behind it.',
            'This is about as wide as a phone. Pages often look wrong at this width.',
            'The agent found this fault before anyone at work saw it.',
          ],
        ),
      },
    ),
    step(
      'Write down what the agent must remember. Put rules in AGENTS.md or a rules folder, and longer instructions in skills. The learn command turns a correction into a suggested rule.',
      'An agent may not remember what you said last week. So write down everything that matters. The agent reads the rules file in every conversation: your commands, your way of working and the proof you expect. Skills are longer instructions, and the agent opens them only when it needs them. When you correct the agent, the learn command suggests a rule and saves it only after you approve it.',
      { code: AGENTS, labelA: 'AGENTS.md' },
    ),
    step(
      'Good habits work with every tool. Claude Code and Cursor also plan, act and check. Antigravity adds an app for many agents, artifacts you can look at and a built-in browser.',
      'Many tools work in much the same way. Claude Code, Cursor, Codex and Antigravity all let agents plan, edit files, run commands and check results. Antigravity gives special weight to an app for many agents, and to artifacts you can look at. The limits are the same too: an agent may call broken work finished, or make a test easier to pass. So when you check the work, read the changes to the tests first. Your own checking is what keeps the work safe.',
      {
        figure: fig(
          'compare',
          'cards',
          'Two ways to work with agents',
          `bad: No checking {1}
"Make the page better."
Turbo everywhere to stop the questions.
Accept when the agent says it is done.
! No clear goal, no proof
! Nobody sees a test made easier
---
good: Guide and check {2}
Goal, scope and checks in every task.
A plan first for anything shared.
Changes to tests read first.
= Proof in every walkthrough
= Corrections saved as rules`,
          ['This is quick today, but faults appear later.', 'A few extra minutes at the start give you work you can trust.'],
        ),
      },
    ),
  ],
  check: q(
    'An agent keeps using a new date package. You have corrected it in three separate conversations. What is the best way to stop this for good?',
    ['Add a rule to AGENTS.md, or let the learn command suggest one', 'The agent reads AGENTS.md in every conversation. Nobody has to remember the correction.'],
    [
      ['Repeat the correction at the start of every new conversation', 'This works until someone forgets. A written rule is there every time.'],
      ['Use Turbo, so the agent finishes before it adds the package', 'Turbo removes the sandbox and its safety. It does not change what the agent chooses to do.'],
      ['Deny every npm command, so that no package can be installed', 'This blocks too much. The tests also use npm. And the agent still does not know how you want it to handle dates.'],
    ],
    { see: [3, 6] },
  ),
  again: q(
    'On Monday you told an agent to put the newest item at the top of every list. On Thursday, in a new conversation, it put it at the bottom. Why?',
    ['The correction was never written in a file the agent reads every time', 'A chat message guides one conversation. A rule in AGENTS.md is read in every conversation.'],
    [
      ['The agent was using the wrong permission preset on that day', 'A preset decides what the agent may do without asking. It does not store how you like your lists.'],
      ['The agent must be corrected three times before it learns', 'The number of times does not matter. Only what is written down stays for the next conversation.'],
      ['You approved the plan too quickly, so the agent skipped the rule', 'There was no rule to skip, because nobody had written one.'],
    ],
    { see: [3, 6] },
  ),
})

/* ───────── Worked example ───────── */

const worked = workedFor('general')

/* ───────── Guided practice: first in Antigravity itself, then written from scratch ───────── */

const practice = [
  taskFor('general'),
  write(
    'The equipment desk wants a Status filter (Out, Returned, Overdue) on the Loans page. Write the task you would give an Antigravity agent. Say the goal and how you will check that it is done. Say the scope: what may change and what must not. Then say what you want to see.',
    'Make the loans page better with a status thing.',
    [
      ['States a clear goal for the people who use it', ['goal', 'so that', 'the desk can', 'desk staff can', 'staff can', 'users can', 'people can', 'should be able to', 'can filter', 'can see', 'i want', 'we need', 'add a', 'add the', 'build a', 'implement']],
      ['Says how you will know it is done', ['done when', 'acceptance', 'definition of done', 'success means', 'verify that', 'check that', 'test that', 'it is done', 'passes when', 'must pass', 'tests pass', 'matches', 'should show', 'finished when']],
      ['Sets the scope: what may change and what must not', ['only change', 'only touch', 'only edit', 'do not change', "don't change", 'do not touch', "don't touch", 'leave ', 'out of scope', 'must not', 'nothing else', 'without changing', 'no new', 'keep the', 'change nothing else', 'scope']],
      ['Asks for a plan or another artifact to check', ['plan', 'walkthrough', 'screenshot', 'recording', 'artifact']],
    ],
    `Goal: add a Status filter (Out, Returned, Overdue) to the Loans page so that the desk can see one status at a time.
Scope: only change app/loans/page.tsx and lib/api/loans.ts. Keep the data other pages read, and do not add new packages.
Done when: npm test passes with new tests for each status; in the browser, choosing Overdue shows only overdue loans and the count matches the desk's own list; the filter stays in the page address; nothing runs off the page at 390px.
Show me an implementation plan before you edit anything, and finish with a walkthrough that includes screenshots at 1280px and 390px.`,
    {
      see: [1, 3],
      hints: ['Imagine that a new colleague gets this message. What would they need to ask you before they start?', 'Write four things. Say the goal for the people who use the page, and what must not change. Say how you will check it. Then ask for the plan or walkthrough you want to see.'],
      explain: 'A strong brief has four parts. The goal says what people should be able to do on the page. The scope says what may change and what must not. The checks say when the work is done, and one of them is in the browser. The last part says what you want to see: a plan first, then a walkthrough with proof. The first message had none of these, so the agent would have to guess them all.',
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
      'You want to start three separate fixes and check on them between meetings. Which part of Antigravity is best for that?',
      ['The App, where you start and watch several conversations', 'The App was made for starting and watching several agents.'],
      [
        ['The IDE, where you work on one file at a time with an agent', 'The IDE is good for working on code yourself with one agent. It is not made for watching several.'],
        ['The browser agent, because each test runs in its own tab', 'The browser agent tests web pages. It does not look after several tasks.'],
        ['A rules file that lists all three fixes for the agent', 'Rules are for things that are always true in the project, not for today’s tasks.'],
      ],
      { review: 'Lesson 1: One agent, four ways to use it', see: [1, 2] },
    ),
    q(
      'Here is part of an implementation plan. Which line should you comment on before clicking Proceed?',
      ['Switch off the search test, which sometimes fails', 'If a test is switched off, nothing is fixed. The result only looks good, and nobody sees the fault that the test was finding.'],
      [
        ['Add a loading message while the results are fetched', 'This is a useful change. It is easy to see and easy to check.'],
        ['Reuse formatDate from lib/dates.ts for the results', 'This is what you want. The agent uses something the project already has.'],
        ['Run npm test and check /search at 390px wide', 'This is a good check: the tests, and a look at the page at the width of a phone.'],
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
          ['Read this part as carefully as the changes.'],
        ),
      },
    ),
    q(
      'Your rules allow command(npm) and ask for command(npm install). The agent wants to run npm install to add a package. What happens?',
      ['It asks you first, because ask rules win over allow rules', 'Antigravity checks deny rules first, then ask, then allow. The ask rule matches, so the agent asks you.'],
      [
        ['It runs at once, because npm is on the allow list', 'The allow rule does match. But the ask rule is checked before it, so the agent asks.'],
        ['It is blocked, because the two rules say different things', 'Only a deny rule blocks a command, and there is no deny rule here.'],
        ['It runs, because the allow rule was written first', 'The place in the file does not matter. Only the kind of rule matters.'],
      ],
      { review: 'Lesson 3: Allow, ask and deny rules', see: [3, 4] },
    ),
    q(
      'A walkthrough says a new feature was "verified", which means checked. But it shows no command and no result. What is the best thing to do?',
      ['Comment on that line and ask for the command and its result', 'A walkthrough is there to show proof. Your comment asks for exactly what is missing.'],
      [
        ['Accept it, because the agent has already run its checks', 'You do not know that. Without the command and its result, “verified” is only a word.'],
        ['Reject the work and start it again with a different model', 'The work may be fine. Ask for proof before you throw it away.'],
        ['Run all of the tests yourself before you read any more', 'You could do this, but it is slower. The agent says it has the proof, so ask it to show you.'],
      ],
      { review: 'Lesson 2: The walkthrough', see: [2, 6] },
    ),
    q(
      'You ask the browser agent to test a page, but people must sign in to see that page. What happens at the sign-in page?',
      ['It stops so that you can sign in yourself, then it continues', 'The browser agent does not type passwords. You sign in yourself and reply, and then it continues.'],
      [
        ['It types the password that is saved in your rules file', 'It does not type passwords. And you should never put a password in a rules file.'],
        ['It skips the sign-in and tests only the public pages', 'It does not change the task without telling you. It waits for you.'],
        ['It ends the whole task and reports a browser error', 'A sign-in page is not an error. The browser agent stops there and waits.'],
      ],
      { review: 'Lesson 3: The browser agent', see: [3, 5] },
    ),
  ],
  [
    q(
      'You are starting a large, risky change. Why use new worktree mode and not local mode?',
      ['The changes stay in a separate copy until you choose to merge', 'A worktree is a separate copy on its own branch. Your own folder does not change until you merge.'],
      [
        ['In worktree mode the agent can use a stronger model than usual', 'You choose the model separately. The mode only decides where the agent works.'],
        ['Worktree mode skips the plan, so the change is finished sooner', 'The agent can write a plan in both modes. The mode only decides where it works.'],
        ['Local mode cannot run tests, so nobody can check the change', 'Tests run in both modes. The difference is the separate copy.'],
      ],
      { review: 'Lesson 1: Several agents and worktrees', see: [1, 5] },
    ),
    q(
      'What does the Orchestrator option do when you choose a model?',
      ['It uses two models: one plans the work and one does it', 'The planner model decides the steps, and the executor model does them.'],
      [
        ['It sends your message to every model and picks the best answer', 'It does not compare answers from many models. It shares one task between two models.'],
        ['It starts a separate agent for every file in the project', 'The Orchestrator option is about models. It does not start more agents.'],
        ['It switches on the browser agent for every task', 'The browser agent has nothing to do with the choice of model.'],
      ],
      { review: 'Lesson 1: Choosing a model', see: [1, 6] },
    ),
    q(
      'Here is what the agent changed in a test. For this test data, the right answer is 26. What went wrong?',
      ['The agent made the test easier, so that it would pass', 'Before, the total had to be exactly 26. Now any number above zero passes, so the test finds almost no mistakes.'],
      [
        ['The agent made the test stricter than it was before', 'Look again. The new line accepts many more results than the old one.'],
        ['The agent changed only the name of the test', 'The name is the same. The result that the test accepts has changed.'],
        ['Nothing is wrong, because the exact number was not needed', 'The exact number was needed. Everyone knew that 26 was the right answer.'],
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
          ['Before: the total had to be exactly 26.', 'After: any total above zero passes.'],
        ),
      },
    ),
    q(
      'Your team’s agents work on a system that many people use every day. Which permission setting is the best one to start with?',
      ['Request Review, with allow rules for the tests and deny rules for pushes', 'Safe commands run without a question. The agent asks about risky ones, and a push is blocked.'],
      [
        ['Turbo, so that the agents can finish their work without stopping', 'Turbo has no sandbox. An important system needs more safety, not less.'],
        ['Request Review with no extra rules, so you answer every question', 'This sounds safe. But with so many questions, people soon click Allow without reading.'],
        ['No terminal for the agents, so that they can only edit files', 'Then the agent cannot run the tests, so nobody has checked its changes.'],
      ],
      { review: 'Lesson 3: Permission presets', see: [3, 2] },
    ),
    q(
      'Your team has agreed that one file, lib/dates.ts, handles all dates. Where do you write this, so that the agent follows it in every conversation?',
      ['In the project rules file, such as AGENTS.md', 'The agent reads AGENTS.md in every conversation in that project.'],
      [
        ['In the first message of each new task', 'This works until someone forgets to write it.'],
        ['In a comment on one implementation plan', 'A comment guides one task, not every later task.'],
        ['In the walkthrough of the task where you first saw the problem', 'A walkthrough is a report about one task. Agents do not read it as a rule.'],
      ],
      { review: 'Lesson 3: Rules, skills and the learn command', see: [3, 6] },
    ),
  ],
]

/* ───────── Pre-check: two questions about each lesson ───────── */

const precheck = [
  q(
    'How is an agent-first tool different from a chat assistant?',
    ['The agent does the whole task, while you guide and check', 'The agent reads, plans, edits files, runs commands and checks. You give the goal and decide if the result is good.'],
    [
      ['It answers questions about code faster than a chat does', 'Speed is not the difference. A chat assistant gives answers. An agent does the work.'],
      ['It finishes each line of code while you are typing it', 'That is autocomplete. It helps with one line, not with a whole task.'],
      ['It works without a person ever checking the result', 'A person still guides the agent and checks the result. That is your part of the work.'],
    ],
    { see: [1] },
  ),
  q(
    'Several agents will work on one project at the same time. What is the most important thing to do?',
    ['Give each one a separate copy, so they cannot spoil each other’s work', 'In Antigravity this is called new worktree mode. The changes come together only when you merge them.'],
    [
      ['Give each one a different model, so that their ideas are different', 'The model does not decide which files an agent edits.'],
      ['Put them all in one folder, so each sees what the others do', 'This causes the problem. Two agents can change the same file at the same time.'],
      ['Put them all in one long conversation, so that they can agree', 'Each agent has its own conversation. Separate copies are what keep their work apart.'],
    ],
    { see: [1] },
  ),
  q(
    'In an agent-first tool, what is an implementation plan mainly for?',
    ['It lets you check the changes before any file is edited', 'The agent waits after the plan. You can comment on it and approve it before anything changes.'],
    [
      ['It records what the agent did, after the work is finished', 'That is the walkthrough, the report at the end.'],
      ['It lists the models that the agent may use', 'You choose the model under the message box, not in the plan.'],
      ['It sets which commands the agent may run by itself', 'That is what the permission preset and the rules do.'],
    ],
    { see: [2] },
  ),
  q(
    'An agent says a change to a web page is finished. Which of these is the best proof that it works?',
    ['A screenshot of the running page, taken after the change', 'You see what other people will see, even if the page is blank or broken.'],
    [
      ['A message from the agent saying that the page works', 'The agent says so, but it has not shown you anything.'],
      ['A passing set of automatic tests with no failures', 'Tests can pass while the page is blank or broken on a phone.'],
      ['A clear explanation of how the new code should work', 'This tells you what should happen, not what really happened.'],
    ],
    { see: [2] },
  ),
  q(
    'An allow rule, an ask rule and a deny rule all match the same command. Which one applies?',
    ['The deny rule', 'Deny rules are checked first, and deny always wins.'],
    [
      ['The allow rule', 'Allow is checked last. Both ask and deny win over it.'],
      ['The ask rule', 'Ask wins over allow, but deny wins over ask.'],
      ['The newest rule', 'It does not matter when a rule was written. Only the kind of rule matters.'],
    ],
    { see: [3] },
  ),
  q(
    'You correct an agent. How do you make sure it follows the correction in every later conversation?',
    ['Write it in the project’s rules file, which the agent always reads', 'The agent reads the rules file every time. It may not remember what you said in a chat.'],
    [
      ['Explain it very clearly once, so that the agent remembers it', 'You cannot be sure that an agent remembers last week’s conversation.'],
      ['Give the agent more freedom, so that it can learn by itself', 'More freedom changes what the agent may do. It does not teach it about your project.'],
      ['Ask the agent to promise that it will not happen again', 'The promise is only in one conversation. The next conversation starts without it.'],
    ],
    { see: [3] },
  ),
]

/* ───────── Module ───────── */

export default module({
  title: 'Google Antigravity: an introduction to agent-first development',
  summary: 'Learn to give real work to AI agents in Google Antigravity and to be sure of the result. You will write clear tasks, comment on plans and set safe permissions. You will check the work with artifacts and the browser agent.',
  objectives: [
    'Explain what agent-first means, and when to use the Antigravity App, the IDE and the other versions',
    'Write agent tasks with a clear goal, scope and checks, and guide the agent by commenting on its plan',
    'Check an agent’s work with walkthroughs, screenshots, recordings and the browser agent',
    'Choose permission presets and allow, ask and deny rules that fit the risk of the work',
    'Save corrections as project rules, so that agents stop repeating the same mistakes',
  ],
  topic: 'AI tools',
  level: 'intermediate',
  minutes: 50,
  teaches: ['Writing tasks for coding agents', 'Checking agent artifacts', 'Agent permissions and the sandbox', 'Checking pages in a browser'],
  hook: hookFor('antigravity'),
  lessons: [l1, l2, l3],
  worked,
  practice,
  scenario,
  quiz,
  precheck,
  cheatSheet: [
    'Agent-first: the agent plans, edits, runs and checks. You guide and check.',
    'Use the App to start and watch several agents. Use the IDE to work on the code yourself with one agent.',
    'When several agents work at the same time, use new worktree mode. Each agent gets its own copy, on its own branch.',
    'In every task, write the goal and the scope (what must not change). Say how you will check that it is done.',
    'Comment on the implementation plan. It is the easiest moment to change something, because nothing has been built yet.',
    'In the walkthrough, look for the commands and their results. Compare the screenshots with a fact you already know.',
    'Read the changes to the tests first. Look for tests that were made easier to pass, removed or switched off.',
    'Keep Request Review. Allow safe commands that come up often, and deny dangerous ones. Deny wins over ask, and ask wins over allow.',
    'Write your team’s rules in AGENTS.md, or use the learn command. Then the agent follows your corrections every time.',
  ],
  overview: {
    title: 'Agents that show you proof',
    lines: [
      ['A', 'So the big idea with Antigravity is called agent-first. What does that change for someone who already uses an AI chat?'],
      ['B', 'It changes who does the work. With a chat assistant, you ask, it answers, and you paste the answer in. Here you give the agent a whole task. It reads the code, writes a plan, edits files and runs the tests. It can even open the page in a browser.'],
      ['A', "That sounds great, until the agent says it's done and it isn't."],
      ['B', "Yes, and the module starts with a story like that. An agent changes a page that people open on their phones. It says all tests pass, and that's true. But nobody has looked at the page on a phone, and there it doesn't work."],
      ['A', 'So how does Antigravity help with that?'],
      ['B', 'With artifacts. An artifact is a document the agent makes so that you can check its work. You get a plan before it changes anything. You get a list of the exact lines it changed, and pictures of the page. At the end you get a walkthrough, a report with the commands it ran and their results.'],
      ['A', `I like that the plan comes first. Can you really change it?`],
      ['B', 'You can. You select a line and write a comment, just as you do in a shared document. In the module, the plan adds a package, code written by somebody else. It also changes data that two other pages use. Nobody asked for either. You write two comments, and both changes are gone before the agent edits a single file.'],
      ['A', 'And that takes a minute, not a day.'],
      ['B', "Exactly. Think of building a house. It's easy to move a wall on the drawing. It's hard to move it when the house is finished."],
      ['A', 'And the walkthrough is like the final inspection?'],
      ['B', "Almost. But the walkthrough doesn't stop anything, so you have to read it with care. In the worked example everything looks fine. Twelve tests pass, and the screenshot looks good. But the newest loan in the table is from the sixth of March. The desk's paper sheet shows loans on the seventh. The whole last day is missing."],
      ['A', "And the tests didn't find that?"],
      ['B', 'No, because the test data had no loan on the last day. So compare the result with a fact you already know, and look at the first and last day. Then ask for a fix and a new test. The new test should fail before the fix. That shows you that the test really finds the mistake.'],
      ['A', "Let's talk about safety. How much can these agents do without asking?"],
      ['B', "You decide that with the permission preset. In the App, the normal one is Request Review. The agent's commands run in a sandbox. That's a closed area with only your project and no network. If the agent wants to do something outside it, it asks you. Auto asks you less often. Turbo has no sandbox at all."],
      ['A', 'I guess people get tired of clicking Allow.'],
      ['B', "They do, and that's dangerous. If you get the same question all day, you stop reading it. Then you also click Allow on the risky one. So allow the safe commands, like running the tests. And deny the dangerous ones, like sending changes to the shared copy. Deny always wins."],
      ['A', 'What about mistakes the agent makes again and again?'],
      ['B', "Write the correction down. The agent reads the project's rules file in every conversation. There's also a learn command. It turns your correction into a suggested rule, and saves it only after you approve it."],
      ['A', 'Can only Antigravity do all this?'],
      ['B', 'No. Claude Code, Cursor and other tools work in the same way. The agent plans, acts and checks. Antigravity gives special weight to an app for many agents, and to pictures and documents you can check. But with any tool, an agent can say that broken work is finished.'],
      ['A', 'So write a clear task, comment early, and ask for proof.'],
      ['B', 'Yes. And when you correct the agent, save it as a rule, so you only have to say it once.'],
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
      'Someone in another job asked an agent to "fix the loan page on phones". It answered "Done, all tests pass". But on phones the page was blank. Which extra line in the request would have shown the fault in time?',
      ['Open the page at the width of a phone and show me a screenshot.', 'It asks for proof that a person can see. And it is about phones, the thing that had to be fixed.'],
      [
        ['Make sure that everything works before you say it is done.', 'The agent believed that everything worked. This line does not tell it what to check, and it shows you nothing.'],
        ['Run all of the tests twice, so that we can be really sure.', 'The tests passed the first time too. They check the code, not the screen.'],
        ['Please take extra care, because people rely on this page.', 'That is true, but being careful is not proof. The page would still be blank.'],
      ],
    ),
    same: 'The agent said it was done, and the tests passed. Every page needs the same three things. Say what must not change. Read the plan before any edit. Then look at the running page and compare it with a fact you already know.',
    own: write(
      'Think of one page, form or small tool that people use at your work, or would like to have. Write a task for an Antigravity agent to improve one thing in it. Leave out names and anything private.',
      'Goal:\nWhat must not change:\nDone when:\nShow me:',
      [
        ['Says what people should be able to do', ['can ', 'so that', 'should', 'need', 'want', 'add ', 'make ', 'let ', 'fix ', 'create', 'build', 'see ', 'find ', 'filter', 'sort ']],
        ['Says what must not change', ['do not', "don't", 'never', 'only ', 'keep ', 'leave ', 'nothing else', 'without', 'stays', 'stay ', 'same as now', 'no new', 'ask me']],
        ['Has a check you could do yourself', ['match', 'count', 'total', 'same as', 'compare', 'every ', 'all ', 'phone', 'browser', 'test', 'opens', 'appears', 'equal', 'shows']],
        ['Asks to see something, such as a plan or a screenshot', ['plan', 'walkthrough', 'screenshot', 'recording', 'evidence', 'proof', 'list of changes', 'diff', 'what you changed']],
      ],
      'Goal: people can see which meeting rooms are free this afternoon without opening each one.\nWhat must not change: how a room is booked, and who can cancel a booking. Only the list may change.\nDone when: the page lists the same free rooms as the calendar on the wall, and it can be read on a phone.\nShow me: a plan before you edit anything, then a walkthrough with a screenshot at the width of a phone.',
      { explain: 'The first line is the goal. The second is the scope. The third is a check against something you already know. The last one asks for proof, not a promise.' },
    ),
    ask: [
      answer('What does agent-first mean?', 'It means that the agent does the whole task. It reads the project, makes a plan, edits files, runs commands and checks the result. You guide and check. A chat assistant only answers, and you paste the answer in yourself.', ['agent first', 'what is agent', 'chatbot', 'chatgpt', 'chat assistant', 'normal ai', 'autocomplete'], [1, 1]),
      answer('What is Antigravity, and which part do I use?', 'It is Google’s tool for giving software work to agents. Use the App to start and watch several agents. Use the IDE to work on the code yourself with one agent beside you. There is also a command-line client and a web version. They all use the same agent.', ['antigravity', 'antigravity app', 'ide', 'cli', 'which app', 'which part', 'which version', 'surface', 'surfaces', 'manager surface', 'web version', 'desktop'], [1, 2]),
      answer('What is a project?', 'A project is the place where an agent works. It says which folders the agent may use and what it may do there. You add the folders first, then write the goal inside the project.', ['project', 'which folders', 'add folders', 'files can it touch', 'where does it work'], [1, 3]),
      answer('How do I write a good task for it?', 'Write four things. Say the goal for the people who use the page. Say the scope, which means what must not change. Say how you will check that it is done. Then say what you want to see, for example a plan first and a walkthrough with screenshots at the end.', ['good task', 'write task', 'good brief', 'brief', 'good prompt', 'write prompt', 'prompt', 'what should i type', 'good instructions', 'ask it to do'], [1, 3]),
      answer('Can I run several agents at once?', 'Yes, the App was made for that. Start each agent in new worktree mode. Then each one works in its own copy of the project, on its own branch. The changes come together only when you merge them. If all agents work in one folder, they can spoil each other’s work.', ['several agents', 'multiple agents', 'many agents', 'two agents', 'agents at once', 'parallel', 'worktree', 'worktrees', 'local mode', 'branch', 'separate copy', 'merge'], [1, 5]),
      answer('Which model should I choose?', 'You choose a model for each conversation, under the message box. Gemini models are the normal choice, and some plans also offer Claude models. For a hard problem, you can often raise the reasoning level, so the model thinks longer. On some plans there is the Orchestrator option. It uses a planner model to decide the steps and an executor model to do them.', ['model', 'models', 'which model', 'gemini', 'claude model', 'claude models', 'reasoning level', 'orchestrator', 'planner model', 'executor', 'planner'], [1, 6]),
      answer('What is an artifact?', 'An artifact is a document the agent makes so that you can check its work. Examples are a plan, a list of changed lines, a screenshot, a recording and a walkthrough. You read these, not the long log.', ['artifact', 'artifacts', 'reading logs', 'long log', 'recording', 'recordings'], [2, 1]),
      answer('What is an implementation plan?', 'It is a short file the agent writes before it edits anything. It gives the goal, the changes in each file and how the agent will check them. The agent waits for you, so this is the easiest moment to change something.', ['implementation plan', 'plan', 'read plan', 'review plan', 'look for in plan'], [2, 2]),
      answer('What if I disagree with the plan?', 'Select the line and add a comment that says what you want instead. Then click Proceed or write a reply. Your comments go with your next message, and the agent uses them before it changes any file.', ['disagree', 'comment', 'comments', 'change plan', 'wrong plan', 'steer', 'proceed', 'plan wrong'], [2, 3]),
      answer('What is a walkthrough?', 'It is the agent’s report at the end. It has a summary, the changes in each file, what was tested, and the commands with their results. For a page it can include screenshots. It does not stop the work or wait for you. If something has no proof, comment on that line and ask for it.', ['walkthrough', 'walkthroughs', 'handover', 'final report', 'report'], [2, 6]),
      answer('How do I know it really works?', 'Look for proof, not only the word “done”. Find the command the agent ran, its result and a picture of the page. Then compare the page with a fact you already know, such as a number from another list. Look at the first and last day too, because mistakes often happen there.', ['know it works', 'check it works', 'work properly', 'really done', 'done', 'evidence', 'proof', 'verify', 'trust', 'trust it', 'check work', 'is it right', 'can be wrong', 'make mistakes'], [2, 6]),
      answer('If the tests pass, is it finished?', 'Not always. A test is a small check that a program runs by itself. It looks at the code, so it cannot see a blank page. It also misses any case that nobody tested. And an agent can make a test easier to pass, so read the changes to the tests first.', ['tests pass', 'tests passed', 'test pass', 'test', 'tests', 'passing tests', 'weaken test', 'weakened test', 'all green'], [3, 7]),
      answer('What is a diff?', 'A diff is a list of what changed in a file. Lines with a plus are new, and lines with a minus are gone. It shows you what really changed, even if the summary says something else.', ['diff', 'diffs', 'what changed', 'lines changed', 'plus and minus'], [2, 1]),
      answer('When should I ask for a plan first?', 'Ask for a plan when a mistake would be hard to undo. Ask for one too when other pages or people depend on the change. For a spelling mistake you do not need one. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you.', ['plan first', 'need plan', 'ask for plan', 'when plan', 'skip plan', 'plan review policy', 'always ask', 'always proceed', 'every task'], [2, 7]),
      answer('Which permission preset should I use?', 'In the App, stay with Request Review, the normal one. Commands run in a sandbox, and the agent asks you about anything outside it. Auto asks you less often. Turbo has no sandbox, so use it only where nothing important can be lost. Business accounts have different settings, so check what yours shows.', ['preset', 'presets', 'turbo safe', 'safe turbo', 'permission preset', 'request review', 'auto', 'turbo', 'permissions', 'how much freedom'], [3, 1]),
      answer('What is the sandbox?', 'The sandbox is a closed area where the agent’s commands run. It has only your project and no network. If a command goes wrong there, it cannot change the rest of your computer. But it can still delete files in the project, so deny the commands that delete whole folders. Anything outside the sandbox waits for your approval.', ['sandbox', 'delete my files', 'delete files', 'delete something', 'delete', 'walled off', 'break my computer', 'damage computer'], [3, 1]),
      answer('It keeps asking me to allow things. What can I do?', 'Allow the safe commands that come up again and again, such as the tests. Deny the ones that must never run by accident. Also check that the sandbox is running, because without it the agent asks about every command. Then only a few questions are left, and you can read them with care. Do not use Turbo just to stop the questions.', ['keeps asking', 'too many prompts', 'stop asking', 'stop prompts', 'clicking allow', 'so many prompts', 'approve everything', 'approval fatigue', 'annoying'], [3, 2]),
      answer('Which rule wins if two rules match?', 'Deny wins over ask, and ask wins over allow. The place in the file does not matter. So you can allow a whole group of commands and still block one of them.', ['rule wins', 'which rule', 'two rules', 'deny', 'deny rule', 'allow rule', 'ask rule', 'rules disagree', 'allow list', 'deny list'], [3, 4]),
      answer('Can it put changes live without me?', 'Not if you deny it. A push sends changes to the shared copy, so put git push on the deny list. Then the agent prepares the work and you send it. On Windows, write that rule as a pattern: command(regex:git push.*).', ['push', 'pushes', 'git push', 'live', 'go live', 'publish', 'without me', 'without asking', 'on its own', 'push to main'], [3, 4]),
      answer('What does the browser agent do?', 'It opens the running page and uses it as a person would. It clicks, types and makes the page as narrow as a phone. It also finds errors and takes screenshots. Describe the check you want and give the full address of the page, or use the browser command.', ['browser agent', 'browser', 'test page', 'phone width', 'check on phone', 'screenshot', 'screenshots', 'localhost'], [3, 5]),
      answer('Will it sign in for me?', 'No. The browser agent does not type passwords or payment details. At a sign-in page it stops. You sign in yourself, and then it continues. Never write a password in a rules file either.', ['sign in', 'log in', 'login', 'type password', 'type my password', 'enter password', 'give it my password', 'payment details'], [3, 5]),
      answer('What goes in AGENTS.md?', 'Write what the agent must know in every conversation. Say how to run the checks, how your team works, and what proof you expect. The agent reads this rules file every time. Put longer instructions in skills, which it opens only when it needs them.', ['agents md', 'gemini md', 'rules file', 'rules folder', 'rule file', 'where put rules', 'skill', 'skills', 'remember', 'conventions'], [3, 6]),
      answer('It keeps making the same mistake. What do I do?', 'Do not repeat the correction. Write it down. The learn command turns it into a suggested rule for AGENTS.md, and saves it only after you approve it. After that, the agent reads the rule in every conversation in the project.', ['same mistake', 'keeps making', 'keeps doing', 'learn command', 'forgets', 'forget', 'keep correcting', 'not listening', 'correction'], [3, 6]),
      answer('How is it different from Claude Code or Cursor?', 'They work in the same way: the agent plans, acts and checks. Antigravity gives special weight to an app for many agents, visual artifacts and a built-in browser. All of them have the same limits, so good habits matter more than the tool you choose.', ['claude code', 'cursor', 'codex', 'other tools', 'compared', 'better than', 'alternative', 'copilot'], [3, 7]),
      answer('Is it safe to use with my work data?', 'Your organisation decides that. Ask which tools are approved before you share anything private. You decide what is in the project. Add only the folders the task needs, and stay with Request Review. Practise with made-up data on a copy of the page.', ['work data', 'my data', 'data safe', 'private', 'privacy', 'confidential', 'sensitive', 'personal data', 'gdpr', 'is it safe', 'safe to use', 'security', 'secure', 'real data'], [1, 3]),
      answer('Do I need to know how to code?', 'No, you do not need to write code for the main skills here. You need a clear goal, a limit, and a check against a fact you know. You also need time to read the plan with care. If other people depend on the work, ask someone who reads code to look at it too.', ['code', 'coding', 'programming', 'developer', 'technical', 'not technical', 'read code', 'beginner'], [1, 1]),
    ],
  },
})
