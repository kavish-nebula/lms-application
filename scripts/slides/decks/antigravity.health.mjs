// Antigravity for healthcare: the same slides as antigravity.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Last month, the swap page went blank.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'The swap page needs fixing on phones',
        say: 'You help look after the staff pages at a clinic. One of them is the swap page, where staff offer a shift they cannot work, and somebody else picks it up. Almost everybody opens it on a phone, and last month it needed fixing there. So a colleague gave the job to a coding agent, an AI that writes and changes software.',
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'Swap page | staff offer a shift | calendar | teal {1}\nOn phones | needs fixing | warning | rust {2}\nCoding agent | gets the job | agent | plum {3}',
          notes: ['Somebody else picks the shift up here.', 'That is where almost everybody uses it.', 'An AI that writes and changes software.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Twenty minutes later: “Done, all tests pass.”',
        say: 'The request was one line: fix the swap page on phones. Twenty minutes later, the agent replied. Done, all tests pass. It had changed eleven files. The tests are small automatic checks on the code, and they really did pass.',
        notes: [0, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Coding agent',
          body: '> fix the swap page on phones {1}\nDone, all tests pass. {2}\n# 11 files changed {3}',
          notes: ['One line. That is the whole request.', 'It sounds finished.', 'A lot of changes for one small fix.'],
        },
      },
      {
        kick: 'The problem',
        title: 'On Friday evening, the late shift was one nurse short',
        say: 'So the tests had passed. But on phones, the page was blank, and nobody noticed. Then, on Friday evening, the late shift was one nurse short. Somebody had tried to offer that shift on the page. The offer had never been sent.',
        notes: [0, 1, 2, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What really happened',
          body: '= Tests: all pass {1}\n! Swap page on a phone: blank {2}\n! Friday late shift: one nurse short {3}\n! Offer to swap: never sent {4}',
          notes: ['True, and it did not help.', 'Nobody could offer a shift.', 'That is how the team found out.', 'Nobody knew the shift needed cover.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Nobody asked for proof that a person could see',
        say: 'So what went wrong? The agent said done, and gave no evidence. The tests checked the code, not what staff see. And nobody, human or agent, opened the page on a phone. Now the clinic manager wants to try Google Antigravity, a tool built around agents. How do you stay sure the work is right, without reading every line?',
        notes: [1, 2, 3],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Ask for proof, not a promise',
        say: 'The solution is to ask for proof that a person can see. Say what to fix, and what to leave alone, such as who approves a swap. Ask for a plan before any edit, so you can catch a wrong turn early. Then ask the agent to open the page at phone size, try to offer a shift with made-up staff, and show you pictures.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new request',
          body: 'Fix the swap page on phones.\nDo not change who approves a swap. {1}\nShow me your plan before you edit anything. {2}\n\nWhen you finish, open the page at phone size,\ntry to offer a shift with made-up staff,\nand show me pictures. {3}',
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
        say: 'Look at the difference. Before, you had a sentence, and a blank page that nobody knew about. Now you have a plan you agreed, test results, and pictures of the page at phone size. You can judge the work without reading every line. In this module, you will learn to brief an agent in Antigravity, steer its plan, and check its proof.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: A promise {1}\n"Done, all tests pass."\n! No evidence attached\n! No pictures\n! Nobody opened the page\n---\ngood: Proof {2}\nPlan agreed. Tests pass.\nPictures of the page at phone size.\n= You agreed what would change\n= You can see the page\n= A fault shows before Friday',
          notes: ['A short-staffed shift found the fault for you.', 'You find a fault before anyone needs the page.'],
        },
      },
    ],
  },
  lessons: {
    '2.2': { focus: [[1, 3, 4, 'Is this the goal you gave?'], [2, 15, 17, 'A check you could repeat yourself'], [4, 9, 9, 'Not asked for: hides a swap that is waiting'], [6, 13, 13, 'Not asked for: a new add-on']] },
    '2.3': { notes: [2, 4.6, 5] },
    '3.3': { question: 5 },
    '3.4': { notes: [2, 0, 2.5] },
    '3.5': { notes: [1, 3, 3.5] },
    '3.6': { focus: [[2, 3, 6, 'Your commands'], [2.4, 8, 12, 'The way the clinic does things'], [2.8, 14, 16, 'The evidence you expect']] },
  },
}
export default deck
