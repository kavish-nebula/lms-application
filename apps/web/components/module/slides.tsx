'use client'

import { useEffect, useRef, useState } from 'react'
import { slidesChannel } from '@/lib/library/audio'
import { send } from '@/lib/library/client'
import SETS from '@/lib/library/slides.json'
import type { ModulePayload, PublicItem, PublicStep, Slot } from '@knowlab/shared/types'
import { getTheme, onThemeChange } from '@/lib/theme'
import { Stepper, type LessonScreen } from './hands'
import { I, P, Svg, T } from './kit'
import { Screen } from './screens'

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
export function Slides({ set, title, d, steps = [], onEnd }: { set: SlideSet; title: string; d: ModulePayload; steps?: PublicStep[]; /** the last slide has opened */ onEnd?: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null)
  // fixed on opening: a new address would start the slides again in the middle of a lesson
  const [src] = useState(() => {
    const done = steps.every((s) => !s.predict || answered(d, s.predict))
    return `${set.page}?embed${done ? '&answered' : ''}${d.prefs.captions ? '' : '&cc=0'}${getTheme() === 'dark' ? '&theme=dark' : ''}`
  })
  // the latest progress and steps, for the moment an answer arrives
  const latest = useRef({ d, steps, onEnd })
  useEffect(() => {
    latest.current = { d, steps, onEnd }
  })

  useEffect(() => {
    const channel = slidesChannel(() => frame.current?.contentWindow?.postMessage('pause-slides', location.origin))
    const hear = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.origin !== location.origin || !e.data?.slides) return
      if (typeof e.data.playing === 'boolean') channel.playing(e.data.playing)
      if (e.data.ended) latest.current.onEnd?.()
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

type Way = 'slides' | 'steps' | 'read'

/** The view a learner chose last, kept while they move between lessons. */
let lastWay: Way | null = null

/** One lesson, in the way the learner likes best: narrated slides, step by step, or as text. */
export function LessonSteps({ title, text, concepts, start, steps, d, onEnd, fresh, away, question, screen }: { title: string; text: Slot | null; concepts: string[]; start?: number; steps: PublicStep[]; d: ModulePayload; onEnd: () => void; /** not watched yet: the film comes before the way forward */ fresh?: boolean; /** sent here from a question */ away?: boolean; question: (it: PublicItem) => React.ReactNode; screen: LessonScreen }) {
  const set = slidesFor(steps.map((s) => s.audio))
  // someone sent to one step (from a mistake or an answer) needs that step, not the slides
  const [chosen, setWay] = useState<Way>(() => (start !== undefined ? 'steps' : (lastWay ?? (d.prefs.transcript ? 'read' : 'slides'))))
  const have: [Way, string, React.ReactNode][] = [...(set ? [['slides', 'Watch', P.play] as [Way, string, React.ReactNode]] : []), ['steps', 'Step by step', I.route], ...(text ? [['read', 'Read', I.sheet] as [Way, string, React.ReactNode]] : [])]
  const way = have.some(([w]) => w === chosen) ? chosen : have[0][0]
  const ways =
    have.length > 1 ? (
      <div className="mx-wayrow" role="group" aria-label="How to take this lesson">
        {have.map(([w, label, icon]) => (
          <button
            key={w}
            type="button"
            aria-pressed={way === w}
            onClick={() => {
              lastWay = w
              setWay(w)
            }}
          >
            <Svg d={icon} /> {label}
          </button>
        ))}
      </div>
    ) : null
  if (way === 'steps') return <Stepper steps={steps} d={d} start={start} away={away} question={question} screen={screen} ways={ways} />
  if (way === 'read' && text)
    return (
      <Screen {...screen} k={`${screen.k}-read`} next={screen.next ? { ...screen.next, auto: 0 } : null}>
        <div className="fx-ways">{ways}</div>
        <T s={text} className="cx-lead fx-read" />
        {concepts.length ? (
          <ul className="mx-tags" aria-label="Key ideas">
            {concepts.map((x) => (
              <li key={x} className="cx-chip">
                {x}
              </li>
            ))}
          </ul>
        ) : null}
      </Screen>
    )
  return (
    <Screen {...screen} k={`${screen.k}-slides`} size="film" next={screen.next ? { ...screen.next, quiet: fresh } : null}>
      <div className="fx-ways">{ways}</div>
      <Slides key={set!.page} set={set!} title={`${title}: narrated slides`} d={d} steps={steps} onEnd={onEnd} />
    </Screen>
  )
}
