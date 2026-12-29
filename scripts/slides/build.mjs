// Builds the course's narrated HTML slides: for every module, one deck for the problem hook and one
// for each concept lesson, plus a page that lists them all.
//
//   node scripts/slides/build.mjs                       every module in scripts/slides/course.mjs
//   node scripts/slides/build.mjs prompt-engineering    only this module (and the list)
//
// Reads each module (scripts/content/ai) and its slide plan (scripts/slides/decks), makes sure every
// part has a recording, works out when each sentence is spoken, and writes apps/web/public/slides. A page holds
// its own styles and code; recordings and fonts come from public/media/narration and public/slides/fonts,
// so it needs no internet. A module's versions for a field of work (scripts/content/ai/editions) get decks of
// their own when there is a plan for them, such as decks/prompt-engineering.health.mjs: same slides and design,
// the field's own words, pictures and recordings. Opened with ?embed, a deck is a part of a course page: no links to other decks,
// and it tells the page about answers and sound (see deck.js). ?theme=dark gives it the app's dark colours.
//
// A deck can also be a film, where the voice moves every picture: when decks/<module>/<page>.mjs exists, such as
// decks/prompt-engineering/lesson-1.mjs, the page is built from it with the nebula-narrated-slides skill, at the
// same address and with the same recordings. A field's page has its own file, such as lesson-1-health.mjs.
// Slide format: the fixed 1920 x 1080 stage of the frontend-slides skill (MIT, zarazhangrui).

import '../ts.mjs'
import { spawnSync, execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { editionsFor } from '../content/check.mjs'
import { bindEdition } from '../content/helpers.mjs'
import { narrate } from '../narrate.mjs'
import { build } from '../../.claude/skills/nebula-narrated-slides/scripts/build.mjs'

const HERE = import.meta.dirname
const PUBLIC = resolve(HERE, '../../apps/web/public')
const { parseFigure } = await import('../../apps/web/lib/library/figure.ts')
const { mergeEdition } = await import('../../apps/web/lib/library/editions.ts')
const { SECTORS, SECTOR_LABEL } = await import('../../apps/web/lib/library/sectors.ts')

const course = (await import('./course.mjs')).default
const only = process.argv.slice(2)
for (const n of only) if (!course.modules.includes(n)) throw new Error(`No module called ${n}. Choose from: ${course.modules.join(', ')}`)

/* ───────── When is each sentence spoken? ─────────
   A sentence's length gives a first guess, and the pauses in the recording correct it. */

const sentences = (t) => (t.match(/[^.!?]+[.!?]+["”]?(?=\s|$)/g) ?? [t]).map((s) => s.trim())

function timing(file, text) {
  const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' }))
  const log = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.16', '-f', 'null', '-'], { encoding: 'utf8' }).stderr
  const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Number(m[1]))
  const ends = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]))
  const gaps = ends.map((e, i) => ({ end: e, len: e - starts[i] }))
  const list = sentences(text)
  const weight = (s) => s.length + 7 // the pause after a sentence takes time too
  const at = [0]
  for (let i = 1; i < list.length; i++) {
    const from = at[i - 1]
    const left = list.slice(i - 1).reduce((n, s) => n + weight(s), 0)
    const guess = from + ((dur - from) * weight(list[i - 1])) / left
    const near = gaps.filter((g) => g.end > from + 0.35 && g.end < dur - 0.3 && Math.abs(g.end - guess) < 1.6)
    const best = near.sort((a, b) => Math.abs(a.end - guess) - a.len * 2.2 - (Math.abs(b.end - guess) - b.len * 2.2))[0]
    at.push(best ? best.end : guess)
  }
  return { dur, list, at }
}

/** Captions: a sentence at a time, a long one split at a comma or a space. */
function captions({ dur, list, at }) {
  const out = []
  list.forEach((s, i) => {
    const end = at[i + 1] ?? dur
    const n = Math.ceil(s.length / 125)
    const bits = []
    let rest = s
    for (let k = n; k > 1; k--) {
      const goal = rest.length / k
      const cuts = [...rest.matchAll(/[,:;] | /g)].map((m) => ({ i: m.index + m[0].length, soft: m[0].length === 1 }))
      const c = cuts.sort((a, b) => Math.abs(a.i - goal) + (a.soft ? 22 : 0) - Math.abs(b.i - goal) - (b.soft ? 22 : 0))[0]
      if (!c) break
      bits.push(rest.slice(0, c.i).trim())
      rest = rest.slice(c.i)
    }
    bits.push(rest)
    let t = at[i]
    for (const b of bits) {
      // the narration spells some things out for the voice; on screen they read as typed
      out.push([round(t), b.replace(/slash M C P/g, '/mcp')])
      t += ((end - at[i]) * b.length) / s.length
    }
  })
  return out
}
const round = (n) => Math.round(n * 100) / 100

/* ───────── Drawing ───────── */

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// the app's own line icons, read from its source so the two never drift apart
const ICONS = (() => {
  const src = readFileSync(resolve(HERE, '../../apps/web/components/module/icons.tsx'), 'utf8')
  const pts = []
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    const w = (Math.PI * 2) / 8
    for (const [t, r] of [[a - w * 0.5, 7], [a - w * 0.2, 9.25], [a + w * 0.2, 9.25], [a + w * 0.5, 7]]) pts.push(`${(12 + Math.cos(t) * r).toFixed(2)} ${(12 + Math.sin(t) * r).toFixed(2)}`)
  }
  const body = src.slice(src.indexOf('ICON_PATHS'), src.indexOf('/** One figure icon'))
  return Object.fromEntries([...body.matchAll(/^ {2}(\w+): ([\s\S]*?),\n(?= {2}\w+: |\})/gm)].map((m) => [m[1], m[2].replace(/^\(|\)$/g, '').replace(/<\/?>/g, '').replace('{GEAR}', `"M${pts.join('L')}z"`).replace(/\s+/g, ' ').trim()]))
})()
const icon = (n, size = 40) => (ICONS[n] ? `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>` : '')

const mark = (n, when) => (n ? `<span class="mk" data-at="${when(n)}">${n}</span>` : '')
const note = (f, n, when) => (n && f.notes[n - 1] ? `<li class="note r" data-at="${when(n)}"><b>${n}</b><span>${esc(f.notes[n - 1])}</span></li>` : '')
const noteList = (f, when, cls) => (f.notes.length ? `<ol class="notes ${cls}">${f.notes.map((_, i) => note(f, i + 1, when)).join('')}</ol>` : '')

const SIGN = { add: '+', del: '−', ok: '✓', warn: '!', cmd: '$', user: '›', ask: '?', agent: '●' }

/** The largest type size at which a window's lines fit its box. Lines stay whole while the text is
    still easy to read; when it would get too small, long lines wrap instead. */
const fit = (lines, width, height, { max = 30, char = 0.6, lead = 1.5, least = 23 } = {}) => {
  const len = (l) => l.text.length + (SIGN[l.role] ? 3 : 0) + (l.mark ? 3 : 0)
  const rows = lines.reduce((n, l) => n + (l.role === 'gap' ? 0.5 : 1), 0)
  const size = Math.floor(Math.min(max, width / (Math.max(...lines.map(len)) * char), height / (rows * lead)) * 10) / 10
  if (size >= least) return { size, wrap: false }
  for (let s = 26; s > 16; s -= 0.5) {
    const chars = Math.floor(width / (s * char))
    const tall = lines.reduce((n, l) => n + (l.role === 'gap' ? 0.5 : l.text.length + 3 > chars ? Math.ceil((len(l) + 4) / (chars - 6)) : 1), 0)
    if (tall * s * lead <= height) return s > size ? { size: s, wrap: true } : { size, wrap: false }
  }
  return { size, wrap: false }
}
const textLine = (text, wrap) => {
  const hang = wrap ? /^ */.exec(text)[0].length + 2 : 0
  return `<span class="tx"${hang ? ` style="padding-left:${hang}ch;text-indent:-${hang}ch"` : ''}>${esc(text)}</span>`
}

function windowHtml(f, p, when, { width, height }) {
  const chat = p.variant === 'chat'
  // a document's "# heading" and "- item" lines are its own text, not comments and removed lines
  const lines = f.variant === 'doc' ? p.lines.map((l) => (l.role === 'dim' ? { ...l, role: 'head' } : l.role === 'del' ? { ...l, role: 'out', text: `• ${l.text}` } : l)) : p.lines
  const { size, wrap } = chat ? { size: 29, wrap: true } : fit(lines, width - 90, height - 120)
  const shell = lines.some((l) => l.role === 'cmd')
  const row = (l) => {
    if (l.role === 'gap') return '<div class="ln gap"></div>'
    const at = l.mark ? ` data-at="${when(l.mark)}"` : ''
    const tag = !chat && /^<\/?\w+>$/.test(l.text.trim()) ? ' tag' : ''
    const sign = chat && l.role === 'user' ? '' : l.role === 'dim' && shell ? '#' : SIGN[l.role]
    return `<div class="ln ${l.role}${tag}"${at}>${sign ? `<i>${sign}</i>` : ''}${chat ? textLine(l.text) : textLine(l.text, wrap)}${mark(l.mark, when)}</div>`
  }
  return `<div class="win ${p.variant}${wrap ? ' wraps' : ''}" style="--fs:${size}px"><div class="bar"><i></i><i></i><i></i><span>${esc(f.title)}</span></div><div class="body">${lines.map(row).join('')}</div></div>`
}

// every picture gets its own arrowhead: one shared from a hidden slide would be hidden too
let heads = 0
const head = () => {
  const id = `head${++heads}`
  return { url: `url(#${id})`, def: `<defs><marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1l7 4-7 4"/></marker></defs>` }
}

const nodeHtml = (n, when, at, cls = '', style = '') =>
  `<div class="node t-${n.tone} ${cls}"${at === null ? '' : ` data-at="${at}"`}${style ? ` style="${style}"` : ''}>${icon(n.icon)}<div><strong>${esc(n.label)}</strong><small>${esc(n.detail)}</small></div>${mark(n.mark, when)}</div>`

function flowLine(f, p, when, plan, sentence) {
  return `<div class="flow" style="--n:${p.nodes.length}">${p.nodes
    .map((n, i) => {
      const at = plan.nodes ? sentence(plan.nodes[i]) : 0.2 + i * 0.25
      return `<div class="step">${nodeHtml(n, when, at, 'r tall')}${i ? `<svg class="arrow" data-at="${at}" viewBox="0 0 48 24" aria-hidden="true"><path d="M2 12h40M33 4l9 8-9 8"/></svg>` : ''}<ol class="notes">${note(f, n.mark, when)}</ol></div>`
    })
    .join('')}</div>`
}

const rows = (f, p, when) => `<div class="rows">${p.nodes.map((n, i) => nodeHtml(n, when, round(0.2 + i * 0.25), 'r')).join('')}</div>`

/** A loop of four boxes (two and two) or five (three above, two below), read clockwise. */
function loop(f, p, when) {
  const tip = head()
  const five = p.nodes.length === 5
  if (!five && p.nodes.length !== 4) throw new Error(`No loop drawing for ${p.nodes.length} boxes`)
  const w = five ? 330 : 410
  const h = 176
  const low = 340
  const box = five ? [[0, 0], [400, 0], [800, 0], [600, low], [200, low]] : [[0, 0], [600, 0], [600, low], [0, low]]
  const d = box.map(([x, y], i) => {
    const [bx, by] = box[(i + 1) % box.length]
    if (y === by) return bx > x ? `M${x + w + 8} ${y + h / 2}H${bx - 12}` : `M${x - 8} ${y + h / 2}H${bx + w + 12}`
    const [ax, cx] = [x + w / 2, bx + w / 2]
    return by > y ? `M${ax} ${y + h + 8}C${ax} ${y + h + 80} ${cx} ${by - 80} ${cx} ${by - 12}` : `M${ax} ${y - 8}C${ax} ${y - 80} ${cx} ${by + h + 80} ${cx} ${by + h + 12}`
  })
  return `<div class="side"><div class="loop" style="width:${five ? 1130 : 1010}px"><svg viewBox="0 0 ${five ? 1130 : 1010} 516" aria-hidden="true">${tip.def}${d.map((x) => `<path class="link" d="${x}" marker-end="${tip.url}"/>`).join('')}</svg>${p.nodes
    .map((n, i) => nodeHtml(n, when, round(0.2 + i * 0.25), 'r', `left:${box[i][0]}px;top:${box[i][1]}px;width:${w}px;height:${h}px`))
    .join('')}</div>${noteList(f, when, 'col')}</div>`
}

function stack(f, p, when) {
  return `<div class="stack">${p.nodes.map((n, i) => `<div class="layer">${nodeHtml(n, when, round(0.2 + i * 0.2), 'r', `margin-left:${i * 22}px`)}<ol class="notes">${note(f, n.mark, when)}</ol></div>`).join('')}</div>`
}

function blocks(f, p, when, plan) {
  const tip = head()
  const W = 1728
  const H = 450
  const w = plan.width ?? 316
  const h = 118
  const at = p.nodes.map((n) => plan.at?.[n.label] ?? n.at ?? [0, 0])
  const cols = Math.max(...at.map((a) => a[0]))
  const rowsN = Math.max(...at.map((a) => a[1]))
  const cp = cols ? Math.min(470, (W - w) / cols) : 0
  const rp = rowsN ? Math.min(230, (H - h) / rowsN) : 0
  const x0 = (W - (cp * cols + w)) / 2
  const y0 = (H - (rp * rowsN + h)) / 2
  const pos = at.map(([c, r]) => [x0 + c * cp, y0 + r * rp])
  const links = p.links.map((k) => {
    const [ax, ay] = pos[k.from]
    const [bx, by] = pos[k.to]
    let a, b, d
    if (Math.abs(ax - bx) < 1 || plan.down) {
      const s = by > ay ? 1 : -1
      a = [ax + w / 2, s > 0 ? ay + h : ay]
      b = [bx + w / 2 + (plan.down ? (ax - bx) * 0.12 : 0), s > 0 ? by - 8 : by + h + 8]
      const m = (a[1] + b[1]) / 2
      d = `M${a}C${a[0]},${m} ${b[0]},${m} ${b}`
    } else {
      const s = bx > ax
      a = [s ? ax + w : ax, ay + h / 2]
      b = [s ? bx - 8 : bx + w + 8, by + h / 2]
      if (k.both) a[0] += s ? 8 : -8
      const m = (a[0] + b[0]) / 2
      d = `M${a}C${m},${a[1]} ${m},${b[1]} ${b}`
    }
    const beside = Math.abs(ax - bx) < 1
    const level = Math.abs(ay - by) < 1
    const label = k.label ? `<span class="lk${beside ? ' beside' : level ? ' level' : ''}" style="left:${beside ? a[0] + 14 : (a[0] + b[0]) / 2}px;top:${(a[1] + b[1]) / 2}px${!beside && Math.abs(bx - ax) > w + 200 ? ';max-width:260px' : ''}">${esc(k.label)}</span>` : ''
    return { path: `<path class="link" d="${d}" marker-end="${tip.url}"${k.both ? ` marker-start="${tip.url}"` : ''}/>`, label }
  })
  return `<div class="blocks" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${tip.def}${links.map((l) => l.path).join('')}</svg>${p.nodes
    .map((n, i) => nodeHtml(n, when, round(0.15 + i * 0.15), 'r', `left:${pos[i][0]}px;top:${pos[i][1]}px;width:${w}px;height:${h}px`))
    .join('')}${links.map((l) => l.label).join('')}</div>${noteList(f, when, 'row')}`
}

function compare(f, p, when) {
  const point = (cls, name) => (t) => `<li class="${cls}">${icon(name, 32)}<span>${esc(t)}</span></li>`
  return `<div class="compare">${p.sides
    .map((s) => `<section class="card ${s.tone}"><h3>${s.tone === 'plain' ? '' : icon(s.tone === 'good' ? 'check' : 'warning', 38)}${esc(s.heading)}${mark(s.mark, when)}</h3><p>${s.text.map(esc).join('<br>')}</p><ul>${s.pros.map(point('pro', 'check')).join('')}${s.cons.map(point('con', 'warning')).join('')}</ul><ol class="notes">${note(f, s.mark, when)}</ol></section>`)
    .join('')}</div>`
}

function code(text, plan, sentence) {
  const lines = text.split('\n').map((t) => ({ role: t.trim() ? 'out' : 'gap', text: t }))
  const { size, wrap } = fit(lines, 1110, 560)
  const focus = plan.focus.map(([s, a, b, label]) => ({ at: sentence(s), a, b, label }))
  return `<div class="side"><div class="win editor code${wrap ? ' wraps' : ''}" style="--fs:${size}px"><div class="bar"><i></i><i></i><i></i><span>${esc(plan.file)}</span></div><div class="body">${lines
    .map((l, i) => (l.role === 'gap' ? '<div class="ln gap"></div>' : `<div class="ln out" data-line="${i + 1}">${textLine(l.text, wrap).replace(/\bPASS\b/, '<em>PASS</em>')}</div>`))
    .join('')}</div></div><ol class="notes col">${focus.map((x, i) => `<li class="note r" data-at="${x.at}" data-from="${x.a}" data-to="${x.b}"><b>${i + 1}</b><span>${esc(x.label)}</span></li>`).join('')}</ol></div>`
}

// the right answer moves from question to question: second, first, last, and round again
let asked = 0
const arranged = (options) => {
  const out = options.filter((o) => !o.correct)
  out.splice([1, 0, out.length][asked++ % 3], 0, ...options.filter((o) => o.correct))
  return out
}
const question = (q, at) =>
  `<section class="quiz r" data-at="${at}"><h3>${esc(q.prompt)}</h3><div class="opts">${arranged(q.options)
    .map((o) => `<button type="button" data-ok="${o.correct ? 1 : 0}" data-why="${esc(o.rationale)}">${esc(o.text)}</button>`)
    .join('')}</div><p class="why" aria-live="polite"></p></section>`

function draw(src, plan, sentence) {
  const when = (n) => sentence(plan.notes?.[n - 1] ?? n)
  if (src.kind === 'code') return code(src.code, plan, sentence)
  if (src.kind === 'text') {
    const said = `<p class="said">${esc(src.caption)}</p>`
    if (src.predict) return `<div class="split even">${said}${question(src.predict, sentence(plan.question))}</div>`
    return `${said}<div class="points">${plan.points.map(([at, title, text], i) => `<section class="card r" data-at="${sentence(at)}"><b>${i + 1}</b><h3>${esc(title)}</h3><p>${esc(text)}</p></section>`).join('')}</div>`
  }
  const f = src.figure
  const p = parseFigure(f)
  if (src.predict) {
    const pic = p.kind === 'window' ? windowHtml(f, p, when, { width: 830, height: 420 }) : rows(f, p, when)
    return `<div class="split"><div>${pic}${noteList(f, when, 'under')}</div>${question(src.predict, sentence(plan.question))}</div>`
  }
  if (p.kind === 'window') {
    return `<div class="side">${windowHtml(f, p, when, { width: 1180, height: 620 })}${noteList(f, when, 'col')}</div>`
  }
  if (p.kind === 'compare') return compare(f, p, when)
  if (p.kind === 'flow') return p.variant === 'loop' ? loop(f, p, when) : flowLine(f, p, when, plan, sentence)
  if (p.kind === 'iso') return p.variant === 'stack' ? stack(f, p, when) : blocks(f, p, when, plan)
  throw new Error(`No drawing for a ${p.kind} picture`)
}

/* ───────── The pages ───────── */

const css = readFileSync(join(HERE, 'deck.css'), 'utf8')
const js = readFileSync(join(HERE, 'deck.js'), 'utf8')
const listCss = readFileSync(join(HERE, 'list.css'), 'utf8')
const fonts = css.slice(0, css.indexOf('* { box-sizing'))
const clock = (s) => (s < 50 ? `${Math.round(s / 5) * 5} seconds` : `${Math.max(1, Math.round(s / 60))} minute${Math.round(s / 60) > 1 ? 's' : ''}`)
const MADE = '<!-- Made by scripts/slides/build.mjs. Change the module, the plan in scripts/slides/decks or the design in scripts/slides, then build again. -->'

/** A field's plan: the general one, with the field's own hook and its changes to single lesson slides ('2.6' is lesson 2, slide 6). */
function planFor(plan, own) {
  const known = plan.lessons.flatMap((l, i) => l.map((_, k) => `${i + 1}.${k + 1}`))
  for (const k of Object.keys(own.lessons)) if (!known.includes(k)) throw new Error(`There is no lesson slide ${k}`)
  return { ...plan, cover: own.cover, hook: own.hook, lessons: plan.lessons.map((l, i) => l.map((s, k) => ({ ...s, ...own.lessons[`${i + 1}.${k + 1}`] }))) }
}

/** The fields a module has slides for, besides the general ones: [field, its plan, its version of the module]. */
async function fieldsOf(name) {
  const editions = await editionsFor(resolve(HERE, `../content/ai/${name}.mjs`))
  const out = []
  for (const field of SECTORS) {
    const file = `./decks/${name}.${field}.mjs`
    if (!existsSync(join(HERE, file))) continue
    const edition = editions.find(([f]) => f === field)
    if (!edition) throw new Error(`${name} has slides for ${field}, but no version for that field`)
    out.push([field, (await import(file)).default, edition[1]])
  }
  return out
}

/** Read a module and its slide plan, and list its decks: the hook, then each lesson. `version`: one of fieldsOf(). */
async function load(name, version) {
  let plan = (await import(`./decks/${name}.mjs`)).default
  let mod = structuredClone((await import(`../content/ai/${name}.mjs`)).default)
  const [field, own, edition] = version ?? []
  if (field) {
    plan = planFor(plan, own)
    mod = structuredClone(mergeEdition(mod, bindEdition(structuredClone(edition), mod)))
  }
  const end = field ? `-${field}` : ''
  mod.overview.script = '' // the audio overview is not part of the slides
  const videos = mod.concept.videos
  if (plan.lessons.length !== videos.length) throw new Error(`${name}: ${videos.length} lessons, the plan has ${plan.lessons.length}`)
  videos.forEach((v, i) => {
    if (v.steps.length !== plan.lessons[i].length) throw new Error(`${name}, lesson ${i + 1}: ${v.steps.length} steps, the plan has ${plan.lessons[i].length}`)
  })
  const story = plan.hook.parts
  const decks = [
    { file: `hook${end}.html`, label: 'Problem hook', title: plan.hook.title, parts: story ? story.map((own) => ({ src: { say: own.say, figure: own.figure === 'module' ? mod.hook.figure : own.figure }, own })) : [{ src: mod.hook, own: plan.hook }] },
    ...videos.map((v, i) => ({ file: `lesson-${i + 1}${end}.html`, label: `Lesson ${i + 1}`, title: v.title, lesson: v, parts: v.steps.map((src, k) => ({ src, own: plan.lessons[i][k] })) })),
  ]
  return { name, field, plan, mod, decks }
}

/** Measure one deck's recordings: when each sentence starts, and how long it all takes. */
function measure(deck) {
  for (const p of deck.parts) p.time = timing(join(PUBLIC, p.src.audio), p.src.say)
  deck.seconds = deck.parts.reduce((n, p) => n + p.time.dur, 0)
  deck.questions = deck.parts.filter((p) => p.src.predict).length
}

function deckHtml({ name, field, plan, mod }, deck, next) {
  heads = 0 // numbered page by page, so a new deck leaves the others as they are
  const about = field ? ` · ${SECTOR_LABEL[field]}` : ''
  const slides = deck.parts.map(({ src, own, time: t }, i) => {
    // a sentence number may carry a fraction: 2.5 is half-way through sentence 2
    const sentence = (n) => {
      const k = Math.floor(n)
      if (!(k < t.at.length)) throw new Error(`${name} ${deck.file}, slide ${i + 1} has ${t.at.length} sentences; the plan asks for sentence ${n}`)
      return round(t.at[k] + 0.1 + (n - k) * ((t.at[k + 1] ?? t.dur) - t.at[k]))
    }
    const kicker = own.kick ? own.kick : deck.lesson ? `${deck.label} · ${deck.title}` : deck.label
    return { title: own.title, audio: `../..${src.audio}`, caps: captions(t), html: `<header><p class="kick">${esc(kicker)}</p><h2>${esc(own.title)}</h2></header><div class="pic">${draw(src, own, sentence)}</div>` }
  })

  const buttons = `<div class="acts">${next ? `<a class="big" href="${next.href}">${esc(next.text)}</a>` : ''}<button type="button" class="big quiet" id="again">Watch again</button><a class="big quiet" href="../index.html">All slides</a></div>`
  slides.push({
    title: deck.lesson ? 'What to remember' : 'Your turn',
    hold: 0,
    cls: 'end',
    html: deck.lesson
      ? `<div><p class="kick">${esc(deck.label)} · What to remember</p><h2>${esc(deck.title)}</h2><ul class="recap">${deck.lesson.recap.map((r) => `<li>${icon('check', 36)}<span>${esc(r)}</span></li>`).join('')}</ul>${buttons}<p class="after">The quick check below finishes the lesson.</p></div>`
      : `<div><p class="kick">${mod.hook.problem ? 'Your decision' : 'Before you learn it'}</p><h2 class="ask-you">${esc(mod.hook.problem ? mod.hook.guess.prompt : mod.hook.question)}</h2>${buttons}</div>`,
  })

  const asks = deck.questions ? `, with ${deck.questions === 1 ? 'a question' : `${deck.questions} questions`} along the way` : ''
  const start = `<button type="button" class="big" id="start"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>Start with sound</button><p class="fine">${clock(deck.seconds)}${asks}</p>`
  const cover = deck.lesson
    ? `<div class="covertext"><p class="kick">${esc(plan.title)} · ${esc(deck.label)} of ${mod.concept.videos.length}${esc(about)}</p><h1 class="long">${esc(deck.title)}</h1><p class="lead">${esc(deck.lesson.goal.replace(/\.$/, ''))}.</p>${start}</div>
<aside class="story"><p class="kick">In this lesson</p><ol class="toc">${deck.parts.map((p, i) => `<li><b>${i + 1}</b><span>${esc(p.own.title)}</span></li>`).join('')}</ol></aside>`
    : `<div class="covertext"><p class="kick">${esc(plan.title)} · Problem hook${esc(about)}</p><h1 class="long">${esc(plan.cover.title)}</h1>${start}</div>${plan.cover.story ? `
<aside class="story"><p class="kick">${esc(plan.cover.kicker)}</p>${plan.cover.story.map((t) => `<p${t.startsWith('> ') ? ' class="bubble"' : ''}>${esc(t.replace(/^> /, ''))}</p>`).join('')}</aside>` : ''}`

  const data = slides.map(({ title, audio, caps, hold }) => ({ title, audio, caps, hold }))
  return `<!DOCTYPE html>
${MADE}
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(deck.label)}: ${esc(deck.title)} · ${esc(plan.title)}${esc(about)} · Nebula KnowLab</title>
<script>if (new URLSearchParams(location.search).get('theme') === 'dark') document.documentElement.dataset.theme = 'dark'</script>
<style>
${css}</style>
</head>
<body>
<main class="deck" aria-label="${esc(deck.title)} slides"><div class="sky" aria-hidden="true"></div><div class="stage" id="stage">
<section class="slide cover active" aria-label="Start">${cover}</section>
${slides.map((s, i) => `<section class="slide ${s.cls ?? ''}" data-i="${i + 1}" aria-label="${esc(s.title)}">${s.html}</section>`).join('\n')}
<p class="cap" id="cap" hidden></p>
</div></main>
<nav class="ctl" aria-label="Player">
<div class="segs" id="segs"></div>
<div class="btns">
<button type="button" id="prev" aria-label="Previous slide" title="Previous slide (left arrow)"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
<button type="button" id="play" aria-label="Play" title="Play or pause (space)"><svg class="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg><svg class="i-pause" viewBox="0 0 24 24"><path d="M8.5 6v12M15.5 6v12"/></svg></button>
<button type="button" id="next" aria-label="Next slide" title="Next slide (right arrow)"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
<span class="where" id="where" aria-live="polite"></span>
<span class="gap"></span>
<button type="button" id="speed" class="txt" aria-label="Speed" title="Speed">1×</button>
<button type="button" id="cc" class="txt" aria-pressed="true" title="Captions (C)">Captions</button>
<button type="button" id="full" aria-label="Full screen" title="Full screen (F)"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>
</div></nav>
<script id="data" type="application/json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script>
${js}</script>
</body>
</html>
`
}

const listHtml = (all) => `<!DOCTYPE html>
${MADE}
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(course.title)}: narrated slides · Nebula KnowLab</title>
<link rel="icon" href="../logo.png">
<style>
${fonts.replaceAll('../fonts/', 'fonts/')}${listCss}</style>
</head>
<body>
<main>
<header><img src="../logo.png" alt="Nebula KnowLab" width="52" height="52"><p class="kick">Narrated slides</p><h1>${esc(course.title)}</h1><p class="lead">${esc(course.intro)}</p></header>
<ol class="mods">
${all
  .map(
    ({ name, plan, decks, fields }, i) => `<li><h2><small>Module ${i + 1}</small>${esc(plan.title)}</h2>
${[['Problem hook', decks.slice(0, 1)], ['Concept', decks.slice(1)]]
  .map(([stage, list]) => `<section><h3>${stage}</h3><ul>${list.map((d) => `<li><a href="${name}/${d.file}"><span><small>${esc(d.lesson ? d.label : 'The story')}</small><strong>${esc(d.title)}</strong></span><em>${d.parts.length} slide${d.parts.length > 1 ? 's' : ''} · ${clock(d.seconds)}</em></a></li>`).join('')}</ul></section>`)
  .join('\n')}${fields.length ? `
<section class="fields"><h3>The same slides, set in one field</h3><ul>${fields.map((v) => `<li><strong>${esc(SECTOR_LABEL[v.field])}</strong>${v.decks.map((d) => `<a href="${name}/${d.file}">${esc(d.label)}</a>`).join('')}</li>`).join('')}</ul></section>` : ''}</li>`,
  )
  .join('\n')}
</ol>
</main>
</body>
</html>
`

/** Read one version of a module, record what has no recording yet, and time it. */
async function ready(name, version) {
  const m = await load(name, version)
  const slug = version ? `${name}-${version[0]}` : name
  await narrate(m.mod, slug)
  // a hook that tells its own story has recordings of its own
  if (m.plan.hook.parts) await narrate({ hook: {}, concept: { videos: [{ steps: m.decks[0].parts.map((p) => p.src) }] }, worked: { steps: [] }, overview: { script: '' } }, slug)
  m.decks.forEach(measure)
  return m
}

const all = []
for (const name of course.modules) {
  const m = await ready(name)
  m.fields = []
  for (const version of await fieldsOf(name)) m.fields.push(await ready(name, version))
  all.push(m)
}
for (const [i, general] of all.entries()) {
  if (only.length && !only.includes(general.name)) continue
  const dir = join(PUBLIC, 'slides', general.name)
  mkdirSync(dir, { recursive: true })
  for (const m of [general, ...general.fields]) {
    asked = i // each module starts the round somewhere else
    for (const [k, deck] of m.decks.entries()) {
      const after = m.decks[k + 1]
      const mod = all[i + 1]
      // stay in the learner's field when the next module has it
      const hook = [mod, ...(mod?.fields ?? [])].find((x) => x?.decks[0].file === m.decks[0].file) ? m.decks[0].file : 'hook.html'
      const next = after ? { href: after.file, text: `Next: ${after.label}` } : mod ? { href: `../${mod.name}/${hook}`, text: `Next module: ${mod.plan.title}` } : null
      const film = join(HERE, 'decks', m.name, deck.file.replace('.html', '.mjs'))
      if (existsSync(film)) {
        const { audio } = await build({ ...(await import(pathToFileURL(film).href)).default, next }, { out: join(dir, deck.file), turn: i + k })
        // the course finds slides by their recordings, so a film must use exactly the lesson's
        if (audio.join() !== deck.parts.map((p) => p.src.audio).join()) throw new Error(`${film} does not use the recordings of ${deck.label}`)
      } else writeFileSync(join(dir, deck.file), deckHtml(m, deck, next))
    }
    console.log(`${m.name}${m.field ? ` (${m.field})` : ''}: ${m.decks.map((d) => `${d.file} ${d.parts.length} slides ${Math.round(d.seconds)} s`).join(' | ')}`)
  }
}
writeFileSync(join(PUBLIC, 'slides', 'index.html'), listHtml(all))

// for the course itself: which slides belong to which recordings of the module (components/module/slides.tsx)
const sets = all
  .flatMap((m) => [m, ...m.fields])
  .flatMap((m) => m.decks.map((d) => ({ page: `/slides/${m.name}/${d.file}`, seconds: Math.round(d.seconds), story: d.lesson ? '' : m.mod.hook.scenario, audio: d.lesson ? d.parts.map((p) => p.src.audio) : [m.mod.hook.audio] })))
// two sets for the same recordings could show a learner another field's slides
const same = sets.find((a, i) => sets.findIndex((b) => b.story === a.story && b.audio.join() === a.audio.join()) !== i)
if (same) throw new Error(`${same.page} has the same recordings as another set of slides`)
writeFileSync(resolve(HERE, '../../apps/web/lib/library/slides.json'), `${JSON.stringify(sets, null, 2)}\n`)
