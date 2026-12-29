'use client'

import Link from 'next/link'
import { Empty, LoadError, Loading, PageHead } from '@/components/shell/ui'
import { I, Svg } from '@/components/module/kit'
import { ago } from '@/lib/library/http'
import { sapi } from '@/lib/library/studio'
import { useLoad } from '@/lib/library/use-load'
import { Fragment } from 'react'
import { STAGES, STAGE_LABEL, type InsightsPayload, type StageId } from '@knowlab/shared/types'

/* ───────── Studio · Insights: how the library is doing ─────────
   Counts from the last 90 days of learning events. It shows where a module
   loses people and which questions trip them up, so the next edit goes where
   it matters. Learners are counted, never named. */

const STOP_LABEL = (k: StageId | 'start') => (k === 'start' ? 'Before the first stage' : `After ${STAGE_LABEL[k]}`)

export default function Insights() {
  const { data, error, reload } = useLoad<InsightsPayload>('/api/studio/insights', sapi)
  if (error && !data)
    return (
      <>
        <PageHead kicker="Results" title="Insights" />
        <LoadError text={error} retry={reload} />
      </>
    )
  if (!data)
    return (
      <>
        <PageHead kicker="Results" title="Insights" />
        <Loading />
      </>
    )

  const t = data.totals
  const peak = Math.max(1, ...data.activity.map((a) => a.events))
  const quiet = !t.learners
  const tiles: [string, number, string][] = [
    ['Learners', t.learners, 'in the last 90 days'],
    ['Active this week', t.activeWeek, 'did something in 7 days'],
    ['Modules started', t.started, 'across all learners'],
    ['Modules finished', t.completed, 'including pre-check passes'],
    ['Work handed in', t.submissions, 'milestones and projects'],
    ['Certificates', t.certificates, 'projects accepted'],
  ]

  return (
    <>
      <PageHead
        kicker="Results"
        title="Insights"
        actions={
          <button className="cx-link" onClick={reload}>
            <Svg d={I.refresh} /> Updated {ago(data.generatedAt)}
          </button>
        }
      >
        Where modules lose people and which questions trip them up, from the last 90 days. Learners are counted, never named.
      </PageHead>

      <dl className="sx-tiles">
        {tiles.map(([label, n, note]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{n.toLocaleString('en')}</dd>
            <small>{note}</small>
          </div>
        ))}
      </dl>

      {quiet ? (
        <Empty icon={I.chart} title="No learning activity yet">
          Once learners open published modules, this page fills in by itself: starts and finishes, where people stop, and the questions they find hardest.
        </Empty>
      ) : (
        <>
          <section className="ax-section" aria-labelledby="sx-act-h">
            <h2 id="sx-act-h">
              Activity <small>events a day, last 30 days</small>
            </h2>
            <div className="sx-spark" role="img" aria-label={`Daily learning events over the last 30 days, peaking at ${peak}`}>
              {data.activity.map((a) => (
                <i key={a.day} style={{ height: `${Math.max(3, (a.events / peak) * 100)}%` }} className={a.events ? '' : 'zero'} title={`${a.day}: ${a.events}`} />
              ))}
            </div>
          </section>

          <section className="ax-section" aria-labelledby="sx-mod-h">
            <h2 id="sx-mod-h">Modules</h2>
            {data.modules.length ? (
              <div className="ax-table sx-ins" role="table" aria-label="Module results">
                <div className="ax-tr head" role="row">
                  <span role="columnheader">Module</span>
                  <span role="columnheader">Started</span>
                  <span role="columnheader">Finished</span>
                  <span role="columnheader">Quiz pass</span>
                  <span role="columnheader">Most stop</span>
                </div>
                {data.modules.map((m) => {
                  const finished = m.completed + m.testedOut
                  const stops = (['start', ...STAGES] as (StageId | 'start')[]).map((k) => [k, m.stoppedAt[k] ?? 0] as const).sort((a, b) => b[1] - a[1])[0]
                  return (
                    <Fragment key={m.id}>
                      <Link href={`/studio/modules/${m.id}`} className="ax-tr" role="row">
                        <span role="cell">
                          <b>{m.title}</b>
                          {m.testedOut ? <small>{m.testedOut} skipped it with the pre-check</small> : null}
                        </span>
                        <span role="cell" className="num">
                          {m.started}
                        </span>
                        <span role="cell" className="num">
                          {finished} <small>{m.started ? `${Math.round((finished / m.started) * 100)}%` : ''}</small>
                        </span>
                        <span role="cell" className="num">
                          {m.quizPassRate == null ? '–' : `${m.quizPassRate}%`}
                          {m.avgQuizTries ? <small>{m.avgQuizTries === 1 ? '1 try' : `${m.avgQuizTries} tries`} on average</small> : null}
                        </span>
                        <span role="cell">{stops && stops[1] ? <small>{`${STOP_LABEL(stops[0])} (${stops[1]})`}</small> : <small>–</small>}</span>
                      </Link>
                      {m.editions.map((e) => (
                        <div key={e.sector} className="ax-tr sx-insed" role="row">
                          <span role="cell">{e.sector === 'general' ? 'General version' : `${e.label} version`}</span>
                          <span role="cell" className="num">
                            {e.started}
                          </span>
                          <span role="cell" className="num">
                            {e.completed} <small>{e.started ? `${Math.round((e.completed / e.started) * 100)}%` : ''}</small>
                          </span>
                          <span role="cell" className="num">
                            {e.quizPassRate == null ? '–' : `${e.quizPassRate}%`}
                          </span>
                          <span role="cell">{e.started < 20 ? <small>Too few people to compare yet</small> : null}</span>
                        </div>
                      ))}
                    </Fragment>
                  )
                })}
              </div>
            ) : (
              <Empty slim icon={I.grid} title="No module activity yet" />
            )}
          </section>

          <section className="ax-section" aria-labelledby="sx-hard-h">
            <h2 id="sx-hard-h">
              Questions to look at <small>fewer than 60% right on the first try</small>
            </h2>
            {data.hardItems.length ? (
              <div className="ax-table sx-hard" role="table" aria-label="Hard questions">
                <div className="ax-tr head" role="row">
                  <span role="columnheader">Module</span>
                  <span role="columnheader">Question</span>
                  <span role="columnheader">Right first time</span>
                  <span role="columnheader">Hints used</span>
                </div>
                {data.hardItems.map((x) => (
                  <Link key={x.itemId} href={`/studio/modules/${x.moduleId}`} className="ax-tr" role="row">
                    <span role="cell">
                      <b>{x.moduleTitle}</b>
                    </span>
                    <span role="cell">
                      <small>{x.itemId.includes('.practice.') ? 'Practice task' : 'Lesson check'}</small>
                    </span>
                    <span role="cell" className="num">
                      {x.firstTryRate}%
                    </span>
                    <span role="cell" className="num">
                      {x.hints}
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty slim icon={I.info} title="Nothing stands out">
                A question shows up here once at least three learners have tried it and most got it wrong first time.
              </Empty>
            )}
          </section>
        </>
      )}
    </>
  )
}
