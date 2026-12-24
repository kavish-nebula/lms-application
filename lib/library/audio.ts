'use client'

import { useSyncExternalStore } from 'react'

/* ───────── Sound in the module player ─────────
   Four things can make sound, and they take turns:
     voice     the narrator reading one step (a recording, or the browser's own voice when there is none)
     overview  the two-host audio overview of the module
     slides    the narrated slides of a hook or a lesson (a page in a frame, with its own player)
     music     quiet background music for focus, turned down while anyone speaks
   Starting the voice, the overview or the slides pauses the other two, so two people
   never talk at once. Nothing plays until the learner asks for it. */

export interface AudioState {
  /** the id of the step being read aloud, if any */
  voice: string | null
  music: boolean
  /** browser speech is available (for steps that have no recording) */
  canSpeak: boolean
}

const SERVER: AudioState = { voice: null, music: false, canSpeak: false }
let state: AudioState = SERVER
const listeners = new Set<() => void>()
const set = (p: Partial<AudioState>) => {
  state = { ...state, ...p }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  if (state === SERVER && typeof window !== 'undefined') set({ canSpeak: 'speechSynthesis' in window })
  return () => void listeners.delete(l)
}

export const useAudio = () => useSyncExternalStore(subscribe, () => state, () => SERVER)
export const currentVoice = () => state.voice

/* ───────── Music ───────── */

const MUSIC_SRC = '/media/focus.mp3'
const LOUD = 0.16
const QUIET = 0.035
let music: HTMLAudioElement | null = null
let fade: ReturnType<typeof setInterval> | null = null

function fadeTo(target: number) {
  if (!music) return
  if (fade) clearInterval(fade)
  fade = setInterval(() => {
    if (!music) return
    const v = music.volume
    const next = Math.abs(target - v) < 0.01 ? target : v + (target - v) * 0.25
    music.volume = next
    if (next === target && fade) clearInterval(fade)
  }, 50)
}

/** Someone is speaking: keep the music under them. */
const duck = (speaking: boolean) => fadeTo(speaking ? QUIET : LOUD)

export function setMusic(on: boolean) {
  if (on) {
    music ??= Object.assign(new Audio(MUSIC_SRC), { loop: true, volume: 0 })
    void music.play().catch(() => set({ music: false }))
    fadeTo(state.voice || othersPlaying() ? QUIET : LOUD)
  } else if (music) {
    fadeTo(0)
    const m = music
    setTimeout(() => {
      if (!state.music) m.pause()
    }, 600)
  }
  set({ music: on })
}

/* ───────── The overview registers itself so the voice can pause it ───────── */

let overviewPlaying = false
let pauseOverview: (() => void) | null = null
let slidesPlaying = false
let pauseSlides: (() => void) | null = null
const othersPlaying = () => overviewPlaying || slidesPlaying

export function overviewChannel(pause: () => void) {
  pauseOverview = pause
  return {
    /** the overview started or stopped */
    playing(on: boolean) {
      overviewPlaying = on
      if (on && !state.voice?.startsWith('overview-')) stopVoice()
      if (on) pauseSlides?.()
      duck(on || slidesPlaying)
    },
    release() {
      if (pauseOverview === pause) pauseOverview = null
      overviewPlaying = false
      duck(!!state.voice || slidesPlaying)
    },
  }
}

/** The same for the narrated slides: they play in a frame, so the page tells us when they start and stop. */
export function slidesChannel(pause: () => void) {
  pauseSlides = pause
  return {
    playing(on: boolean) {
      slidesPlaying = on
      if (on) {
        stopVoice()
        pauseOverview?.()
      }
      duck(!!state.voice || othersPlaying())
    },
    release() {
      if (pauseSlides !== pause) return
      pauseSlides = null
      slidesPlaying = false
      duck(!!state.voice || othersPlaying())
    },
  }
}

/* ───────── The narrator ───────── */

let voiceEl: HTMLAudioElement | null = null

/** A clear English voice from the browser, preferring the natural-sounding ones. */
function pickVoice(): SpeechSynthesisVoice | null {
  const all = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'))
  const score = (v: SpeechSynthesisVoice) => (/natural|neural|online/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (v.lang === 'en-GB' ? 1 : 0)
  return all.sort((a, b) => score(b) - score(a))[0] ?? null
}

function speakText(text: string, done: () => void) {
  if (!text.trim() || !('speechSynthesis' in window)) return done()
  const u = new SpeechSynthesisUtterance(text)
  const v = pickVoice()
  if (v) u.voice = v
  u.rate = 1
  u.onend = done
  u.onerror = done
  window.speechSynthesis.speak(u)
}

/** Who is speaking now, and what to tell them if someone else cuts them off. */
let current: { owner?: string; onStop?: () => void } | null = null

export interface SpeakOptions {
  /** the same owner (one lesson, the overview) can move from line to line without being told it was stopped */
  owner?: string
  /** runs when the voice is cut off before its end: by another voice, by the overview, or by a stop */
  onStop?: () => void
}

/**
 * Read one step aloud. `src` is its recording; without one (or if it fails to
 * load) the browser reads `text`. `onEnd` runs only when it finishes by itself,
 * not when it is stopped.
 */
export function speak(id: string, text: string, src: string, onEnd?: () => void, opts: SpeakOptions = {}) {
  const prev = current
  current = null
  stopVoice(true)
  if (prev?.onStop && (!opts.owner || prev.owner !== opts.owner)) prev.onStop()
  // the overview reading its own lines does not pause itself
  if (opts.owner !== 'overview') pauseOverview?.()
  pauseSlides?.()
  current = { owner: opts.owner, onStop: opts.onStop }
  set({ voice: id })
  duck(true)
  let finished = false
  const done = () => {
    if (finished || state.voice !== id) return
    finished = true
    current = null
    set({ voice: null })
    duck(othersPlaying())
    onEnd?.()
  }
  if (src) {
    voiceEl ??= new Audio()
    voiceEl.src = src
    voiceEl.onended = done
    // a recording that fails falls back to the browser's voice, once (error and a refused play can both report it)
    let fellBack = false
    const fallBack = () => {
      if (fellBack || state.voice !== id) return
      fellBack = true
      speakText(text, done)
    }
    voiceEl.onerror = fallBack
    void voiceEl.play().catch(fallBack)
  } else speakText(text, done)
}

/** Stop the voice. `quiet`: the one stopping it is its owner, so nobody needs telling. */
export function stopVoice(quiet = false) {
  const prev = current
  current = null
  if (voiceEl) {
    voiceEl.onended = null
    voiceEl.onerror = null
    voiceEl.pause()
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel()
  if (state.voice) set({ voice: null })
  duck(othersPlaying())
  if (!quiet) prev?.onStop?.()
}

/** Stop everything (leaving the player). */
export function stopAll() {
  stopVoice()
  pauseOverview?.()
  pauseSlides?.()
  if (state.music) setMusic(false)
}
