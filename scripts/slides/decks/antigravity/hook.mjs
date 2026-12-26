import { hook } from './words.mjs'
import { screen } from './screen.mjs'

export default hook({
  title: ['“Done,” it says.', 'But does it work?'],
  icon: 'robot',
  slides: [
    {
      chapter: 'The situation', hue: 'teal', head: ['One small wish', 'for the tool'],
      data: {
        page: screen('Weekly complaints', ['Missed visits', 'Wifi drops', 'Phone waits', ['Choose a week?', 'box'], 'Everything else']),
        broken: null,
        cards: [['eye', 'The director reads the tool', 'on a phone', 'teal', 0], ['calendar', 'One more wish', 'a button to choose the week', 'sand', 1]],
        agent: ['Sam gives the job to a coding agent', 2],
      },
      scene(A, d) {
        const page = A.html(d.page, { cls: 'card', x: 1400, y: 330, w: 380, h: 540, at: 0, style: { alignItems: 'flex-start' } })
        if (d.broken !== null) A.mark(page, { at: d.broken, kind: 'cross' })
        const n = d.cards.length + 1, h = (540 - (n - 1) * 20) / n
        d.cards.forEach(([icon, title, text, tone, at], i) => A.card({ x: 140, y: 330 + i * (h + 20), w: 1200, h, icon, title, text, tone, at }))
        A.card({ x: 140, y: 870 - h, w: 1200, h, icon: 'robot', title: d.agent[0], text: 'an AI that writes and changes software by itself', tone: 'plum', fill: true, at: d.agent[1] })
      },
    },
    {
      chapter: 'The situation', hue: 'sage', head: ['Twenty minutes', 'later: “Done”'],
      data: { ask: 'Add a button to choose the week', files: null, tests: 3 },
      scene(A, d) {
        const chat = A.chat({ x: 140, y: 330, w: 980, h: 430, title: 'Coding agent', at: 0 })
        chat.say('user', d.ask, { at: 0.1, cps: 26 })
        chat.say('ai', 'Done. All tests pass.', { at: 2, cps: 24 })
        A.pill('Twenty minutes later', { x: 140, y: 795, icon: 'clock', tone: 'slate', at: 1 })
        if (d.files) A.card({ x: 1180, y: 330, w: 600, h: 200, icon: 'folder', title: d.files, text: 'in one go', tone: 'rust', at: 3 })
        const c = A.card({ x: 1180, y: d.files ? 560 : 330, w: 600, h: d.files ? 200 : 430, center: !d.files, icon: 'check', title: 'The tests do pass', text: d.files ? 'automatic checks on the code' : 'they are small automatic checks on the code', tone: 'green', at: d.tests })
        A.mark(c, { at: d.tests + 0.35 })
      },
    },
    {
      chapter: 'The problem', hue: 'rust', head: ['A test is not', 'a working page'],
      data: { page: ['eye', 'The page on a phone', 'nobody has looked at it yet'], soon: ['clock', 'The director’s meeting is in one hour', 'and the tool will be on the screen'] },
      scene(A, d) {
        const code = A.card({ x: 140, y: 330, w: 760, h: 330, center: true, icon: 'code', title: 'The code', text: 'every test passes', tone: 'green', at: 0 })
        const page = A.card({ x: 1020, y: 330, w: 760, h: 330, center: true, icon: d.page[0], title: d.page[1], text: d.page[2], tone: 'rust', at: 0.5 })
        A.html('<div style="font-size:84px;font-weight:600;color:var(--rust);line-height:120px;text-align:center">≠</div>', { x: 900, y: 435, w: 120, h: 120, at: 0.6, over: true })
        A.mark(code, { at: 1.3 })
        A.mark(page, { at: 2.4, kind: 'cross' })
        A.card({ x: 140, y: 700, w: 1640, h: 160, icon: d.soon[0], title: d.soon[1], text: d.soon[2], tone: 'rust', fill: true, at: 3 })
      },
    },
  ],
})
