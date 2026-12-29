'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { currentVoice, overviewChannel, setMusic, speak, stopVoice, useAudio } from '@/lib/library/audio'
import type { PublicModule, PublicOverview } from '@knowlab/shared/types'
import { I, P, Svg } from './kit'
import { Talking } from './hands'

/* ───────── Listening: the audio overview and the focus music ─────────
   The overview is a short conversation between two hosts about the module.
   It plays in a small dock that stays put while the learner moves between
   stages, with the transcript following along. */

let dockOpen = false
let autoStart = false
const dockSubs = new Set<() => void>()
const setDock = (open: boolean, play = false) => {
  dockOpen = open
  autoStart = open && play
  dockSubs.forEach((f) => f())
}
const useDock = () =>
  useSyncExternalStore(
    (f) => (dockSubs.add(f), () => void dockSubs.delete(f)),
    () => dockOpen,
    () => false,
  )

export const openOverview = (play = true) => setDock(true, play)
/** Leaving the module closes the player, so it does not reopen on the next one. */
export const closeOverview = () => setDock(false)

const clock = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00')

const minutesOf = (ov: PublicOverview) => Math.max(1, Math.round(ov.lines.reduce((n, l) => n + l.text.split(/\s+/).length, 0) / 150))

/** On the opening stage: an invitation to listen first. */
export function OverviewCard({ m }: { m: PublicModule }) {
  const ov = m.overview
  const open = useDock()
  if (!ov) return null
  return (
    <div className="mx-ovcard">
      <span className="mx-ovart" aria-hidden="true">
        <span className="a">{ov.hosts[0]?.[0]}</span>
        <span className="b">{ov.hosts[1]?.[0]}</span>
      </span>
      <div>
        <span className="cx-label">Audio overview · {minutesOf(ov)} min</span>
        <b>{ov.title}</b>
        <small>
          {ov.hosts.join(' and ')} talk it through. Listen first, or any time: it keeps playing while you move through the module.
        </small>
      </div>
      {open ? (
        <span className="mx-ovopen">
          <span className="mx-eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          In the player below
        </span>
      ) : (
        <button type="button" className="cx-btn sm" onClick={() => openOverview(true)}>
          <Svg d={P.play} /> Listen
        </button>
      )}
    </div>
  )
}

/** The top-bar buttons: the overview (when the module has one) and the focus music. */
export function ListenButtons({ m }: { m: PublicModule }) {
  const open = useDock()
  const { music } = useAudio()
  return (
    <>
      {m.overview ? (
        <button className={`cx-icon ${open ? 'on' : ''}`} aria-label="Audio overview" title="Audio overview" aria-pressed={open} onClick={() => setDock(!open, !open)}>
          <Svg d={I.headphones} />
        </button>
      ) : null}
      <button className={`cx-icon cx-only-d ${music ? 'on' : ''}`} aria-label={music ? 'Turn the focus music off' : 'Turn on quiet music for focus'} title="Focus music" aria-pressed={music} onClick={() => setMusic(!music)}>
        <Svg d={I.music} />
        {music ? <span className="mx-dotlive" aria-hidden="true" /> : null}
      </button>
    </>
  )
}

/** The overview player. Rendered once by the module player; shown when opened. */
export function OverviewDock({ m }: { m: PublicModule }) {
  const open = useDock()
  const ov = m.overview
  return <AnimatePresence>{open && ov ? <Dock key={m.id} ov={ov} /> : null}</AnimatePresence>
}

function Dock({ ov }: { ov: PublicOverview }) {
  const ref = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [t, setT] = useState(0)
  const [dur, setDur] = useState(0)
  const [rate, setRate] = useState(1)
  const [list, setList] = useState(false)
  // without a recording the browser reads the lines in turn
  const [line, setLine] = useState(0)
  const synth = !ov.audio
  const { voice } = useAudio()
  const cued = ov.lines.every((l) => l.at >= 0)
  const now = synth ? line : cued ? Math.max(0, ov.lines.findLastIndex((l) => l.at <= t + 0.15)) : -1
  const chan = useRef<ReturnType<typeof overviewChannel> | null>(null)
  const listRef = useRef<HTMLOListElement>(null)

  // take turns with the narrator: when a step starts speaking, the overview pauses
  useEffect(() => {
    const c = overviewChannel(() => {
      ref.current?.pause()
      setPlaying(false)
    })
    chan.current = c
    const el = ref.current
    return () => {
      el?.pause()
      // the browser may be reading the overview aloud: closing the player stops it too
      if (currentVoice()?.startsWith('overview-')) stopVoice(true)
      c.release()
    }
  }, [])

  const playSynth = (from: number) => {
    if (from >= ov.lines.length) return setPlaying(false)
    setLine(from)
    setPlaying(true)
    speak(`overview-${from}`, ov.lines[from].text, '', () => playSynth(from + 1), { owner: 'overview', onStop: () => setPlaying(false) })
  }
  // a synth line that was stopped by someone else ends the reading
  useEffect(() => {
    if (synth && playing && !voice?.startsWith('overview-')) {
      const id = setTimeout(() => setPlaying(false), 300)
      return () => clearTimeout(id)
    }
  }, [synth, playing, voice])

  const toggle = () => {
    if (synth) {
      if (playing) {
        stopVoice()
        setPlaying(false)
      } else playSynth(line)
      return
    }
    const a = ref.current
    if (!a) return
    if (a.paused) void a.play()
    else a.pause()
  }
  // opened from a "Listen" button: start straight away
  useEffect(() => {
    if (!autoStart) return
    // after this render, so the player is in place; cleared only once it has started (Strict Mode runs effects twice)
    const id = setTimeout(() => {
      autoStart = false
      toggle()
    }, 0)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only on opening
  }, [])
  // keep the current line in view in the transcript
  useEffect(() => {
    if (!list || now < 0) return
    listRef.current?.children[now]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [now, list])

  const seek = (s: number) => {
    if (ref.current) ref.current.currentTime = s
    setT(s)
  }
  const cur = now >= 0 ? ov.lines[now] : null
  return (
    <motion.aside className={`mx-dock ${list ? 'tall' : ''}`} aria-label="Audio overview" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
      {ov.audio ? (
        <audio
          ref={ref}
          src={ov.audio}
          preload="metadata"
          onPlay={() => {
            setPlaying(true)
            chan.current?.playing(true)
          }}
          onPause={() => {
            setPlaying(false)
            chan.current?.playing(false)
          }}
          onEnded={() => {
            setPlaying(false)
            chan.current?.playing(false)
          }}
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            setDur(e.currentTarget.duration)
            e.currentTarget.playbackRate = rate
          }}
        />
      ) : null}
      <div className="mx-dock-main">
        <button type="button" className="mx-play" aria-label={playing ? 'Pause the overview' : 'Play the overview'} onClick={toggle}>
          <Svg d={playing ? I.pause : P.play} />
        </button>
        <div className="mx-dock-mid">
          <div className="mx-dock-top">
            <span className="cx-kicker">Audio overview</span>
            <b>{ov.title}</b>
          </div>
          {synth ? (
            <div className="mx-dock-bar">
              <span className="mx-prog">
                <span style={{ width: `${(line / Math.max(1, ov.lines.length - 1)) * 100}%` }} />
              </span>
              <small>
                Line {line + 1} of {ov.lines.length} · read by your browser
              </small>
            </div>
          ) : (
            <div className="mx-dock-bar">
              <input type="range" min={0} max={dur || 0} step={0.5} value={t} aria-label="Position" onChange={(e) => seek(Number(e.target.value))} />
              <small>
                {clock(t)} / {clock(dur)}
              </small>
            </div>
          )}
          <p className="mx-dock-now" aria-live="off">
            {cur ? (
              <>
                <span className={`mx-host ${cur.who ? 'b' : 'a'}`}>{ov.hosts[cur.who]}</span>
                {playing ? <Talking /> : null}
                <span className="mx-said">{cur.text}</span>
              </>
            ) : (
              <span className="mx-said">
                {ov.hosts.join(' and ')}, {minutesOf(ov)} minutes
              </span>
            )}
          </p>
        </div>
        <div className="mx-dock-tools">
          {!synth ? (
            <button
              type="button"
              className="mx-rate"
              aria-label={`Playback speed ${rate} times`}
              onClick={() => {
                const next = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : 1
                setRate(next)
                if (ref.current) ref.current.playbackRate = next
              }}
            >
              {rate}×
            </button>
          ) : null}
          <button type="button" className={`cx-icon ${list ? 'on' : ''}`} aria-label={list ? 'Hide the transcript' : 'Show the transcript'} aria-expanded={list} onClick={() => setList(!list)}>
            <Svg d={I.sheet} />
          </button>
          <button
            type="button"
            className="cx-icon"
            aria-label="Close the audio overview"
            onClick={() => {
              if (synth) stopVoice()
              setDock(false)
            }}
          >
            <Svg d={P.close} />
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {list ? (
          <motion.ol ref={listRef} className="mx-transcript" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
            {ov.lines.map((l, i) => (
              <li key={i} className={i === now ? 'now' : ''}>
                <button
                  type="button"
                  disabled={!synth && !cued}
                  onClick={() => {
                    if (synth) playSynth(i)
                    else {
                      seek(l.at)
                      void ref.current?.play()
                    }
                  }}
                >
                  <span className={`mx-host ${l.who ? 'b' : 'a'}`}>{ov.hosts[l.who]}</span>
                  <span>{l.text}</span>
                </button>
              </li>
            ))}
          </motion.ol>
        ) : null}
      </AnimatePresence>
    </motion.aside>
  )
}
