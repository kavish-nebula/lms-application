import { lesson } from './words.mjs'

export default lesson(1, {
  title: ['From chatbot', 'to agent'],
  icon: 'robot',
  slides: [
    {
      chapter: 'The model', hue: 'teal', head: ['A model alone', 'can only answer'],
      data: {
        ask: 'Why don’t the totals in our order sheet add up?',
        reply: ['I can’t see your spreadsheet, so I can only guess.', 'Common causes: a row left out, or a filter hiding rows.'],
        unseen: 'your spreadsheet',
        still: 'copying things, doing every check',
      },
      scene(A, d) {
        const chat = A.chat({ x: 140, y: 330, w: 1000, h: 500, title: 'Chat assistant, no tools', at: 0 })
        chat.say('user', d.ask, { at: 1, cps: 20 })
        chat.say('ai', d.reply[0], { at: 3, cps: 26 })
        chat.say('ai', d.reply[1], { at: 3.5, cps: 26 })
        A.card({ x: 1200, y: 330, w: 580, h: 155, icon: 'spark', title: 'The model alone', text: 'no tools for now', tone: 'plum', at: 2 })
        A.card({ x: 1200, y: 502, w: 580, h: 155, icon: 'eye', title: 'It cannot see', text: d.unseen, tone: 'rust', at: 3 })
        A.card({ x: 1200, y: 675, w: 580, h: 155, icon: 'users', title: 'You do the work', text: d.still, fill: true, at: 4 })
      },
    },
    {
      chapter: 'The harness', hue: 'plum', head: ['The model decides,', 'the harness acts'],
      data: {
        tools: [['folder', 'Files', 'read and edit'], ['mail', 'Email', 'search and draft'], ['globe', 'Web', 'search and open']],
        rules: [['shield', 'Permissions'], ['lock', 'Limits'], ['doc', 'Logs']],
        when: [3.57, 3.77, 3.92],
      },
      scene(A, d) {
        A.html('', { cls: 'card', x: 140, y: 325, w: 1070, h: 375, at: 0.5, over: true })
        const svg = A.svgLayer(A.stage)
        A.card({ x: 180, y: 415, w: 460, h: 250, center: true, icon: 'spark', title: 'The model', text: 'decides what to do next', tone: 'plum', at: 0 })
        A.label('The harness: a program around the model', { x: 185, y: 355, at: 1 })
        A.card({ x: 710, y: 415, w: 460, h: 250, center: true, icon: 'gear', title: 'The harness', text: 'runs the tools', tone: 'teal', fill: true, at: 2.5 })
        const ask = A.link(svg, 640, 540, 710, 540), go = A.t(2.5)
        A.on((T) => ask.draw(A.prog(T, go, 0.5)))
        d.tools.forEach(([icon, title, text], i) => {
          const y = 325 + i * 128, line = A.link(svg, 1170, 540, 1300, y + 59), from = A.t(0) + i * 0.15, dot = A.el(A.stage, 'abs packet')
          A.card({ x: 1300, y, w: 480, h: 119, icon, title, text, tone: 'slate', at: { sec: from } })
          A.on((T, now) => {
            line.draw(A.prog(T, go + 0.3, 0.6))
            const q = (now / 1.8 + i / 3) % 1, p = line.at(q)
            A.put(dot, { x: p.x, y: p.y, o: A.prog(T, go + 0.9, 0.4) * A.bell(q) })
          })
        })
        d.rules.forEach(([icon, title], i) => A.card({ x: 140 + i * 571, y: 750, w: 498, h: 130, icon, title, tone: 'sand', at: d.when[i] }))
      },
    },
    {
      chapter: 'One tool call', hue: 'slate', head: ['A tool call', 'is only a request'],
      ask: { at: 4.7, x: 800, y: 310, w: 980 },
      data: {
        wants: 'open the order sheet',
        runs: 'the sheet is opened',
        truth: ['It asked.', 'Another program opened it.'],
      },
      scene(A, d) {
        const steps = [['spark', 'The model asks', d.wants, 'plum', 2], ['shield', 'The harness checks', 'is this allowed?', 'teal', 3], ['gear', 'The tool runs', d.runs, 'slate', 3.46], ['doc', 'The result comes back', 'as text, for the model to read', 'sand', 3.7]]
        steps.forEach(([icon, title, text, tone, at], i) => A.card({ x: 140, y: 320 + i * 143, w: 620, h: 128, icon, title, text, tone, at }))
        A.card({ x: 800, y: 320, w: 980, h: 160, icon: 'lock', title: 'The model never acts by itself', text: 'It only writes a request.', tone: 'rust', at: 1, out: 4.6 })
        A.card({ x: 800, y: 500, w: 980, h: 160, icon: 'eye', title: d.truth[0], text: d.truth[1], tone: 'teal', at: 4, out: 4.6 })
      },
    },
    {
      chapter: 'The loop', hue: 'teal', head: ['Look, act,', 'check, repeat'],
      data: {
        clue: '“Locked by another user”',
        moves: ['Look for a copy of the file', 'Work on the copy', 'Check the totals again'],
        when: [1.15, 1.45, 1.7],
        ring: [['Look around', 'read, search'], ['Do something', 'edit, draft'], ['See the result', 'totals, output']],
        ringAt: [2.45, 2.62, 2.8],
      },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 700, h: 165, icon: 'bell', title: d.clue, text: 'the model reads it and decides', tone: 'rust', at: 0 })
        A.doc({ x: 140, y: 530, w: 700, h: 290, title: 'What it might do next', icon: 'robot', at: 0.8, lines: d.moves.map((text, i) => ({ text, at: d.when[i] })) })
        const cx = 1330, cy = 605, r = 215, from = A.t(d.ringAt[0]), many = A.t(3)
        const ring = A.el(A.stage, 'abs', `<svg width="520" height="520" viewBox="-260 -260 520 520"><circle r="${r}" fill="none" stroke="var(--teal)" stroke-width="5" pathLength="1" stroke-dasharray="1" transform="rotate(-90)" opacity=".5"/></svg>`, { left: cx - 260, top: cy - 260 })
        const line = ring.querySelector('circle')
        A.on((T) => line.setAttribute('stroke-dashoffset', (1 - A.prog(T, from, 2, A.ease.io)).toFixed(3)))
        for (const k of [0, 1, 2]) {
          const dot = A.el(A.stage, 'abs packet')
          A.on((T, now) => { const a = -Math.PI / 2 + (now / 4 + k / 3) * Math.PI * 2; A.put(dot, { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, o: A.prog(T, k ? many : from + 1.5, 0.5) }) })
        }
        const at = [[cx - 215, cy - r - 65], [cx + 20, cy + 60], [cx - 450, cy + 60]]
        d.ring.forEach(([title, text], i) => A.card({ x: at[i][0], y: at[i][1], w: 430, h: 140, icon: ['search', 'gear', 'check'][i], title, text, tone: ['teal', 'plum', 'green'][i], at: d.ringAt[i] }))
        A.text('dozens of rounds', { x: cx - 150, y: cy - 20, w: 300, size: 34, tone: 'teal', at: 3.3, style: { textAlign: 'center' } })
      },
    },
    {
      chapter: 'The check', hue: 'sage', head: ['Every step needs', 'a real result'],
      data: {
        title: 'One wrong total, two rounds of the loop',
        trace: ['Compare the sheet with the order system', 'MISMATCH  sheet 4,180, system 4,380', 'Search the sheet for orders of 200', 'Read row 57: "200" is stored as text', 'Edit row 57: store 200 as a number', 'Compare the two again', 'MATCH  sheet 4,380, system 4,380'],
        signals: [1.27, 1.43, 1.55, 1.85], // the wrong result, the search, what it read, the match
      },
      scene(A, d) {
        const [bad, found, read, good] = d.signals
        const lit = { 1: [bad, 'rust'], 2: [found, 'teal'], 3: [read, 'plum'], 6: [good, 'green'] }
        A.doc({ x: 140, y: 325, w: 1080, h: 520, title: d.title, icon: 'repost', mono: true, at: 0, lines: d.trace.map((text, i) => ({
          text, ...(lit[i] ? { lit: lit[i][0], litTone: lit[i][1] } : {}), ...(i === 1 ? { tick: bad + 0.05, cross: true } : i === 6 ? { tick: good + 0.05 } : {}),
        })) })
        A.card({ x: 1280, y: 325, w: 500, h: 160, icon: 'pulse', title: 'Real results', text: 'each step follows one', tone: 'teal', at: 1 })
        A.card({ x: 1280, y: 505, w: 500, h: 160, icon: 'thumb', title: 'With no check', text: 'it stops when it looks right', tone: 'rust', at: 2 })
        A.card({ x: 1280, y: 685, w: 500, h: 160, icon: 'check', title: 'Give it a check', text: 'one that it can run', tone: 'teal', fill: true, at: 3 })
      },
    },
    {
      chapter: 'The choice', hue: 'plum', head: ['Do you know', 'all the steps?'],
      data: {
        fixed: ['Summarise', 'Tag it', 'Done'],
        open: ['Look', 'A row left out?', 'A number typed as text?', 'Something else?'],
      },
      scene(A, d) {
        const svg = A.svgLayer(A.stage)
        const join = (at, ...p) => { const line = A.link(svg, ...p), from = A.t(at); A.on((T) => line.draw(A.prog(T, from, 0.5))) }
        A.card({ x: 140, y: 315, w: 1640, h: 145, icon: 'star', title: 'Start with the simplest thing that works', text: 'from Anthropic’s guide to building agents', tone: 'sand', at: 0 })
        A.card({ x: 140, y: 495, w: 520, h: 165, icon: 'arrow', title: 'A workflow', text: 'cheaper, and easy to predict', tone: 'teal', at: 1 })
        d.fixed.forEach((title, i) => {
          const x = 740 + i * 360, at = 1.25 + i * 0.12
          A.card({ x, y: 525, w: 320, h: 105, center: true, title, tone: 'teal', at })
          if (i) join(at, x - 40, 577, x, 577)
        })
        A.card({ x: 140, y: 700, w: 520, h: 165, icon: 'robot', title: 'An agent', text: 'when the next step depends on what it finds', tone: 'plum', fill: true, at: 2 })
        A.card({ x: 740, y: 730, w: 320, h: 105, center: true, title: d.open[0], tone: 'plum', at: 2.3 })
        d.open.slice(1).forEach((text, i) => {
          const y = 690 + i * 68, at = 2.5 + i * 0.13
          join(at, 1060, 782, 1200, y + 29)
          A.pill(text, { x: 1200, y, icon: 'search', tone: ['plum', 'rust', 'slate'][i], at })
        })
      },
    },
  ],
})
