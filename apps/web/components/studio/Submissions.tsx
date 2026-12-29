'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Badge, Empty, LoadError, Loading, NotFound, PageHead, oops, toast } from '@/components/shell/ui'
import { I, P, Svg } from '@/components/module/kit'
import { ago, day } from '@/lib/library/http'
import { loadSession, sapi } from '@/lib/library/studio'
import { useLoad } from '@/lib/library/use-load'
import type { SubmissionDetail, SubmissionSummary } from '@knowlab/shared/types'
import { AttemptView, WorkStatus } from '@/components/shell/work'

/* ───────── Studio · Submissions: reviewing what learners hand in ─────────
   Milestones and final projects, longest wait first. A review is a decision
   (it meets the bar, or it needs changes) plus feedback the learner can act
   on. The final project is checked row by row against the capstone's rubric. */

type Filter = 'waiting' | 'reviewed' | 'all'

export function SubmissionQueue() {
  const { data, error, reload } = useLoad<{ submissions: SubmissionSummary[] }>('/api/studio/submissions', sapi)
  const [filter, setFilter] = useState<Filter>('waiting')
  const list = data?.submissions ?? null
  const waiting = list?.filter((s) => s.status === 'submitted').length ?? 0
  const shown = useMemo(() => (list ?? []).filter((s) => (filter === 'all' ? true : filter === 'waiting' ? s.status === 'submitted' : s.status !== 'submitted')), [list, filter])

  return (
    <>
      <PageHead kicker="Review" title="Submissions">
        Work learners have handed in for their goal projects: milestones along the way, and the finished project. Each one gets a clear decision and feedback they can act on.
      </PageHead>

      {error ? <LoadError text={error} retry={reload} /> : null}
      {!list && !error ? <Loading /> : null}

      {list && !list.length ? (
        <Empty icon={I.send} title="Nothing has been handed in yet">
          When a learner hands in a milestone or their final project, it shows up here for review.
        </Empty>
      ) : null}

      {list?.length ? (
        <>
          <div className="ax-toolbar">
            <div className="ax-tabs" role="group" aria-label="Filter submissions">
              {(
                [
                  ['waiting', 'Waiting', waiting],
                  ['reviewed', 'Reviewed', list.length - waiting],
                  ['all', 'All', list.length],
                ] as [Filter, string, number][]
              ).map(([f, label, n]) => (
                <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {label} <small>{n}</small>
                </button>
              ))}
            </div>
          </div>
          {shown.length ? (
            <div className="ax-table sx-subs" role="table" aria-label="Submissions">
              <div className="ax-tr head" role="row">
                <span role="columnheader">Learner</span>
                <span role="columnheader">Work</span>
                <span role="columnheader">Status</span>
                <span role="columnheader">Handed in</span>
              </div>
              {shown.map((s) => (
                <Link key={s.id} href={`/studio/submissions/${s.id}`} className="ax-tr" role="row">
                  <span role="cell">
                    <b>{s.learnerName}</b>
                    <small>{s.attempts > 1 ? `Attempt ${s.attempts}` : 'First attempt'}</small>
                  </span>
                  <span role="cell">
                    <b>{s.partTitle}</b>
                    <small>{s.capstoneTitle}</small>
                  </span>
                  <span role="cell" className="ax-flags">
                    <WorkStatus status={s.status} />
                    {s.part === 'final' ? <Badge icon={I.award}>Final</Badge> : null}
                  </span>
                  <span role="cell">
                    <small>{ago(s.updatedAt)}</small>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <Empty slim icon={I.inbox} title={filter === 'waiting' ? 'You’re all caught up' : 'Nothing here yet'}>
              {filter === 'waiting' ? 'Nothing is waiting for review.' : 'Reviewed work shows up here.'}
            </Empty>
          )}
        </>
      ) : null}
    </>
  )
}

export function SubmissionReview({ id }: { id: string }) {
  const { data, error, missing, reload, setData } = useLoad<SubmissionDetail>(`/api/studio/submissions/${id}`, sapi)
  const [feedback, setFeedback] = useState('')
  const [marks, setMarks] = useState<{ attempt: number; rows: Record<string, boolean> }>({ attempt: 0, rows: {} })
  const [busy, setBusy] = useState(false)

  if (missing)
    return (
      <NotFound title="We can’t find that submission" href="/studio/submissions" label="Back to submissions">
        The link may be wrong.
      </NotFound>
    )
  if (error && !data) return <LoadError text={error} retry={reload} />
  if (!data) return <Loading />
  const s = data.submission
  const final = s.part === 'final'
  const latest = s.attempts.length
  // the decisions belong to the attempt they were made on: a new one starts blank
  const rubric = marks.attempt === latest ? marks.rows : {}
  const mark = (key: string, meets: boolean) => setMarks({ attempt: latest, rows: { ...rubric, [key]: meets } })
  const allMeet = data.rubric.every((r) => rubric[r.key])
  const judged = data.rubric.every((r) => r.key in rubric)

  const send = async (status: 'meets' | 'needs_changes') => {
    setBusy(true)
    try {
      setData(await sapi<SubmissionDetail>(`/api/studio/submissions/${id}`, { method: 'POST', body: { status, feedback, rubric, attempt: s.attempts.length } }))
      setFeedback('')
      toast(status === 'meets' ? (final ? 'Accepted. The certificate has been issued.' : 'Accepted.') : 'Sent back with your feedback.')
      void loadSession()
    } catch (e) {
      oops(e)
      // someone else reviewed it, or the learner handed in again: show what is there now
      reload()
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <header className="ax-head sx-caphead">
        <div>
          <Link href="/studio/submissions" className="cx-link sx-back">
            <Svg d={P.back} /> Submissions
          </Link>
          <h1>{s.partTitle}</h1>
          <div className="ax-flags">
            <WorkStatus status={s.status} />
            <span className="sx-note">
              {s.learnerName} · {s.capstoneTitle} · handed in {ago(s.attempts[latest - 1].at)}
            </span>
          </div>
        </div>
      </header>

      <div className="ax-two">
        <div className="ax-stack">
          <section className="sx-part">
            <header>
              <h2>{latest > 1 ? `Attempt ${latest}` : 'What they handed in'}</h2>
              <p>Sent {day(s.attempts[latest - 1].at)}.</p>
            </header>
            <AttemptView sub={s} n={latest} a={s.attempts[latest - 1]} />
          </section>

          {s.status === 'submitted' ? (
            <section className="sx-part">
              <header>
                <h2>Your review</h2>
                <p>{final ? 'Check each rubric row, then accept the project or ask for changes. Every row has to meet the bar for the project to be accepted.' : 'Does this milestone meet the bar? If not, say exactly what to change.'}</p>
              </header>
              {final && data.rubric.length ? (
                <ul className="sx-rubric">
                  {data.rubric.map((r) => (
                    <li key={r.key}>
                      <div>
                        <b>{r.criterion}</b>
                        <p>{r.meets}</p>
                      </div>
                      <div className="ax-tabs" role="group" aria-label={`Decision for: ${r.criterion}`}>
                        <button aria-pressed={rubric[r.key] === true} onClick={() => mark(r.key, true)}>
                          <Svg d={P.check} /> Meets
                        </button>
                        <button aria-pressed={rubric[r.key] === false} onClick={() => mark(r.key, false)}>
                          Needs changes
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="ax-field">
                <label htmlFor="sx-feedback">
                  Feedback for the learner <small>{feedback.length > 2100 ? `${feedback.length}/3000` : ''}</small>
                </label>
                <textarea id="sx-feedback" className="ax-area tall" maxLength={3000} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="What works, and what to change. Point to the specific part." />
                <p>Required when you ask for changes. They can hand it in again as often as they need.</p>
              </div>
              <div className="ax-dialog-actions">
                <button className="cx-btn ghost sm" disabled={busy || feedback.trim().length < 10} onClick={() => void send('needs_changes')}>
                  Ask for changes
                </button>
                <button className="cx-btn sm" disabled={busy || (final && (!judged || !allMeet))} title={final && !allMeet ? 'Every rubric row has to meet the bar' : undefined} onClick={() => void send('meets')}>
                  {final ? 'Accept the project' : 'Accept'} <Svg d={P.check} />
                </button>
              </div>
            </section>
          ) : null}

          {s.reviews.length ? (
            <section className="sx-part">
              <header>
                <h2>Reviews so far</h2>
              </header>
              <ol className="sx-history">
                {[...s.reviews].reverse().map((r, k) => (
                  <li key={k}>
                    <span />
                    <div>
                      <b>{r.status === 'meets' ? 'Accepted' : 'Changes requested'}</b>
                      {r.feedback ? <p>{r.feedback}</p> : null}
                      <small>
                        {r.by} · {ago(r.at)}
                      </small>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {latest > 1 ? (
            <section className="sx-part">
              <header>
                <h2>Earlier attempts</h2>
              </header>
              {s.attempts
                .slice(0, -1)
                .map((a, i) => ({ a, n: i + 1 }))
                .reverse()
                .map(({ a, n }) => (
                  <details key={n} className="sx-todo">
                    <summary>
                      <Svg d={P.chevron} />
                      <b>Attempt {n}</b>
                      <small>{day(a.at)}</small>
                    </summary>
                    <div className="sx-todo-b">
                      <AttemptView sub={s} n={n} a={a} />
                    </div>
                  </details>
                ))}
            </section>
          ) : null}
        </div>

        <aside className="ax-stack">
          <section className="sx-part">
            <header>
              <h2>{final ? 'The brief' : 'What was asked for'}</h2>
            </header>
            {data.task ? <p className="sx-work-text">{data.task}</p> : <p className="sx-none">Nothing was written for this part.</p>}
            {data.deliverables.length ? (
              <ul className="mx-goals-list">
                {data.deliverables.map((d) => (
                  <li key={d.key}>
                    <Svg d={P.check} />
                    <span>
                      <b>{d.title}</b>
                      {d.detail ? ` ${d.detail}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </aside>
      </div>
    </>
  )
}
