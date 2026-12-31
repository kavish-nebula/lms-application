import { lesson } from './words.mjs'

export default lesson(2, {
  title: ['The context window:', 'what an agent can see'],
  icon: 'eye',
  slides: [
    {
      chapter: 'The desk', hue: 'teal', head: ['Everything it knows', 'is on one desk'],
      data: {
        pile: [['gear', 'The harness', 'its rules, its tools'], ['star', 'Standing instructions', 'your lasting rules'], ['chat', 'Your messages', 'the brief, corrections'], ['folder', 'Files it reads', 'sheets, documents'], ['search', 'Results it gets', 'searches, exports']],
        when: [2.08, 2.44, 2.66, 2.8, 2.9],
      },
      scene(A, d) {
        const desk = A.el(A.stage, 'abs', '', { left: 110, top: 842, width: 1010, height: 14, borderRadius: 7, background: 'linear-gradient(90deg, var(--teal), var(--plum))' })
        A.show(desk, 0)
        A.text('The desk is the context window', { x: 140, y: 866, size: 26, at: 0 })
        const own = A.t(3)
        d.pile.forEach(([icon, title, text], i) => {
          const e = A.html(`${A.icon(icon, 40)}<h3 style="width:400px">${title}</h3><p style="margin:0">${text}</p>`, { cls: `card t-${['slate', 'sand', 'teal', 'plum', 'rust'][i]}`, x: 140, y: 748 - i * 94, w: 950, h: 84, at: d.when[i], style: { color: `var(--${['slate', 'sand', 'teal', 'plum', 'rust'][i]})` } })
          if (i > 2) A.on((T) => { e.style.outline = T >= own ? '4px solid var(--plum)' : '' })
        })
        A.card({ x: 1170, y: 372, w: 610, h: 178, icon: 'robot', title: 'Its own work', text: 'fills most of the desk', tone: 'plum', fill: true, at: 3 })
        A.card({ x: 1170, y: 570, w: 610, h: 125, icon: 'check', title: 'On the desk', text: 'it can use it', tone: 'teal', at: 1 })
        A.card({ x: 1170, y: 710, w: 610, h: 125, icon: 'cross', title: 'Not on the desk', text: 'it does not know it', tone: 'rust', at: 1.5 })
      },
    },
    {
      chapter: 'Every step', hue: 'plum', head: ['The whole pile', 'is sent every time'],
      scene(A) {
        const tones = ['slate', 'sand', 'plum', 'teal']
        for (const n of [0, 1, 2, 3]) {
          const x = 140 + n * 245, at = n < 3 ? 2.1 + n * 0.25 : 3.35
          for (let k = 0; k <= n; k++) A.card({ x, y: 735 - k * 102, w: 225, h: 92, center: true, title: `Task ${k + 1}`, tone: tones[k], fill: k === n, at: { sec: A.t(at) + k * 0.12 } })
          A.text(`In task ${n + 1}`, { x, y: 845, w: 225, size: 26, at, style: { textAlign: 'center' } })
        }
        A.card({ x: 1170, y: 325, w: 610, h: 130, icon: 'spark', title: 'No memory', text: 'of the step before', tone: 'rust', at: 1 })
        A.card({ x: 1170, y: 470, w: 610, h: 130, icon: 'repost', title: 'Sent again', text: 'the whole conversation', tone: 'plum', at: 2 })
        A.card({ x: 1170, y: 615, w: 610, h: 130, icon: 'clock', title: 'Old tasks stay', text: 'and are read again every time', tone: 'sand', at: 3 })
        A.card({ x: 1170, y: 760, w: 610, h: 130, icon: 'star', title: 'One task per session', text: 'then start a new one', tone: 'teal', fill: true, at: 4 })
      },
    },
    {
      chapter: 'Your turn', hue: 'rust', head: ['Two hours in,', 'it is nearly full'],
      ask: { at: 3, x: 900, y: 310, w: 880 },
      data: { rule: '“Never edit the sheet Final”', pile: ['Files it read', 'Long exports', 'Failed attempts', 'More results'] },
      scene(A, d) {
        const rule = A.card({ x: 140, y: 700, w: 700, h: 125, icon: 'star', title: 'Your rule', text: d.rule, tone: 'plum', at: 0 }), low = A.t(1)
        A.on((T) => { rule.style.outline = T >= low ? '4px solid var(--plum)' : '' })
        d.pile.forEach((title, i) => A.html(`<h3>${title}</h3>`, { cls: `card t-${['slate', 'sand', 'rust', 'slate'][i]}`, x: 140, y: 618 - i * 76, w: 700, h: 68, at: { sec: A.t(0) + 0.3 + i * 0.3 }, style: { color: `var(--${['slate', 'sand', 'rust', 'slate'][i]})` } }))
        A.pill('Typed two hours ago', { x: 140, y: 840, icon: 'clock', tone: 'plum', at: 1.2 })
        const limit = A.el(A.stage, 'abs', '', { left: 120, top: 374, width: 740, height: 6, borderRadius: 3, background: 'var(--rust)' })
        A.show(limit, 2.4)
        A.text('The window ends here', { x: 140, y: 326, size: 28, tone: 'rust', at: 2.4 })
      },
    },
    {
      chapter: 'Compaction', hue: 'slate', head: ['The main part stays,', 'a rule can get lost'],
      data: {
        before: ['Your brief, word for word', '“Never edit the sheet Final”', '12 files read in full', '3 failed attempts, in detail'],
        after: ['Fixing the order totals', 'Important numbers', 'The rule about Final'],
        lasting: ['A rule for the whole project', 'should never be only in the chat.'],
      },
      scene(A, d) {
        const svg = A.svgLayer(A.stage), line = A.link(svg, 890, 500, 1030, 500), go = A.t(1.2)
        const doc = A.doc({ x: 140, y: 325, w: 750, h: 342, title: 'Before: the whole conversation', icon: 'chat', at: 0, lines: d.before.map((text, i) => ({ text, ...(i === 1 ? { lit: 2.6, litTone: 'rust' } : {}) })) })
        A.strike(doc.querySelectorAll('.line span')[1], { at: 2.75 })
        A.on((T) => line.draw(A.prog(T, go, 0.6)))
        for (const k of [0, 1]) {
          const dot = A.el(A.stage, 'abs packet')
          A.on((T, now) => { const q = (now / 1.6 + k / 2) % 1, p = line.at(q); A.put(dot, { x: p.x, y: p.y, o: A.prog(T, go + 0.5, 0.4) * A.bell(q) }) })
        }
        A.doc({ x: 1030, y: 355, w: 750, h: 284, title: 'After: a summary', at: 1.4, lines: [
          { text: d.after[0], at: 1.55, tick: 2.35 },
          { text: d.after[1], at: 1.75, tick: 2.45 },
          { text: d.after[2], at: 2.75, tick: 2.85, cross: true, tone: 'rust' },
        ] })
        A.card({ x: 140, y: 715, w: 1640, h: 165, icon: 'lock', title: d.lasting[0], text: d.lasting[1], tone: 'plum', fill: true, at: 3 })
      },
    },
    {
      chapter: 'Context rot', hue: 'sage', head: ['On a full desk,', 'details get missed'],
      scene(A) {
        // sixty things on the desk; the one that matters fades as the others arrive, and comes back when they go
        const start = A.t(0), full = A.t(1.8), clear = A.t(3), back = A.t(4)
        A.html('', { cls: 'card', x: 140, y: 325, w: 820, h: 490, at: 0, over: true })
        for (let i = 0; i < 60; i++) {
          const key = i === 24, rank = (i * 37) % 60
          const e = A.el(A.stage, 'abs', '', { left: 172 + (i % 10) * 77, top: 357 + Math.floor(i / 10) * 73, width: 62, height: 58, borderRadius: 12, background: `var(--${key ? 'rust' : 'slate'})` })
          const from = start + 0.3 + (rank < 8 ? 0 : ((rank - 8) / 52) * (full - start - 0.5)), gone = clear + (rank / 60) * (back - clear) * 0.7
          A.on((T) => {
            const crowd = A.clamp((T - start - 0.5) / (full - start)) * (1 - A.prog(T, clear, (back - clear) * 0.8))
            const here = A.prog(T, from, 0.35) * (rank < 8 ? 1 : 1 - A.prog(T, gone, 0.4))
            A.put(e, key ? { o: A.prog(T, start + 0.2, 0.4) * (1 - 0.72 * crowd), s: 1.06 - 0.1 * crowd } : { o: here * 0.34, s: 0.8 + 0.2 * here })
          })
        }
        A.pill('The detail that matters', { x: 140, y: 832, icon: 'star', tone: 'rust', at: 0.5 })
        A.card({ x: 1030, y: 325, w: 750, h: 130, icon: 'eye', title: 'Limited attention', text: 'every extra token takes some of it', tone: 'plum', at: 1 })
        A.card({ x: 1030, y: 470, w: 750, h: 130, icon: 'pulse', title: 'Context rot', text: 'the model misses more details', tone: 'rust', at: 2 })
        A.card({ x: 1030, y: 615, w: 750, h: 130, icon: 'check', title: 'Short and useful', text: 'works better than long and complete', tone: 'green', at: 3 })
        A.card({ x: 1030, y: 760, w: 750, h: 130, icon: 'repost', title: 'New task, new session', text: 'better answers, smaller bill', tone: 'teal', fill: true, at: 4 })
      },
    },
    {
      chapter: 'Context engineering', hue: 'plum', head: ['Only what it needs', 'on the desk'],
      data: {
        where: 'Where things are: orders, sign-up form',
        rules: 'Lasting rules, from their file',
        paste: ['Paste every document', 'it fills the desk before the work starts'],
        noise: ['340 search results', '12 long documents'],
        extra: null, // a second benefit, in the fields that have one
        when: { task: 2, rules: 3, sub: 4, own: 4.5, back: 4.8 }, // own: the sub-agent’s window; back: its summary
      },
      scene(A, d) {
        const { task, rules, sub, own, back } = d.when
        A.doc({ x: 140, y: 325, w: 800, h: 342, title: 'Your session', icon: 'chat', at: 0.4, lines: [
          { text: d.where, at: 1.5, tick: 1.7 },
          { text: 'One task', at: task, tick: task + 0.15 },
          { text: d.rules, at: rules, tick: rules + 0.12 },
          { text: 'A short summary from the sub-agent', at: back + 0.05, tone: 'teal', lit: back + 0.05 },
        ] })
        A.card({ x: 140, y: 710, w: 800, h: 160, icon: 'spark', title: 'Context engineering', text: 'the step after writing good prompts', tone: 'plum', at: 0, ...(d.extra ? { out: 2 } : {}) })
        if (d.extra) A.card({ x: 140, y: 710, w: 800, h: 160, icon: 'shield', title: d.extra[0], text: d.extra[1], tone: 'green', at: [2, 0.35] })
        const no = A.card({ x: 1020, y: 325, w: 760, h: 150, icon: 'folder', title: d.paste[0], text: d.paste[1], tone: 'rust', at: 1 })
        A.mark(no, { at: 1.2, kind: 'cross' })
        A.doc({ x: 1020, y: 528, w: 760, h: 342, title: 'A sub-agent, in its own window', icon: 'robot', at: sub, lines: [
          { text: d.noise[0], at: own },
          { text: d.noise[1], at: own + 0.07 },
          { text: 'Searches that found nothing', at: own + 0.14 },
          { text: 'Gives back: a summary', at: back, tone: 'teal', lit: back + 0.05 },
        ] })
      },
    },
    {
      chapter: 'The file', hue: 'teal', head: ['Write down what', 'it cannot find'],
      data: {
        file: 'Standing instructions',
        lines: [['# How to check your work', 0], ['- The sheet total must match the order system.', 0], ['# Decisions we have made', 1], ['- Dates are written day, month, year.', 1], ['- A customer counts as active after one order.', 1], ['# Traps', 2], ['- The sheet Final feeds the website. Never edit it.', 2], ['- Orders marked TEST are not real. Leave them out.', 2]],
        when: [3.05, 3.4, 3.7],
        names: ['Many names', 'one is a memory file'],
        out: ['No background', 'it can look that up'],
        in: 'checks, decisions, traps',
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 1080, h: 480, title: d.file, mono: true, dense: true, at: 0, lines: d.lines.map(([text, g]) => ({ text, ...(text[0] === '#' ? { tone: ['teal', 'plum', 'rust'][g] } : {}), lit: d.when[g], litTone: ['teal', 'plum', 'rust'][g] })) })
        A.card({ x: 1280, y: 325, w: 500, h: 150, icon: 'folder', title: d.names[0], text: d.names[1], tone: 'plum', at: 1 })
        A.card({ x: 1280, y: 490, w: 500, h: 150, icon: 'cross', title: d.out[0], text: d.out[1], tone: 'slate', at: 2 })
        A.card({ x: 1280, y: 655, w: 500, h: 150, icon: 'check', title: 'What is in it', text: d.in, tone: 'teal', fill: true, at: 3 })
        A.badge('On the desk <b>at the start</b> of every session', { y: 865, at: 1.6 })
      },
    },
  ],
})
