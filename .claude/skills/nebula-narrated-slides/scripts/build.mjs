// Builds one narrated HTML deck from a deck file.
//
//   node .claude/skills/nebula-narrated-slides/scripts/build.mjs <deck.mjs> --out <page.html>            for the app
//   node .claude/skills/nebula-narrated-slides/scripts/build.mjs <deck.mjs> --out <page.html> --single   one file to look at or share
//
// For the app, put the page in apps/web/public/slides/<module>/: it links to the app's fonts and recordings.
// --single puts the fonts and voice inside the page, so it opens anywhere without the internet.
// Add --silent to try the pictures before recording: times are guessed from the length of the words.
// scripts/slides/build.mjs uses `build` from here for the lessons of the course.
//
// Voice: the app's own scripts/narrate.mjs (Kokoro). A line that was recorded before is not recorded again.

import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const SKILL = resolve(import.meta.dirname, '..')
// the app is the nearest folder above the skill, or above where this runs, that has the narration script
const up = (from) => { for (let d = from; ; d = dirname(d)) { if (existsSync(join(d, 'scripts/narrate.mjs'))) return d; if (dirname(d) === d) return null } }
const APP = up(SKILL) ?? up(process.cwd())
if (!APP) throw new Error('Run this inside lms-application: it needs scripts/narrate.mjs and apps/web/public/.')
const PUBLIC = join(APP, 'apps/web/public')

const asset = (f) => readFileSync(join(SKILL, 'assets', f), 'utf8')

/* ───────── The deck file: say what is wrong in words, before the slow steps ───────── */
function faults(deck) {
  const wrong = []
  const need = (ok, m) => ok || wrong.push(m)
  const icons = JSON.parse(asset('icons.json'))
  need(Array.isArray(deck.title) && deck.title.length <= 2, 'title: one or two lines, as a list')
  need(!deck.icon || icons[deck.icon], `icon: there is no icon called ${deck.icon}`)
  need(deck.close || (deck.recap?.length >= 2 && deck.recap.length <= 4), 'recap: two to four things to remember (or close: one sentence)')
  deck.slides.forEach((s, i) => {
    const at = `slide ${i + 1}`
    need(Array.isArray(s.head) && s.head.length <= 2, `${at}: head is a list of one or two lines`)
    for (const l of s.head ?? []) need(l.length <= 30, `${at}: "${l}" is long for a headline (${l.length} letters, 30 at most)`)
    need(s.say?.trim(), `${at}: say is missing`)
    need(!/[—–]/.test(s.say ?? ''), `${at}: write a full stop or a comma instead of a dash; the voice reads it better`)
    if (s.ask) {
      need(s.ask.options.filter((o) => o.correct).length === 1, `${at}: a question needs exactly one right answer`)
      need(s.ask.options.every((o) => o.why), `${at}: every answer needs a why`)
    }
  })
  return wrong
}

/* ───────── When is each sentence spoken? As in the app's scripts/slides/build.mjs:
   the length of a sentence gives a guess, and the pauses in the recording correct it. ───────── */
const round = (n) => Math.round(n * 100) / 100
const sentences = (t) => (t.match(/[^.!?]+[.!?]+["”]?(?=\s|$)/g) ?? [t]).map((s) => s.trim())
const weight = (s) => s.length + 7
function timing(file, text) {
  const list = sentences(text)
  const dur = file ? Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' })) : list.reduce((n, s) => n + weight(s), 0) / 15
  const log = file ? spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'silencedetect=noise=-38dB:d=0.16', '-f', 'null', '-'], { encoding: 'utf8' }).stderr : ''
  const starts = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Number(m[1]))
  const gaps = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m, i) => ({ end: Number(m[1]), len: Number(m[1]) - starts[i] }))
  const at = [0]
  for (let i = 1; i < list.length; i++) {
    const from = at[i - 1]
    const guess = from + ((dur - from) * weight(list[i - 1])) / list.slice(i - 1).reduce((n, s) => n + weight(s), 0)
    const near = gaps.filter((g) => g.end > from + 0.35 && g.end < dur - 0.3 && Math.abs(g.end - guess) < 1.6)
    const best = near.sort((a, b) => Math.abs(a.end - guess) - a.len * 2.2 - (Math.abs(b.end - guess) - b.len * 2.2))[0]
    at.push(best ? best.end : guess)
  }
  return { dur: round(dur), list, at: at.map(round) }
}
/** Captions: a sentence at a time; a long one is split near a comma or a space. */
function captions({ dur, list, at }) {
  const caps = []
  list.forEach((s, i) => {
    const end = at[i + 1] ?? dur, bits = []
    let rest = s
    for (let k = Math.ceil(s.length / 125); k > 1; k--) {
      const goal = rest.length / k
      const cut = [...rest.matchAll(/[,:;] | /g)].map((m) => ({ i: m.index + m[0].length, soft: m[0].length === 1 })).sort((a, b) => Math.abs(a.i - goal) + (a.soft ? 22 : 0) - Math.abs(b.i - goal) - (b.soft ? 22 : 0))[0]
      if (!cut) break
      bits.push(rest.slice(0, cut.i).trim())
      rest = rest.slice(cut.i)
    }
    let t = at[i]
    for (const b of [...bits, rest]) { caps.push([round(t), b]); t += ((end - at[i]) * b.length) / s.length }
  })
  return caps
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c')

/** Record what is new, time every sentence and write the page. `turn`: where the right answer of the first question goes. */
export async function build(deck, { out, single = false, silent = false, turn = 0 }) {
  const wrong = faults(deck)
  if (wrong.length) throw new Error(`The deck needs changes:\n${wrong.map((w) => `  ${w}`).join('\n')}`)
  const VOICE = join(PUBLIC, 'media/narration')
  const had = new Set(existsSync(VOICE) ? readdirSync(VOICE) : [])

const steps = deck.slides.map((s) => ({ say: s.say }))
if (!silent) {
  const { narrate } = await import(pathToFileURL(join(APP, 'scripts/narrate.mjs')).href)
  await narrate({ hook: {}, concept: { videos: [{ steps }] }, worked: { steps: [] }, overview: { script: '' } }, 'slides')
}
const times = steps.map((s) => timing(s.audio && join(PUBLIC, s.audio), s.say))
const seconds = times.reduce((n, t) => n + t.dur, 0)

/* ───────── The page ───────── */
const inline = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`
const from = relative(dirname(out), PUBLIC).replaceAll('\\', '/')
const link = (path, type) => (single ? inline(join(PUBLIC, path), type) : `${from}${path}`)
const FONTS = [['DM Sans', '400 600', 'dm-sans'], ['Ubuntu', '300', 'ubuntu-300'], ['Ubuntu', '400', 'ubuntu-400'], ['Ubuntu', '500', 'ubuntu-500']]
const fontCss = FONTS.map(([f, w, n]) => `@font-face { font-family: '${f}'; font-weight: ${w}; font-display: block; src: url(${link(`/slides/fonts/${n}.woff2`, 'font/woff2')}) format('woff2'); }`).join('\n')

const pick = (all, kind) => {
  // only what the scenes name goes into the page
  const text = deck.slides.map((s) => s.scene?.toString() ?? '').join('\n')
  return Object.fromEntries(Object.entries(all).filter(([k]) => kind === 'icon' ? true : new RegExp(`['"\`]${k}['"\`]`).test(text)))
}
// the right answer moves from question to question: second, first, last, and round again
let asked = turn
const mixed = (options) => {
  const o = options.filter((x) => !x.correct)
  o.splice([1, 0, o.length][asked++ % 3], 0, options.find((x) => x.correct))
  return o
}
const about = seconds < 50 ? `${Math.round(seconds / 5) * 5} seconds` : `${Math.max(1, Math.round(seconds / 60))} minute${Math.round(seconds / 60) > 1 ? 's' : ''}`
const questions = deck.slides.filter((s) => s.ask).length
const title = deck.title.join(' ')
const slides = [
  `{ kind: 'cover', hue: 'plum', icon: ${js(deck.icon ?? 'spark')}, head: ${js(deck.title)}, kicker: ${js(deck.kicker ?? '')}, fine: ${js(`${about}${questions ? `, with ${questions === 1 ? 'a question' : `${questions} questions`} along the way` : ''}`)} }`,
  ...deck.slides.map((s, i) => {
    const { scene, say, ask, ...rest } = s
    const data = { ...rest, ...(ask ? { ask: { ...ask, options: mixed(ask.options) } } : {}), audio: steps[i].audio ? link(steps[i].audio, 'audio/mpeg') : null, dur: times[i].dur, at: times[i].at, caps: captions(times[i]) }
    // a scene is sent as its own source, so it can use only `A` and what it declares itself
    const code = scene ? `({ ${/^(async\s+)?scene\s*\(/.test(scene.toString()) ? '' : 'scene: '}${scene.toString().replace(/<\/script/gi, '<\\/script')} }).scene` : 'undefined'
    return `{ ...${js(data)}, scene: ${code} }`
  }),
  `{ kind: 'end', hue: 'teal', head: ${js(deck.end ?? ['What to', 'remember'])}, ${deck.close ? `close: ${js(deck.close)}` : `recap: ${js(deck.recap)}`}${deck.next ? `, next: ${js(deck.next)}` : ''} }`,
]

const html = `<!DOCTYPE html>
<!-- Made by .claude/skills/nebula-narrated-slides/scripts/build.mjs. Change the deck file and build again. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}${deck.kicker ? ` · ${esc(deck.kicker)}` : ''}</title>
<script>if (new URLSearchParams(location.search).get('theme') === 'dark') document.documentElement.dataset.theme = 'dark'</script>
<style>
${fontCss}
${asset('deck.css')}</style>
</head>
<body>
<main class="deck" id="screen" aria-label="${esc(title)}"><canvas id="sky" width="640" height="360" aria-hidden="true"></canvas><div class="stage" id="stage"><div id="world"></div><p class="cap" id="cap" hidden></p></div></main>
<nav class="ctl" aria-label="Player"><div class="segs" id="segs"></div><div class="btns">
<button type="button" id="prev" aria-label="Previous slide" title="Previous slide (left arrow)"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button>
<button type="button" id="play" aria-label="Play" title="Play or pause (space)"><svg class="i-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg><svg class="i-pause" viewBox="0 0 24 24"><path d="M8.5 6v12M15.5 6v12"/></svg></button>
<button type="button" id="next" aria-label="Next slide" title="Next slide (right arrow)"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>
<span class="where" id="where" aria-live="polite"></span><span class="gap"></span>
<button type="button" id="speed" class="txt" aria-label="Speed" title="Speed">1×</button>
<button type="button" id="cc" class="txt" aria-pressed="true" title="Captions (C)">Captions</button>
<button type="button" id="full" aria-label="Full screen" title="Full screen (F)"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>
</div></nav>
<script>
window.DECK = { icons: ${js(pick(JSON.parse(asset('icons.json')), 'icon'))}, logos: ${js(pick(JSON.parse(asset('logos.json')), 'logo'))}, slides: [
${slides.join(',\n')}
] }
</script>
<script>
${asset('engine.js')}</script>
</body>
</html>
`
mkdirSync(dirname(out), { recursive: true })
writeFileSync(out, html)
return { out, seconds, kb: Math.round(html.length / 1024), times, audio: steps.map((s) => s.audio), fresh: steps.map((s) => !!s.audio && !had.has(basename(s.audio))) }
}

/* ───────── From the command line ───────── */
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  const flag = (n) => args.includes(n)
  const source = args.find((a) => !a.startsWith('--') && a !== args[args.indexOf('--out') + 1])
  if (!source || !flag('--out')) throw new Error('Use: node build.mjs <deck.mjs> --out <page.html> [--single] [--silent]')
  const out = resolve(args[args.indexOf('--out') + 1])
  if (!flag('--single') && !out.startsWith(PUBLIC)) console.warn('  Careful: outside public/ this page cannot reach its fonts and sound through a web server. Add --single.')
  const deck = (await import(pathToFileURL(resolve(source)).href)).default
  try {
    const r = await build(deck, { out, single: flag('--single'), silent: flag('--silent') })
    console.log(`${out}\n${deck.slides.length} slides, ${Math.round(r.seconds)} s${flag('--silent') ? ' (guessed, no voice)' : ''}, ${r.kb} KB`)
    deck.slides.forEach((s, i) => console.log(`  ${i + 1}. ${s.head.join(' ')}: ${r.times[i].dur} s${flag('--silent') ? '' : r.fresh[i] ? ', NEW recording' : ', recording reused'}\n${r.times[i].list.map((x, k) => `     ${k} at ${r.times[i].at[k]} s  ${x}`).join('\n')}`))
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
