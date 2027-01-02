import { lesson } from './words.mjs'

export default lesson(1, {
  title: ['Choose a small', 'first tool'],
  icon: 'rocket',
  slides: [
    {
      chapter: 'The course', hue: 'teal', head: ['From one prompt', 'to your own tool'],
      data: { from: ['mail', 'A week of complaints'], reader: 'for the director' },
      scene(A, d) {
        A.flow({ y: 320, h: 300, gap: 44, nodes: [
          { icon: 'chat', title: 'Prompt', text: 'what you ask for', fill: true, at: 2 },
          { icon: 'send', title: 'Brief', text: 'tell an agent the job', tone: 'plum', at: 3 },
          { icon: 'gear', title: 'Build', text: 'a working tool', tone: 'slate', at: 3.35 },
          { icon: 'check', title: 'Check', text: 'see that it works', tone: 'sand', at: 3.65 },
          { icon: 'link', title: 'Connect', text: 'real data, safely', tone: 'green', at: 4 },
        ] })
        A.card({ x: 140, y: 680, w: 1640, h: 160, icon: 'rocket', title: 'By the end: a small tool for your own work', text: 'AI reads and writes.', tone: 'rust', at: 1, out: [5, -0.3] })
        A.card({ x: 140, y: 680, w: 785, h: 160, icon: d.from[0], title: d.from[1], text: 'our one example', at: 5 })
        A.card({ x: 995, y: 680, w: 785, h: 160, icon: 'doc', title: 'A short summary', text: d.reader, tone: 'rust', at: 5.5 })
      },
    },
    {
      chapter: 'What it is', hue: 'plum', head: ['Good with words,', 'not a source of facts'],
      data: { start: '“The engineer never …”', next: ['arrived', 'called', 'sang'] },
      scene(A, d) {
        A.text(d.start, { x: 140, y: 325, size: 44, at: 1 })
        A.bars({ x: 140, y: 415, w: 1640, rows: [[d.next[0], 60, 'very likely'], [d.next[1], 34, 'likely'], [d.next[2], 3, 'unlikely']], at: 2, hi: [[2.5, 0]] })
        A.versus({ y: 625, h: 262,
          left: { title: 'Give it language work', icon: 'thumb', tone: 'teal', at: 3, points: [{ text: 'Read, sort and compare', icon: 'check', at: 3.2 }, { text: 'Summarise, explain and draft', icon: 'check', at: 3.6 }] },
          right: { title: 'Check it every time', icon: 'eye', tone: 'rust', at: 4, points: [{ text: 'Facts you did not give it', icon: 'cross', at: 5 }, { text: 'Counting a long list', icon: 'cross', at: 5.6 }] } })
      },
    },
    {
      chapter: 'The choice', hue: 'sage', head: ['Four checks for', 'a first tool'],
      scene(A) {
        const checks = [
          ['calendar', 'Often', 'It saves time again and again.', 'teal'],
          ['doc', 'Small', 'One thing in, one result out.', 'plum'],
          ['search', 'Easy to check', 'You know what a right answer is.', 'sand'],
          ['shield', 'Low harm', 'A person reads it before anyone uses it.', 'slate'],
        ]
        checks.forEach(([icon, title, text, tone], i) => {
          const c = A.card({ x: 140 + (i % 2) * 840, y: 345 + Math.floor(i / 2) * 250, w: 800, h: 210, icon, title, text, tone, at: i + 2 })
          A.mark(c, { at: i + 2.6 })
        })
      },
    },
    {
      chapter: 'The choice', hue: 'plum', head: ['Which idea would', 'you build first?'],
      ask: { at: 5, x: 980, y: 320, w: 800 },
      data: { ideas: ['List the week’s top complaints', 'Reply to customers with no check', 'Predict who will leave next year'] },
      scene(A, d) {
        A.doc({ x: 140, y: 320, w: 780, h: 285, title: 'Ideas for a first tool', icon: 'spark', at: 0, lines: [
          { text: `1. ${d.ideas[0]}` },
          { text: `2. ${d.ideas[1]}`, at: 0.6 },
          { text: `3. ${d.ideas[2]}`, at: 0.85 },
        ] })
        A.pill('Often?', { x: 140, y: 660, icon: 'calendar', tone: 'teal', at: 3 })
        A.pill('Easy to check?', { x: 370, y: 660, icon: 'search', tone: 'sand', at: 4 })
        A.pill('Low harm?', { x: 690, y: 660, icon: 'shield', tone: 'slate', at: 5 })
      },
    },
    {
      chapter: 'The roles', hue: 'teal', head: ['Software counts,', 'a person decides'],
      data: { exact: ['Software', 'counts every row'], chat: 'The AI counts too, so check its numbers.', tool: 'Software does the counting.' },
      scene(A, d) {
        A.flow({ y: 330, h: 320, nodes: [
          { icon: 'gear', title: d.exact[0], text: d.exact[1], tone: 'slate', at: 2 },
          { icon: 'spark', title: 'The AI', text: 'reads, and explains in simple words', tone: 'teal', at: 3 },
          { icon: 'users', title: 'A person', text: 'checks the result and decides', fill: true, tone: 'plum', at: 4 },
        ] })
        A.card({ x: 140, y: 710, w: 800, h: 170, icon: 'chat', title: 'While you practise', text: d.chat, tone: 'sand', at: 5 })
        A.card({ x: 980, y: 710, w: 800, h: 170, icon: 'gear', title: 'In your tool', text: d.tool, tone: 'slate', at: 6 })
      },
    },
    {
      chapter: 'The data', hue: 'rust', head: ['Decide what', 'the AI may see'],
      data: {
        goesIn: [['chat', 'The words'], ['calendar', 'The date'], ['globe', 'The area']],
        staysOut: [['users', 'Customer’s name', 4.15], ['mail', 'Address', 4.35], ['bell', 'Phone number', 4.5]],
      },
      scene(A, d) {
        A.card({ x: 140, y: 315, w: 800, h: 135, icon: 'shield', title: 'Is this tool approved?', tone: 'plum', at: 1 })
        A.card({ x: 980, y: 315, w: 800, h: 135, icon: 'search', title: 'Is every detail needed?', tone: 'teal', at: 2 })
        A.wall({ y: 645, cols: 3, w: 420, h: 135, at: 2.4, sort: 3, items: [
          ...d.goesIn.map(([icon, text], i) => ({ icon, text, keep: true, when: [3.35, 3.65, 3.85][i] })),
          ...d.staysOut.map(([icon, text, when]) => ({ icon, text, when })),
        ] })
        A.badge('If you never paste it, the AI tool <b>cannot leak it</b>', { y: 868, at: 5 })
      },
    },
    {
      chapter: 'The plan', hue: 'teal', head: ['Your idea', 'on one page'],
      data: { page: [
        'Weekly complaints summary',
        'the support team, every Monday',
        'reading 214 complaints takes all morning',
        'one week of complaints, names removed',
        'the top three problems, with counts and quotes',
        'the director picks one problem to fix',
        'every count matches the complaints',
        'send a message, or change a complaint',
      ] },
      scene(A, d) {
        A.doc({ x: 140, y: 310, w: 1120, h: 588, title: 'tool-idea', mono: true, at: 0, lines: [
          { text: `Tool:       ${d.page[0]}`, at: 1, lit: [1, 2] },
          { text: `Who for:    ${d.page[1]}`, at: 1.3, lit: [1, 2] },
          { text: `Problem:    ${d.page[2]}`, at: 1.6, lit: [1, 2] },
          { text: `Goes in:    ${d.page[3]}`, at: 2, lit: [2, 3], litTone: 'plum' },
          { text: `Comes out:  ${d.page[4]}`, at: 2.5, lit: [2, 3], litTone: 'plum' },
          { text: `Decision:   ${d.page[5]}`, at: 3, lit: [3, 4], litTone: 'sand' },
          { text: `Check:      ${d.page[6]}`, at: 3.5, lit: [3, 4], litTone: 'sand' },
          { text: `Never:      ${d.page[7]}`, at: 4, lit: [4, 5], litTone: 'rust' },
        ] })
        A.pill('The tool and its user', { x: 1310, y: 330, icon: 'users', tone: 'teal', at: 1 })
        A.pill('What goes in and out', { x: 1310, y: 420, icon: 'doc', tone: 'plum', at: 2 })
        A.pill('Decision and check', { x: 1310, y: 510, icon: 'check', tone: 'sand', at: 3 })
        A.pill('What it must not do', { x: 1310, y: 600, icon: 'lock', tone: 'rust', at: 4 })
        A.card({ x: 1310, y: 700, w: 470, h: 180, title: 'Keep this page', text: 'Your next prompt starts here.', fill: true, tone: 'plum', at: 5 })
      },
    },
  ],
})
