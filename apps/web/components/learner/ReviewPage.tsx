'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Empty, LoadError, Loading, PageHead, oops } from '@/components/shell/ui'
import { I, P, Svg, T, pop } from '@/components/module/kit'
import { Options } from '@/components/module/stages'
import { api, day } from '@/lib/library/http'
import { useLoad } from '@/lib/library/use-load'
import { orbi } from '@/lib/orbi'
import type { ItemResult, ReviewPayload, ReviewSession } from '@knowlab/shared/types'
import { NAV_CHANGED } from './LearnerShell'

/* ───────── Spaced review (/review) ─────────
   A few questions from a module you finished, 1, 3 and 7 days later. It takes
   a couple of minutes, nothing is scored, and every answer comes with the
   reason. Recalling something just as it starts to fade is what makes it stick. */

const NTH: Record<number, string> = { 1: 'First review', 3: 'Second review', 7: 'Last review' }

export default function ReviewPage() {
  const { data, error, reload, setData } = useLoad<ReviewPayload>('/api/review')
  const [open, setOpen] = useState<ReviewSession | null>(null)
  const [busy, setBusy] = useState(false)

  if (error && !data) return <LoadError text={error} retry={reload} />
  if (!data) return <Loading />

  const turnOn = async () => {
    setBusy(true)
    try {
      await api('/api/learner/prefs', { method: 'PUT', body: { spacedReview: true } })
      reload()
      dispatchEvent(new Event(NAV_CHANGED))
    } catch (e) {
      oops(e)
    } finally {
      setBusy(false)
    }
  }

  if (open)
    return (
      <Runner
        key={`${open.moduleId}-${open.day}`}
        s={open}
        onClose={(next) => {
          if (next) setData(next)
          setOpen(null)
        }}
      />
    )

  return (
    <>
      <PageHead kicker="Keep it" title="Review">
        Short check-ins on modules you’ve finished, one, three and seven days later. A couple of minutes each, never scored, and every answer comes with the reason.
      </PageHead>

      {!data.enabled ? (
        <Empty
          icon={I.refresh}
          title="Spaced review is switched off"
          action={
            <button className="cx-btn" disabled={busy} onClick={() => void turnOn()}>
              Turn it on
            </button>
          }
        >
          With it on, each module you finish comes back three times for a quick check, so it stays with you.
        </Empty>
      ) : null}

      {data.enabled && !data.due.length && !data.upcoming.length ? (
        <Empty
          icon={I.refresh}
          title={data.doneCount ? 'You’re all caught up' : 'Nothing to review yet'}
          action={
            <Link href="/path" className="cx-btn">
              Go to my path <Svg d={P.arrowR} />
            </Link>
          }
        >
          {data.doneCount ? 'Every review is done. New ones appear here after you finish another module.' : 'Finish a module and its first review appears here the next day.'}
        </Empty>
      ) : null}

      {data.due.length ? (
        <section className="ax-section" aria-labelledby="lx-due-h">
          <h2 id="lx-due-h">
            Ready now <small>{data.due.length}</small>
          </h2>
          <div className="ax-grid">
            {data.due.map((s) => (
              <button key={s.moduleId} className="ax-card lx-rev" onClick={() => setOpen(s)}>
                <div className="ax-card-top">
                  <span className="cx-kicker">{NTH[s.day] ?? 'Review'}</span>
                </div>
                <h3>{s.title}</h3>
                <div className="ax-meta">
                  <span>
                    {s.items.length} {s.items.length === 1 ? 'question' : 'questions'}
                  </span>
                  <span>
                    <Svg d={I.clock} /> about {Math.max(1, Math.round(s.items.length * 0.6))} min
                  </span>
                </div>
                <div className="ax-card-foot">
                  <div>
                    <span>Not scored</span>
                    <b>
                      Start <Svg d={P.arrowR} />
                    </b>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : data.enabled && data.upcoming.length ? (
        <Empty slim icon={P.check} title="Nothing is due today">
          Your next review opens on {day(data.upcoming[0].dueAt)}.
        </Empty>
      ) : null}

      {data.enabled && data.upcoming.length ? (
        <section className="ax-section" aria-labelledby="lx-up-h">
          <h2 id="lx-up-h">Coming up</h2>
          <ul className="lx-upcoming">
            {data.upcoming.map((u) => (
              <li key={u.moduleId}>
                <Svg d={I.calendar} />
                <span>
                  <b>{u.title}</b>
                  <small>{NTH[u.day] ?? 'Review'}</small>
                </span>
                <time dateTime={u.dueAt}>{day(u.dueAt)}</time>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  )
}

function Runner({ s, onClose }: { s: ReviewSession; onClose: (next?: ReviewPayload) => void }) {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const [res, setRes] = useState<ItemResult | null>(null)
  const [right, setRight] = useState(0)
  const [busy, setBusy] = useState(false)
  const [finished, setFinished] = useState<ReviewPayload | null>(null)
  const item = s.items[i]
  const last = i === s.items.length - 1

  const check = async () => {
    if (!pick) return
    setBusy(true)
    try {
      const { result } = await api<{ result: ItemResult }>('/api/review', { method: 'POST', body: { type: 'answer', moduleId: s.moduleId, itemId: item.stepId, optionId: pick } })
      setRes(result)
      if (result.correct) setRight((n) => n + 1)
    } catch (e) {
      oops(e)
    } finally {
      setBusy(false)
    }
  }

  const next = async () => {
    if (!last) {
      setI(i + 1)
      setPick(null)
      setRes(null)
      return
    }
    setBusy(true)
    try {
      setFinished(await api<ReviewPayload>('/api/review', { method: 'POST', body: { type: 'done', moduleId: s.moduleId, day: s.day } }))
      orbi.say('Review done. That’s how it sticks.', 'happy', true)
      dispatchEvent(new Event(NAV_CHANGED))
    } catch (e) {
      oops(e)
    } finally {
      setBusy(false)
    }
  }

  if (finished)
    return (
      <div className="cx-error lx-done">
        <span className="mx-bigico">
          <Svg d={P.check} />
        </span>
        <h2>Review done</h2>
        <p>
          You remembered {right} of {s.items.length}. {right === s.items.length ? 'It’s sticking.' : 'The ones you missed will come round again.'} This isn’t scored: looking back is the point.
        </p>
        <div className="ax-flags">
          <Link href={`/module/${s.moduleId}`} className="cx-btn ghost">
            Open the module
          </Link>
          <button className="cx-btn" onClick={() => onClose(finished)}>
            Back to reviews <Svg d={P.arrowR} />
          </button>
        </div>
      </div>
    )

  return (
    <>
      <PageHead
        kicker={`${NTH[s.day] ?? 'Review'} · question ${i + 1} of ${s.items.length}`}
        title={s.title}
        actions={
          <button className="cx-link" onClick={() => onClose()}>
            <Svg d={P.close} /> Leave for now
          </button>
        }
      />
      <fieldset className="cx-item lx-q">
        <legend>
          <span className="cx-itemn">{i + 1}</span>
          <span>
            <span className="cx-kicker">From memory</span>
            <T s={item.prompt} as="span" className="cx-prompt" />
          </span>
        </legend>
        <Options name={item.stepId} item={item} pick={pick} setPick={setPick} disabled={!!res || busy} state={(id) => (res?.answerId === id ? 'right' : res && !res.correct && pick === id ? 'wrong' : '')} />
        <AnimatePresence>
          {res ? (
            <motion.div className={`cx-fb ${res.correct ? 'ok' : 'no'}`} variants={pop} initial="hidden" animate="show" role="status">
              <b>{res.correct ? 'You remembered.' : 'Not this time.'}</b> <T s={res.feedback} as="span" />
            </motion.div>
          ) : null}
        </AnimatePresence>
        <div className="cx-itemact">
          {res ? (
            <button className="cx-btn sm" disabled={busy} onClick={() => void next()}>
              {last ? 'Finish review' : 'Next question'} <Svg d={P.arrowR} />
            </button>
          ) : (
            <button className="cx-btn sm" disabled={!pick || busy} onClick={() => void check()}>
              Check answer
            </button>
          )}
        </div>
      </fieldset>
    </>
  )
}
