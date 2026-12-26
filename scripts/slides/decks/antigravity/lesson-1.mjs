import { lesson } from './words.mjs'

export default lesson(1, {
  title: ['The agent does', 'the whole task'],
  icon: 'robot',
  slides: [
    {
      chapter: 'How help has grown', hue: 'teal', head: ['From one line', 'to the whole task'],
      data: { code: ['Code: the written instructions of a page', 1], at: [2, 3, 4, 5], agent: 'reads files, runs checks, even opens a browser' },
      scene(A, d) {
        if (d.code) A.pill(d.code[0], { x: 140, y: 335, icon: 'code', tone: 'slate', at: d.code[1] })
        A.ladder({ low: 200, rise: 68, foot: 860, items: [
          { title: 'It finishes a line', text: 'of your code', tone: 'slate', at: d.at[0] }, { title: 'It answers in a chat', text: 'you paste the answer in', tone: 'sand', at: d.at[1] },
          { title: 'An agent takes a goal', text: d.agent, tone: 'teal', at: d.at[2] }, { title: 'You direct and check', text: 'instead of typing every line', tone: 'plum', at: d.at[3] },
        ] })
      },
    },
    {
      chapter: 'The surfaces', hue: 'slate', head: ['Several doors,', 'one agent'],
      data: { cli: 5, core: 5.5, ide: 'and extensions for other editors' },
      scene(A, d) {
        const svg = A.svgLayer(A.stage)
        ;[[405, 4], [585, 3]].forEach(([y, at]) => { const line = A.link(svg, 760, y, 940, y), from = A.t(at); A.on((T) => line.draw(A.prog(T, from - 0.2, 0.7))) })
        A.card({ x: 140, y: 325, w: 620, h: 160, icon: 'code', title: 'A code editor', text: 'with an agent beside you', tone: 'sand', at: 1 })
        A.card({ x: 140, y: 505, w: 620, h: 160, icon: 'users', title: 'The manager surface', text: 'start and watch several agents', tone: 'sand', at: 2 })
        A.card({ x: 940, y: 505, w: 840, h: 160, icon: 'users', title: 'The Antigravity App', text: 'today’s home for several agents', tone: 'teal', at: 3 })
        A.card({ x: 940, y: 325, w: 840, h: 160, icon: 'code', title: 'The Antigravity IDE', text: d.ide, tone: 'plum', at: 4 })
        A.card({ x: 940, y: 685, w: 840, h: 160, icon: 'chat', title: 'The command-line client', text: 'the same job, in a window where you type commands', tone: 'slate', at: d.cli })
        A.card({ x: 140, y: 685, w: 620, h: 160, icon: 'robot', title: 'One agent underneath', text: 'shared by every surface', tone: 'teal', fill: true, at: d.core })
      },
    },
    {
      chapter: 'A first task', hue: 'plum', head: ['Brief it like', 'a colleague'],
      data: {
        title: 'Equipment loans: new conversation',
        ask: ['> Add a date filter to the Loans page.', '> Change nothing else.', '> Done when 3 to 7 March matches the sheet.'],
        reads: ['~ Reading app/loans/page.tsx'],
        when: { open: 0, project: 1, brief: 2, parts: 3, reads: 5, pause: 6 },
        project: 'which folders, and what it may do',
        parts: 'and how you will know it worked',
      },
      scene(A, d) {
        const w = d.when, half = (a, q) => a + q
        A.doc({ x: 140, y: 325, w: 990, h: 530, title: d.title, icon: 'chat', mono: true, at: w.open, lines: [
          ...d.ask.map((text, i) => ({ text, at: { sec: A.t(w.brief) + i * 0.3 }, lit: [half(w.parts, i * 0.28), w.reads], litTone: ['teal', 'rust', 'green'][i] })),
          { text: '> Show me a plan first.', at: { sec: A.t(w.brief) + 0.9 } },
          { text: d.reads[0], at: w.reads }, { text: '~ Writing implementation plan', at: half(w.reads, 0.5) }, { text: '? Plan ready: Proceed, or add comments', at: w.pause, lit: w.pause, litTone: 'plum' },
        ] })
        ;[['folder', 'The project', d.project, 'slate', w.project], ['chat', 'Goal, limit, check', d.parts, 'teal', w.parts], ['eye', 'It reads first', 'then drafts a plan', 'sand', w.reads], ['clock', 'It waits for you', 'your cheapest chance to change it', 'plum', w.pause]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 134, w: 620, h: 128, icon, title, text, tone, fill: i === 3, at }))
      },
    },
    {
      chapter: 'Your turn', hue: 'rust', head: ['Three agents,', 'one folder'],
      ask: { at: 3.4, x: 820, y: 312, w: 960 },
      data: { jobs: ['Tidies the look', 'Renames a file', 'Updates an add-on'], away: ['You are in a meeting', 'three jobs keep moving'] },
      scene(A, d) {
        const svg = A.svgLayer(A.stage)
        d.jobs.forEach((text, i) => {
          const y = 335 + i * 95, line = A.link(svg, 490, y + 32, 550, 460), from = A.t(2), dot = A.el(A.stage, 'abs packet')
          A.pill(text, { x: 140, y, icon: 'robot', tone: ['teal', 'plum', 'sand'][i], at: 1 + i * 0.18 })
          A.on((T, now) => {
            line.draw(A.prog(T, from, 0.7))
            const q = (now / 1.8 + i / 3) % 1, p = line.at(q)
            A.put(dot, { x: p.x, y: p.y, o: A.prog(T, from + 0.8, 0.4) * A.bell(q) })
          })
        })
        A.card({ x: 550, y: 335, w: 230, h: 254, center: true, icon: 'folder', title: 'One folder', text: 'shared by all', tone: 'rust', at: 2 })
        A.card({ x: 140, y: 640, w: 640, h: 165, icon: 'users', title: d.away[0], text: d.away[1], tone: 'slate', at: 1.6 })
      },
    },
    {
      chapter: 'Worktrees', hue: 'sage', head: ['Give each agent', 'its own copy'],
      data: {
        terms: [['Git keeps every version', 0], ['Branch: a separate line of work', 1], ['Worktree: a second copy', 2]],
        jobs: ['tidies the look', 'renames a file', 'updates an add-on'],
        when: { copy: 3, branch: 4, local: 5 },
      },
      scene(A, d) {
        const w = d.when, svg = A.svgLayer(A.stage)
        A.card({ x: 140, y: 390, w: 360, h: 270, center: true, icon: 'folder', title: 'Your folder', text: 'nobody edits it', tone: 'slate', at: w.copy - 0.5 })
        A.card({ x: 1420, y: 390, w: 360, h: 270, center: true, icon: 'merge', title: 'You review', text: 'one branch at a time', tone: 'green', fill: true, at: w.branch })
        d.jobs.forEach((text, i) => {
          const y = 325 + i * 142, mid = y + 64, tone = ['teal', 'plum', 'sand'][i]
          A.card({ x: 650, y, w: 620, h: 128, icon: 'robot', title: `Agent ${'ABC'[i]}, own worktree`, text, tone, at: w.copy + i * 0.2 })
          ;[[500, 525, 650, mid, w.copy + i * 0.2], [1270, mid, 1420, 525, w.branch + i * 0.15]].forEach(([x1, y1, x2, y2, at]) => {
            const line = A.link(svg, x1, y1, x2, y2), from = A.t(at), dot = A.el(A.stage, 'abs packet')
            A.on((T, now) => {
              line.draw(A.prog(T, from, 0.6))
              const q = (now / 1.8 + i / 3) % 1, p = line.at(q)
              A.put(dot, { x: p.x, y: p.y, o: A.prog(T, from + 0.6, 0.4) * A.bell(q) })
            })
          })
        })
        d.terms.forEach(([text, at], i) => A.pill(text, { x: 140 + i * (1640 / d.terms.length), y: 762, icon: ['clock', 'merge', 'folder', 'folder'][i], tone: 'slate', at }))
        A.badge('One small task? <b>Your own folder is still fine</b>', { y: 868, at: w.local })
      },
    },
    {
      chapter: 'The model', hue: 'sand', head: ['One plans,', 'another builds'],
      scene(A) {
        ;[['gear', 'Pick a model', 'under the message box', 'slate', 0], ['spark', 'Gemini by default', 'Claude too, on some plans', 'teal', 1], ['clock', 'Reasoning level', 'more thinking for hard problems', 'sand', 2]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 140 + i * 561, y: 325, w: 518, h: 170, icon, title, text, tone, at }))
        A.label('The Orchestrator option', { x: 140, y: 545, at: 3 })
        A.flow({ y: 595, h: 270, nodes: [
          { icon: 'chat', title: 'Your goal', text: 'one message', tone: 'sand', at: 3 }, { icon: 'doc', title: 'One model plans', text: 'the steps', tone: 'plum', fill: true, at: 3.3 },
          { icon: 'gear', title: 'Another works', text: 'through them', tone: 'teal', fill: true, at: 3.65 }, { icon: 'check', title: 'The result', text: 'back to you', tone: 'green', at: 3.85 },
        ] })
      },
    },
  ],
})
