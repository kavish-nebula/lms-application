// Antigravity for finance: the same slides as antigravity.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Last month, the second approver disappeared.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'The approval page shows an error',
        say: 'You look after the expense claims page for your finance team. The rule at this company is simple: a claim over one thousand needs two approvers. Last month, the approval page was showing an error. So a colleague gave the job to a coding agent, an AI that writes and changes software.',
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'Claims over 1,000 | need two approvers | team | teal {1}\nApproval page | shows an error | warning | rust {2}\nCoding agent | gets the job | agent | plum {3}',
          notes: ['This company’s own rule.', 'It needs fixing before month end.', 'An AI that writes and changes software.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Twenty minutes later: “Done, all tests pass.”',
        say: 'The request was one line: stop the error on the approval page. Twenty minutes later, the agent replied. Done, all tests pass. It had changed nine files. The tests are small automatic checks on the code, and they really did pass.',
        notes: [0, 2, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Coding agent',
          body: '> stop the error on the approval page {1}\nDone, all tests pass. {2}\n# 9 files changed {3}',
          notes: ['One line. That is the whole request.', 'It sounds finished.', 'A lot of changes for one small error.'],
        },
      },
      {
        kick: 'The problem',
        title: 'At month end, six claims had only one name',
        say: 'The tests had passed, and the error really had gone. But so had the step that asks for a second approver, and nobody noticed. Then, at month end, six claims over the limit turned up. Each of them had only one name on it.',
        notes: [0, 1, 2],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What really happened',
          body: '= Tests: all pass, and the error is gone {1}\n! Second approver: step removed {2}\n! Month end: 6 claims with one name {3}',
          notes: ['True, and it did not help.', 'A control the company relies on.', 'That is how the team found out.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Nobody asked for proof that a person could see',
        say: 'So what went wrong? The agent said done, and gave no evidence. No test covered the second approval, so none of them failed. And nobody, human or agent, tried a claim over the limit. Now your finance director wants to try Google Antigravity, a tool built around agents. How do you stay sure the work is right, without reading every line?',
        notes: [1, 2, 3],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Ask for proof, not a promise',
        say: 'The solution is to ask for proof that a person can see. Say what to fix, and what to leave alone: the two approvals. Ask for a plan before any edit, so you can catch a wrong turn early. Then ask the agent to open the page, send in a made-up claim over the limit, and show you pictures of both approvals.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new request',
          body: 'Stop the error on the approval page.\nClaims over 1,000 must still need two approvers. {1}\nShow me your plan before you edit anything. {2}\n\nWhen you finish, open the page, send in\na made-up claim over 1,000, and show me\npictures of both approvals. {3}',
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
          notes: ['A removed step would show up here.', 'The part the agent is fast at.', 'It sees what a person sees.', 'You review this, not every line.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now you can see that it works',
        say: 'Look at the difference. Before, you had a sentence, and a missing control that nobody knew about. Now you have a plan you agreed, test results, and pictures of a claim that asks for two approvers. You can judge the work without reading every line. In this module, you will learn to brief an agent in Antigravity, steer its plan, and check its proof.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: A promise {1}\n"Done, all tests pass."\n! No evidence attached\n! No pictures\n! Nobody tried a large claim\n---\ngood: Proof {2}\nPlan agreed. Tests pass.\nPictures of a claim with two approvers.\n= You agreed what would change\n= You can see both approvals\n= A fault shows before month end',
          notes: ['Six claims at month end found the fault for you.', 'You find a fault before a real claim goes through.'],
        },
      },
    ],
  },
  lessons: {
    '1.5': { notes: [3, 4] },
    '2.2': { focus: [[1, 3, 4, 'Is this the goal you gave?'], [2, 15, 17, 'A check you could repeat yourself'], [4, 9, 9, 'Not asked for: loses the second approver'], [5, 13, 13, 'Not asked for: a new add-on']] },
    '2.3': { notes: [2, 4.6, 5] },
    '3.3': { question: 5 },
    '3.4': { notes: [2, 0, 2.5] },
    '3.6': { focus: [[2, 3, 6, 'Your commands'], [2.4, 8, 12, 'The way the team does things'], [2.8, 14, 17, 'The evidence you expect']] },
  },
}
export default deck
