// The fields tell a different story from the general hook: a page you inherit, an offer of help, and what went wrong last month.

export function inherited(A, d) {
  A.card({ x: 140, y: 330, w: 800, h: 160, icon: d.yours[0], title: d.yours[1], text: d.yours[2], tone: 'teal', at: 0 })
  A.card({ x: 140, y: 510, w: 800, h: 160, icon: d.gone[0], title: d.gone[1], text: d.gone[2], tone: 'slate', at: 1 })
  A.doc({ x: 1000, y: 330, w: 780, h: 110 + 58 * d.pain.length, title: d.about[1], icon: d.about[0], at: d.about[2], lines: d.pain.map(([text, at, bad]) => ({ text, at, ...(bad ? { lit: at, litTone: 'rust' } : {}) })) })
  A.card({ x: 140, y: 690, w: 800, h: 175, icon: d.want[0], title: d.want[1], text: d.want[2], tone: 'plum', fill: true, at: d.want[3] })
  A.pill(d.by[0], { x: 1000, y: 695, icon: 'calendar', tone: 'rust', at: d.by[1] })
  A.pill(d.unseen[0], { x: 1000, y: 785, icon: 'code', tone: 'slate', at: d.unseen[1] })
}

export function offer(A, d) {
  A.card({ x: 140, y: 335, w: 800, h: 160, icon: 'chat', title: '“Use Claude Code.”', text: 'done in ten minutes, one colleague says', tone: 'teal', at: 0 })
  A.card({ x: 980, y: 335, w: 800, h: 160, icon: 'bell', title: 'Another colleague is worried', text: 'they remember last month', tone: 'rust', at: 3 })
  const svg = A.svgLayer(A.stage)
  A.card({ x: 140, y: 560, w: 520, h: 300, center: true, icon: 'robot', title: 'Claude Code', text: 'an AI agent, inside your project', tone: 'plum', fill: true, at: 1 })
  d.can.forEach(([icon, title], i) => {
    const y = 555 + i * 107, at = 2 + i * 0.27, line = A.link(svg, 660, 710, 900, y + 48), from = A.t(at), dot = A.el(A.stage, 'abs packet')
    A.card({ x: 900, y, w: 880, h: 96, icon, title, tone: ['teal', 'plum', 'sand'][i], at })
    A.on((T, now) => {
      line.draw(A.prog(T, from - 0.2, 0.6))
      const q = (now / 1.8 + i / 3) % 1, p = line.at(q)
      A.put(dot, { x: p.x, y: p.y, o: A.prog(T, from + 0.5, 0.4) * A.bell(q) })
    })
  })
}

export function lastMonth(A, d) {
  const claim = A.card({ x: 140, y: 335, w: 800, h: 165, icon: 'robot', title: '“Finished. All tests pass.”', text: 'the agent’s own words', tone: 'slate', at: 0 })
  A.mark(claim, { at: 1.4, kind: 'cross' })
  A.card({ x: 980, y: 335, w: 800, h: 165, icon: 'search', title: 'Tests it had run: none', text: 'nobody had asked for proof', tone: 'rust', at: 1 })
  A.card({ x: 140, y: 540, w: 800, h: 220, icon: d.broke[0], title: d.broke[1], text: d.broke[2], tone: 'rust', at: 2 })
  A.card({ x: 980, y: 540, w: 800, h: 220, icon: d.also[0], title: d.also[1], text: d.also[2], tone: 'rust', at: 3 })
  A.badge(d.now, { y: 838, at: 4 })
}
