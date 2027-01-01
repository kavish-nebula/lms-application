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
        say: 'You lead a four-person web team at Parcelwise, a parcel delivery firm. One of your pages is the checkout, where customers pay. It is not working on phones. So you gave the job to a coding agent, an AI that writes and changes software by itself.',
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
        say: 'You wrote only one line: fix the checkout page on mobile. Twenty minutes later, the agent replies. Done, all tests pass. It has changed fourteen files. It is true that the tests pass.',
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
        kick: "The problem",
        title: "Every test passes. Nobody has seen the page.",
        say: 'But the unit tests check only the logic, not the page that customers see. Every test passes. Nobody has opened the checkout on a phone yet, not you and not the agent. And the release goes out this afternoon.',
        notes: [1, 2, 3],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '1.1': { nodes: [1, 2, 3, 4], notes: [3, 4] },
    '1.2': { notes: [3, 4, 5] },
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
