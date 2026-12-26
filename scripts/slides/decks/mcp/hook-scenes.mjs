// The offer and the problem are the same in every version. The fields open differently from the general hook: a Monday list, and answers in three places.

export function shortcut(A, d) {
  const chat = A.chat({ x: 140, y: 330, w: 980, h: 520, title: 'A colleague', at: 0 })
  chat.say('ai', d.offer[0], { at: 1, cps: 24 })
  chat.say('ai', d.offer[1], { at: 1.55, cps: 26 })
  A.card({ x: 1180, y: 330, w: 600, h: 160, icon: 'unlock', title: d.key, text: 'one for everything', tone: 'sand', at: 1.2 })
  A.card({ x: 1180, y: 510, w: 600, h: 160, icon: 'clock', title: 'An hour saved', text: 'every single week', tone: 'green', at: 2 })
  A.card({ x: 1180, y: 690, w: 600, h: 160, icon: 'star', title: 'Very tempting', text: 'and it works today', tone: 'plum', fill: true, at: 3 })
}

export function places(A, d) {
  const svg = A.svgLayer(A.stage)
  A.card({ x: 140, y: 330, w: 780, h: 160, icon: 'calendar', title: 'Monday morning', text: d.where, tone: 'slate', at: 0 })
  A.card({ x: 140, y: 510, w: 780, h: 160, icon: 'clock', title: d.want[0], text: d.want[1], tone: 'rust', at: 1 })
  A.card({ x: 140, y: 690, w: 780, h: 160, icon: 'search', title: 'The answers', text: 'are in three places', tone: 'plum', fill: true, at: 2 })
  d.places.forEach(([icon, title, text], i) => {
    const y = 330 + i * 180, at = 3 + i * 0.25, line = A.link(svg, 920, 770, 1080, y + 80), from = A.t(at)
    A.on((T) => line.draw(A.prog(T, from - 0.2, 0.6)))
    A.card({ x: 1080, y, w: 700, h: 160, icon, title, text, tone: ['teal', 'sand', 'green'][i], at })
  })
}

export function byHand(A, d) {
  const svg = A.svgLayer(A.stage)
  const travel = (x1, y1, x2, y2, at, k) => {
    const line = A.link(svg, x1, y1, x2, y2), from = A.t(at), dot = A.el(A.stage, 'abs packet')
    A.on((T, now) => {
      line.draw(A.prog(T, from, 0.6))
      const q = (now / 1.8 + k / 3) % 1, p = line.at(q)
      A.put(dot, { x: p.x, y: p.y, o: A.prog(T, from + 0.6, 0.4) * A.bell(q) })
    })
  }
  d.places.forEach(([icon, title], i) => {
    A.card({ x: 140, y: 330 + i * 155, w: 450, h: 135, icon, title, tone: ['teal', 'sand', 'green'][i], at: 0 })
    travel(590, 397 + i * 155, 700, 550, [1, 2, 2.4][i], i)
  })
  A.pill('All of it through you', { x: 690, y: 330, icon: 'users', tone: 'plum', at: 3 })
  A.card({ x: 700, y: 415, w: 340, h: 270, center: true, icon: 'users', title: 'You', text: 'copy and paste', tone: 'plum', fill: true, at: 0.4 })
  travel(1040, 550, 1150, 550, 1.4, 1)
  const chat = A.chat({ x: 1150, y: 330, w: 630, h: 445, title: 'AI assistant', at: 0.6 })
  chat.say('user', d.paste[0], { at: 1.2, cps: 22 })
  chat.say('user', d.paste[1], { at: 2, cps: 22 })
  A.pill('Was anything cut off?', { x: 140, y: 835, icon: 'bell', tone: 'rust', at: 2.6 })
  A.badge('It only knows <b>what you remembered to paste</b>', { x: 1130, y: 866, at: 4 })
}

export function opens(A, d) {
  A.hub({ y: 575, rx: 640, ry: 290, w: 560, h: 140, centre: { icon: 'unlock', label: d.key, at: 0 }, nodes: d.doors.map(([icon, title, text, at], i) => ({ icon, title, text, tone: i ? 'rust' : 'green', at })) })
  A.badge(d.point, { y: 868, at: 4 })
}
