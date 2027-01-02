import { lesson } from './words.mjs'

export default lesson(1, {
  title: ['One standard,', 'many connections'],
  icon: 'link',
  slides: [
    {
      chapter: 'The problem', hue: 'rust', head: ['Every app connects', 'to every system'],
      data: {
        apps: ['Chat app', 'Claude Code', 'Email helper'],
        systems: [['calendar', 'Room bookings', 'who is where'], ['folder', 'Order system', 'what is coming'], ['doc', 'Shared files', 'documents']],
      },
      scene(A, d) {
        const svg = A.svgLayer(A.stage), at0 = A.t(0), broke = A.t(2)
        for (let a = 0; a < 3; a++) for (let s = 0; s < 3; s++) {
          const spot = [640, 395 + a * 165, 1280, 395 + s * 165], line = A.link(svg, ...spot)
          A.on((T) => line.draw(A.prog(T, at0 + 0.5 + (a * 3 + s) * 0.08, 0.7)))
          if (s === 1) {
            const red = A.link(svg, ...spot), path = svg.lastChild
            path.style.stroke = 'var(--rust)'; path.style.strokeWidth = 5
            A.on((T) => red.draw(A.prog(T, broke + a * 0.2, 0.6)))
          }
        }
        d.apps.forEach((title, i) => A.card({ x: 140, y: 325 + i * 165, w: 500, h: 140, icon: ['chat', 'code', 'robot'][i], title, text: 'needs its own connectors', tone: 'teal', at: i * 0.1 }))
        const cards = d.systems.map(([icon, title, text], i) => A.card({ x: 1280, y: 325 + i * 165, w: 500, h: 140, icon, title, text, tone: 'plum', at: 0.2 + i * 0.1 }))
        A.mark(cards[1], { at: 2, kind: 'cross' })
        A.pill('Connector: one app, one system', { x: 140, y: 832, icon: 'link', tone: 'slate', at: 1 })
        A.pill('One change breaks three', { x: 1350, y: 832, icon: 'bell', tone: 'rust', at: 2.4 })
        A.badge('The <b>many-to-many</b> problem', { y: 862, at: 3 })
      },
    },
    {
      chapter: 'Your turn', hue: 'plum', head: ['Count', 'the work'],
      ask: { at: 2.4, x: 880, y: 315, w: 900 },
      data: { systems: 'Six systems', fix: 'when one system changes' },
      scene(A, d) {
        const svg = A.svgLayer(A.stage), from = A.t(1), tile = { justifyContent: 'center', padding: '0', color: 'var(--teal)' }
        A.label('Four AI apps', { x: 140, y: 325, at: 0 })
        for (let i = 0; i < 4; i++) A.html(A.icon(['chat', 'code', 'robot', 'mail'][i], 48), { cls: 'card', x: 140 + i * 172, y: 365, w: 146, h: 110, at: i * 0.08, style: tile })
        for (let i = 0; i < 6; i++) {
          const x = 140 + i * 112, line = A.link(svg, 213, 475, x + 51, 610)
          A.html(A.icon(['calendar', 'folder', 'doc', 'mail', 'users', 'search'][i], 44), { cls: 'card', x, y: 610, w: 102, h: 102, at: 0.4 + i * 0.05, style: { ...tile, color: 'var(--plum)' } })
          A.on((T) => line.draw(A.prog(T, from + 0.3 + i * 0.12, 0.6)))
        }
        A.label(d.systems, { x: 140, y: 728, at: 0.4 })
        A.card({ x: 140, y: 775, w: 662, h: 126, icon: 'gear', title: 'Who fixes the code?', text: d.fix, tone: 'rust', at: 2 })
      },
    },
    {
      chapter: 'The idea', hue: 'sage', head: ['Build each side', 'only once'],
      data: {
        apps: ['Chat app', 'Claude Code', 'Email helper'],
        servers: [['calendar', 'Bookings server'], ['folder', 'Orders server'], ['doc', 'Files server']],
        sum: '4 × 6 = 24 becomes 4 + 6 = 10', gain: ['One fix helps every app', 'in the orders server'], when: 4.5,
      },
      scene(A, d) {
        const svg = A.svgLayer(A.stage), any = A.t(3)
        for (let i = 0; i < 6; i++) {
          const right = i > 2, y = 387 + (i % 3) * 146, p = right ? [1160, 530, 1340, y] : [580, y, 760, 530], line = A.link(svg, ...p), from = A.t(right ? 2 : 1) + (i % 3) * 0.15, dot = A.el(A.stage, 'abs packet')
          A.on((T, now) => {
            line.draw(A.prog(T, from, 0.6))
            const q = (now / 1.6 + i / 3) % 1, at = line.at(q)
            A.put(dot, { x: at.x, y: at.y, o: A.prog(T, any, 0.4) * A.bell(q) })
          })
        }
        A.card({ x: 760, y: 325, w: 400, h: 330, center: true, icon: 'link', title: 'MCP', text: 'one shared language', tone: 'teal', fill: true, at: 0 })
        d.apps.forEach((title, i) => A.card({ x: 140, y: 325 + i * 146, w: 440, h: 128, icon: ['chat', 'code', 'robot'][i], title, text: 'has a client for MCP', tone: 'teal', at: 1 + i * 0.12 }))
        d.servers.forEach(([icon, title], i) => A.card({ x: 1340, y: 325 + i * 146, w: 440, h: 128, icon, title, text: 'one server is enough', tone: 'plum', at: 2 + i * 0.12 }))
        A.pill('Like USB-C: any fits any', { x: 752, y: 685, icon: 'bolt', tone: 'sand', at: 3.4 })
        A.card({ x: 140, y: 770, w: 860, h: 130, icon: 'star', title: d.sum, text: 'we add, we do not multiply', tone: 'plum', fill: true, at: 4 })
        A.card({ x: 1020, y: 770, w: 760, h: 130, icon: 'shield', title: d.gain[0], text: d.gain[1], tone: 'green', at: d.when })
      },
    },
    {
      chapter: 'Open', hue: 'slate', head: ['A standard', 'open to all'],
      scene(A) {
        const svg = A.svgLayer(A.stage), line = A.link(svg, 920, 400, 1000, 400), from = A.t(0.7)
        A.on((T) => line.draw(A.prog(T, from, 0.4)))
        A.card({ x: 140, y: 325, w: 780, h: 150, icon: 'rocket', title: 'November 2024', text: 'released by Anthropic', tone: 'slate', at: 0 })
        A.card({ x: 1000, y: 325, w: 780, h: 150, icon: 'globe', title: 'December 2025', text: 'now with the Agentic AI Foundation', tone: 'slate', at: 0.5 })
        ;[['doc', 'Public rules', 'and public software kits', 'teal', 1], ['code', 'Anyone can build', 'an app or a server', 'plum', 1.4], ['comment', 'Public changes', 'anyone can read the proposals', 'sand', 1.7]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 140 + i * 561, y: 500, w: 518, h: 240, center: true, icon, title, text, tone, at }))
        A.card({ x: 140, y: 765, w: 800, h: 135, icon: 'users', title: 'Many apps support it', text: 'Claude Code, Visual Studio Code and more', tone: 'green', at: 2 })
        A.card({ x: 980, y: 765, w: 800, h: 135, icon: 'folder', title: 'Companies offer servers', text: 'for their own products', tone: 'green', at: 3 })
      },
    },
    {
      chapter: 'The parts', hue: 'teal', head: ['Host, clients', 'and servers'],
      data: { local: ['folder', 'Files server'], hosted: ['calendar', 'Bookings server'], when: { host: 0, seen: 1, two: 2, wall: 3 } },
      scene(A, d) {
        const w = d.when, svg = A.svgLayer(A.stage)
        A.card({ x: 140, y: 390, w: 440, h: 330, center: true, icon: 'code', title: 'Claude Code', text: 'the host: the AI app you use', tone: 'teal', fill: true, at: w.host })
        if (w.seen) A.pill('You can see every setting', { x: 140, y: 745, icon: 'eye', tone: 'slate', at: w.seen })
        ;[[d.local, 'on your computer', 'A', 'sand'], [d.hosted, 'a service on the web', 'B', 'plum']].forEach(([[icon, title], text, name, tone], i) => {
          const y = 350 + i * 260, at = w.two + i * 0.4
          A.card({ x: 720, y, w: 440, h: 150, icon: 'link', title: `Client ${name}`, text: 'one connection', tone, at })
          A.card({ x: 1320, y, w: 460, h: 150, icon, title, text, tone, at: at + 0.2 })
          ;[[580, 555, 720, y + 75, 0], [1160, y + 75, 1320, y + 75, 0.2]].forEach(([x1, y1, x2, y2, more], k) => {
            const line = A.link(svg, x1, y1, x2, y2), from = A.t(at + more), dot = A.el(A.stage, 'abs packet')
            A.on((T, now) => {
              line.draw(A.prog(T, from, 0.6))
              const q = (now / 1.8 + (i + k) / 3) % 1, p = line.at(q)
              A.put(dot, { x: p.x, y: p.y, o: A.prog(T, from + 0.6, 0.4) * A.bell(q) })
            })
          })
        })
        const wall = A.el(A.stage, 'abs', '', { left: 720, top: 553, width: 1060, height: 0, borderTop: '4px dashed var(--rust)', transformOrigin: 'left' }), from = A.t(w.wall)
        A.on((T) => { const p = A.prog(T, from, 0.8, A.ease.io); A.put(wall, { sx: p, o: p ? 1 : 0 }) })
        A.badge('A server sees only <b>what its own client sends</b>', { y: 862, at: w.wall + 0.3 })
      },
    },
    {
      chapter: 'What it changes', hue: 'plum', head: ['Connected is', 'not an expert'],
      data: {
        myth: '“Now it is an expert in our system”', does: 'does the work', result: 'only text',
        cards: [['bell', 'Unclear description?', 'the AI has to guess', 'rust', 3], ['folder', 'A very long result?', 'less room for your chat', 'sand', 4], ['shield', 'What helps', 'clear text, good limits', 'plum', 5, true]],
      },
      scene(A, d) {
        const myth = A.card({ x: 140, y: 325, w: 1640, h: 130, icon: 'chat', title: d.myth, tone: 'slate', at: 0 })
        A.mark(myth, { at: 1, kind: 'cross' })
        A.flow({ y: 480, h: 254, nodes: [
          { icon: 'doc', title: 'Tool list', text: 'descriptions', tone: 'sand', at: 2 }, { icon: 'spark', title: 'The AI', text: 'picks a tool', tone: 'teal', at: 2.2 },
          { icon: 'shield', title: 'The app', text: 'asks you first', tone: 'green', at: 2.4 }, { icon: 'gear', title: 'Server', text: d.does, tone: 'plum', at: 2.6 }, { icon: 'chat', title: 'Result', text: d.result, tone: 'slate', at: 2.8 },
        ] })
        d.cards.forEach(([icon, title, text, tone, at, fill], i) => A.card({ x: 140 + i * 561, y: 760, w: 518, h: 138, icon, title, text, tone, fill, at }))
      },
    },
  ],
})
