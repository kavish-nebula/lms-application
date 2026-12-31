import { hook } from './words.mjs'

export default hook({
  title: ['The tool is ready.', 'The total is not right.'],
  icon: 'code',
  slides: [
    {
      chapter: 'The situation', hue: 'teal', head: ['A new tool', 'in ten minutes'],
      scene(A) {
        const chat = A.chat({ x: 140, y: 330, w: 900, h: 430, title: 'AI coding agent', at: 0.8 })
        chat.say('user', 'Build a tool that counts our weekly complaints', { at: 1, cps: 22 })
        chat.say('ai', 'Done. Your tool is ready to use.', { at: 2, cps: 26 })
        A.pill('Ten minutes later', { x: 140, y: 795, icon: 'clock', tone: 'slate', at: 2 })
        A.card({ x: 1100, y: 330, w: 680, h: 165, icon: 'search', title: 'Sam needs a count', text: 'of the weekly complaints', tone: 'teal', at: 0 })
        const code = A.card({ x: 1100, y: 515, w: 680, h: 165, icon: 'code', title: 'The code', text: 'nobody has read it', tone: 'rust', at: 3 })
        A.mark(code, { at: 3.6, kind: 'cross' })
        A.card({ x: 1100, y: 700, w: 680, h: 165, icon: 'users', title: 'The director', text: 'wants to use it from today', fill: true, tone: 'plum', at: 4 })
      },
    },
    {
      chapter: 'The situation', hue: 'sage', head: ['It looks', 'finished'],
      scene(A) {
        A.doc({ x: 140, y: 330, w: 980, h: 475, title: 'Weekly complaints', icon: 'globe', at: 0, lines: [
          { text: 'Last week, by problem', tone: 'plum', at: 1 },
          { text: 'Missed engineer visits', at: 1.35 }, { text: 'Evening wifi drops', at: 1.45 }, { text: 'Long phone waits', at: 1.55 },
          { text: 'Everything else', at: 1.65 }, { text: 'Total complaints: 187', at: 1.8, lit: 1.8, litTone: 'teal' },
        ] })
        ;['No error', 'No warning', 'Everything looks fine'].forEach((title, i) => {
          const c = A.card({ x: 1190, y: 330 + i * 158, w: 590, h: 140, icon: ['bell', 'eye', 'pulse'][i], title, tone: 'green', at: 2 + i * 0.3 })
          A.mark(c, { at: 2.12 + i * 0.3 })
        })
        A.badge('Anybody would think <b>it is finished</b>', { y: 866, at: 3 })
      },
    },
    {
      chapter: 'The problem', hue: 'rust', head: ['27 complaints', 'are missing'],
      scene(A) {
        const side = (x, icon, title, tone, at) => {
          A.html('', { cls: 'card', x, y: 330, w: 780, h: 330, at, over: true })
          A.card({ x, y: 330, w: 780, h: 130, icon, title, tone, at, over: true, style: { boxShadow: 'none', background: 'none', border: 0 } })
        }
        side(140, 'doc', 'In the file', 'teal', 0)
        side(1000, 'code', 'In the tool', 'rust', 2)
        A.count({ x: 200, y: 480, from: 0, to: 214, size: 140, at: 1, over: true })
        A.count({ x: 1060, y: 480, from: 0, to: 187, size: 140, at: 2, over: true })
        A.card({ x: 140, y: 700, w: 780, h: 150, icon: 'search', title: '27 are missing', text: 'they are in the file, not in the total', tone: 'rust', fill: true, at: 3 })
        A.card({ x: 1000, y: 700, w: 780, h: 150, icon: 'eye', title: 'No error on the screen', text: 'nobody else would notice', tone: 'slate', at: 3.5 })
      },
    },
  ],
})
