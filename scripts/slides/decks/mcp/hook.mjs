import { hook } from './words.mjs'
import { opens, shortcut } from './hook-scenes.mjs'

export default hook({
  title: ['An hour a week,', 'one easy shortcut'],
  icon: 'unlock',
  slides: [
    {
      chapter: 'The situation', hue: 'teal', head: ['Every Monday,', 'by hand'],
      scene(A) {
        const svg = A.svgLayer(A.stage)
        const tool = A.card({ x: 140, y: 330, w: 520, h: 290, center: true, icon: 'code', title: 'The complaints tool', text: 'it works well', tone: 'teal', at: 0 })
        A.mark(tool, { at: 0.6 })
        A.card({ x: 1260, y: 330, w: 520, h: 290, center: true, icon: 'folder', title: 'The complaints', text: 'in another system', tone: 'slate', at: 1 })
        const gap = A.link(svg, 660, 475, 1260, 475), cut = A.t(1.4)
        A.on((T) => gap.draw(A.prog(T, cut, 0.6)))
        A.html(`<div style="color:var(--rust)">${A.icon('cross', 60)}</div>`, { cls: 'card', x: 910, y: 425, w: 100, h: 100, at: 1.8, over: true, how: 'pop', style: { justifyContent: 'center', padding: '0' } })
        ;[[1420, 620, 1150, 690], [770, 690, 500, 620]].forEach((p, i) => {
          const line = A.link(svg, ...p), from = A.t(2) + i * 0.3, dot = A.el(A.stage, 'abs packet')
          A.on((T, now) => {
            line.draw(A.prog(T, from, 0.6))
            const q = (now / 1.8 + i / 2) % 1, at = line.at(q)
            A.put(dot, { x: at.x, y: at.y, o: A.prog(T, from + 0.6, 0.4) * A.bell(q) })
          })
        })
        A.card({ x: 660, y: 690, w: 600, h: 170, icon: 'users', title: 'Sam copies them', text: 'every Monday, by hand', tone: 'plum', fill: true, at: 2 })
        A.card({ x: 140, y: 690, w: 480, h: 170, icon: 'clock', title: 'It takes an hour', tone: 'sand', at: 3 })
        A.card({ x: 1300, y: 690, w: 480, h: 170, icon: 'eye', title: 'Easy to miss a row', tone: 'rust', at: 3.5 })
      },
    },
    {
      chapter: 'The offer', hue: 'sand', head: ['A colleague offers', 'a shortcut'],
      data: { offer: ['Just use my admin password.', 'Then the AI can read the complaints itself.'], key: 'An admin password' },
      scene: shortcut,
    },
    {
      chapter: 'The problem', hue: 'rust', head: ['One password', 'opens everything'],
      data: {
        key: 'Admin password', point: 'All of it, <b>within the AI’s reach</b>',
        doors: [['check', 'Read the complaints', 'all that Sam needs', 1], ['users', 'Every customer', 'name, address and phone', 2], ['code', 'Change any record', 'without asking', 3], ['cross', 'Delete any record', 'without asking', 3.4]],
      },
      scene: opens,
    },
  ],
})
