'use client'

import { useEffect, useId, useState } from 'react'
import { draftKey, send, useKept, usePlayer } from '@/lib/library/client'
import { paneText } from '@knowlab/shared/screen'
import type { GuideStep, ItemResult, ModulePayload, PublicItem } from '@knowlab/shared/types'
import { FigIcon } from './icons'
import { HelpLinks, Hints } from './help'
import { Btn, I, P, Svg, T } from './kit'
import { CopyPrompt } from './mission'
import { StillPane } from './screen'
import { Act, Screen, readMs, useJustDone } from './screens'
import type { TaskPlace } from './stages'

/* ───────── Do it in the real tool ─────────
   A task the learner does outside the app, in the tool the module is about.
   This card stays next to it: what to do, what to paste, a small file to
   practise on and what the screen should show. Whoever cannot use the tool
   follows a recorded run instead. The learner's work stays on their computer:
   only the answer to one question about it is sent. */

type Task = NonNullable<PublicItem['guide']>

interface Draft {
  way: 'own' | 'sample'
  /** the screen that is open: a step, -1 for the start and, after the last step, the closing question */
  open: number
  did: number[]
  answer: string
  finished: boolean
}

function load(key: string, g: Task, finished: boolean, tool: string | null): Draft {
  try {
    const w = JSON.parse(sessionStorage.getItem(key) ?? '') as Draft
    // "Practise again" starts from nothing
    if (w.finished === finished && w.did.every((i) => i < g.steps.length)) return w
  } catch {}
  // without a tool of their own they start with the prepared sample; they can still switch
  return { way: tool === 'none' ? 'sample' : 'own', open: finished ? g.steps.length : -1, did: finished ? g.steps.map((_, i) => i) : [], answer: '', finished }
}

/** A practice file, saved from the page itself: nothing is fetched. */
function PracticeFile({ file }: { file: { name: string; text: string } }) {
  const [saved, setSaved] = useState(false)
  const save = () => {
    const url = URL.createObjectURL(new Blob([file.text], { type: 'text/plain' }))
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setSaved(true)
  }
  return (
    <div className="gd-file">
      <FigIcon name="file" size={20} />
      <b>{file.name}</b>
      <Btn type="button" className="cx-btn sm" onClick={save}>
        {saved ? <Svg d={P.check} /> : null} Save the file
      </Btn>
      <CopyPrompt text={file.text} label="Copy the text" quiet />
      <details>
        <summary>Look inside</summary>
        <pre tabIndex={0}>{file.text}</pre>
      </details>
      <span role="status" className="gd-saved">
        {saved ? 'Saved where your browser keeps downloads. Move it to your folder.' : ''}
      </span>
    </div>
  )
}

function StepBody({ s, g, own }: { s: GuideStep; g: Task; own: boolean }) {
  return (
    <>
      <p>{s.body}</p>
      {s.file ? <PracticeFile file={s.file} /> : null}
      {s.copy ? (
        <div className="gd-copy">
          {own ? null : <span className="cx-label">What they typed</span>}
          <pre>{s.copy}</pre>
          {own ? <CopyPrompt text={s.copy} label="Copy" /> : null}
        </div>
      ) : null}
      {s.pane && (!own || !s.recorded) ? (
        <figure className="gd-see">
          <figcaption>{own ? 'You should see something like this' : 'What the screen showed'}</figcaption>
          <p className="sr-only">{paneText(s.pane)}</p>
          <StillPane p={s.pane} ui={g.ui} />
        </figure>
      ) : null}
      {own && s.stuck ? (
        <details className="gd-stuck">
          <summary>
            <Svg d={P.hint} /> If it looks different
          </summary>
          <p>{s.stuck}</p>
        </details>
      ) : null}
    </>
  )
}

export function Guide({ d, it, place }: { d: ModulePayload; it: PublicItem; place: TaskPlace }) {
  const g = it.guide!
  const busy = usePlayer().busy
  const st = d.progress.items[it.stepId]
  const finished = !!(st?.correct || st?.revealed)
  const just = useJustDone(finished)
  // one draft for each field’s version, like the prompt task (mission.tsx): signing out clears both
  const store = `nkl-mission-${it.stepId}-${d.edition?.sector ?? ''}`
  const [w, setW] = useState<Draft>(() => load(store, g, finished, d.tool))
  const [last, setLast] = useKept<{ said: string; res: ItemResult | null } | null>(draftKey(d, `${it.stepId}/guide`), () => null)
  const id = useId()
  const change = (x: Partial<Draft>) => setW((o) => ({ ...o, ...x }))
  // stays with this draft when "Practise again" clears the task, so load() can tell that it is the old run's
  if (finished && !w.finished) setW({ ...w, finished })
  useEffect(() => {
    try {
      sessionStorage.setItem(store, JSON.stringify(w))
    } catch {}
  }, [store, w])

  const own = w.way === 'own'
  const n = g.steps.length
  const res = d.reveals.items[it.stepId] ?? last?.res ?? null
  const said = w.answer.trim()
  const check = async () => {
    if (!said || busy || finished || said === last?.said) return
    const r = await send({ type: 'solve', itemId: it.stepId, value: [w.way, said] })
    if (r) setLast({ said, res: r.reveals.items[it.stepId] ?? null })
  }
  const on = Math.min(n, Math.max(-1, w.open))
  const at = { at: place.at + (on + 1) / (n + 2), of: place.of }

  if (on < 0)
    return (
      <Screen k={`${it.stepId}-start`} label="Do it for real" kicker={`${place.kicker} · Do it for real`} {...at} back={place.back} next={{ label: finished ? 'See the steps' : w.did.length ? 'Go on' : 'Start', onGo: () => change({ open: w.did.length && w.did.length < n ? w.did.length : 0 }) }}>
        <div id={it.stepId} className="gd">
          <T s={it.prompt} as="h2" className="fx-ask" />
          <div className="gd-start">
            <div className="gd-ways" role="group" aria-label="How do you want to do this task?">
              <button type="button" aria-pressed={own} onClick={() => change({ way: 'own' })}>
                <b>I’ll do it in the tool</b>
                <small>
                  {g.tool}, about {g.minutes} minutes
                </small>
              </button>
              <button type="button" aria-pressed={!own} onClick={() => change({ way: 'sample' })}>
                <b>I can’t use it here</b>
                <small>Follow somebody’s recorded run instead</small>
              </button>
            </div>
            {own ? (
              <>
                <ul className="gd-need">
                  {g.need.map((x) => (
                    <li key={x}>
                      <Svg d={P.check} /> {x}.
                    </li>
                  ))}
                </ul>
                <div className="mi-tools">
                  {g.links.map((l) => (
                    <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">
                      {l.label} <Svg d={I.external} />
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ))}
                </div>
              </>
            ) : (
              <p className="gd-sample">{g.sample}</p>
            )}
          </div>
          {place.more}
        </div>
        <Act>
          <button type="button" className="cx-link" onClick={finished ? place.onward : () => change({ open: n, did: g.steps.map((_, i) => i) })}>
            {finished ? 'Go to what comes next' : 'I’ve done this already'}
          </button>
        </Act>
      </Screen>
    )

  if (on < n) {
    const s = g.steps[on]
    return (
      <Screen
        k={`${it.stepId}-${on}`}
        label={s.title}
        kicker={`Step ${on + 1} of ${n} · ${own ? g.tool : 'Recorded run'}`}
        {...at}
        back={() => change({ open: on - 1 })}
        next={{ label: own && !finished ? 'I’ve done this' : 'Next', onGo: () => change({ did: [...new Set([...w.did, on])], open: on + 1 }) }}
      >
        <div className="gd gd-body">
          <h2 className="fx-ask">{s.title}</h2>
          <StepBody s={s} g={g} own={own} />
        </div>
      </Screen>
    )
  }

  return (
    <Screen k={`${it.stepId}-ask`} label="What did you get?" kicker={`${place.kicker} · What did you get?`} {...at} back={() => change({ open: n - 1 })} next={finished ? { onGo: place.onward, auto: just ? readMs(res?.feedback.text ?? '') : 0 } : null}>
      <form
        className="gd cx-item gd-ask"
        onSubmit={(e) => {
          e.preventDefault()
          void check()
        }}
      >
        <label htmlFor={id}>
          <span className="cx-prompt">{g.ask}</span>
        </label>
        <input id={id} name="answer" type="text" autoComplete="off" maxLength={80} placeholder="Type your answer" value={finished ? (st?.correct && w.answer ? w.answer : (res?.solution?.[0] ?? '')) : w.answer} disabled={finished} onChange={(e) => change({ answer: e.target.value })} />
        {res && (finished || last) ? (
          <div className={`cx-fb ${res.correct ? 'ok' : st?.revealed ? 'shown' : 'no'}`} role="status">
            <b>{res.correct ? 'Correct.' : st?.revealed ? 'Here’s the answer.' : 'Not quite.'}</b> <T s={res.feedback} as="span" />
          </div>
        ) : null}
        <Hints d={d} it={it} />
        {finished ? null : (
          <div className="cx-itemact">
            <HelpLinks d={d} it={it} />
          </div>
        )}
      </form>
      {finished ? null : (
        <Act>
          <Btn type="button" className="cx-btn" disabled={!said || busy || said === last?.said} onClick={check}>
            Check answer
          </Btn>
        </Act>
      )}
      {place.more}
    </Screen>
  )
}
