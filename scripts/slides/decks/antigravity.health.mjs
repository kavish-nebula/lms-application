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
        say: 'You help look after the staff pages at a clinic. One of them is the swap page, where staff offer a shift they cannot work, and somebody else takes it. Almost everybody opens it on a phone, and there it was not working. So you gave the job to a coding agent, an AI that writes and changes software by itself.',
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
        say: 'You wrote only one line: fix the swap page on phones. Twenty minutes later, the agent replies. Done, all tests pass. It has changed eleven files. The tests are small automatic checks on the code, and it is true that they pass.',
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
        kick: "The problem",
        title: "Every test passes. Nobody has seen the page.",
        say: "But the tests check only the code, not the page that people see. Every test passes. Nobody has looked at the page on a phone yet, not you and not the agent. And staff need it tonight, to cover Friday's late shift.",
        notes: [1, 2, 3],
        figure: 'module',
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
