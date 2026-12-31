import { lesson } from './words.mjs'

export default lesson(1, {
  title: ['An agent', 'in your terminal'],
  icon: 'code',
  slides: [
    {
      chapter: 'The loop', hue: 'teal', head: ['It works inside', 'your project'],
      data: { act: 'edits code, runs commands' },
      scene(A, d) {
        A.html('', { cls: 'card', x: 140, y: 330, w: 1210, h: 480, at: 0, over: true })
        A.label('Your project folder', { x: 185, y: 362, at: 0 })
        const svg = A.svgLayer(A.stage), parts = [['search', 'Looks', 'reads files, searches', 'teal'], ['gear', 'Acts', d.act, 'plum'], ['check', 'Checks', 'checks the result', 'green']]
        const join = (...p) => A.link(svg, ...p)
        const lines = [join(510, 535, 575, 535), join(905, 535, 970, 535), join(1140, 660, 350, 660, -110)]
        parts.forEach(([icon, title, text, tone], i) => A.card({ x: 180 + i * 395, y: 415, w: 340, h: 245, center: true, icon, title, text, tone, at: 1 + i * 0.22 }))
        lines.forEach((line, i) => {
          const from = A.t(1.22 + i * 0.22), dot = A.el(A.stage, 'abs packet')
          A.on((T, now) => {
            line.draw(A.prog(T, from, 0.7, A.ease.io))
            const q = (now / 2 + i / 3) % 1, p = line.at(q)
            A.put(dot, { x: p.x, y: p.y, o: A.prog(T, from + 0.8, 0.4) * A.bell(q) })
          })
        })
        A.card({ x: 1410, y: 330, w: 370, h: 300, center: true, icon: 'users', title: 'You are in control', text: 'stop it or correct it', tone: 'plum', fill: true, at: 2 })
        A.card({ x: 1410, y: 660, w: 370, h: 150, icon: 'bolt', title: 'Escape', text: 'stops it', tone: 'rust', at: 2.4 })
        A.badge('Every good habit makes <b>one part of this loop</b> stronger', { y: 862, at: 3 })
      },
    },
    {
      chapter: 'Getting started', hue: 'slate', head: ['Install it, then', 'pick the folder'],
      data: {
        folder: '$ cd ~/code/roombook',
        go: 2,
        cards: [['bolt', 'One line installs it', 'on every system', 'teal', 0.4], ['repost', 'It updates itself', 'if you install it this way', 'sand', 1], ['folder', 'Your project folder', 'what it can see and change', 'plum', 3]],
        never: false, // the third card is a warning
      },
      scene(A, d) {
        A.doc({ x: 140, y: 330, w: 1080, h: 460, title: 'Terminal', icon: 'code', mono: true, at: 0, lines: [
          { text: '# macOS, Linux, WSL', tone: 'slate' }, { text: '$ curl -fsSL https://claude.ai/install.sh | bash', lit: [0, d.go] },
          { text: '# Windows PowerShell', tone: 'slate', at: 0.6 }, { text: '$ irm https://claude.ai/install.ps1 | iex', at: 0.6 },
          { text: d.folder, at: d.go, lit: d.go, litTone: 'plum' }, { text: '$ claude', at: d.go + 0.6 },
        ] })
        d.cards.forEach(([icon, title, text, tone, at], i) => {
          const c = A.card({ x: 1280, y: 330 + i * 157, w: 500, h: 146, icon, title, text, tone, fill: i === 2 && !d.never, at })
          if (i === 2 && d.never) A.mark(c, { at: at + 0.4, kind: 'cross' })
        })
      },
    },
    {
      chapter: 'First questions', hue: 'plum', head: ['Ask before', 'you change'],
      data: {
        what: ['A repository, or repo', 0],
        asks: [['What does this do?', 1.15], ['Where is the booking page built?', 1.5], ['How do the tests run?', 1.8]],
        look: ['~ Search "booking" in web/ and server/', '~ Read web/src/pages/Book.tsx', '~ Read server/routes/bookings.ts', 'web/ is the page. server/ saves bookings,', 'and nothing checks them first.', 'npm test runs all the tests.'],
        reads: 3,
        tests: 2,
        gain: 3.5,
      },
      scene(A, d) {
        if (d.what) A.pill(d.what[0], { x: 140, y: 325, icon: 'folder', tone: 'slate', at: d.what[1] })
        d.asks.forEach(([title, at], i) => A.card({ x: 140, y: 405 + i * 136, w: 620, h: 122, icon: ['chat', 'search', 'check'][i], title, tone: ['teal', 'plum', 'sand'][i], at }))
        A.doc({ x: 820, y: 325, w: 960, h: 460, title: 'What Claude does by itself', icon: 'code', mono: true, at: Math.min(d.tests, d.reads), lines: d.look.map((text, i) => ({
          text, at: i < 3 ? { sec: A.t(d.reads) + i * 0.35 } : i < 5 ? d.gain - 0.12 : d.tests, ...(i === 5 ? { lit: d.tests, litTone: 'sand' } : i > 2 ? { lit: d.gain, litTone: 'teal' } : {}),
        })) })
        A.badge('You learn <b>how the code works</b>, and if Claude understood it', { y: 864, at: d.gain })
      },
    },
    {
      chapter: 'Your turn', hue: 'rust', head: ['Reading is free,', 'changing is not'],
      ask: { at: 3.6, x: 860, y: 315, w: 920 },
      data: { file: '~ Write clash.test.ts' },
      scene(A, d) {
        const read = A.card({ x: 140, y: 325, w: 660, h: 145, icon: 'eye', title: 'Reading and searching', text: 'no permission needed', tone: 'green', at: 0 })
        A.mark(read, { at: 0.5 })
        A.card({ x: 140, y: 490, w: 660, h: 145, icon: 'gear', title: 'Edits and commands', text: 'Manual mode waits for you', tone: 'rust', at: 1 })
        A.doc({ x: 140, y: 660, w: 660, h: 225, title: 'Manual mode', icon: 'code', mono: true, at: 2, lines: [{ text: d.file, at: 2.3 }, { text: '$ npm test', at: 2.7, lit: 2.7, litTone: 'plum' }] })
      },
    },
    {
      chapter: 'The question', hue: 'sand', head: ['Read the command,', 'then answer'],
      data: {
        file: '~ Write server/lib/clash.test.ts',
        lit: { command: 0, always: 1, no: 2 },
        cards: [['eye', 'Read it, every time', 'before you answer', 'teal', 0], ['check', 'From now on', 'for safe, repeated commands', 'plum', 1], ['chat', 'You can say no', 'say what you want instead', 'sand', 2], ['bell', 'Saying yes too fast?', 'add rules, or change the mode', 'rust', 3]],
      },
      scene(A, d) {
        A.doc({ x: 140, y: 330, w: 1000, h: 518, title: 'Claude Code asks', icon: 'code', mono: true, at: 0, lines: [
          { text: d.file, tone: 'slate' }, { text: 'Bash command: npm test', lit: d.lit.command, litTone: 'teal' }, { text: 'Do you want to proceed?' },
          { text: '1. Yes' }, { text: '2. Yes, and don’t ask again for: npm test *', lit: d.lit.always, litTone: 'plum' }, { text: '3. Yes, and switch to auto mode' }, { text: '4. No', lit: d.lit.no, litTone: 'sand' },
        ] })
        const h = (518 - (d.cards.length - 1) * 14) / d.cards.length
        d.cards.forEach(([icon, title, text, tone, at], i) => A.card({ x: 1200, y: 330 + i * (h + 14), w: 580, h, icon, title, text, tone, at }))
      },
    },
    {
      chapter: 'The modes', hue: 'teal', head: ['Five modes', 'on one dial'],
      data: { bypass: 'only in a container you can delete', auto: 'a second AI model checks each action' },
      scene(A, d) {
        const cx = 620, cy = 790, r = 270
        const modes = [['Manual', 'users', 'asks before most changes', 'sand'], ['Accept edits', 'doc', 'edits files, still asks before most commands', 'teal'], ['Plan', 'search', 'writes a plan, edits nothing', 'slate'], ['Bypass', 'unlock', d.bypass, 'rust'], ['Auto', 'shield', d.auto, 'green']]
        const angle = (i) => -164 + i * 37
        A.html(`<svg width="600" height="320" viewBox="-300 -300 600 320"><path d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0" fill="none" stroke="var(--line)" stroke-width="26" stroke-linecap="round"/></svg>`, { x: cx - 300, y: cy - 300, w: 600, h: 320, at: 0, over: true })
        const needle = A.el(A.stage, 'abs', '', { left: cx, top: cy - 7, width: r - 45, height: 14, borderRadius: 7, transformOrigin: '0 50%', background: 'linear-gradient(90deg, var(--plum), var(--rust))' })
        const hub = A.el(A.stage, 'abs', '', { left: cx - 32, top: cy - 32, width: 64, height: 64, borderRadius: 32, background: 'var(--plum)' })
        const starts = modes.map((_, i) => A.t(i + 1)), first = A.t(0)
        A.on((T) => {
          let a = angle(0)
          starts.forEach((s, i) => { if (i) a += (angle(i) - angle(i - 1)) * A.prog(T, s, 0.7, A.ease.io) })
          A.put(needle, { rz: a, o: A.prog(T, first, 0.5) })
          A.put(hub, { o: A.prog(T, first, 0.5) })
        })
        modes.forEach(([title, icon, text, tone], i) => {
          const a = (angle(i) * Math.PI) / 180, w = [170, 240, 150, 170, 150][i]
          A.pill(title, { x: cx + Math.cos(a) * (r + 130) - w / 2, y: cy + Math.sin(a) * (r + 75) - 30, tone, at: { sec: A.t(0) + 0.3 + i * 0.12 } })
          A.card({ x: 1180, y: 330, w: 600, h: 330, center: true, icon, title, text, tone, at: i + 1, ...(i < 4 ? { out: i + 2 } : {}) })
        })
        A.card({ x: 1180, y: 700, w: 600, h: 160, icon: 'lock', title: 'Deny rules', text: 'work in every mode', tone: 'plum', fill: true, at: 6 })
      },
    },
    {
      chapter: 'The diff', hue: 'rust', head: ['The diff shows', 'what it did'],
      data: {
        diff: ['web/src/pages/Book.tsx        +6 -0', 'server/routes/bookings.ts     +14 -1', 'server/lib/clash.ts           +24 -0', 'data/live/bookings.json       +0 -3', '+ const clash = findClash(booking, allBookings)', '+ if (clash) return refuse(res, clash)'],
        bad: 3,
        why: ['Real bookings removed?', 'you never asked for that'],
      },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 800, h: 140, icon: 'chat', title: 'The summary', text: 'what Claude wanted to do', tone: 'slate', at: 0 })
        A.card({ x: 980, y: 325, w: 800, h: 140, icon: 'code', title: 'The diff', text: 'what it really did', tone: 'teal', fill: true, at: 1 })
        A.doc({ x: 140, y: 490, w: 1040, h: 395, title: '/diff', icon: 'code', mono: true, dense: true, at: [1, 0.5], lines: d.diff.map((text, i) => ({
          text, at: i < 4 ? { sec: A.t([1, 0.5]) + 0.4 + i * 0.12 } : 2.35, ...(i === d.bad ? { lit: 3, litTone: 'rust' } : i > 3 ? { tone: 'green', lit: [2.4, 3], litTone: 'green' } : { lit: [2, 2.35], litTone: 'teal' }),
        })) })
        A.card({ x: 1240, y: 490, w: 540, h: 185, icon: 'bell', title: d.why[0], text: d.why[1], tone: 'rust', at: 3.1 })
        A.card({ x: 1240, y: 700, w: 540, h: 185, icon: 'bolt', title: 'Press Escape', text: 'and say what you want, while it is easy to fix', tone: 'plum', at: 4 })
      },
    },
  ],
})
