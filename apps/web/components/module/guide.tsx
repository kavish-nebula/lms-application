'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { draftKey, send, useKept, usePlayer } from '@/lib/library/client'
import { paneText } from '@knowlab/shared/screen'
import type { GuideStep, ItemResult, ModulePayload, PublicItem } from '@knowlab/shared/types'
import { FigIcon } from './icons'
import { HelpLinks, Hints } from './help'
import { Bar, Btn, I, P, Svg, T } from './kit'
import { CopyPrompt } from './mission'
import { StillPane } from './screen'

/* ───────── Do it in the real tool ─────────
   A task the learner does outside the app, in the tool the module is about.
   This card stays next to it: what to do, what to paste, a small file to
   practise on and what the screen should show. Whoever cannot use the tool
   follows a recorded run instead. The learner's work stays on their computer:
   only the answer to one question about it is sent. */

type Task = NonNullable<PublicItem['guide']>

interface Draft {
  way: 'own' | 'sample'
  /** the step that is open, or -1 */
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
  return { way: tool === 'none' ? 'sample' : 'own', open: finished ? -1 : 0, did: finished ? g.steps.map((_, i) => i) : [], answer: '', finished }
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

export function Guide({ d, it, n }: { d: ModulePayload; it: PublicItem; n: number }) {
  const g = it.guide!
  const busy = usePlayer().busy
  const st = d.progress.items[it.stepId]
  const finished = !!(st?.correct || st?.revealed)
  // one draft for each field’s version, like the prompt task (mission.tsx): signing out clears both
  const store = `nkl-mission-${it.stepId}-${d.edition?.sector ?? ''}`
  const [w, setW] = useState<Draft>(() => load(store, g, finished, d.tool))
  const [last, setLast] = useKept<{ said: string; res: ItemResult | null } | null>(draftKey(d, `${it.stepId}/guide`), () => null)
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const change = (x: Partial<Draft>) => setW((o) => ({ ...o, ...x }))
  // stays with this draft when "Practise again" clears the task, so load() can tell that it is the old run's
  if (finished && !w.finished) setW({ ...w, finished })
  useEffect(() => {
    try {
      sessionStorage.setItem(store, JSON.stringify(w))
    } catch {}
  }, [store, w])

  const own = w.way === 'own'
  const all = w.did.length === g.steps.length
  const res = d.reveals.items[it.stepId] ?? last?.res ?? null
  const said = w.answer.trim()
  const tick = (i: number) => {
    const did = [...new Set([...w.did, i])]
    const later = g.steps.findIndex((_, j) => j > i && !did.includes(j))
    const next = later < 0 ? g.steps.findIndex((_, j) => !did.includes(j)) : later
    change({ did, open: next })
    // the button that was pressed is gone, so the keyboard goes on with the next step
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(next < 0 ? 'input[name=answer]' : `[data-step="${next}"]`)?.focus())
  }
  const check = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!said || busy || finished || said === last?.said) return
    const r = await send({ type: 'solve', itemId: it.stepId, value: [w.way, said] })
    if (r) setLast({ said, res: r.reveals.items[it.stepId] ?? null })
  }

  return (
    <fieldset id={it.stepId} className={`cx-item gd ${finished ? 'finished' : ''}`}>
      <legend>
        <span className="cx-itemn">{finished ? <Svg d={P.check} /> : n}</span>
        <span>
          <span className="cx-kicker">Do it for real</span>
          <T s={it.prompt} as="span" className="cx-prompt" />
        </span>
      </legend>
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
      <div className="gd-count">
        <span>
          <b>{w.did.length}</b> of {g.steps.length} steps done
        </span>
        <Bar value={w.did.length} max={g.steps.length} />
      </div>
      <div ref={box}>
        <ol className="gd-steps">
          {g.steps.map((s, i) => {
            const on = w.open === i
            const done = w.did.includes(i)
            return (
              <li key={i} className={`${on ? 'on' : ''} ${done ? 'done' : ''}`.trim()}>
                <button type="button" className="gd-head" data-step={i} aria-expanded={on} aria-controls={`${id}-${i}`} onClick={() => change({ open: on ? -1 : i })}>
                  <i>{done ? <Svg d={P.check} /> : i + 1}</i>
                  <span>
                    {s.title}
                    {done ? <span className="sr-only"> (done)</span> : null}
                  </span>
                  <Svg d={P.chevron} />
                </button>
                <div id={`${id}-${i}`} hidden={!on}>
                  {on ? (
                    <motion.div className="gd-body" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                      <StepBody s={s} g={g} own={own} />
                      {done ? null : (
                        <Btn type="button" className="cx-btn sm" onClick={() => tick(i)}>
                          {own ? 'Done' : 'Next'} <Svg d={own ? P.check : P.arrowR} />
                        </Btn>
                      )}
                    </motion.div>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ol>
        {all || finished || st?.tries ? (
          <form className="gd-ask" onSubmit={check}>
            <label>
              <span className="cx-label">What did you get?</span>
              <span className="cx-prompt">{g.ask}</span>
              <input name="answer" type="text" autoComplete="off" maxLength={80} value={finished ? (st?.correct && w.answer ? w.answer : (res?.solution?.[0] ?? '')) : w.answer} disabled={finished} onChange={(e) => change({ answer: e.target.value })} />
            </label>
            {res && (finished || last) ? (
              <div className={`cx-fb ${res.correct ? 'ok' : st?.revealed ? 'shown' : 'no'}`} role="status">
                <b>{res.correct ? 'Correct.' : st?.revealed ? 'Here’s the answer.' : 'Not quite.'}</b> <T s={res.feedback} as="span" />
              </div>
            ) : null}
            <Hints d={d} it={it} />
            {finished ? null : (
              <div className="cx-itemact">
                <Btn type="submit" className="cx-btn sm" disabled={!said || busy || said === last?.said}>
                  Check answer
                </Btn>
                <HelpLinks d={d} it={it} />
              </div>
            )}
          </form>
        ) : (
          <p className="gd-later">
            When every step is done, one short question shows whether it worked.{' '}
            <button type="button" className="cx-link" onClick={() => change({ did: g.steps.map((_, i) => i), open: -1 })}>
              I’ve done them all
            </button>
          </p>
        )}
      </div>
    </fieldset>
  )
}
