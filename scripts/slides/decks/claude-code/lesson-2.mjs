import { lesson } from './words.mjs'

export default lesson(2, {
  title: ['Plan, remember,', 'check, go back'],
  icon: 'check',
  slides: [
    {
      chapter: 'The order', hue: 'teal', head: ['Think first,', 'then build'],
      data: { commit: 4, typo: 5, big: 6, ask: 'saved, and ready for review' },
      scene(A, d) {
        A.card({ x: 140, y: 380, w: 1640, h: 200, icon: 'bolt', title: 'Code at once', text: 'the agent may solve the wrong problem', tone: 'rust', at: 0, out: 1 })
        A.flow({ y: 330, h: 300, nodes: [
          { icon: 'search', title: 'Explore', text: 'read the code', tone: 'teal', at: 1 }, { icon: 'doc', title: 'Plan', text: 'easy to change', tone: 'plum', at: 2 },
          { icon: 'code', title: 'Build', text: 'in small steps', tone: 'sand', at: 3 }, { icon: 'check', title: 'Check', text: 'pass or fail', tone: 'green', at: 3.5 },
          { icon: 'merge', title: 'Commit', text: d.ask, tone: 'slate', at: d.commit },
        ] })
        A.card({ x: 140, y: 690, w: 800, h: 165, icon: 'comment', title: 'A small spelling mistake', text: 'no plan needed', tone: 'slate', at: d.typo })
        A.card({ x: 980, y: 690, w: 800, h: 165, icon: 'folder', title: 'A change across several files', text: 'a plan saves time', tone: 'plum', fill: true, at: d.big })
      },
    },
    {
      chapter: 'Plan mode', hue: 'plum', head: ['See the plan', 'before any edit'],
      data: {
        ask: '> /plan refuse a booking that clashes',
        plan: ['1. Add a helper that finds clashing bookings', '2. Use it when a booking arrives, before saving', '3. Show a message when a booking is refused', '4. Test the helper, and saving a booking'],
        starts: 0,
        choose: 1,
        lit: null, // [line of the plan, when]
        notes: [['code', 'Control G', 'opens the plan in your text editor', 'slate', 2], ['bell', 'Be careful', 'a command can still change files', 'rust', 3]],
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 1040, h: 400, title: 'Plan mode', icon: 'code', mono: true, at: 0, lines: [{ text: d.ask, tone: 'plum' }, ...d.plan.map((text, i) => ({ text, at: { sec: A.t(d.starts + 0.5) + i * 0.25 }, ...(d.lit?.[0] === i ? { lit: d.lit[1], litTone: 'rust' } : {}) }))] })
        ;[['bolt', 'Approve', 'work in auto mode', 'teal'], ['eye', 'Approve', 'but check each edit', 'sand'], ['chat', 'Keep planning', 'say what to change', 'plum']].forEach(([icon, title, text, tone], i) => A.card({ x: 1240, y: 325 + i * 137, w: 540, h: 126, icon, title, text, tone, at: d.choose + [0.3, 0.55, 0.8][i] }))
        d.notes.forEach(([icon, title, text, tone, at], i) => A.card({ x: 140 + i * 840, y: 750, w: 800, h: 145, icon, title, text, tone, at }))
      },
    },
    {
      chapter: 'Project memory', hue: 'sand', head: ['Write what the', 'code does not show'],
      data: {
        lines: [['# Commands', 0], ['- All tests: npm test', 0], ['- Typecheck: npm run typecheck', 0], ['# Conventions', 1], ['- Times are 24-hour text, "14:30"', 1], ['- Messages are plain sentences, never codes', 1], ['# Gotchas', 2], ['- A cancelled booking stays, marked "cancelled"', 2], ['- data/live/ holds real bookings: never edit it', 2]],
        when: [1, 3.6, 3],
        cards: [['clock', 'Keep it short', 'Claude reads it for every job', 'teal', 0], ['cross', 'Leave out the rest', 'Claude can see the folders itself', 'rust', 4], ['spark', '/init writes it', 'you make it shorter', 'plum', 5]],
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 1080, h: 520, title: 'CLAUDE.md, read at the start of every session', mono: true, dense: true, at: 0, lines: d.lines.map(([text, g]) => ({ text, ...(text[0] === '#' ? { tone: ['teal', 'plum', 'rust', 'rust'][g] } : {}), lit: d.when[g], litTone: ['teal', 'plum', 'rust', 'rust'][g] })) })
        d.cards.forEach(([icon, title, text, tone, at], i) => A.card({ x: 1280, y: 325 + i * 180, w: 500, h: 160, icon, title, text, tone, at }))
      },
    },
    {
      chapter: 'Your turn', hue: 'rust', head: ['“Done,”', 'it says'],
      ask: { at: 2.6, x: 880, y: 315, w: 900 },
      data: {
        ask: '> refuse clashing bookings',
        did: ['~ Write server/lib/clash.ts', '~ Edit server/routes/bookings.ts', '~ Edit web/src/pages/Book.tsx'],
        done: 'Done. Clashes are now refused.',
        looks: 1,
        note: ['Looks finished', 'is not the same as finished'],
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 680, h: 400, title: 'Claude', icon: 'robot', mono: true, at: 0, lines: [{ text: d.ask, tone: 'plum' }, ...d.did.map((text, i) => ({ text, at: { sec: A.t(0.3) + i * 0.3 } })), { text: d.done, at: d.looks, lit: d.looks, litTone: 'teal' }] })
        A.card({ x: 140, y: 750, w: 680, h: 145, icon: 'eye', title: d.note[0], text: d.note[1], tone: 'rust', at: d.looks + 0.4 })
      },
    },
    {
      chapter: 'The check', hue: 'sage', head: ['Put a check', 'in the request'],
      data: {
        ask: ['> refuse a booking that clashes with another one.', '> write a failing test for two overlapping bookings', '> first, then make it pass. paste the output.'],
        askAt: [0, 1, 1.45],
        when: [1.15, 1.6, 1.75, 1.88],
        test: 'two bookings overlap',
        fix: ['Claude reads the error and fixes it first', 2],
        more: ['For a page: compare a screenshot', 3],
      },
      scene(A, d) {
        A.doc({ x: 140, y: 320, w: 1640, h: 285, title: 'Your request', icon: 'chat', mono: true, at: 0, lines: d.ask.map((text, i) => ({ text, at: d.askAt[i], ...(i ? { lit: d.askAt[i], litTone: 'teal' } : {}) })) })
        A.flow({ y: 625, h: 200, nodes: [
          { title: 'The test fails', text: d.test, tone: 'rust', at: d.when[0] }, { title: 'It builds', text: 'until it passes', tone: 'plum', at: d.when[1] },
          { title: 'The test passes', text: 'the check is clear', tone: 'green', at: d.when[2] }, { title: 'You see proof', text: 'the output of the command', tone: 'teal', fill: true, at: d.when[3] },
        ] })
        A.pill(d.fix[0], { x: 140, y: 845, icon: 'repost', tone: 'plum', at: d.fix[1] })
        if (d.more) A.pill(d.more[0], { x: 1010, y: 845, icon: 'camera', tone: 'sand', at: d.more[1] })
      },
    },
    {
      chapter: 'The context', hue: 'slate', head: ['Clear between', 'jobs'],
      scene(A) {
        A.label('The context window: how much text Claude can keep in mind at one time', { x: 140, y: 335, at: 0 })
        A.html('', { x: 140, y: 385, w: 1640, h: 170, at: 0, cls: 'card', over: true })
        const parts = [['CLAUDE.md', 200, 'green', 0.35], ['Tools', 150, 'slate', 0.45], ['This chat', 220, 'sand', 0.6], ['Files and output', 290, 'teal', 0.75]]
        const old = [['Old job 1', 220], ['Old job 2', 220], ['Old job 3', 220]]
        const clear = A.t(3.2)
        const seg = (name, w, tone, x, at, gone) => {
          const e = A.el(A.stage, 'abs', name, { left: x, top: 405, width: w - 10, height: 130, borderRadius: 14, display: 'grid', placeItems: 'center', fontSize: 27, fontWeight: 600, color: `var(--${tone})`, background: `color-mix(in srgb, var(--${tone}) 16%, var(--surface))`, border: `2px solid color-mix(in srgb, var(--${tone}) 40%, transparent)`, boxSizing: 'border-box' })
          const a = A.t(at)
          A.on((T) => { const q = gone === undefined ? 0 : A.prog(T, clear + gone, 0.5); A.put(e, { x: (1 - A.prog(T, a, 0.5)) * 40 + q * 60, o: A.prog(T, a, 0.45) * (1 - q), b: q * 8 }) })
        }
        let x = 165
        parts.forEach(([n, w, tone, at], i) => { seg(n, w, tone, x, at, i > 1 ? i * 0.1 : undefined); x += w + 4 })
        old.forEach(([n, w], i) => { seg(n, w, 'rust', x, 2 + i * 0.14, 0.4 + i * 0.1); x += w + 4 })
        A.card({ x: 140, y: 620, w: 498, h: 220, icon: 'folder', title: 'A large window', text: 'Claude shortens old parts by itself', tone: 'teal', at: 1 })
        A.card({ x: 711, y: 620, w: 498, h: 220, icon: 'clock', title: 'Three old jobs', text: 'Claude reads them again at every step', tone: 'rust', at: 2 })
        A.card({ x: 1282, y: 620, w: 498, h: 220, icon: 'repost', title: '/clear', text: 'an empty conversation for the next job', tone: 'teal', fill: true, at: 3 })
      },
    },
    {
      chapter: 'Checkpoints', hue: 'plum', head: ['Try it, and', 'go back if needed'],
      data: { to: 'Rewind to: "turn the form into three screens"', try: 'one prompt back if it goes badly' },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 980, h: 400, title: '/rewind', icon: 'code', mono: true, at: 0.6, lines: [{ text: d.to, tone: 'plum', at: 1 }, { text: '1. Restore code and conversation', at: 1.3, lit: [1.4, 2], litTone: 'teal' }, { text: '2. Restore conversation', at: 1.4 }, { text: '3. Restore code', at: 1.5 }, { text: '# not files changed only by commands', at: 2, tone: 'rust', lit: 2, litTone: 'rust' }] })
        A.card({ x: 1180, y: 325, w: 600, h: 190, icon: 'star', title: 'You can try new ideas', text: d.try, tone: 'teal', at: 0 })
        A.card({ x: 1180, y: 535, w: 600, h: 190, icon: 'merge', title: 'You still need git', text: 'it keeps the project’s history', tone: 'sand', at: 2.5 })
        A.card({ x: 140, y: 750, w: 1640, h: 145, icon: 'chat', title: 'Corrected the same mistake twice?', text: 'Go back or clear, and write one better prompt.', tone: 'plum', fill: true, at: 3 })
      },
    },
  ],
})
