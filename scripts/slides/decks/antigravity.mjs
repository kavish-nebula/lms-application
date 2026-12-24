// The slide plan for this module. prompt-engineering.mjs explains each field.
const deck = {
  title: 'Google Antigravity',
  cover: { title: 'Last month, the loan page went blank.' },
  hook: {
    title: 'Last month, the loan page went blank.',
    parts: [
      {
        kick: 'The situation',
        title: 'The loan page needs fixing on phones',
        say: 'You look after a few web pages at work. One of them is the loan page, where people book out laptops, projectors and cameras. Last month, it needed fixing on phones. So a colleague gave the job to a coding agent, an AI that writes and changes software.',
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'Loan page | laptops, projectors, cameras | list | teal {1}\nOn phones | needs fixing | warning | rust {2}\nCoding agent | gets the job | agent | plum {3}',
          notes: [
            'People book equipment here.',
            'Many people open it on a phone.',
            'An AI that writes and changes software.',
          ],
        },
      },
      {
        kick: 'The situation',
        title: 'Twenty minutes later: “Done, all tests pass.”',
        say: 'The request was one line: fix the loan page on phones. Twenty minutes later, the agent replied. Done, all tests pass. It had changed fourteen files. The tests are small automatic checks on the code, and they really did pass.',
        notes: [0, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Coding agent',
          body: '> fix the loan page on phones {1}\nDone, all tests pass. {2}\n# 14 files changed {3}',
          notes: [
            'One line. That is the whole request.',
            'It sounds finished.',
            'A lot of changes for one small fix.',
          ],
        },
      },
      {
        kick: 'The problem',
        title: 'On Monday, nine people came to the desk',
        say: 'So the tests had passed. But on phones, the page was blank, and nobody noticed. Then, on Monday, nine people came to the desk. They wanted equipment that they had not been able to book.',
        notes: [0, 1, 2],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What really happened',
          body: '= Tests: all pass {1}\n! Loan page on a phone: blank {2}\n! Monday: 9 people at the desk {3}',
          notes: [
            'True, and it did not help.',
            'Nobody could book anything.',
            'That is how the team found out.',
          ],
        },
      },
      {
        kick: 'The problem',
        title: 'Nobody asked for proof that a person could see',
        say: 'So what went wrong? The agent said done, and gave no evidence. The tests checked the code, not what a person sees. And nobody, human or agent, opened the page on a phone. Now your manager wants the team to try Google Antigravity, a tool built around agents. How do you stay sure the work is right, without reading every line?',
        notes: [1, 2, 3],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Ask for proof, not a promise',
        say: 'The solution is to ask for proof that a person can see. Say what to fix, and what to leave alone. Ask for a plan before any edit, so you can catch a wrong turn early. Then ask the agent to open the page at phone size, try to book a laptop, and show you pictures.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new request',
          body: 'Fix the loan page on phones.\nChange nothing else. {1}\nShow me your plan before you edit anything. {2}\n\nWhen you finish, open the page at phone size,\ntry to book a laptop, and show me pictures. {3}',
          notes: [
            'The goal, and the limits',
            'A chance to say no early',
            'Proof that a person can see',
          ],
        },
      },
      {
        kick: 'The solution',
        title: 'Antigravity is built around that proof',
        say: 'Antigravity is built around this kind of proof. The agent writes a plan, and you comment on it. It does the work, and runs the tests. It can open the page in a browser, click through it and take screenshots. Then it hands you a walkthrough: what it did, what it checked, and what the page looks like.',
        nodes: [1, 2, 3, 4],
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'From plan to proof',
          body: 'Plan | you comment on it | list | plum {1}\nWork | edits and tests | code | slate {2}\nBrowser | opens the page | globe | teal {3}\nWalkthrough | results and pictures | eye | rust {4}',
          notes: [
            'Before anything is changed.',
            'The part the agent is fast at.',
            'It sees what a person sees.',
            'You review this, not every line.',
          ],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you can see that it works',
        say: 'Look at the difference. Before, you had a sentence, and a blank page that nobody knew about. Now you have a plan you agreed, test results, and pictures of the page at phone size. You can judge the work without reading every line. In this module, you will learn to brief an agent in Antigravity, steer its plan, and check its proof.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: A promise {1}\n"Done, all tests pass."\n! No evidence attached\n! No pictures\n! Nobody opened the page\n---\ngood: Proof {2}\nPlan agreed. Tests pass.\nPictures of the page at phone size.\n= You agreed what would change\n= You can see the page\n= A fault shows before Monday',
          notes: [
            'Nine people found the fault for you.',
            'You find a fault before anyone else does.',
          ],
        },
      },
    ],
  },
  lessons: [
    [
      { title: 'From finishing your line to finishing the task', nodes: [2, 3, 4, 5], notes: [4, 5] },
      { title: 'One agent, four ways to reach it', notes: [3, 4, 5.5], at: { 'Agent core': [1.5, 1.5] }, down: true },
      { title: 'Brief it, then let it plan', notes: [3, 5, 6] },
      { title: 'Three agents, one folder', question: 3 },
      {
        title: 'Give each agent its own copy',
        notes: [2, 4],
        at: { 'Main folder': [0, 1], 'Agent A': [1.5, 0], 'Agent B': [1.5, 1], 'Agent C': [1.5, 2], Review: [3, 1] },
      },
      { title: 'Pick a model, or pair two', notes: [3, 3.6] },
    ],
    [
      { title: 'Review the evidence, not the log', notes: [2, 2.5, 2.8] },
      {
        title: 'Read the plan like a colleague’s proposal',
        file: 'implementation_plan.md',
        focus: [
          [1, 3, 4, 'Is this the goal you gave?'],
          [2, 15, 17, 'A check you could repeat yourself'],
          [4, 9, 9, 'Not asked for: changes shared data'],
          [5, 13, 13, 'Not asked for: a new add-on'],
        ],
      },
      { title: 'Comment on the line that worries you', notes: [1, 1.6, 2] },
      { title: 'Two comments, then Proceed', question: 3 },
      { title: 'The plan changes before the code does', notes: [2, 3] },
      { title: 'The walkthrough shows its proof', notes: [3, 4, 4.5] },
      { title: 'Match the gate to the risk', notes: [1, 2] },
    ],
    [
      { title: 'Three presets, from careful to unrestricted', notes: [4, 3, 1] },
      {
        title: 'Allow, ask or deny, command by command',
        file: 'settings.json',
        focus: [
          [1, 3, 7, 'Runs without asking'],
          [2, 8, 10, 'Always asks first'],
          [3, 11, 15, 'Never runs'],
        ],
      },
      { title: 'Two rules match. Which one wins?', question: 4 },
      { title: 'Deny wins', notes: [2, 0, 3] },
      { title: 'An agent that looks at the page', notes: [1, 1.4, 1.8] },
      {
        title: 'Write down what it should keep',
        file: 'AGENTS.md',
        focus: [
          [2, 3, 6, 'Your commands'],
          [2.4, 8, 11, 'The way you do things'],
          [2.8, 13, 15, 'The evidence you expect'],
        ],
      },
      { title: 'Your habits are the safety net', notes: [3, 4] },
    ],
  ],
}
export default deck
