import { lesson } from './words.mjs'

export default lesson(2, {
  title: ['What a server', 'can offer'],
  icon: 'gear',
  slides: [
    {
      chapter: 'Three offers', hue: 'teal', head: ['Tools, resources', 'and prompts'],
      data: { server: 'Orders server', offers: ['Tool: search orders', 'Resource: price list', 'Prompt: weekly summary'] },
      scene(A, d) {
        const svg = A.svgLayer(A.stage)
        A.card({ x: 140, y: 430, w: 400, h: 330, center: true, icon: 'folder', title: d.server, text: 'one program', tone: 'slate', at: 0 })
        A.label('Who decides?', { x: 1360, y: 850, at: 4 })
        ;[['bolt', 'an action to take', 'teal', 'The AI'], ['doc', 'something to read', 'sand', 'You, or the app'], ['star', 'a ready-made request', 'plum', 'You']].forEach(([icon, text, tone, who], i) => {
          const y = 325 + i * 175, line = A.link(svg, 540, 595, 660, y + 80), from = A.t(1 + i)
          A.on((T) => line.draw(A.prog(T, from - 0.2, 0.6)))
          A.card({ x: 660, y, w: 660, h: 158, icon, title: d.offers[i], text, tone, at: 1 + i })
          A.card({ x: 1360, y, w: 420, h: 158, icon: ['spark', 'code', 'users'][i], title: who, tone, fill: true, at: 4 + i * 0.25 })
        })
      },
    },
    {
      chapter: 'The description', hue: 'sand', head: ['Read it', 'as the AI does'],
      data: {
        lines: ['{ "name": "search_orders",', '  "description": "Search orders by keyword.', '     Find a product, a supplier, a problem.', '     Read-only. At most 25, newest first.",', '  "inputSchema": {', '     "query":  words to search for  (required)', '     "status": open, delivered or any', '     "since":  due on or after this date },', '  "annotations": { "readOnlyHint": true } }'],
        first: ['doc', 'Labels and values', 'label left, value right', 'slate', 0],
        about: ['eye', 'The description', 'what, when, and the limits', 'teal', 2],
        input: ['gear', 'The input schema', 'what the tool accepts', 'sand', 3],
        lit: [[1, 3], [4, 7]],
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 990, h: 530, title: 'The description of one tool, shortened', icon: 'code', mono: true, dense: true, at: 0, lines: d.lines.map((text, i) => {
          const inside = ([from, to]) => i >= from && i <= to
          if (i === d.lines.length - 1) return { text, lit: 4, litTone: 'plum' }
          if (inside(d.lit[1])) return { text, lit: inside(d.lit[0]) ? 2 : d.input[4], litTone: 'sand' }
          return inside(d.lit[0]) ? { text, lit: 2, litTone: 'teal' } : d.first[4] === 1 && i === 0 ? { text, lit: 1, litTone: 'slate' } : { text }
        }) })
        ;[d.first, d.about, d.input, ['shield', '“It changes nothing”', 'only a hint, maybe not true', 'plum', 4]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 134, w: 620, h: 128, icon, title, text, tone, fill: i === 3, at }))
      },
    },
    {
      chapter: 'One call', hue: 'slate', head: ['A question', 'and its answer'],
      data: { tool: 'search_orders', args: '"query": "late delivery"', when: { args: 1, hello: 2, ask: 3 } },
      scene(A, d) {
        const w = d.when
        A.flow({ y: 325, h: 235, nodes: [
          { icon: 'search', title: 'Discover', text: 'what is there?', tone: 'slate', at: 0 }, { icon: 'doc', title: 'List', text: 'every tool', tone: 'sand', at: 0.12 },
          { icon: 'spark', title: 'Pick', text: 'the AI chooses', tone: 'teal', at: 0.24 }, { icon: 'send', title: 'Call', text: 'with arguments', tone: 'plum', fill: true, at: 0.36 }, { icon: 'chat', title: 'Result', text: 'comes back', tone: 'green', at: 0.48 },
        ] })
        A.doc({ x: 140, y: 590, w: 990, h: 300, title: 'The call, as a message', icon: 'code', mono: true, dense: true, at: 0.5, lines: [
          { text: '{ "id": 7,', lit: 0.8, litTone: 'slate' }, { text: '  "method": "tools/call",', lit: 0.6, litTone: 'plum' }, { text: `  "params": { "name": "${d.tool}",`, lit: 0.7, litTone: 'teal' }, { text: `     "arguments": { ${d.args} } } }`, lit: w.args, litTone: 'sand' },
        ] })
        A.card({ x: 1160, y: 590, w: 620, h: 140, icon: 'users', title: 'No greeting needed', text: 'the app starts with a request', tone: 'teal', at: w.hello })
        A.card({ x: 1160, y: 750, w: 620, h: 140, icon: 'comment', title: '“What do you support?”', text: 'the app can simply ask', tone: 'plum', at: w.ask })
      },
    },
    {
      chapter: 'Your turn', hue: 'rust', head: ['The id', 'does not exist'],
      ask: { at: 2.5, x: 860, y: 312, w: 920 },
      data: { said: '> The one from last Tuesday', call: ['~ get_order', '    id: "last Tuesday"'], none: 'No order has that id', fix: 'and what will it do next?' },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 670, h: 240, title: 'The call', icon: 'robot', mono: true, dense: true, at: 0, lines: [{ text: d.said, at: 0 }, { text: d.call[0], at: 0.4 }, { text: d.call[1], at: 0.5, lit: 0.6, litTone: 'rust' }] })
        A.card({ x: 140, y: 590, w: 670, h: 145, icon: 'search', title: d.none, text: 'what should the server say?', tone: 'rust', at: 1 })
        A.card({ x: 140, y: 755, w: 670, h: 145, icon: 'eye', title: 'Who reads the message?', text: d.fix, tone: 'plum', at: 2 })
      },
    },
    {
      chapter: 'The answer', hue: 'sage', head: ['An error that', 'helps the AI'],
      data: { lines: ['  "text": "No order ‘last Tuesday’.', '     Ids look like ORD-4471.', '     To find orders by date,', '     use search_orders with since.",'], next: ['What went wrong,', 'and what to try instead'] },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 990, h: 470, title: 'The result', icon: 'code', mono: true, at: 0, lines: [
          { text: '{ "result":' }, ...d.lines.map((text, i) => ({ text, lit: [1, 1.35, 1.65, 1.65][i], litTone: ['rust', 'teal', 'green', 'green'][i] })), { text: '  "isError": true }', tone: 'rust' },
        ] })
        ;[['bell', 'It names the problem', 'the AI does not have to guess', 'rust', 1], ['doc', 'It shows a real id', 'as an example', 'teal', 1.35], ['arrow', 'It names the right tool', 'to use instead', 'green', 1.65]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 160, w: 620, h: 150, icon, title, text, tone, at }))
        A.pill('The next call is usually right', { x: 140, y: 826, icon: 'check', tone: 'green', at: 2 })
        A.badge(`${d.next[0]} <b>${d.next[1]}</b>`, { x: 1270, y: 857, at: 3 })
      },
    },
    {
      chapter: 'How messages travel', hue: 'plum', head: ['On your computer,', 'or on the web'],
      data: { maker: 'Often run by the tool’s maker' },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 1640, h: 130, icon: 'send', title: 'The messages are the same in both cases', text: 'only the way they travel is different', tone: 'slate', at: 0 })
        A.versus({ y: 480, h: 375,
          left: { title: 'Local: stdio', icon: 'folder', tone: 'teal', at: 1, points: [{ text: 'A program your AI app starts', icon: 'play', at: 1.15 }, { text: 'They talk to each other directly', icon: 'chat', at: 1.4 }, { text: 'Not open to the network', icon: 'doc', at: 1.75 }, { text: 'Can do <b>whatever you can do</b>', icon: 'bell', at: 1.88 }] },
          right: { title: 'Remote: over the web', icon: 'globe', tone: 'plum', at: 2, points: [{ text: 'A service at one web address', icon: 'link', at: 2.15 }, { text: d.maker, icon: 'users', at: 2.4 }, { text: 'You sign in to it', icon: 'lock', at: 2.75 }, { text: 'You must <b>trust</b> who runs it', icon: 'bell', at: 2.88 }] } })
      },
    },
    {
      chapter: 'Elicitation', hue: 'teal', head: ['The server', 'asks you'],
      data: {
        ask: 'Summarise this week’s late orders.', call: 'orders: search_orders', from: 'The orders server asks', question: 'Which site?', options: ['North', 'South'], pick: 0,
        found: 'Found 18 late orders at the north site.', why: null, when: { form: 1, old: 2 },
      },
      scene(A, d) {
        const w = d.when, chat = A.chat({ x: 140, y: 325, w: 940, h: 460, title: 'Claude Code', at: 0 })
        chat.say('user', d.ask, { at: 0, cps: 30 })
        chat.say('note', d.call, { at: 0.35, cps: 30 })
        chat.say('ai', d.found, { at: w.form + 0.75, cps: 34 })
        const button = (text) => `<div style="flex:1;border:2px solid var(--line);border-radius:16px;padding:16px 0;text-align:center;font-size:29px;font-weight:600">${text}</div>`
        A.html(`<div style="width:100%"><div class="label">${d.from}</div><h3 style="margin:12px 0 24px">${d.question}</h3><div style="display:flex;gap:20px">${d.options.map(button).join('')}</div></div>`, { cls: 'card', x: 1130, y: 325, w: 650, h: 270, at: d.why ? 1 : 0.6 })
        const x = 1163 + d.pick * 302, click = A.t(w.form) + 1.3
        A.html(d.options[d.pick], { x, y: 478, w: 282, h: 74, at: { sec: click + 0.95 }, how: 'pop', over: true, style: { background: 'var(--teal)', color: 'var(--surface)', borderRadius: '16px', textAlign: 'center', lineHeight: '74px', fontSize: '29px', fontWeight: '600' } })
        A.cursor({ path: [{ at: w.form, x: 1600, y: 700 }, { at: { sec: click }, x: x + 190, y: 535, click: true }] })
        A.card({ x: 1130, y: 635, w: 650, h: 150, icon: 'clock', title: 'Roots and sampling', text: 'old: not for new servers', tone: 'slate', at: w.old })
        if (d.why) A.pill(d.why, { x: 1130, y: 826, icon: 'bell', tone: 'rust', at: 1.5 })
        A.badge('One more fact, <b>from the person</b>', { x: 610, y: 857, at: 0.5 })
      },
    },
  ],
})
