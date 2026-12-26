import { lesson } from './words.mjs'

export default lesson(4, {
  title: ['Test a prompt, reduce', 'made-up answers'],
  icon: 'shield',
  slides: [
    {
      chapter: 'The target', hue: 'teal', head: ['Decide what good', 'looks like first'],
      data: {
        checks: ['Three problems, ranked by count', 'Each count matches the data', 'One real quote for each', 'Under 150 words'],
        without: ['clock', 'Without it, gut feel decides', 'and gut feel changes with your mood and your coffee.'],
      },
      scene(A, d) {
        const vague = A.card({ x: 140, y: 325, w: 620, h: 165, icon: 'comment', title: '“A good summary”', text: 'nothing you can test', tone: 'rust', at: 0 })
        A.mark(vague, { at: 0.8, kind: 'cross' })
        A.doc({ x: 820, y: 325, w: 960, h: 350, title: 'What good looks like', icon: 'check', at: 1, lines: d.checks.map((text, i) => ({ text, at: [1, 1.25, 1.48, 1.68][i], tick: [1.2, 1.42, 1.6, 1.85][i] })) })
        A.card({ x: 140, y: 510, w: 620, h: 165, icon: 'star', title: 'This comes first', text: 'before you change the prompt', tone: 'plum', at: 2 })
        A.card({ x: 140, y: 720, w: 1640, h: 150, icon: d.without[0], title: d.without[1], text: d.without[2], tone: 'sand', at: 3 })
      },
    },
    {
      chapter: 'The test set', hue: 'plum', head: ['A small test set,', 'with awkward cases'],
      data: {
        busy: ['Busy week', '214 complaints'],
        quiet: 'Quiet week',
        odd: ['comment', 'Sarcasm', '“Brilliant. Again.”', 2.6],
        empty: 'Empty paste',
        points: [['Save them, and <b>run them after every change</b>', 3]],
      },
      scene(A, d) {
        A.hub({ y: 580, rx: 610, ry: 165, w: 420, h: 150, inward: true, centre: { icon: 'folder', label: 'Your test set', at: 0 }, nodes: [
          { icon: 'mail', title: d.busy[0], text: d.busy[1], tone: 'teal', at: 1 },
          { icon: 'calendar', title: d.quiet, text: 'only 12', tone: 'sand', at: 1.6 },
          { icon: d.odd[0], title: d.odd[1], text: d.odd[2], tone: 'plum', at: d.odd[3] },
          { icon: 'folder', title: d.empty, text: 'nothing there', tone: 'rust', at: 2.15 },
        ] })
        d.points.forEach(([html, at], i) => A.badge(html, { y: 865, at, out: d.points[i + 1]?.[1] }))
      },
    },
    {
      chapter: 'The loop', hue: 'slate', head: ['Change one thing,', 'then run every test'],
      data: { tests: ['Busy week', 'Quiet week', 'Sarcasm', 'Empty paste'] },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 1640, h: 150, icon: 'gear', title: 'One change at a time', text: 'so you know what helped', tone: 'teal', fill: true, at: 0 })
        ;[['star', 'Add an example', 1], ['doc', 'Tighten the format', 1.15], ['chat', 'Reword the goal', 1.35]].forEach(([icon, title, at], i) => A.card({ x: 140, y: 510 + i * 125, w: 560, h: 110, icon, title, tone: 'slate', at, out: 2 }))
        A.card({ x: 780, y: 580, w: 1000, h: 210, icon: 'bell', title: 'Worse. But which one did it?', text: 'Three changes at once, and you cannot tell.', tone: 'rust', at: 1.6, out: 2 })
        A.doc({ x: 140, y: 515, w: 1080, h: 350, title: 'Every test, after every change', icon: 'repost', at: [2, 0.4], lines: [
          { text: d.tests[0], tick: 2.15 },
          { text: d.tests[1], tick: 2.25 },
          { text: `${d.tests[2]}: the one you were fixing`, tick: 2.4, lit: [2.35, 2.65] },
          { text: `${d.tests[3]}: it used to pass`, tick: 2.75, cross: true, lit: 2.7, litTone: 'rust' },
        ] })
        A.card({ x: 1280, y: 515, w: 500, h: 350, center: true, icon: 'merge', title: 'One fix can break another', text: 'Run the whole set.', tone: 'rust', at: 2.75 })
      },
    },
    {
      chapter: 'Your turn', hue: 'rust', head: ['The invented', 'problem is back'],
      ask: { at: 3, x: 820, y: 310, w: 960 },
      data: {
        test: 'Test: busy week',
        lines: ['1. Missed engineer visits: 61', '2. Evening wifi drops: 44', '3. Billing error: many'],
        found: ['0 results for “bill”', 'in 214 complaints'],
        harm: null, // a sentence of its own on what the invented line would do
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 620, h: 290, title: d.test, at: 0, lines: [
          { text: d.lines[0] },
          { text: d.lines[1] },
          { text: d.lines[2], lit: 1, litTone: 'rust' },
        ] })
        A.card({ x: 140, y: 645, w: 620, h: 145, icon: 'search', title: d.found[0], text: d.found[1], tone: 'rust', at: 1.4 })
        if (d.harm) A.pill(d.harm, { x: 140, y: 822, icon: 'users', tone: 'rust', at: 2, out: 3 })
        A.pill('One change before the next run', { x: 140, y: 822, icon: 'clock', tone: 'plum', at: d.harm ? [3, 0.3] : 2 })
      },
    },
    {
      chapter: 'The fix', hue: 'teal', head: ['Ask for evidence,', 'allow “not enough”'],
      data: {
        test: 'Test: busy week, after the change',
        second: '2. Ask for quotes',
        check: 'fewer made-up facts, not none',
        found: [['1. Missed engineer visits: 61', '“Took a day’s leave. No engineer, no call.”'], ['2. Evening wifi drops: 44', '“Drops every night at 8 since the update.”'], ['3. Long phone waits: 29', '“Waited 50 minutes, then got cut off.”']],
        gone: 'Left out: billing. No complaint mentions it.',
      },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 600, h: 170, icon: 'unlock', title: '1. Allow doubt', text: '“not enough evidence” is a fine answer', tone: 'teal', at: 1 })
        A.card({ x: 140, y: 515, w: 600, h: 170, icon: 'comment', title: d.second, text: 'word for word, or leave it out', tone: 'plum', at: 3 })
        A.card({ x: 140, y: 705, w: 600, h: 170, icon: 'eye', title: 'Still check', text: d.check, tone: 'rust', at: 5 })
        A.card({ x: 800, y: 325, w: 980, h: 170, icon: 'shield', title: 'This alone can sharply reduce', text: 'false information, says Anthropic.', tone: 'slate', at: 2, out: 3 })
        A.doc({ x: 800, y: 325, w: 980, h: 550, title: d.test, icon: 'chat', at: [3, 0.4], lines: [
          ...d.found.flatMap(([text, quote], i) => [{ text }, { text: quote, at: 3.3 + i * 0.2, tone: 'plum', lit: [3.3 + i * 0.2, 4] }]),
          { text: d.gone, at: 4.3, tone: 'teal', lit: 4.3 },
        ] })
      },
    },
    {
      chapter: 'The fix', hue: 'sage', head: ['Match the fix', 'to the failure'],
      data: { generic: 'could be anyone', madeUp: ['Made-up facts', 'no evidence', 'Quotes, and “I don’t know”'] },
      scene(A, d) {
        const svg = A.svgLayer(A.stage)
        ;[['users', 'Generic', d.generic, 'Add the goal and the reader', 0.55], ['doc', 'Wrong format', 'described, not shown', 'Show an example', 1.5], ['clock', 'Too long', 'no reason given', 'A limit, with its reason', 2.5], ['spark', ...d.madeUp, 3.4]].forEach(([icon, title, text, fix, at], i) => {
          const y = 315 + i * 145, line = A.link(svg, 790, y + 65, 915, y + 65), from = A.t(at)
          A.card({ x: 140, y, w: 650, h: 130, icon, title, text, tone: 'rust', at: i })
          A.on((T) => line.draw(A.prog(T, from - 0.3, 0.5)))
          A.card({ x: 915, y, w: 865, h: 130, icon: 'check', title: fix, tone: 'teal', at })
        })
      },
    },
    {
      chapter: 'Hard questions', hue: 'plum', head: ['Evidence first,', 'answer last'],
      data: { question: 'Which problem hurts customers most?', list: 'a quote for each problem', compare: 'how badly are customers hit?' },
      scene(A, d) {
        A.card({ x: 140, y: 330, w: 1640, h: 140, icon: 'search', title: d.question, tone: 'slate', at: 0, out: 2.8 })
        A.card({ x: 140, y: 520, w: 785, h: 170, icon: 'bolt', title: 'The verdict first', text: 'before any evidence', tone: 'rust', at: 1, out: 2.8 })
        A.card({ x: 995, y: 520, w: 785, h: 170, icon: 'merge', title: 'Then the reasons', text: 'written to fit it', tone: 'rust', at: 1.5, out: 2.8 })
        A.flow({ y: 330, h: 320, nodes: [
          { icon: 'search', title: 'List the evidence', text: d.list, tone: 'teal', at: 3.1 },
          { icon: 'pulse', title: 'Compare it', text: d.compare, tone: 'plum', at: 3.4 },
          { icon: 'check', title: 'Then the answer', text: 'it follows from the list', tone: 'teal', fill: true, at: 3.75 },
        ] })
        A.card({ x: 140, y: 710, w: 800, h: 165, icon: 'eye', title: 'A weak step is easy to see', text: 'you can follow how it got there', tone: 'green', at: 4 })
        A.card({ x: 980, y: 710, w: 800, h: 165, icon: 'folder', title: 'Check it against the data', text: 'it is still the model’s own account', tone: 'sand', at: 5 })
      },
    },
    {
      chapter: 'The finish', hue: 'teal', head: ['Stop when it passes,', 'keep the tests'],
      data: {
        title: 'Weekly summary: test results',
        results: ['Busy week    3 problems, counts match, quotes found', 'Quiet week   lists 2 problems, says the week was quiet', 'Sarcasm      “Brilliant. Again.” read as a complaint', 'Empty paste  “No complaints were provided.”', 'Long rant    quote kept to one sentence'],
        go: 'Start using it',
        keep: 'a new model can change what it does',
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 1100, h: 345, title: d.title, mono: true, dense: true, at: 0, lines: d.results.map((text, i) => ({ text, at: [1, 1.1, 1.3, 1.4, 1.5][i], tick: [1.15, 1.25, 1.4, 1.5, 1.6][i] })) })
        A.card({ x: 1300, y: 325, w: 480, h: 160, icon: 'pulse', title: 'Less each time', text: 'every change helps a bit less', tone: 'slate', at: 0 })
        A.card({ x: 1300, y: 510, w: 480, h: 160, icon: 'rocket', title: d.go, text: 'and move on', tone: 'teal', fill: true, at: 1.72 })
        A.card({ x: 140, y: 710, w: 800, h: 165, icon: 'folder', title: 'Keep the tests with the prompt', text: d.keep, tone: 'plum', at: 2 })
        A.card({ x: 980, y: 710, w: 800, h: 165, icon: 'gear', title: 'Too slow, or too costly?', text: 'a different model may be simpler', tone: 'sand', at: 3 })
      },
    },
  ],
})
