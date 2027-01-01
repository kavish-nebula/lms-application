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
        say: 'You look after the expense claims page for your finance team. Your company has a rule: a claim over one thousand needs two approvers. Now the approval page is showing an error. So you gave the job to a coding agent, an AI that writes and changes software by itself.',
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
        say: 'You wrote only one line: stop the error on the approval page. Twenty minutes later, the agent replies. Done, all tests pass. It has changed nine files. The tests are small automatic checks on the code, and it is true that they pass.',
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
        kick: "The problem",
        title: "Every test passes. Nobody has seen the page.",
        say: 'But the tests check only the code, not the page that people see. Every test passes, and the error is gone. Nobody has tried a claim over one thousand yet, not you and not the agent. And claims are waiting, because month end is tomorrow.',
        notes: [1, 2, 3],
        figure: 'module',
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
