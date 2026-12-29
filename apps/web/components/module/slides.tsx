'use client'

import { useEffect, useRef, useState } from 'react'
import { slidesChannel } from '@/lib/library/audio'
import { send } from '@/lib/library/client'
import SETS from '@/lib/library/slides.json'
import type { ModulePayload, PublicItem, PublicStep } from '@knowlab/shared/types'
import { getTheme, onThemeChange } from '@/lib/theme'
import { Stepper } from './hands'
import { I, Svg } from './kit'

/* ───────── Narrated slides ─────────
   A hook or a lesson can also be watched as slides with a voice. They are ready-made
   pages in public/slides (built by scripts/slides/build.mjs), shown here in a frame.
   Slides belong to a hook or a lesson only while it has the recordings (and a hook, the
   story) they were made for, so a version for another field, or a lesson that was rewritten and recorded again,
   never gets slides that tell a different story. (A hook's slides may tell the story in
   more parts, with recordings of their own.) */

type SlideSet = (typeof SETS)[number]

/** `story`: a hook's situation. Two fields can share a hook's narration and still tell different stories. */
export const slidesFor = (audio: string[], story = ''): SlideSet | null => SETS.find((s) => s.story === story && s.audio.length === audio.length && s.audio.every((a, i) => a === audio[i])) ?? null

const answered = (d: ModulePayload, it: PublicItem) => !!(d.progress.items[it.stepId]?.correct || d.progress.items[it.stepId]?.revealed)

/** `steps`: the lesson's steps, one per slide, so an answer given on a slide counts as the step's answer. */
export function Slides({ set, title, d, steps = [] }: { set: SlideSet; title: string; d: ModulePayload; steps?: PublicStep[] }) {
  const frame = useRef<HTMLIFrameElement>(null)
  // fixed on opening: a new address would start the slides again in the middle of a lesson
  const [src] = useState(() => {
    const done = steps.every((s) => !s.predict || answered(d, s.predict))
    return `${set.page}?embed${done ? '&answered' : ''}${d.prefs.captions ? '' : '&cc=0'}${getTheme() === 'dark' ? '&theme=dark' : ''}`
  })
  // the latest progress and steps, for the moment an answer arrives
  const latest = useRef({ d, steps })
  useEffect(() => {
    latest.current = { d, steps }
  })

  useEffect(() => {
    const channel = slidesChannel(() => frame.current?.contentWindow?.postMessage('pause-slides', location.origin))
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.origin !== location.origin || !e.data?.slides) return
      if (typeof e.data.playing === 'boolean') channel.playing(e.data.playing)
      if (typeof e.data.answer === 'string') {
        const it = latest.current.steps[e.data.step]?.predict
        const option = it?.options.find((o) => o.text === e.data.answer)
        if (it && option && !answered(latest.current.d, it)) void send({ type: 'answer', itemId: it.stepId, optionId: option.id })
      }
    }
    window.addEventListener('message', hear)
    return () => {
      window.removeEventListener('message', hear)
      channel.release()
    }
  }, [])

  // the slides wear the course's theme; also sent on load, in case it changed while they were loading
  const sendTheme = () => frame.current?.contentWindow?.postMessage({ theme: getTheme() }, location.origin)
  useEffect(() => onThemeChange(sendTheme), [])

  return (
    <div className="mx-slides">
      <iframe ref={frame} src={src} onLoad={sendTheme} title={title} allow="autoplay; fullscreen" />
    </div>
  )
}

/** The view a learner chose last, kept while they move between lessons. */
let lastView: 'slides' | 'steps' = 'slides'

/** A lesson's steps, with the narrated slides as another way through them when there are some. */
export function LessonSteps({ title, ...p }: { title: string } & React.ComponentProps<typeof Stepper>) {
  const set = slidesFor(p.steps.map((s) => s.audio))
  // someone sent to one step (from a mistake or an answer) needs that step, not the slides
  const [view, setView] = useState(p.start === undefined ? lastView : 'steps')
  if (!set) return <Stepper {...p} />
  const choose = (v: 'slides' | 'steps') => {
    lastView = v
    setView(v)
  }
  return (
    <div className="mx-ways">
      <div className="mx-wayrow" role="group" aria-label="How to take this lesson">
        <button type="button" aria-pressed={view === 'slides'} onClick={() => choose('slides')}>
          <Svg d={I.headphones} /> Narrated slides
        </button>
        <button type="button" aria-pressed={view === 'steps'} onClick={() => choose('steps')}>
          Step by step
        </button>
      </div>
      {view === 'slides' ? <Slides key={set.page} set={set} title={`${title}: narrated slides`} d={p.d} steps={p.steps} /> : <Stepper {...p} />}
    </div>
  )
}
