import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { taskFor, workedFor } from '../scenes/antigravity.mjs'

/* ───────── Google Antigravity, set in IT and software ─────────
   Laid over ../antigravity.mjs. Same steps, same kinds of task, right answer in the same place.
   Written for people who already build software: a web team at a parcel firm and its returns
   dashboard. The pre-check, quiz, objectives and cheat sheet come from the general version. */

/* ───────── Lesson 1 ───────── */

const l1 = {
  transcript: `At first, AI helped with software in small ways. Autocomplete finished the line of code you were typing. Then came the chat assistant: you asked a question and pasted the answer into your work. An agent does more. You give it a goal. It reads the code, makes a plan, edits files, runs commands and checks the result. This is what agent-first means. The agent does the whole task, while you guide and check.

Google released Antigravity in November 2025. It had two parts. One was a code editor with an agent beside you. The other was the manager surface, a separate screen for starting and watching several agents. That screen is now the Antigravity App. The editor is now the Antigravity IDE, with extensions for other editors. There is also a command-line client and a web version. All of them use the same agent.

You give the agent its work inside a project. The project says which folders the agent may use and what it may do there. Then you write a brief, a short message that explains the job. Say the goal, what must not change and how you will check the result. The agent usually reads first. For bigger changes, it writes a plan and waits for your approval.

If several agents work in one folder, they may change the same file and spoil each other's work. New worktree mode prevents this. It gives each agent its own Git worktree, a second checkout of the repository on its own branch. The work comes back as branches, and you merge them one by one. For one small task, use local mode: the agent works in your own folder.

You also choose an AI model for each conversation. Gemini models are the normal choice, and some plans also offer Claude models from Anthropic. On some plans there is an Orchestrator option. A planner model plans the work, and an executor model does it.`,
  steps: [
    step(
      'Agent-first means that the agent does the whole task. It plans, edits files, runs commands and checks the result. You guide and check.',
      'AI help with code has grown step by step. First it finished the line you were typing. Then it answered questions in a chat, and you pasted the answer into your code. An agent does more: it gets a goal, then reads files, runs tests and can even open a browser. So your job changes from writing every line to setting the goal and checking the result.',
      {
        figure: fig(
          'flow',
          'line',
          'Three ways AI helps you code',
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
      'When Google released Antigravity, it had two parts. One was a code editor with an agent beside you. The other was the manager surface, a separate screen for starting and watching several agents. That screen is now the Antigravity App. The editor is now the Antigravity IDE, with extensions for other editors. There is also a command-line client and a web version.',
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
      'A project tells the agent where it may work: which repositories, which files and which permissions. Then you write a brief, a short message with the goal, the limits and the check for the result. Now look at what the agent does first. It reads the files, then writes a plan and waits for you. This is the easiest moment to change something, because nothing has been built yet.',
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
            'The message uses plain words: the goal, a limit, a check, and a request to see the plan.',
            'The agent reads the code and writes its plan before it edits anything.',
            'Your files do not change until you approve the plan.',
          ],
        ),
      },
    ),
    step(
      'Now imagine three agents working in the same folder at the same time. One fixes the CSS. One renames a module. One upgrades a library.',
      'The App makes it easy to start many agents. Three agents can do three jobs while you sit in a meeting. But what could go wrong if all three work in one folder on your laptop? Choose an answer, and then we will look at it together.',
      {
        predict: q(
          'All three agents work in the same folder. What is the most likely problem?',
          ['They may spoil each other’s work, because they change the same files', 'For example, one agent renames a module while another agent is still editing a file that imports it. Then the second agent’s work can break.'],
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
      'A Git worktree is a second checkout of the same repository, in its own folder and on its own branch. In new worktree mode, the agent works there and not in your main folder. Three agents then give you three branches, and you review them one at a time. For one small task, local mode is fine: the agent works in your own folder.',
      {
        figure: fig(
          'iso',
          'blocks',
          'Three agents, three separate copies',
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
          ['Each agent has its own checkout, so no agent edits the files in your folder.', 'Each agent’s work comes back as a separate branch. You decide what to merge.'],
        ),
      },
    ),
    null,
  ],
  check: q(
    'Two agents will try two different fixes for the same bug. You will keep only the better one. What do you set up?',
    ['Two conversations in new worktree mode, then compare the two branches', 'Each fix is in its own checkout, on its own branch. You can compare them and merge only the better one.'],
    [
      ['Two conversations in local mode, both working in your own folder', 'Both agents would edit the same files. The two fixes would get mixed together.'],
      ['One conversation, where the agent tries one fix and then the other', 'This is possible. But the second fix would be built on top of the first, so you could not compare them fairly.'],
      ['The editor only, because only the editor can run two agents', 'That is not true. The App is the place to run and watch several agents.'],
    ],
  ),
  again: q(
    'You have three separate tickets and three agents: a CSS fix, a module rename and a library upgrade. How do you stop them from spoiling each other’s work?',
    ['One conversation for each ticket in new worktree mode, merged one by one', 'Agents in three checkouts on three branches cannot spoil each other’s files. If there is a conflict, you solve it when you merge, one branch at a time.'],
    [
      ['One conversation for each ticket in local mode, with a note to avoid shared files', 'The rename changes imports in many files. So the agents cannot avoid shared files here.'],
      ['One conversation for each ticket, each with a different model', 'The model does not decide which files an agent edits.'],
      ['One conversation for all three tickets, so that one agent does everything', 'The agents cannot spoil each other’s work this way. But the jobs no longer run at the same time, and one diff mixes three changes.'],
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
  transcript: `An agent can work for twenty minutes and run dozens of commands. Every step goes into a log, a long record that takes too much time to read. So Antigravity gives you artifacts. An artifact is a document the agent makes so that you can check its work. There is a task list, an implementation plan, screenshots, browser recordings and a final report called the walkthrough. There are also code diffs. Google's advice at the launch was to check the work with artifacts, not logs.

The implementation plan comes before any edit. It gives the goal, the changes in each file, and how the agent will check them. Read it as you would read a colleague's suggestion. Is the goal right? Are the changes in the right files? Is there a real check? Look for things you did not ask for. One example is a new package. Another is a change to an API response that other pages also use. A third is a test that is skipped or made easier to pass.

To change the plan, select a line and add a comment. Your comments go with your next message. Then click Proceed or write a reply. The agent uses your comments before it changes any file, and it often writes a new version of the plan. This is the easiest moment to change something, because nothing has been built yet.

When the work is finished, you get the walkthrough. It has a summary, the changes in each file, what was tested, and the exact commands with their results. For a page, it can include screenshots and recordings. The walkthrough does not stop the work or wait for you. It is there to show proof. If something has no proof, comment on that line and ask for it.

Finally, ask for a plan when the risk is high. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you. When the agent writes an implementation plan, for example after the plan command, it waits for your approval. A small change that is easy to undo does not need a plan. A change to shared code, or one that is hard to undo, needs one first.`,
  steps: [
    step(
      'An artifact is a document the agent makes so that you can check its work. Examples are plans, code diffs, screenshots, recordings and walkthroughs. You read these, not the log.',
      "An agent may work for twenty minutes and run dozens of commands. Every step goes into a log, and nobody wants to read all of it. So the agent also makes artifacts, documents you can check: a checklist, a plan, diffs, pictures and a final report. Google's advice at the launch was simple: check the work with artifacts, not logs. Each artifact helps you at a different moment of the job.",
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
            'Pictures of the running page show faults that unit tests cannot see.',
            'The walkthrough is the final report. It shows the commands and their results.',
          ],
        ),
      },
    ),
    step(
      'An implementation plan is a Markdown file. It gives the goal, the changes in each file, and how the agent will check them.',
      "Read the plan as you would read a colleague's design note. Is the goal the same as what you asked for? Is each change in the right file? Is there a real check that you could repeat, and are the old tests still as strict as before? Now look closely at two lines. One changes the shape of a response that other pages also use. The other adds a new package. You did not ask for either of these changes.",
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
            'Two other pages read this response. If its shape changes, those pages could break.',
            'Nobody asked for this dependency. The project already has a helper for dates.',
            'Your comments go to the agent with your next message.',
          ],
        ),
      },
    ),
    null,
    step(
      'The agent changes its plan. The shared data stays as it was. For dates, it will use the project’s own date helper, a file that already handles dates.',
      "Here is the new version of the plan. The response keeps its shape, so the two other pages that read it are safe. The new package is gone, and the agent will use your project's own date helper instead. Now the agent may ask you to look again, or it may start building if the change is small. One minute of reading has saved you a difficult pull request.",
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
          ['Your comment about the other pages is now part of the plan.', 'There is no new dependency. The agent uses code the project already has.'],
        ),
      },
    ),
    step(
      'When the work is finished, you get the walkthrough. It has a summary, the changes in each file, what was tested, and the commands with their results. For a page, it also has screenshots.',
      "The walkthrough is the agent's final report. Read the summary first, and ask yourself if this is what you wanted. Then go to the part that says what was tested: the commands the agent ran and their results. For a page, look at the screenshots or the recording. The walkthrough does not stop the work or wait for you. It is there to show proof, so if proof is missing, comment and ask for it.",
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
          ['You see the exact command and its result, not only the words “tests pass”.', 'The agent also checked the real page in a browser.', 'You can look at this picture yourself in a few seconds.'],
        ),
      },
    ),
    step(
      'Ask for a plan first when the change affects shared code. A small change that is easy to undo does not need one.',
      'A plan takes time to write and to read. For a typo in a button label, you do not need one. But if the agent changes how refunds are calculated, it is dangerous to skip the plan. The Plan Review Policy setting, Always Ask or Always Proceed, decides how often the agent stops for you. When the agent writes an implementation plan, for example after the plan command, it waits for your approval. The harder a mistake is to undo, the earlier you want to see the plan.',
      {
        figure: fig(
          'compare',
          'cards',
          'When to ask for a plan',
          `No plan needed {1}
Fix the typo in the Export button.
Rename a variable in one file.
= Quick to check, easy to undo
= A look at the diff is enough
---
Plan first {2}
Change how refunds are calculated.
Change an API other pages read.
= Mistakes found before any edit
! Takes a few minutes to read`,
          ['For a small change that is easy to undo, a quick look at the diff is enough.', 'If other people or pages depend on it, read the plan before any file changes.'],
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
  ),
  again: q(
    'A walkthrough says "Responsive at 390px". But the only screenshot was taken at 1280px. What do you do next?',
    ['Comment and ask for a screenshot of the page at 390px', 'The picture does not show what the sentence says. Ask for a picture that does.'],
    [
      ['Accept it, because the walkthrough does include a screenshot', 'The screenshot was taken at 1280px, so it proves nothing about 390px. Check that the proof matches the words.'],
      ['Ask the agent if it is sure about the layout', 'It will probably say yes. You need to see the page, not hear the same answer again.'],
      ['Reject the work and start the ticket again from the beginning', 'The layout may be fine. Only the proof is missing.'],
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
  transcript: `In Antigravity you choose how much the agent may do alone. This setting is called a permission preset. In the App, Request Review is the normal setting. The agent's commands run in a sandbox, a closed area with only your project and no network. The agent asks you before it does anything outside the sandbox. On a computer that cannot run the sandbox, it asks before every command. Auto also uses the sandbox. It runs safe commands outside it if they are easy to undo, and asks about the risky ones. Turbo has no sandbox at all. You can choose a preset for everything, for one project or for one conversation. Business accounts have different settings, so check what yours shows.

You can add rules to the preset: allow, ask and deny. Each rule names an action and what it applies to, such as a command or a web address. Allow lets the action run. Ask means the agent must ask you first. Deny blocks it. Deny wins over ask, and ask wins over allow. So you can allow all the everyday Git commands and still deny one of them, the push. With this rule, only a person can push to the shared remote.

The browser agent tests web pages as a person would. It opens your local server, clicks, types, and makes the page as narrow as a phone. Then it reports console errors and takes screenshots. It has its own context, the background facts for its job. It does not type passwords or payment details. At a sign-in page it stops and waits for you. You approve each local server by its port, so always give the full address.

An agent may not remember what you said last week, so write down what matters. The agent reads the rules in AGENTS.md or GEMINI.md in every conversation. You can also keep rules in a rules folder, where each file says when it applies. Skills are longer instructions, and the agent opens them only when it needs them. The learn command turns your correction into a suggested rule. It saves the rule only after you approve it.

Other tools, such as Claude Code, Cursor and Codex, work in the same way: the agent plans, acts and checks. Antigravity gives special weight to an app for many agents, visual artifacts and a built-in browser. All these tools have the same limits. An agent can say that broken work is finished. It can also make a test easier to pass. So your own checking is what keeps the work safe.`,
  steps: [
    null,
    step(
      'You can add rules to the preset. An allow rule lets a command run. An ask rule makes the agent ask you first. A deny rule blocks the command.',
      'Each rule names an action and what it applies to, such as a command or a web domain. Here, the tests and linter run freely, npm install always asks, and git push, sudo and rm -rf are blocked. With rules like these, the agent asks you only a few questions, and they are the important ones. Write the rules once for each project, and review them as you review code.',
      { code: SETTINGS, labelA: '~/.gemini/antigravity-cli/settings.json' },
    ),
    step(
      'You allow command(git), so the agent can use Git every day. You deny command(git push). Now the agent tries to push to main.',
      'Here is a question that many people get wrong. One rule allows every Git command, so that the agent can save its work. Another rule denies the push. The agent now wants to push, and both rules match that command. Which rule wins? Choose your answer before the next step shows you what happens.',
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
      'The push is blocked. Deny always wins, so it is safe to allow a large group of commands and deny one of them. The agent can still run status, diff and commit, but only a person can push to the shared remote. The agent prepares the branch, and you decide when it leaves your machine. On Windows a rule matches only the exact command, so write a regular expression, as in the second note. It blocks every kind of push.',
      {
        figure: fig(
          'window',
          'terminal',
          'What the agent did',
          `~ Running git status
~ Running git add app/returns lib/api
~ Running git commit -m "Add date range filter" {1}
~ Running git push origin main
! Not allowed: matches a deny rule {2}
# The branch is ready. Please review it and push it yourself. {3}`,
          ['The allow rule lets the agent run everyday Git commands.', 'The deny rule wins. On Windows, write it as a pattern: command(regex:git push.*).', 'The agent leaves the last step, the push, to you.'],
        ),
      },
    ),
    step(
      'The browser agent tests a web app as a person would. It opens your local server, clicks, types and makes the page as narrow as a phone. Then it reports console errors with screenshots.',
      'Unit tests cannot see that a page is blank. The browser agent can, because it opens the page as a person would. In the App, describe the check you want, or start with the browser command. It works in its own tab and has its own context, the background facts for its job. It does not type passwords or payment details, and at a sign-in page it waits for you. You approve each local server by its port, so give the full address.',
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
            'This checks the real page, not a mock.',
            'This is about as wide as a phone. Unit tests do not find layout problems at this width.',
            'The agent found this bug before any support lead saw it.',
          ],
        ),
      },
    ),
    step(
      'Write down what the agent must remember. Put rules in AGENTS.md or a rules folder, and longer instructions in skills. The learn command turns a correction into a suggested rule.',
      'An agent may not remember what you said last week. So write down everything that matters. The agent reads the rules file in every conversation: your commands, your conventions and the proof you expect. Skills are longer instructions, and the agent opens them only when it needs them. When you correct the agent, the learn command suggests a rule and saves it only after you approve it.',
      { code: AGENTS, labelA: 'AGENTS.md' },
    ),
    step(
      'Good habits work with every tool. Claude Code and Cursor also plan, act and check. Antigravity adds an app for many agents, artifacts you can look at and a built-in browser.',
      'Many tools work in much the same way. Claude Code, Cursor, Codex and Antigravity all let agents plan, edit files, run commands and check results. Antigravity gives special weight to an app for many agents, and to artifacts you can look at. Any agent may call broken work finished or make tests easier to pass, so read test diffs before code diffs. Your own checking is what keeps the work safe.',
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
A plan first for shared code.
Test diffs read before code diffs.
= Proof in every walkthrough
= Corrections saved as rules`,
          ['This is quick today, but faults appear later.', 'A few extra minutes at the start give you work you can trust.'],
        ),
      },
    ),
  ],
  check: q(
    'An agent keeps using a new date library. You have corrected it in three separate conversations. What is the best way to stop this for good?',
    ['Add a rule to AGENTS.md, or let the learn command suggest one', 'The agent reads AGENTS.md in every conversation. Nobody has to remember the correction.'],
    [
      ['Repeat the correction at the start of every new conversation', 'This works until someone forgets. A written rule is there every time.'],
      ['Use Turbo, so the agent finishes before it adds the library', 'Turbo removes the sandbox and its safety. It does not change what the agent chooses to do.'],
      ['Deny every npm command, so that no package can be installed', 'This blocks too much. The tests and builds also use npm. And the agent still does not know your convention.'],
    ],
  ),
  again: q(
    'On Monday you told an agent to keep each test file next to its component. On Thursday, in a new conversation, it made a separate tests folder. Why?',
    ['The correction was never written in a file the agent reads every time', 'A chat message guides one conversation. A rule in AGENTS.md is read in every conversation.'],
    [
      ['The conversation was using a different permission preset', 'A preset decides what the agent may do without asking. It does not store your conventions.'],
      ['The agent must be corrected three times before it saves a rule', 'The number of times does not matter. The learn command suggests a rule when you ask for one, and you approve it.'],
      ['The worktree was made from an older commit than on Monday', 'That could matter for code. But the correction was only in the chat, so it was not in any commit.'],
    ],
  ),
}

/* ───────── Worked example ───────── */

const worked = workedFor('it')

/* ───────── Guided practice: first in Antigravity itself, then written from scratch ───────── */

const practice = [
  taskFor('it'),
  write(
    'Your support leads want a Status filter (Open, Refunded, Rejected) on the Returns page of your internal dashboard. Write the task you would give an Antigravity agent. Say the goal and how you will check that it is done. Say the scope: what may change and what must not. Then say what you want to see.',
    'Make the returns page better with a status thing.',
    [
      ['States a clear goal for the user', ['goal', 'so that', 'support leads can', 'users can', 'should be able to', 'can filter', 'can see', 'i want', 'we need', 'add a', 'add the', 'build a', 'implement']],
      ['Says how you will know it is done', ['done when', 'acceptance', 'definition of done', 'success means', 'verify that', 'check that', 'test that', 'it is done', 'passes when', 'must pass', 'tests pass', 'matches', 'should show']],
      ['Sets the scope: what may change and what must not', ['only change', 'only touch', 'only edit', 'do not change', "don't change", 'do not touch', "don't touch", 'leave ', 'out of scope', 'must not', 'nothing else', 'without changing', 'no new', 'keep the', 'scope']],
      ['Asks for a plan or another artifact to check', ['plan', 'walkthrough', 'screenshot', 'recording', 'artifact']],
    ],
    `Goal: add a Status filter (Open, Refunded, Rejected) to the Returns page so that support leads can see one status at a time.
Scope: only change app/returns/page.tsx and lib/api/returns.ts. Keep the API response shape, and do not add new packages.
Done when: npm test passes with new tests for each status; in the browser, choosing Refunded shows only refunded returns and the count matches the database; the filter stays in the URL; no horizontal overflow at 390px.
Show me an implementation plan before you edit anything, and finish with a walkthrough that includes screenshots at 1280px and 390px.`,
    {
      hints: ['Imagine that a new colleague gets this message. What would they need to ask you before they start?', 'Write four things. Say the goal for the user, and which files may change. Say how you will check it. Then ask for the plan or walkthrough you want to see.'],
      explain: 'A strong brief has four parts. The goal says what the user should be able to do. The scope says which files may change and what must not. The checks say when the work is done, and one of them is in the browser. The last part says what you want to see: a plan first, then a walkthrough with proof. The first message had none of these, so the agent would have to guess them all.',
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
  summary: 'Learn to give real tickets to AI agents in Google Antigravity and to be sure of the result. You will write clear briefs, comment on implementation plans and set permissions that fit your repository. You will check the work with artifacts, test diffs and the browser agent.',
  hook: hookFor('antigravity', 'it'),
  lessons: [l1, l2, l3],
  worked,
  practice,
  scenario,
  overview: {
    title: 'Agents that show you proof',
    lines: [
      ['A', 'So the big idea with Antigravity is called agent-first. What does that change for someone who already uses an AI chat?'],
      ['B', 'It changes who does the work. With a chat assistant, you ask, it answers, and you paste the answer in. Here you give the agent a whole task. It reads the code, writes a plan, edits files and runs the tests. It can even open the page in a browser.'],
      ['A', "That sounds great, until the agent says it's done and it isn't."],
      ['B', "Yes, and the module starts with a story like that. An agent fixes a checkout page and says all tests pass, and that's true. But on phones the page is blank, and nobody has looked at it there."],
      ['A', 'So how does Antigravity help with that?'],
      ['B', 'With artifacts. An artifact is a document the agent makes so that you can check its work. You get a plan before it changes anything. You get the diffs, and pictures and recordings of the page. At the end you get a walkthrough, a report with the commands it ran and their results.'],
      ['A', `I like that the plan comes first. Can you really change it?`],
      ['B', 'You can. You select a line and write a comment, just as you do in a code review. In the module, the plan adds a new date library. It also changes an API response that two other pages use. Nobody asked for either. You write two comments, and both changes are gone before the agent edits a single file.'],
      ['A', 'And that takes a minute, not a day.'],
      ['B', "Exactly. Think of building a house. It's easy to move a wall on the drawing. It's hard to move it when the house is finished."],
      ['A', 'And the walkthrough is like the final inspection?'],
      ['B', "Almost. But the walkthrough doesn't stop anything, so you have to read it with care. In the worked example everything looks fine. Fourteen tests pass, and the screenshot looks good. But the newest row in the table is from the sixth of March, and the range ends on the seventh. The whole last day is missing."],
      ['A', "And the tests didn't find that?"],
      ['B', 'No, because the test data had no return on the last day. So compare the result with a fact you already know, and look at the first and last day. Then ask for a fix and a new test. The new test should fail before the fix. That shows you that the test really finds the mistake.'],
      ['A', "Let's talk about safety. How much can these agents do without asking?"],
      ['B', "You decide that with the permission preset. In the App, the normal one is Request Review. The agent's commands run in a sandbox. That's a closed area with only your project and no network. If the agent wants to do something outside it, it asks you. Auto asks you less often. Turbo has no sandbox at all."],
      ['A', 'I guess people get tired of clicking Allow.'],
      ['B', "They do, and that's dangerous. If you get the same question all day, you stop reading it. Then you also click Allow on the risky one. So allow the safe commands, like the tests and the linter. And deny the dangerous ones, like a push to main. Deny always wins."],
      ['A', 'What about mistakes the agent makes again and again?'],
      ['B', "Write the correction down. The agent reads the project's rules file in every conversation. There's also a learn command. It turns your correction into a suggested rule, and saves it only after you approve it."],
      ['A', 'Can only Antigravity do all this?'],
      ['B', 'No. Claude Code, Cursor and other tools work in the same way. The agent plans, acts and checks. Antigravity gives special weight to an app for many agents, and to pictures and documents you can check. But with any tool, an agent can say that broken work is finished.'],
      ['A', 'So write a clear task, comment early, and ask for proof.'],
      ['B', 'Yes. And when you correct the agent, save it as a rule, so you only have to say it once.'],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A web team asked an agent to "fix the checkout page on mobile". It answered "Done, all tests pass". Then customers found a blank page on their phones. What should the team have asked to see before they accepted the work?',
    ['A screenshot of the checkout page at the width of a phone', 'It shows the page as a customer would see it. If the page is blank, you see it at once.'],
    [
      ['A list of the names of all the tests that passed', 'The tests did pass. They check the logic behind the page, not the screen.'],
      ['A longer summary of what changed in each file', 'In a summary, the agent describes its own work. It did not know that the page was blank.'],
      ['A promise that the agent had checked the page with care', 'The agent only says so again. The team needed something they could look at.'],
    ],
  ),
  own: write(
    'Choose a small ticket from your own backlog. Write the task you would give an Antigravity agent, as you would paste it into the message box. Leave out customer names, keys and anything confidential.',
    'Goal:\nScope:\nDone when:\nShow me:',
    [
      ['Says what users or the system should be able to do', ['can ', 'so that', 'should', 'need', 'want', 'add ', 'make ', 'let ', 'fix ', 'create', 'build', 'support', 'return', 'filter', 'refactor']],
      ['Says what must not change', ['do not', "don't", 'never', 'only ', 'keep ', 'leave ', 'nothing else', 'without', 'no new', 'no change', 'unchanged', 'ask me']],
      ['Has a check with a clear answer: pass or fail', ['test', 'lint', 'match', 'count', 'browser', 'build passes', 'exit', 'returns 2', 'returns 4', 'status', 'px', 'compare', 'equal', 'every ', 'all ']],
      ['Asks to see something, such as a plan or a screenshot', ['plan', 'walkthrough', 'screenshot', 'recording', 'evidence', 'proof', 'diff', 'artifact']],
    ],
    'Goal: warehouse staff can sort the parcels table by weight, so they can load the heaviest first.\nScope: only app/parcels. Keep the API response shape. No new packages.\nDone when: npm test passes with a new test for equal weights and one for a missing weight; in the browser the first row matches the heaviest parcel in the seed data; no overflow at 390px.\nShow me: an implementation plan before any edit, then a walkthrough with the test output and a screenshot at 390px.',
    { explain: 'The goal says who the change is for. The scope protects what other code depends on. The checks can be run again at any time. The last line asks for artifacts, not a promise.' },
  ),
  ask: [
    answer('Should I let it push or merge?', 'No, a person should do both. Allow the everyday Git commands, so the agent can commit to its own branch, and deny git push. Deny always wins over allow. On Windows, a rule matches only the exact command, so write it as command(regex:git push.*).', ['push', 'pushes', 'git push', 'push to main', 'merge', 'force push', 'open pr', 'pull request', 'commit'], [3, 4]),
    answer('It updated the snapshots to make the tests pass. Is that a problem?', 'It can be. When the agent updates a snapshot, it saves whatever the code does now as the right answer. So a new bug can look like a pass. Ask the agent to explain any failure first, and read the test diffs before the code diffs.', ['snapshot', 'snapshots', 'flaky', 'flaky test', 'assertion', 'assertions', 'removed test', 'deleted test', 'skipped test'], [3, 7]),
    answer('What if the repo has almost no tests?', 'Then ask for tests as part of the task. For a bug, the agent should write a test that fails first, and then fix the code. Also ask for a check in the browser with a result you already know. That check does not need any tests in the repo.', ['no tests', 'hardly any tests', 'without tests', 'legacy', 'legacy code', 'test coverage', 'coverage', 'untested'], [2, 6]),
    answer('Which commands should be on my allow list?', 'Allow the safe ones that come up again and again, such as npm test and npm run lint. Put npm install on ask, because it brings in code written by somebody else. Deny git push, sudo and rm -rf. Review the list as you review code.', ['allow list', 'allowlist', 'which commands', 'settings json', 'settings file', 'npm install', 'commands allow', 'dependency', 'dependencies'], [3, 2]),
    answer('Can it test pages behind our single sign-on?', 'Yes, with your help. The browser agent does not type passwords. It stops at the sign-in page. You sign in yourself in that tab and reply, and then it continues with the check.', ['sso', 'single sign on', 'credentials', 'staging', 'behind login', 'auth', 'authentication'], [3, 5]),
  ],
})
