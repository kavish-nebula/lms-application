/* Nebula narrated slides: the engine.
   Every slide is a timeline. What each element looks like is a pure function of T, and T is the
   position of the voice recording. So play, pause, speed, replay and jumping all keep the picture and
   the voice together, and going back never leaves anything half-undone.
   `now` is a second clock for ambient motion (drift, dust, travelling dots); it runs only while playing.

   The page provides window.DECK (see scripts/build.mjs). Scenes draw through the kit `A` built in kit(). */
(() => {
  'use strict'
  const DECK = window.DECK
  const $ = (id) => document.getElementById(id)
  const root = document.documentElement
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches

  /* ───────── Motion: three curves and one spring ───────── */
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const lerp = (a, b, t) => a + (b - a) * t
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by
    return (x) => {
      if (x <= 0) return 0
      if (x >= 1) return 1
      let t = x
      for (let i = 0; i < 8; i++) {
        const e = ((ax * t + bx) * t + cx) * t - x
        const d = (3 * ax * t + 2 * bx) * t + cx
        if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break
        t -= e / d
      }
      t = clamp(t)
      return ((ay * t + by) * t + cy) * t
    }
  }
  const ease = { out: bezier(0.22, 1, 0.36, 1), io: bezier(0.65, 0, 0.35, 1), in: bezier(0.55, 0, 1, 0.45) }
  /** 0 to 1 between T = from and T = from + dur. With reduced motion, a step. */
  const prog = (T, from, dur, e = ease.out) => (still ? +(T >= from) : e(clamp((T - from) / Math.max(1e-4, dur))))
  /** A damped spring: about 6% overshoot, settled in 0.6 s. */
  function pop(T, from, k = 170, c = 15, m = 0.9) {
    const t = T - from
    if (t <= 0) return 0
    if (still || t > 3) return 1
    const w = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), wd = w * Math.sqrt(1 - z * z)
    return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t))
  }
  const bell = (p) => Math.sin(Math.PI * clamp(p))
  const rand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }

  /* ───────── Elements ───────── */
  function el(parent, cls = '', html = '', style = {}, tag = 'div') {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (html) e.innerHTML = html
    for (const k in style) if (style[k] !== undefined) e.style[k] = typeof style[k] === 'number' && !/opacity|zIndex|fontWeight|lineHeight|flex/.test(k) ? `${style[k]}px` : style[k]
    parent?.append(e)
    return e
  }
  /** The only place that writes transform, opacity and filter. One writer per element: wrap it to add a second motion. */
  function put(e, p) {
    let t = p.c ? 'translate(-50%,-50%) ' : ''
    if (p.x || p.y || p.z) t += `translate3d(${(p.x || 0).toFixed(1)}px,${(p.y || 0).toFixed(1)}px,${(p.z || 0).toFixed(1)}px) `
    if (p.rx) t += `rotateX(${p.rx.toFixed(2)}deg) `
    if (p.ry) t += `rotateY(${p.ry.toFixed(2)}deg) `
    if (p.rz) t += `rotateZ(${p.rz.toFixed(2)}deg) `
    if (p.s !== undefined && p.s !== 1) t += `scale(${p.s.toFixed(4)}) `
    if (p.sx !== undefined) t += `scaleX(${p.sx.toFixed(4)})`
    t = t || 'none'
    if (e._t !== t) e.style.transform = e._t = t
    const o = clamp(p.o ?? 1).toFixed(3)
    if (e._o !== o) { e.style.opacity = e._o = o; e.style.visibility = o < 0.002 ? 'hidden' : '' }
    const f = p.b > 0.05 ? `blur(${p.b.toFixed(2)}px)` : ''
    if (e._f !== f) e.style.filter = e._f = f
  }
  const setText = (e, s) => { if (e._x !== s) e.textContent = e._x = s }
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const icon = (n, size = 40) => {
    if (!DECK.icons[n]) throw new Error(`No icon called ${n}`)
    return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${DECK.icons[n]}</svg>`
  }
  const logo = (n, size = 48) => {
    const L = DECK.logos[n]
    if (!L) throw new Error(`No logo called ${n}`)
    return `<svg class="mark" viewBox="0 0 24 24" width="${size}" height="${size}" role="img" aria-label="${L.t}"><path fill="${/^#(000|181717|0{6})/i.test(L.c) ? 'currentColor' : L.c}" d="${L.d}"/></svg>`
  }
  const NS = 'http://www.w3.org/2000/svg'
  function svgLayer(parent) {
    const s = document.createElementNS(NS, 'svg')
    s.setAttribute('viewBox', '0 0 1920 1080')
    s.setAttribute('aria-hidden', 'true')
    s.classList.add('layer')
    parent.append(s)
    return s
  }
  /** A line that draws itself, and a function to find points along it. */
  function link(svg, x1, y1, x2, y2, bend = 0) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - bend
    const p = document.createElementNS(NS, 'path')
    p.setAttribute('d', `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`)
    p.setAttribute('pathLength', '1')
    p.setAttribute('stroke-dasharray', '1')
    svg.append(p)
    return {
      draw: (v) => p.setAttribute('stroke-dashoffset', (1 - clamp(v)).toFixed(3)),
      fade: (v) => p.setAttribute('opacity', v.toFixed(3)),
      at: (t) => ({ x: (1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, y: (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2 }),
    }
  }

  /* ───────── The signature: a two-line headline ─────────
     Light teal over a heavier plum-to-rust line. Each line forms behind a soft mask while it comes into
     focus. It opens large in the middle, then settles top left, where its lines share one left edge. */
  class Headline {
    constructor(parent, { lines, size = 150, x = 960, y = 470, level = 2 }) {
      Object.assign(this, { size, x, y })
      this.root = el(parent, 'hl', '', { left: x, top: y, fontSize: size })
      this.root.setAttribute('role', 'heading')
      this.root.setAttribute('aria-level', level)
      this.root.setAttribute('aria-label', lines.filter(Boolean).join(' '))
      this.lines = lines.filter(Boolean).map((text, i) => {
        const ln = el(this.root, `ln l${i + 1}`)
        ln.setAttribute('aria-hidden', 'true')
        const chars = [...text]
        if (i === 0) ln.textContent = text
        else chars.forEach((ch, k) => {
          const g = k / Math.max(1, chars.length - 1)
          const c = g < 0.5 ? `var(--g1), var(--g2) ${Math.round(g * 200)}%` : `var(--g2), var(--g3) ${Math.round(g * 200 - 100)}%`
          el(ln, '', '', { color: `color-mix(in srgb, ${c})` }, 'span').textContent = ch
        })
        return { ln, n: chars.length }
      })
    }
    update(T, { at = 0.15, settleAt, out }) {
      if (!this.w) {
        this.w = this.root.offsetWidth
        this.h = this.root.offsetHeight
        for (const L of this.lines) L.w = L.ln.offsetWidth
        this.fit = Math.min(1, 1640 / (this.w || 1))
      }
      const sp = settleAt === undefined ? 0 : prog(T, settleAt, 0.93)
      const gone = out === undefined ? 0 : prog(T, out, 0.4, ease.in)
      let t = at
      for (const L of this.lines) {
        const d = clamp(8 + L.n * 0.42, 12, 24) / 30
        const lead = lerp(-28, 128, prog(T, t, d, ease.io))
        const m = lead > 127.9 ? 'none' : `linear-gradient(90deg, #000 ${(lead - 28).toFixed(1)}%, transparent ${lead.toFixed(1)}%)`
        if (L.m !== m) L.ln.style.maskImage = L.ln.style.webkitMaskImage = L.m = m
        const f = prog(T, t, d + 0.13)
        put(L.ln, { x: ((this.w - L.w) / 2) * (1 - sp) - 0.06 * this.size * (1 - f), b: 7 * (1 - f) + 10 * gone, o: f ? 1 - gone : 0 })
        t += d * 0.7
      }
      const s = lerp(this.fit * lerp(1, 0.965, prog(T, t, 4)), 60 / this.size, sp)
      const left = lerp(this.x - (this.w * s) / 2, 140, sp)
      const top = lerp(this.y - (this.h * s) / 2, 122, sp)
      const tr = `translate(${(left - this.x).toFixed(1)}px,${(top - this.y).toFixed(1)}px) scale(${s.toFixed(4)})`
      if (this.root._t !== tr) this.root.style.transform = this.root._t = tr
    }
  }

  /* ───────── Cover: the orb and its rings ───────── */
  class Orb {
    constructor(parent, x, y, size, name) {
      this.size = size
      this.rings = [0, 1, 2, 3, 4].map(() => el(parent, 'abs ring', '', { left: x, top: y }))
      this.root = el(parent, 'abs', '', { left: x - size / 2, top: y - size / 2, width: size, height: size })
      this.root.setAttribute('aria-hidden', 'true')
      this.dots = Array.from({ length: 48 }, (_, i) => el(this.root, 'abs dot', '', { left: size / 2 - 3, top: size / 2 - 3, background: `var(--n${i % 5})` }))
      this.halo = el(this.root, 'abs halo')
      this.ring = el(this.root, 'abs conic')
      this.core = el(this.root, 'abs core', icon(name, size * 0.42))
    }
    update(T, now) {
      put(this.root, { s: lerp(0.6, 1, prog(T, 0, 1.6)) * (1 + Math.sin(now / 0.733) * 0.012), o: prog(T, 0, 0.4) })
      this.dots.forEach((d, i) => {
        const a = rand(i) * Math.PI * 2, t = prog(T, rand(i + 9) * 0.6, 1.33)
        const r = lerp(500 + rand(i + 40) * 600, this.size * 0.3, t)
        put(d, { x: Math.cos(a + t * 1.2) * r, y: Math.sin(a + t * 1.2) * r, o: 0.9 * bell(t) })
      })
      put(this.halo, { o: prog(T, 0.2, 1.2) })
      put(this.ring, { rz: lerp(-140, 0, prog(T, 0.4, 1.3)) + ((now * 48) % 360), s: lerp(1.35, 1, prog(T, 0.4, 1.3)), o: prog(T, 0.4, 1.3) })
      put(this.core, { o: prog(T, 0.8, 1), s: lerp(0.85, 1, prog(T, 0.8, 1)) })
      this.rings.forEach((r, i) => {
        const t = still ? (i + 1) / 6 : (now / 9 + i / 5) % 1
        put(r, { c: true, s: lerp(this.size, 1500, t) / 1000, o: (1 - t) * 0.4 * prog(T, 0.9, 1.2) })
      })
    }
  }

  /* ───────── The kit a scene draws with ─────────
     Places are stage pixels (1920 x 1080). Times are sentences: 2 is the start of the third sentence,
     2.5 is half-way through it, [2, 0.4] is 0.4 seconds after it starts. */
  function kit(S) {
    const stage = S.cam
    const t = (v) => {
      if (v?.sec !== undefined) return v.sec
      const [n, off] = Array.isArray(v) ? v : [v, 0]
      const k = Math.floor(n)
      if (!(k >= 0 && k < S.at.length)) throw new Error(`Slide "${S.head.join(' ')}" has sentences 0 to ${S.at.length - 1}; a scene asked for ${n}`)
      return Math.max(S.ready, S.at[k] + 0.1 + (n - k) * ((S.at[k + 1] ?? S.dur) - S.at[k]) + off)
    }
    const on = (f) => S.u.push(f)
    const track = (e, o = {}) => { if (!o.over) S.items.push(e); return e }
    /** Entrances. rise: up out of a blur (cards, words). pop: a spring (small things that make the point). */
    function show(e, at, { out, c, how = 'rise', dy = 26, dim } = {}) {
      const a = t(at), z = out === undefined ? Infinity : t(out), d = dim === undefined ? Infinity : t(dim)
      on((T) => {
        const g = z === Infinity ? 0 : prog(T, z, 0.4, ease.in)
        const k = d === Infinity ? 0 : prog(T, d, 0.5)
        const p = prog(T, a, how === 'pop' ? 0.28 : 0.55)
        const o = p * (1 - g) * (1 - 0.72 * k)
        if (how === 'pop') put(e, { c, s: 0.7 + 0.3 * pop(T, a), o, b: g * 8 + k * 3 })
        else put(e, { c, y: (1 - p) * dy - g * 16, o, b: (1 - p) * 10 + g * 8 + k * 3 })
      })
      return e
    }
    /** For lines and other extras of a part: how much of them is left after its `out` and `dim`. */
    const left = ({ out, dim }) => {
      const z = out === undefined ? Infinity : t(out), d = dim === undefined ? Infinity : t(dim)
      return (T) => (z === Infinity ? 1 : 1 - prog(T, z, 0.4, ease.in)) * (d === Infinity ? 1 : 1 - 0.72 * prog(T, d, 0.5))
    }
    const later = (at, s) => ({ sec: t(at) + s })
    const box = (cls, html, o) => track(el(stage, `abs ${cls}`, html, { left: o.x, top: o.y, width: o.w, height: o.h, ...o.style }), o)
    const typed = (e, text, sec, cps = 34) => on((T) => setText(e, still ? (T >= sec ? text : '') : text.slice(0, clamp(Math.floor((T - sec) * cps), 0, text.length))))

    const A = {
      S, t, on, el, put, prog, pop, ease, lerp, clamp, bell, icon, logo, link, svgLayer, show, later, typed, esc,
      stage,

      /** Any HTML of your own, placed and brought in. */
      html: (html, o) => show(box(o.cls ?? '', html, o), o.at, o),

      /** Plain words. size 24 or more. */
      text: (text, o) => show(box('words', esc(text), { ...o, style: { fontSize: o.size ?? 30, color: o.tone ? `var(--${o.tone})` : undefined, whiteSpace: o.w ? 'normal' : 'nowrap', ...o.style } }), o.at, o),

      /** A small capital label above a group. */
      label: (text, o) => show(box('label', esc(text), o), o.at, o),

      /** A card: icon, title, a line of text. fill: a dark gradient, for the one or two that matter most. */
      card(o) {
        const e = box(`card t-${o.tone ?? 'teal'}${o.fill ? ' fill' : ''}${o.center ? ' mid' : ''}`, `${o.icon ? `<span class="tile">${icon(o.icon, 44)}</span>` : ''}<div>${o.title ? `<h3>${esc(o.title)}</h3>` : ''}${o.text ? `<p>${o.text}</p>` : ''}</div>`, o)
        return show(e, o.at, o)
      },

      /** A round-ended label that pops in. */
      pill: (text, o) => show(box(`pill t-${o.tone ?? 'plain'}`, `${o.icon ? icon(o.icon, 30) : ''}<span>${esc(text)}</span>`, o), o.at, { how: 'pop', ...o }),

      /** The point of the slide, in a pill whose Nebula-coloured edge turns slowly. One a slide. */
      badge(html, o) {
        const e = box('badge', `<span>${html}</span>`, { x: 960, y: 850, ...o })
        on((_, now) => e.style.setProperty('--rot', `${((now * 72) % 360).toFixed(0)}deg`))
        return show(e, o.at, { how: 'pop', c: true, ...o })
      },

      /** What the learner should do now, along the foot of the slide. */
      turn: (html, o) => show(box('turn', `<em>Your turn</em><span>${html}</span>`, { x: 140, y: 800, w: 1640, h: 100, ...o }), o.at, { how: 'pop', ...o }),

      /** A second headline in the middle: a turn in the story. Dim or clear what is under it first. */
      statement(lines, o) {
        const h = new Headline(stage, { lines, size: o.size ?? 140, x: o.x ?? 960, y: o.y ?? 600, level: 3 })
        on((T) => h.update(T, { at: t(o.at), out: o.out === undefined ? undefined : t(o.out) }))
        return h.root
      },

      /** A tick or a cross that draws itself on the corner of something. */
      mark(target, o) {
        const e = el(target, `sign ${o.kind ?? 'check'}`, `<svg viewBox="0 0 24 24"><path d="${o.kind === 'cross' ? 'M6.5 6.5l11 11M17.5 6.5l-11 11' : 'M5 12.5l4.2 4.2L19 7'}" pathLength="1" stroke-dasharray="1"/></svg>`)
        const p = e.querySelector('path'), a = t(o.at)
        on((T) => { put(e, { s: 0.7 + 0.3 * pop(T, a), o: prog(T, a, 0.2) }); p.setAttribute('stroke-dashoffset', (1 - prog(T, a + 0.1, 0.35, ease.io)).toFixed(3)) })
        return e
      },

      /** A rust line drawn through words. */
      strike(target, o) {
        const e = el(target, 'strike'), a = t(o.at)
        on((T) => put(e, { sx: prog(T, a, 0.33, ease.io), o: T >= a ? 1 : 0 }))
        return e
      },

      /** A number that counts up. */
      count(o) {
        const e = box('number', '', { ...o, style: { fontSize: o.size ?? 120, ...o.style } }), a = t(o.at)
        on((T) => setText(e, `${o.before ?? ''}${Math.round(lerp(o.from ?? 0, o.to, prog(T, a, o.secs ?? 1.2))).toLocaleString('en-IN')}${o.after ?? ''}`))
        return show(e, o.at, o)
      },

      /** Boxes in a row; a dot travels along each join once both ends are there. */
      flow({ y = 380, h = 300, nodes, gap = 72, out, dim }) {
        const fade = left({ out, dim })
        const w = (1640 - gap * (nodes.length - 1)) / nodes.length
        return nodes.map((n, i) => {
          const x = 140 + i * (w + gap)
          if (i) {
            const j = el(stage, 'abs join', '<i></i>', { left: x - gap + 10, top: y + h / 2 - 4, width: gap - 20 }), dot = j.firstChild, a = t(n.at)
            on((T, now) => { put(j, { o: prog(T, a, 0.4) * fade(T) }); dot.style.left = `${(((still ? 0.5 : now * 0.6 + i * 0.3)) % 1) * 100}%` })
          }
          return A.card({ x, y, w, h, center: true, out, dim, ...n })
        })
      },

      /** One thing in the middle, others around it, joined by lines that carry dots. */
      hub({ x = 960, y = 610, rx = 600, ry = 200, w = 380, h = 120, centre, nodes, inward, out, dim }) {
        const fade = left({ out, dim })
        const svg = svgLayer(stage)
        const c = show(box('hub', `${icon(centre.icon, 64)}`, { x, y, over: true }), centre.at, { how: 'pop', c: true, out, dim })
        if (centre.label) A.label(centre.label, { x: x - 150, y: y + 104, w: 300, at: centre.at, out, dim, style: { textAlign: 'center' }, over: true })
        nodes.forEach((n, i) => {
          const a = n.angle ?? (nodes.length === 4 ? [215, 325, 145, 35][i] : -90 + (360 / nodes.length) * i)
          const nx = x + Math.cos((a * Math.PI) / 180) * rx, ny = y + Math.sin((a * Math.PI) / 180) * ry, sec = t(n.at)
          const l = link(svg, x, y, nx, ny)
          const dots = [0, 1].map((k) => ({ e: el(stage, 'abs packet'), k }))
          A.card({ out, dim, ...n, x: nx - w / 2, y: ny - h / 2, w, h })
          on((T, now) => {
            l.draw(prog(T, sec - 0.25, 0.67, ease.io))
            l.fade(fade(T))
            for (const { e, k } of dots) {
              let q = still ? 0.5 : (now / 1.8 + k / 2) % 1
              if (n.inward ?? inward) q = 1 - q
              const p = l.at(q)
              put(e, { x: p.x, y: p.y, o: prog(T, sec + 0.4, 0.4) * bell(q) * fade(T) })
            }
          })
        })
        return c
      },

      /** A chat window. .say('user' | 'ai' | 'note', words, { at }) types a message; words may hold no HTML. */
      chat(o) {
        const e = box(`win t-${o.tone ?? 'slate'}`, `<div class="winbar"><i></i><i></i><i></i><span>${esc(o.title)}</span></div><div class="talk"></div>`, o)
        show(e, o.at, o)
        const talk = e.querySelector('.talk')
        return Object.assign(e, {
          say(who, words, { at, cps = 40 }) {
            const b = el(talk, `say ${who}`, '<span class="ghost"></span><span class="typed" aria-hidden="true"></span>'), a = t(at)
            // the full words hold the bubble's size, so typing never moves the messages below
            b.firstChild.textContent = words
            on((T) => { const p = prog(T, a, 0.45); put(b, { y: (1 - p) * 16, o: p, b: (1 - p) * 6 }) })
            typed(b.lastChild, words, a + 0.25, cps)
            return b
          },
        })
      },

      /** A document, a file or a list: lines arrive with the voice. line: { text, at, tick, tone } */
      doc(o) {
        const e = box(`win doc${o.mono ? ' mono' : ''}${o.dense ? ' dense' : ''}`, `<div class="winbar">${icon(o.icon ?? 'doc', 28)}<span>${esc(o.title)}</span></div><div class="lines"></div>`, o)
        show(e, o.at, o)
        for (const l of o.lines) {
          const r = el(e.lastChild, `line${l.tone ? ` t-${l.tone}` : ''}`, `<span>${esc(l.text)}</span>`), a = t(l.at ?? o.at)
          on((T) => { const p = prog(T, a + (l.at === undefined ? 0.3 : 0), 0.45); put(r, { y: (1 - p) * 12, o: p }) })
          if (l.tick !== undefined) A.mark(r, { at: l.tick, kind: l.cross ? 'cross' : 'check' })
          if (l.lit !== undefined) {
            const [from, until] = Array.isArray(l.lit) ? l.lit.map(t) : [t(l.lit), Infinity]
            r.style.setProperty('--l', `var(--${l.litTone ?? l.tone ?? 'teal'})`)
            on((T) => r.classList.toggle('lit', T >= from && T < until))
          }
        }
        return e
      },

      /** One request built from named parts: a label pops in, and its words are typed in the same colour. */
      parts({ x = 140, y = 330, w = 1640, h, title = 'Your request', items, at, out, dim }) {
        const gap = Math.min(104, 520 / items.length)
        const p = box('sheet', `<div class="label">${esc(title)}</div><p></p>`, { x: x + 620, y, w: w - 620, h: h ?? gap * items.length - 18 })
        show(p, at, { out, dim })
        items.forEach((it, i) => {
          show(box(`pill seg${i % 5}`, `<b>${esc(it.name)}</b><span>${esc(it.hint)}</span>`, { x, y: y + i * gap, w: 570 }), it.at, { how: 'pop', out, dim })
          const s = el(p.lastChild, `seg seg${i % 5}`, '', {}, 'span'), a = t(it.at) + 0.35
          typed(s, `${it.text} `, a, 46)
        })
        return p
      },

      /** Bars that grow. hi: [[at, row], ...] moves the highlight. */
      bars({ x = 140, y = 380, w = 1000, rows, at, hi = [], unit = '%', out, dim }) {
        const e = box('bars', rows.map(([n, v, words]) => `<div><span>${esc(n)}</span><i><b></b></i><em>${words ?? v + unit}</em></div>`).join(''), { x, y, w })
        const max = Math.max(...rows.map((r) => r[1])), a = t(at), hs = hi.map(([h, r]) => [t(h), r])
        show(e, at, { out, dim })
        ;[...e.children].forEach((r, i) => {
          const b = r.querySelector('b')
          on((T) => { b.style.width = `${(prog(T, a + 0.3 + i * 0.12, 1) * (rows[i][1] / max) * 100).toFixed(1)}%`; r.classList.toggle('hi', hs.filter(([h]) => T >= h).at(-1)?.[1] === i) })
        })
        return e
      },

      /** Two sides, each with points that arrive with the voice. */
      versus({ y = 330, h = 440, left: one, right, out, dim }) {
        return [one, right].map((s, i) => {
          const e = box(`side t-${s.tone ?? (i ? 'teal' : 'rust')}`, `<h3>${s.icon ? icon(s.icon, 44) : ''}${esc(s.title)}</h3><ul></ul>`, { x: 140 + i * 840, y, w: 800, h })
          show(e, s.at, { out, dim })
          for (const pt of s.points) {
            const li = el(e.lastChild, '', `${icon(pt.icon ?? (i ? 'check' : 'cross'), 34)}<span>${pt.text}</span>`, {}, 'li'), a = t(pt.at)
            on((T) => { const p = prog(T, a, 0.5); put(li, { x: (1 - p) * -18, o: p }) })
          }
          return e
        })
      },

      /** Steps that climb: each card is taller than the last. */
      ladder({ foot = 890, low = 230, rise: up = 66, items, out, dim }) {
        const gap = 30, w = (1640 - gap * (items.length - 1)) / items.length
        return items.map((n, i) => {
          const h = low + up * i
          return show(box(`rung t-${n.tone ?? ['teal', 'plum', 'rust', 'slate'][i % 4]}`, `<b>${i + 1}</b><h3>${esc(n.title)}</h3><p>${n.text}</p>`, { x: 140 + i * (w + gap), y: foot - h, w, h }), n.at, { out, dim })
        })
      },

      /** A tilted wall of small cards that sorts itself: noise is struck out and falls back, the rest is ticked. */
      wall({ x = 960, y = 590, cols = 5, w = 300, h = 170, items, at, sort, out, dim }) {
        const fade = left({ out, dim })
        const p = track(el(stage, 'abs persp', '', { left: 0, top: 0, width: 1920, height: 1080 }), { over: true })
        const g = el(p, 'abs solid3d', '', { left: x, top: y, width: 0, height: 0 })
        const a = t(at), z = t(sort), rowsN = Math.ceil(items.length / cols)
        on((T) => { const f = 1 - prog(T, z, 1, ease.io); put(p, { o: fade(T) }); put(g, { rx: 12 * f, ry: -12 * f, rz: 1.5 * f }) })
        items.forEach((it, i) => {
          const c = el(g, 'abs chipcard', `${icon(it.icon, 38)}<span>${esc(it.text)}</span>`, { left: ((i % cols) - (cols - 1) / 2) * (w + 26) - w / 2, top: (Math.floor(i / cols) - (rowsN - 1) / 2) * (h + 26) - h / 2, width: w, height: h })
          const q = it.when === undefined ? z + 0.3 + i * 0.12 : t(it.when)
          on((T) => { const s = pop(T, a + i * 0.07), k = it.keep ? 0 : prog(T, q + 0.35, 0.6); put(c, { z: lerp(-400, 0, clamp(s)) - 90 * k, s: lerp(0.5, 1, s), o: prog(T, a + i * 0.07, 0.2) * (1 - 0.7 * k), b: k * 2.5 }) })
          if (it.keep) A.mark(c, { at: { sec: q } })
          else A.strike(c.querySelector('span'), { at: { sec: q } })
        })
        return p
      },

      /** A card that tips back to show it stands on slabs of the brand colours. tilt: [from, until] */
      slab(o) {
        const p = track(el(stage, 'abs persp', '', { left: 0, top: 0, width: 1920, height: 1080, perspectiveOrigin: `${o.x + o.w / 2}px ${o.y + o.h / 2}px` }), { over: true })
        const g = el(p, 'abs solid3d', '', { left: o.x, top: o.y, width: o.w, height: o.h })
        const slabs = [0, 1, 2, 3].map((i) => el(g, 'abs slab', '', { inset: 0, background: `linear-gradient(90deg, var(--n${i}), var(--n${i + 1}))` }))
        const c = track(el(g, 'abs card top', o.html, { left: 0, top: 0, width: o.w, height: o.h }))
        const fade = left(o)
        const a = t(o.at), from = t(o.tilt[0]), until = o.tilt[1] === undefined ? Infinity : t(o.tilt[1])
        on((T) => {
          const k = prog(T, from, 0.87, ease.io) * (until === Infinity ? 1 : 1 - prog(T, until, 0.6, ease.io)), q = prog(T, a, 0.55)
          put(g, { rx: 24 * k, ry: -18 * k, rz: 3 * k, y: (1 - q) * 30 })
          put(p, { o: fade(T) })
          put(c, { o: q, b: (1 - q) * 12 })
          slabs.forEach((s, i) => put(s, { z: -22 * (i + 1) * k, y: 9 * (i + 1) * k, o: k * q }))
        })
        return c
      },

      /** A clock that runs out. */
      dial({ x, y, size = 260, at, until, seconds, label, out, dim }) {
        const e = box('dial', `<svg viewBox="0 0 280 280"><circle class="face" cx="140" cy="140" r="122"/><circle class="arc" cx="140" cy="140" r="104" pathLength="1" transform="rotate(-90 140 140)"/><path class="hand" d="M140 140V66"/></svg><b></b>`, { x, y, w: size, h: size })
        const [arc, hand, b] = ['.arc', '.hand', 'b'].map((q) => e.querySelector(q)), a = t(at) + 0.5, z = t(until)
        on((T) => { const k = clamp((T - a) / (z - a)); arc.setAttribute('stroke-dasharray', `${(1 - k).toFixed(3)} 1`); hand.setAttribute('transform', `rotate(${(k * 360).toFixed(1)} 140 140)`); setText(b, `${Math.ceil(seconds * (1 - k))}s`); e.classList.toggle('out', k >= 1) })
        if (label) A.label(label, { x: x - 60, y: y + size + 14, w: size + 120, at, out, dim, style: { textAlign: 'center' } })
        return show(e, at, { out, dim })
      },

      /** A pointer that shows where to click. path: [{ at, x, y, click }] */
      cursor({ path }) {
        const e = el(stage, 'abs cursor', '<svg viewBox="0 0 24 24" width="54" height="54" aria-hidden="true"><path d="M4 2l16 9-7 2-3 7z"/></svg>')
        const r = el(stage, 'abs ripple'), way = path.map((p) => ({ ...p, a: t(p.at) }))
        on((T) => {
          let { x, y } = way[0]
          for (const p of way.slice(1)) { const k = prog(T, p.a, 0.9, ease.io); x = lerp(x, p.x, k); y = lerp(y, p.y, k) }
          put(e, { x, y, o: prog(T, way[0].a, 0.3) })
          const c = way.filter((p) => p.click && T >= p.a + 0.9).at(-1), k = c ? prog(T, c.a + 0.9, 0.6) : 1
          put(r, { c: true, x: c?.x ?? 0, y: c?.y ?? 0, s: 0.3 + k, o: k < 1 && !still ? 1 - k : 0 })
        })
        return e
      },
    }
    return A
  }

  /* ───────── The sky: slow washes of the brand colours, and dust ───────── */
  const HUES = { teal: [51, 90, 100], plum: [89, 45, 88], rust: [166, 56, 38], sage: [120, 160, 156], slate: [104, 103, 121] }
  const sky = $('sky').getContext('2d')
  const hue = [...HUES.plum]
  const dust = Array.from({ length: 48 }, (_, i) => ({ x: rand(i), y: rand(i + 500), v: 3 + rand(i + 900) * 9, r: 0.6 + rand(i + 77), c: ['#335a64', '#686779', '#592d58', '#7a232e', '#a63826'][i % 5], ph: rand(i + 3) * 6 }))
  function drawSky(now, dt) {
    const W = 640, H = 360, dark = root.dataset.theme === 'dark', target = HUES[slides[idx]?.hue] ?? HUES.plum
    const k = still || !dt ? 1 : 1 - Math.exp(-dt * 1.6)
    hue.forEach((v, i) => (hue[i] = lerp(v, target[i], k)))
    sky.fillStyle = dark ? '#100f0e' : '#f5f2f0'
    sky.fillRect(0, 0, W, H)
    const wash = (x, y, r, c, a) => {
      const g = sky.createRadialGradient(x, y, 0, x, y, r), rgb = c.map(Math.round).join(',')
      g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.38})`); g.addColorStop(1, `rgba(${rgb},0)`)
      sky.fillStyle = g; sky.fillRect(0, 0, W, H)
    }
    const m = dark ? 1.9 : 1
    wash(W * (0.5 + Math.sin(now * 0.13) * 0.12), H * (0.42 + Math.cos(now * 0.11) * 0.08), W * 0.55, hue, 0.15 * m)
    wash(W * (0.14 + Math.cos(now * 0.09) * 0.06), H * 0.88, W * 0.42, HUES.teal, 0.12 * m)
    wash(W * (0.88 + Math.sin(now * 0.07) * 0.05), H * 0.13, W * 0.38, HUES.rust, 0.08 * m)
    for (const d of dust) {
      sky.globalAlpha = 0.08 + 0.2 * Math.abs(Math.sin(now / (1.4 + d.ph * 0.3) + d.ph))
      sky.fillStyle = dark ? '#bdd1cf' : d.c
      sky.beginPath(); sky.arc(d.x * W + Math.sin(now / 3 + d.ph) * 5, (((d.y * H - now * d.v) % H) + H) % H, d.r, 0, 7); sky.fill()
    }
    sky.globalAlpha = 1
  }

  /* ───────── Slides ───────── */
  const world = $('world')
  let idx = 0, cam = 0, T = 0, now = 0
  const slides = DECK.slides.map((d, i) => {
    const S = { ...d, i, u: [], items: [] }
    S.el = el(world, `slide ${d.kind ?? ''}`)
    S.el.setAttribute('role', 'group')
    S.el.setAttribute('aria-label', d.head.join(' '))
    S.cam = el(S.el, 'cam')
    S.end = (d.dur ?? 0) + 3
    if (d.kind === 'cover') {
      const orb = new Orb(S.cam, 960, 300, 230, d.icon)
      const h = new Headline(S.cam, { lines: d.head, size: 104, y: 610, level: 1 })
      const foot = el(S.cam, 'abs foot', `<p class="kick">${esc(d.kicker)}</p><button type="button" class="big" id="start">${icon('play', 34)}Start with sound</button><p class="fine">${esc(d.fine)}</p>`)
      S.u.push((x, n) => { orb.update(x, n); h.update(x, { at: 0.7 }); const p = prog(x, 1.5, 0.7); put(foot, { y: (1 - p) * 14, o: p }) })
    } else if (d.kind === 'end') {
      const h = new Headline(S.cam, { lines: d.head, size: 104, y: 250 })
      const list = d.close ? el(S.cam, 'abs recap close', `<li>${esc(d.close)}</li>`, {}, 'ul') : el(S.cam, 'abs recap', d.recap.map((r) => `<li>${icon('check', 38)}<span>${esc(r)}</span></li>`).join(''), {}, 'ul')
      const acts = el(S.cam, 'abs acts', `${d.next ? `<a class="big" href="${d.next.href}">${esc(d.next.text)}</a>` : ''}<button type="button" class="big quiet" id="again">Watch again</button>${d.next ? '<a class="big quiet" href="../index.html">All slides</a>' : ''}`)
      S.u.push((x) => {
        h.update(x, { at: 0.2 })
        ;[...list.children].forEach((li, k) => { const p = prog(x, 0.9 + k * 0.22, 0.5); put(li, { y: (1 - p) * 18, o: p }) })
        put(acts, { o: prog(x, 1.6, 0.5) })
      })
    } else {
      el(S.cam, 'abs kick eyebrow', `<i></i>${esc(d.chapter ?? '')}`)
      const h = new Headline(S.cam, { lines: d.head, size: d.size ?? 150 })
      // the headline has the screen to itself for the first sentence, though never so long that the eye waits
      const settleAt = d.hold ? undefined : Math.min(S.at[1] ?? 2.6, d.settle ?? 2.6)
      S.ready = d.hold ? 0 : settleAt + 0.55
      S.u.push((x) => h.update(x, { settleAt }))
      const A = kit(S)
      d.scene?.(A, d.data)
      if (d.ask) {
        const q = d.ask
        const e = A.html(`<h3>${esc(q.prompt)}</h3><div class="opts">${q.options.map((o) => `<button type="button" data-ok="${o.correct ? 1 : 0}" data-why="${esc(o.why).replace(/"/g, '&quot;')}">${esc(o.text)}</button>`).join('')}</div><div class="room"><p class="why" aria-live="polite"></p><p class="why hush" aria-hidden="true">Not quite. ${esc(q.options.map((o) => o.why).sort((a, b) => b.length - a.length)[0])}</p></div>`, { cls: 'quiz', x: q.x ?? 960, y: q.y ?? 310, w: q.w ?? 820, at: q.at })
        S.quiz = e
      }
    }
    return S
  })
  const last = slides.length - 1

  /* ───────── Moving between slides: the camera passes one and comes to the next ───────── */
  function dolly() {
    for (const S of slides) {
      const off = S.i - cam
      const seen = off > -0.9 && off < 0.99
      if (S.seen !== seen) S.el.style.visibility = (S.seen = seen) ? 'visible' : 'hidden'
      if (!seen) continue
      const side = S.i % 2 ? 1 : -1, near = Math.abs(off) < 0.0005
      S.el.style.transform = near ? 'none' : `translate3d(${(side * 104 * off).toFixed(1)}px,${off < 0 ? (-54 * off).toFixed(1) : 0}px,${(-off * 820).toFixed(1)}px) rotateY(${(side * -2.2 * off).toFixed(2)}deg)`
      S.el.style.opacity = (off >= 0 ? 1 - off * 0.95 : Math.max(0, 1 + off * 1.15)).toFixed(3)
      S.el.style.filter = near ? '' : `blur(${Math.min(Math.abs(off) * 8, 9).toFixed(1)}px)`
      S.el.style.zIndex = 100 - Math.round(off * 10)
      S.el.style.pointerEvents = Math.abs(off) < 0.3 ? 'auto' : 'none'
    }
  }

  /* ───────── The voice ───────── */
  const audio = new Audio(), ahead = new Audio()
  audio.preload = ahead.preload = 'auto'
  const speeds = [1, 1.25, 1.5, 0.75]
  let speed = 0, playing = false, full = false, ended = false, broken = false, captions = true
  let peek = null // deck.show(): one moment, held still
  let mute = 0 // the clock of a slide that has no recording yet
  let after = 0 // seconds since the voice finished; the last movements use it
  let awake = 0, frameAt = 0, looping = false

  /* Inside a course page (?embed): the page hears when the slides speak, so only one voice plays, and gets
     each answer, because the course keeps the record. A question cannot be skipped there (?answered lifts that). */
  const query = new URLSearchParams(location.search)
  const embed = query.has('embed') && parent !== window
  let free = !embed || query.has('answered')
  const tell = (m) => embed && parent.postMessage({ slides: true, ...m }, location.origin)
  root.classList.toggle('embed', embed)
  root.classList.toggle('free', free)
  if (query.get('cc') === '0') captions = false
  addEventListener('message', (e) => {
    if (!embed || e.source !== parent || e.origin !== location.origin) return
    if (e.data === 'pause-slides') pause()
    if (e.data?.theme) { root.dataset.theme = e.data.theme; wake() }
  })

  const S = () => slides[idx]
  const unanswered = () => S().quiz && !S().quiz.classList.contains('done')
  const place = () => (peek !== null ? peek : full ? S().end : (S().audio ? audio.currentTime : mute) + after)

  function paint(dt = 0) {
    T = place()
    dolly()
    for (const s of slides) if (s.seen) { if (s === S()) s.x = T; for (const f of s.u) f(s.x ?? 0, now) }
    const drift = still || full ? 'none' : `translate(${(Math.sin(now / 2.33) * 5).toFixed(1)}px,${(Math.cos(now / 2.83) * 4).toFixed(1)}px)`
    S().cam.style.transform = drift
    drawSky(now, dt)
    const line = captions && !broken && S().caps && !(full && !ended) && S().caps.findLast(([at]) => T >= at)
    if (!broken) { $('cap').hidden = !line; if (line) setText($('cap'), line[1]) }
    segs.forEach((e, i) => (e.style.width = i + 1 < idx ? '100%' : i + 1 > idx ? '0' : `${clamp(T / (S().dur || 1)) * 100}%`))
  }
  function frame(ms) {
    const dt = Math.min(0.5, (ms - (frameAt || ms)) / 1000) // a slow computer still arrives on time
    frameAt = ms
    now += dt
    if (ended) after += dt
    else if (playing && !S().audio && (mute += dt * speeds[speed]) >= S().dur) finish()
    cam = still ? idx : cam + (idx - cam) * (1 - Math.exp(-dt * 3.8))
    if (Math.abs(idx - cam) < 0.001) cam = idx
    paint(dt)
    if (ended && after > 0.9 && !unanswered() && playing) go(idx + 1, true)
    // nothing moves unless it is playing, arriving or finishing: a paused lesson costs no battery
    if (playing || cam !== idx || ms < awake || (ended && after < 3)) requestAnimationFrame(frame)
    else { looping = false; frameAt = 0 }
  }
  function wake(ms = 400) {
    awake = Math.max(awake, performance.now() + ms)
    if (!looping) { looping = true; frameAt = 0; requestAnimationFrame(frame) }
  }
  function setPlaying(v) {
    if (playing !== v) tell({ playing: v })
    playing = v
    document.body.classList.toggle('playing', v)
    $('play').setAttribute('aria-label', v ? 'Pause' : 'Play')
    wake()
  }
  function play() {
    if (idx === 0) return go(1, true)
    if (idx === last) return
    if (ended && !unanswered()) return go(idx + 1, true)
    if (ended || full || peek !== null) return go(idx, true)
    if (!S().audio) return setPlaying(true)
    audio.playbackRate = speeds[speed]
    audio.play().then(() => setPlaying(true), (e) => { if (e.name !== 'AbortError') { full = true; setPlaying(false) } })
  }
  function pause() { audio.pause(); setPlaying(false) }
  function go(to, start) {
    audio.pause()
    peek = null
    to = clamp(to, 0, last)
    const waiting = free ? -1 : slides.findIndex((s) => s.quiz && !s.quiz.classList.contains('done'))
    if (waiting >= 0 && to > waiting) {
      if (idx === waiting) { full = true; return setPlaying(false) }
      to = waiting
    }
    if (Math.abs(to - cam) > 1.5) cam = to
    idx = to
    mute = after = 0
    broken = false
    const lesson = !S().kind
    ended = !lesson // the cover and the end play their entrance on their own clock
    full = lesson && !start // opened by hand and silent: show the finished picture
    if (S().audio) { audio.src = S().audio; const n = slides[idx + 1]; if (n?.audio) ahead.src = n.audio }
    else audio.removeAttribute('src')
    $('where').textContent = idx ? `${idx} of ${last}` : ''
    $('prev').disabled = idx === 0
    $('next').disabled = idx === last
    $('play').disabled = idx === last
    if (idx === last) tell({ ended: true }) // the course page can move on
    history.replaceState(null, '', idx ? `#${idx}` : location.pathname + location.search)
    if (start && lesson) play()
    else setPlaying(false)
    wake(3200)
  }
  /** Hold one moment of a slide still, to look at it. `at` in seconds, or 's2' for sentence 2, 's2.5'. */
  function show(i, at) {
    go(i, false)
    cam = idx
    full = false
    peek = typeof at === 'string' ? ((n) => S().at[Math.floor(n)] + (n % 1) * ((S().at[Math.floor(n) + 1] ?? S().dur) - S().at[Math.floor(n)]))(Number(at.slice(1))) : at
    wake()
  }
  function finish() {
    ended = true
    if (unanswered()) setPlaying(false)
    wake()
  }
  audio.addEventListener('ended', finish)
  audio.addEventListener('error', () => {
    if (!S().audio || !audio.getAttribute('src')) return
    broken = full = true
    setPlaying(false)
    $('cap').hidden = false
    setText($('cap'), 'The sound for this slide could not be loaded. Use the arrows to carry on.')
  })

  /* ───────── Questions ───────── */
  for (const s of slides) s.quiz?.addEventListener('click', (e) => {
    const b = e.target.closest('.opts button')
    if (!b || s.quiz.classList.contains('done')) return
    s.quiz.classList.add('done')
    tell({ step: s.i - 1, answer: b.textContent })
    for (const o of s.quiz.querySelectorAll('.opts button')) { o.disabled = true; if (o.dataset.ok === '1') o.classList.add('right') }
    const ok = b.dataset.ok === '1'
    if (!ok) b.classList.add('wrong')
    pause()
    full = true
    s.quiz.querySelector('.why').textContent = `${ok ? 'Yes.' : 'Not quite.'} ${b.dataset.why}`
    wake()
    $('next').focus()
  })

  /* ───────── Player ───────── */
  const segs = slides.slice(1).map((s) => {
    const b = el($('segs'), '', '<span><i></i></span>', {}, 'button')
    b.type = 'button'
    b.title = s.head.join(' ')
    b.setAttribute('aria-label', `Go to slide ${s.i}: ${b.title}`)
    b.onclick = () => go(s.i, true)
    return b.querySelector('i')
  })
  const cc = () => { captions = !captions; $('cc').setAttribute('aria-pressed', captions); wake() }
  const screen = () => (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.())
  const next = () => go(idx + 1, true)
  $('start').onclick = () => go(1, true)
  $('again').onclick = () => {
    free = true
    root.classList.add('free')
    for (const s of slides) if (s.quiz) {
      s.quiz.classList.remove('done')
      s.quiz.querySelector('.why').textContent = ''
      for (const o of s.quiz.querySelectorAll('button')) { o.disabled = false; o.classList.remove('right', 'wrong') }
    }
    go(1, true)
  }
  $('play').onclick = () => (playing ? pause() : play())
  $('prev').onclick = () => go(idx - 1, true)
  $('next').onclick = next
  $('cc').onclick = cc
  $('cc').setAttribute('aria-pressed', captions)
  $('full').onclick = screen
  $('speed').onclick = () => { speed = (speed + 1) % speeds.length; audio.playbackRate = speeds[speed]; $('speed').textContent = `${speeds[speed]}×` }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    const k = e.key
    if (k === ' ') { if (e.target.closest?.('button')) return; playing ? pause() : play() }
    else if (k === 'ArrowRight' || k === 'PageDown') next()
    else if (k === 'ArrowLeft' || k === 'PageUp') go(idx - 1, true)
    else if (k === 'Home') go(1, true)
    else if (k === 'c' || k === 'C') cc()
    else if (k === 'f' || k === 'F') screen()
    else return
    e.preventDefault()
  })
  const fit = () => {
    const b = $('screen').getBoundingClientRect(), k = Math.min(b.width / 1920, b.height / 1080)
    $('stage').style.transform = `translate(${(b.width - 1920 * k) / 2}px,${(b.height - 1080 * k) / 2}px) scale(${k})`
  }
  addEventListener('resize', fit)

  /* ───────── deck.check(): faults a person would see, found by measuring ─────────
     Looks at every slide at the end of every sentence. Returns [] when nothing is wrong. */
  function check() {
    pause()
    const back = idx, out = new Set()
    const k = $('stage').getBoundingClientRect().width / 1920, o = $('stage').getBoundingClientRect()
    const rect = (e) => { const r = e.getBoundingClientRect(); return { l: (r.left - o.left) / k, t: (r.top - o.top) / k, r: (r.right - o.left) / k, b: (r.bottom - o.top) / k } }
    const shown = (e) => { for (let x = e, v = 1; x && x !== world; x = x.parentElement) { v *= Number(getComputedStyle(x).opacity); if (v < 0.35) return false } return getComputedStyle(e).visibility !== 'hidden' }
    const name = (e) => `"${(e.innerText || e.className).trim().replace(/\s+/g, ' ').slice(0, 34)}"`
    for (const s of slides.slice(1, -1)) {
      idx = cam = s.i
      dolly()
      for (const x of [...s.at.slice(1).map((a) => a - 0.02), s.end]) {
        for (const f of s.u) f(x, now)
        s.cam.style.transform = 'none'
        const say = (m) => out.add(`slide ${s.i} "${s.head.join(' ')}": ${m}`)
        const here = s.items.filter(shown), rs = here.map(rect)
        here.forEach((e, i) => {
          const r = rs[i]
          if (r.l < 60 || r.r > 1860 || r.b > 925) say(`${name(e)} leaves the safe area (${[r.l, r.t, r.r, r.b].map(Math.round)})`)
          if (r.t < 298 && !s.hold) say(`${name(e)} reaches into the headline (top ${Math.round(r.t)}; 300 is the highest)`)
          here.forEach((f, j) => {
            if (j <= i || e.contains(f) || f.contains(e)) return
            const q = rs[j], w = Math.min(r.r, q.r) - Math.max(r.l, q.l), h = Math.min(r.b, q.b) - Math.max(r.t, q.t)
            if (w > 6 && h > 6) say(`${name(e)} and ${name(f)} overlap by ${Math.round(w)} x ${Math.round(h)}`)
          })
        })
        const walk = document.createTreeWalker(s.cam, NodeFilter.SHOW_TEXT)
        for (let n = walk.nextNode(); n; n = walk.nextNode()) {
          const e = n.parentElement
          if (!n.data.trim() || !shown(e) || e.closest('.hl')) continue
          const size = parseFloat(getComputedStyle(e).fontSize)
          if (size < 23.5) say(`${name(e)} is ${Math.round(size)}px; 24 is the smallest that reads in the course page`)
          const frame = e.closest('.card, .win, .sheet, .side, .rung, .chipcard, .turn, .quiz, .pill')
          if (frame) {
            const g = document.createRange(); g.selectNodeContents(n)
            const b = g.getBoundingClientRect(), c = frame.getBoundingClientRect()
            if (b.bottom > c.bottom - 8 * k || b.right > c.right - 6 * k) say(`words spill out of ${name(frame)}`)
          }
        }
      }
    }
    go(back, false)
    return [...out]
  }

  const fonts = ['300 80px Ubuntu', '500 80px Ubuntu', '400 30px "DM Sans"', '500 30px "DM Sans"'].map((f) => document.fonts.load(f))
  Promise.allSettled(fonts).then(() => {
    fit()
    go(Number(/^#(\d+)$/.exec(location.hash)?.[1] ?? 0), false)
    window.deck = { go, show, play, pause, check, audio, slides, get now() { return idx }, get time() { return T } }
    root.classList.add('ready')
  })
})()
