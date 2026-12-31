// Records the narration of a module with the local Kokoro voice (from the lesson video kit)
// and fills in the `audio` fields: the hook, every lesson step, every worked-example step,
// and the two-host audio overview (with quiet music under the start and the end).
//
//   import { narrate } from './narrate.mjs'
//   await narrate(doc, 'prompt-engineering')
//
// Files go to apps/web/public/media/narration and public/media/overview, named by a hash of the
// voice and the text, so unchanged lines are never recorded twice.

import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { homedir, tmpdir } from 'node:os'

const ROOT = resolve(import.meta.dirname, '..')
const KIT = process.env.LESSON_KIT ?? join(homedir(), 'lesson-video-kit')
const PY = process.env.PYTHON ?? 'python'
const WORK = join(tmpdir(), 'nkl-narration')
const OUT_N = join(ROOT, 'apps', 'web', 'public', 'media', 'narration')
const OUT_O = join(ROOT, 'apps', 'web', 'public', 'media', 'overview')
const MUSIC = join(ROOT, 'apps', 'web', 'public', 'media', 'focus.mp3')

export const VOICES = { narrator: 'af_heart', A: 'af_bella', B: 'am_michael' }
const SPEED = 0.96

const hash = (...p) => createHash('sha1').update(p.join('|')).digest('hex').slice(0, 14)

/** Text as it should be heard: no markdown, no symbols read out letter by letter. */
export const spoken = (t) =>
  t
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*?([^*]+)\*\*?/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\bCLAUDE\.md\b/g, 'the CLAUDE dot M D file')
    .replace(/\bAGENTS\.md\b/g, 'the AGENTS dot M D file')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim()

function run(cmd, args) {
  return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 })
}

/** Speak many lines with one voice; returns their durations in seconds. Cached by file name. */
function voice(name, items) {
  const todo = items.filter((it) => !existsSync(it.out))
  if (todo.length) {
    mkdirSync(WORK, { recursive: true })
    const jobs = join(WORK, `jobs-${name}-${Date.now()}.json`)
    writeFileSync(jobs, JSON.stringify({ voice: name, speed: SPEED, workers: 3, items: todo }))
    run(PY, [join(KIT, 'tools', 'voice.py'), jobs])
    rmSync(jobs, { force: true })
  }
  return items.map((it) => Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', it.out]).trim()))
}

// every clip is brought to the same loudness, so no step is quieter than the next
const mp3 = (wav, out, kbps = 64) => existsSync(out) || run('ffmpeg', ['-loglevel', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-17:TP=-1.5:LRA=11', '-ar', '24000', '-ac', '1', '-b:a', `${kbps}k`, out])

/** Every narrated part of a module: where its text is, and where its recording goes. */
function parts(doc) {
  const out = []
  if (doc.hook.say || doc.hook.scenario) out.push({ text: doc.hook.say || doc.hook.scenario, set: (u) => (doc.hook.audio = u) })
  for (const v of doc.concept.videos) for (const s of v.steps) out.push({ text: s.say || s.caption, set: (u) => (s.audio = u) })
  for (const s of doc.worked.steps) out.push({ text: s.say || `${s.title}. ${s.body}`, set: (u) => (s.audio = u) })
  return out
}

/**
 * Records one field's version and fills in its `audio` fields. The whole module is spoken as a
 * learner of that field hears it, so a line the version shares with the general one is recorded once.
 * ed: the EditionDoc; merged: mergeEdition(core, ed).
 */
export async function narrateEdition(ed, merged, slug) {
  await narrate(merged, slug)
  if (ed.hook) ed.hook.audio = merged.hook.audio
  for (const l of ed.lessons) {
    const v = merged.concept.videos.find((x) => x.key === l.key)
    for (const s of l.steps) s.audio = v.steps.find((x) => x.key === s.key).audio
  }
  ed.worked?.steps.forEach((s, i) => (s.audio = merged.worked.steps[i].audio))
  if (ed.overview) Object.assign(ed.overview, { audio: merged.overview.audio, cues: merged.overview.cues })
  return ed
}

export async function narrate(doc, slug) {
  mkdirSync(OUT_N, { recursive: true })
  mkdirSync(OUT_O, { recursive: true })
  mkdirSync(WORK, { recursive: true })

  // 1. one clip per step, in the narrator's voice
  const ps = parts(doc).map((p) => {
    const text = spoken(p.text)
    const id = hash(VOICES.narrator, SPEED, text)
    return { ...p, text, id, wav: join(WORK, `${id}.wav`), file: join(OUT_N, `${id}.mp3`) }
  })
  const need = ps.filter((p) => !existsSync(p.file))
  if (need.length) voice(VOICES.narrator, need.map((p) => ({ text: p.text, out: p.wav })))
  for (const p of ps) {
    mp3(p.wav, p.file)
    p.set(`/media/narration/${p.id}.mp3`)
  }

  // 2. the overview: each turn in its host's voice, joined with short pauses, music under the start and end
  const lines = doc.overview.script
    .split('\n')
    .map((l) => /^\s*([AB])\s*:\s*(.+)$/.exec(l))
    .filter(Boolean)
    .map((m) => ({ who: m[1], text: spoken(m[2]) }))
  if (lines.length) {
    const clips = lines.map((l) => ({ ...l, out: join(WORK, `${hash(VOICES[l.who], SPEED, l.text)}.wav`) }))
    const dur = new Map()
    for (const who of ['A', 'B']) {
      const mine = clips.filter((c) => c.who === who)
      voice(VOICES[who], mine).forEach((d, i) => dur.set(mine[i].out, d))
    }
    const INTRO = 3.2
    const GAP = 0.38
    const OUTRO = 3.5
    const cues = []
    let t = INTRO
    for (const c of clips) {
      cues.push(Math.round(t * 100) / 100)
      t += dur.get(c.out) + GAP
    }
    const total = t - GAP + OUTRO
    const id = hash('overview', VOICES.A, VOICES.B, SPEED, lines.map((l) => l.who + l.text).join('\n'))
    const file = join(OUT_O, `${slug}-${id}.mp3`)
    if (!existsSync(file)) {
      // place every clip at its cue, then lay the music under it: up for the intro and outro, low while they talk
      const inputs = clips.flatMap((c) => ['-i', c.out])
      const delays = clips.map((c, i) => `[${i}:a]aresample=44100,aformat=channel_layouts=mono,adelay=${Math.round(cues[i] * 1000)}:all=1[c${i}]`)
      const mix = `${clips.map((_, i) => `[c${i}]`).join('')}amix=inputs=${clips.length}:duration=longest:normalize=0,apad=whole_dur=${total.toFixed(2)}[voice]`
      const end = total - OUTRO
      const music = `[${clips.length}:a]aresample=44100,aformat=channel_layouts=mono,atrim=0:${total.toFixed(2)},volume='if(lt(t,${INTRO - 0.6}),0.95,if(gt(t,${end + 0.3}),0.85,0.07))':eval=frame,afade=t=in:d=1.2,afade=t=out:st=${(total - 2.2).toFixed(2)}:d=2.2[bed]`
      const graph = [...delays, mix, music, '[voice][bed]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-17:TP=-1.5:LRA=11[out]'].join(';')
      const script = join(WORK, `graph-${id}.txt`)
      writeFileSync(script, graph)
      run('ffmpeg', ['-loglevel', 'error', '-y', ...inputs, '-stream_loop', '-1', '-i', MUSIC, '-/filter_complex', script, '-map', '[out]', '-ac', '1', '-b:a', '72k', file])
      rmSync(script, { force: true })
    }
    doc.overview.audio = `/media/overview/${slug}-${id}.mp3`
    doc.overview.cues = cues
  }
  return doc
}
