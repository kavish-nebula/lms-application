// Antigravity for IT and software: the same slides as antigravity.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Last sprint, the checkout went blank.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'The checkout needs fixing on phones',
        say: 'You lead a four-person web team at Parcelwise, a parcel delivery firm. One of your pages is the checkout, where customers pay. Last sprint, it needed fixing on phones. So a colleague gave the job to a coding agent, an AI that writes and changes software.',
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'Checkout page | where customers pay | globe | teal {1}\nOn phones | needs fixing | warning | rust {2}\nCoding agent | gets the job | agent | plum {3}',
          notes: ['If it breaks, customers cannot pay.', 'Many customers use it there.', 'An AI that writes and changes software.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Twenty minutes later: “Done, all tests pass.”',
        say: 'The request was one line: fix the checkout page on mobile. Twenty minutes later, the agent replied. Done, all tests pass. It had changed fourteen files. The tests really did pass.',
        notes: [0, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Coding agent',
          body: '> fix the checkout page on mobile {1}\nDone, all tests pass. {2}\n# 14 files changed {3}',
          notes: ['One line. That is the whole request.', 'It sounds finished.', 'A lot of changes for one small fix.'],
        },
      },
      {
        kick: 'The problem',
        title: 'On Monday, customers rang the support line',
        say: 'So the tests had passed. But on phones, the page was blank, and nobody on the team noticed. Then, on Monday, customers started to ring the support line. They were trying to pay, and they saw nothing at all.',
        notes: [0, 1, 2],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What really happened',
          body: '= Tests: all pass {1}\n! Checkout on a phone: blank {2}\n! Monday: customers ring support {3}',
          notes: ['True, and it did not help.', 'Nobody could pay.', 'That is how the team found out.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Nobody asked for proof that a person could see',
        say: 'So what went wrong? The agent said done, and gave no evidence. The unit tests checked the logic, not what a customer sees. And nobody, human or agent, opened the page on a phone. Now your head of engineering wants to try Google Antigravity, a platform built around agents. How do you stay sure the work is right, without reading every line?',
        notes: [1, 2, 3],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Ask for proof, not a promise',
        say: 'The solution is to ask for proof that a person can see. Say what to fix, and what to leave alone. Ask for a plan before any edit, so you can catch a wrong turn early. Then ask the agent to open the page at phone width, go through a test order, and show you screenshots.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new request',
          body: 'Fix the checkout page on mobile.\nDo not change how prices are worked out. {1}\nShow me your plan before you edit anything. {2}\n\nWhen you finish, open the page at 390px wide,\ngo through a test order,\nand show me screenshots. {3}',
          notes: ['The goal, and the limits', 'A chance to say no early', 'Proof that a person can see'],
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
          notes: ['Before anything is changed.', 'The part the agent is fast at.', 'It sees what a person sees.', 'You review this, not every line.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you can see that it works',
        say: 'Look at the difference. Before, you had a sentence, and a blank page that nobody knew about. Now you have a plan you agreed, test output, and screenshots at phone width. You can judge the work without reading every line. In this module, you will learn to brief an agent in Antigravity, steer its plan, and check its proof.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: A promise {1}\n"Done, all tests pass."\n! No evidence attached\n! No screenshots\n! Nobody opened the page\n---\ngood: Proof {2}\nPlan agreed. Tests pass.\nScreenshots of the checkout at phone width.\n= You agreed what would change\n= You can see the page\n= A fault shows before release',
          notes: ['Your customers found the fault for you.', 'You find a fault before a customer does.'],
        },
      },
    ],
  },
  lessons: {
    '1.1': { nodes: [1, 2, 3, 4], notes: [3, 4] },
    '1.2': { notes: [3, 4, 4.6] },
    '1.3': { notes: [1, 3, 4] },
    '1.5': { notes: [0, 2] },
    '2.2': { focus: [[1, 3, 4, 'Is this the goal you gave?'], [3, 15, 17, 'A check you could repeat yourself'], [5, 9, 9, 'Not asked for: changes a shared response'], [6, 13, 13, 'Not asked for: a new package']] },
    '2.5': { notes: [1, 2] },
    '2.6': { notes: [2, 3, 3.5] },
    '3.2': { focus: [[1, 3, 7, 'Runs without asking'], [1.4, 8, 10, 'Always asks first'], [1.7, 11, 15, 'Never runs']] },
    '3.6': { focus: [[2, 3, 6, 'Your commands'], [2.4, 8, 11, 'Your conventions'], [2.8, 13, 15, 'The evidence you expect']] },
  },
}
export default deck
