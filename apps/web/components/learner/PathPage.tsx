'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Badge, Dialog, Empty, LoadError, Loading, PageHead, oops, toast } from '@/components/shell/ui'
import { WorkStatus } from '@/components/shell/work'
import { I, P, Ring, Svg } from '@/components/module/kit'
import { api, day } from '@/lib/library/http'
import { useLoad } from '@/lib/library/use-load'
import { LEVEL_LABEL, type CapstoneCard, type PathMilestone, type PathPayload, type PathStep } from '@knowlab/shared/types'
import { Standing } from './LibraryPage'

/* ───────── My path (/path) ─────────
   Without a goal project: the picker, best fit first. With one: the modules
   that lead to it in order, spread over the learner's weekly hours, plus the
   project's milestones and what is open right now. */

const hours = (min: number) => (min < 60 ? `${min} min` : `${Math.round((min / 60) * 10) / 10} h`)

export default function PathPage() {
  const { data, error, reload, setData } = useLoad<PathPayload>('/api/path')
  if (error && !data) return <LoadError text={error} retry={reload} />
  if (!data) return <Loading />
  return data.capstone ? <Journey d={data} onChange={setData} /> : <Picker onChosen={setData} />
}

/* ───────── Choosing a goal project ───────── */

function Picker({ onChosen }: { onChosen: (p: PathPayload) => void }) {
  const { data, error, reload } = useLoad<{ cards: CapstoneCard[]; current: string | null }>('/api/capstones')
  const [busy, setBusy] = useState('')
  const cards = data?.cards ?? null

  const choose = async (c: CapstoneCard) => {
    setBusy(c.id)
    try {
      onChosen(await api<PathPayload>('/api/path', { method: 'POST', body: { capstoneId: c.id } }))
      toast('Good choice. Your modules are lined up in order.')
    } catch (e) {
      oops(e)
      setBusy('')
    }
  }

  return (
    <>
      <PageHead title="Choose a project to work towards">We put the modules it needs in order and fit them to your week. You can change it later and keep your progress.</PageHead>

      {error ? <LoadError text={error} retry={reload} /> : null}
      {!cards && !error ? <Loading /> : null}

      {cards && !cards.length ? (
        <Empty
          icon={I.flag}
          title="Goal projects are on their way"
          action={
            <Link href="/library" className="cx-btn">
              Browse the library <Svg d={P.arrowR} />
            </Link>
          }
        >
          There are no goal projects to choose yet. When one is published it shows up here, and your path is built from it.
        </Empty>
      ) : null}

      {cards?.length ? (
        <div className="ax-grid lx-goals">
          {cards.map((c, i) => (
            <article key={c.id} className="ax-card">
              <div className="ax-card-top">
                <span className="cx-kicker">{c.topic || 'Project'}</span>
                {i === 0 && c.fit >= 50 && cards.length > 1 ? (
                  <Badge kind="ai" icon={I.spark} title="Based on the field and goals you told us about">
                    Best fit for you
                  </Badge>
                ) : null}
              </div>
              <h3>{c.title}</h3>
              {c.summary ? <p>{c.summary}</p> : null}
              <div className="ax-meta">
                <span>{LEVEL_LABEL[c.level]}</span>
                <span>
                  <Svg d={I.grid} /> {c.modules} {c.modules === 1 ? 'module' : 'modules'}
                </span>
                <span>
                  <Svg d={I.flag} /> {c.milestones} {c.milestones === 1 ? 'milestone' : 'milestones'}
                </span>
                {c.estimateHours ? (
                  <span>
                    <Svg d={I.clock} /> {c.estimateHours} h project
                  </span>
                ) : null}
              </div>
              <div className="ax-card-foot">
                <div>
                  <Link href={`/capstone/${c.id}`} className="cx-link">
                    Read more
                  </Link>
                  <button className="cx-btn sm" disabled={!!busy} onClick={() => void choose(c)}>
                    {busy === c.id ? 'Building your path…' : 'Choose'} <Svg d={P.arrowR} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </>
  )
}

/* ───────── The path ───────── */

function Journey({ d, onChange }: { d: PathPayload; onChange: (p: PathPayload) => void }) {
  const cap = d.capstone!
  const { stats } = d
  const [leaving, setLeaving] = useState(false)
  const [busy, setBusy] = useState(false)
  const pct = stats.total ? Math.round((stats.done / stats.total) * 100) : 0
  const next = d.steps.find((s) => s.moduleId === d.next)
  const weeks = [...new Set(d.steps.map((s) => s.week))].sort((a, b) => a - b)
  const allDone = stats.total > 0 && stats.done === stats.total

  const leave = async () => {
    setBusy(true)
    try {
      onChange(await api<PathPayload>('/api/path', { method: 'DELETE' }))
      toast('Goal cleared. Your module progress is kept.')
    } catch (e) {
      oops(e)
      setBusy(false)
    }
  }

  return (
    <>
      <PageHead
        title={cap.title}
        actions={
          <>
            <button className="cx-link" onClick={() => setLeaving(true)}>
              <Svg d={I.refresh} /> Change goal
            </button>
            <Link href={`/capstone/${cap.id}`} className="cx-btn ghost sm">
              Project brief
            </Link>
          </>
        }
      />

      <section className="lx-hero" aria-label="Your progress">
        <Ring pct={pct} size={84} stroke={7} label={<b>{pct}%</b>} />
        <div className="lx-next">
          {next ? <span className="cx-kicker">{next.standing === 'in_progress' ? 'Carry on' : 'Up next'}</span> : null}
          <b>{next ? next.title : d.final.certificateId ? 'Project accepted' : allDone ? 'All modules done. Now the project.' : 'Your path is being prepared'}</b>
          <small>
            {[`${stats.done} of ${stats.total} modules`, stats.minutesLeft ? `${hours(stats.minutesLeft)} left at ${stats.hoursPerWeek} h a week` : '', stats.finishBy ? `on track for ${day(stats.finishBy)}` : ''].filter(Boolean).join(' · ')}
          </small>
        </div>
        {next ? (
          <Link href={`/module/${next.moduleId}`} className="cx-btn">
            {next.standing === 'in_progress' ? 'Continue' : stats.done ? 'Next module' : 'Start'} <Svg d={P.arrowR} />
          </Link>
        ) : d.final.certificateId ? (
          <Link href={`/certificate/${d.final.certificateId}`} className="cx-btn">
            View certificate <Svg d={I.award} />
          </Link>
        ) : allDone ? (
          <Link href={`/capstone/${cap.id}`} className="cx-btn">
            Go to the project <Svg d={P.arrowR} />
          </Link>
        ) : null}
      </section>

      <div className="ax-two">
        <section className="ax-section" aria-labelledby="lx-plan-h">
          <h2 id="lx-plan-h">
            Your modules <small>in the order to take them</small>
          </h2>
          {d.steps.length ? (
            weeks.map((w) => {
              const steps = d.steps.filter((s) => s.week === w)
              const done = steps.every((s) => s.standing === 'done' || s.standing === 'tested_out')
              return (
                <div key={w} className={`lx-week ${done ? 'done' : ''}`}>
                  <header>
                    <span className="cx-kicker">{w ? `Week ${w}` : 'Already finished'}</span>
                    <small>{hours(steps.reduce((n, s) => n + s.minutes, 0))}</small>
                  </header>
                  <ol>
                    {steps.map((s) => (
                      <Step key={s.moduleId} s={s} n={d.steps.indexOf(s) + 1} next={s.moduleId === d.next} />
                    ))}
                  </ol>
                </div>
              )
            })
          ) : (
            <Empty slim icon={I.grid} title="No modules on this path yet">
              The modules for this project are still being prepared. They appear here as soon as they are published.
            </Empty>
          )}
        </section>

        <aside className="ax-section" aria-labelledby="lx-ms-h">
          <h2 id="lx-ms-h">Project milestones</h2>
          <ol className="lx-ms">
            {d.milestones.map((m, i) => (
              <Milestone key={m.key} m={m} n={i + 1} capId={cap.id} />
            ))}
            <li className={d.final.open || d.final.submission ? 'open' : ''}>
              <span className="lx-dot">
                <Svg d={d.final.certificateId ? P.check : I.award} />
              </span>
              <div>
                <b>Final project</b>
                <p>{d.final.certificateId ? 'Accepted. Your certificate is ready.' : d.final.submission?.status === 'needs_changes' ? 'Your reviewer asked for changes. Read the feedback and hand it in again.' : d.final.submission ? 'Handed in. Waiting for your reviewer.' : d.final.open ? 'Everything is in place. Hand in your finished project.' : 'Opens after every module and milestone.'}</p>
                <div className="ax-flags">
                  {d.final.certificateId ? (
                    <Link href={`/certificate/${d.final.certificateId}`} className="cx-btn sm">
                      View certificate
                    </Link>
                  ) : d.final.submission ? (
                    <>
                      <WorkStatus status={d.final.submission.status} />
                      {d.final.submission.status === 'needs_changes' ? (
                        <Link href={`/capstone/${cap.id}#final`} className="cx-link">
                          See feedback
                        </Link>
                      ) : null}
                    </>
                  ) : d.final.open ? (
                    <Link href={`/capstone/${cap.id}#final`} className="cx-btn sm">
                      Hand it in
                    </Link>
                  ) : null}
                </div>
              </div>
            </li>
          </ol>
        </aside>
      </div>

      <AnimatePresence>
        {leaving ? (
          <Dialog
            title="Change your goal?"
            onClose={() => !busy && setLeaving(false)}
            actions={
              <>
                <button className="cx-btn ghost sm" onClick={() => setLeaving(false)} disabled={busy}>
                  Keep this goal
                </button>
                <button className="cx-btn sm" onClick={() => void leave()} disabled={busy}>
                  {busy ? 'One moment…' : 'Choose another'}
                </button>
              </>
            }
          >
            <p>You go back to the list of goal projects. Modules you finished stay finished, and anything you handed in is kept if you come back to this project.</p>
          </Dialog>
        ) : null}
      </AnimatePresence>
    </>
  )
}

function Step({ s, n, next }: { s: PathStep; n: number; next: boolean }) {
  const done = s.standing === 'done' || s.standing === 'tested_out'
  return (
    <li className={`${done ? 'done' : ''} ${next ? 'next' : ''} ${s.standing === 'locked' ? 'locked' : ''}`}>
      <Link href={`/module/${s.moduleId}`} aria-current={next ? 'step' : undefined}>
        <span className="lx-n" aria-hidden="true">
          {done ? <Svg d={P.check} /> : s.standing === 'locked' ? <Svg d={I.lock} /> : n}
        </span>
        <span className="lx-step-t">
          <b>{s.title}</b>
          <small>
            {s.minutes} min · {LEVEL_LABEL[s.level]}
            {s.prerequisite ? ' · needed first' : s.milestone ? ` · for “${s.milestone}”` : ''}
            {s.standing === 'in_progress' ? ` · ${s.progress.done} of ${s.progress.total} stages` : ''}
          </small>
        </span>
        {next ? <Badge kind="info">Up next</Badge> : <Standing s={s.standing} />}
      </Link>
    </li>
  )
}

function Milestone({ m, n, capId }: { m: PathMilestone; n: number; capId: string }) {
  const st = m.submission?.status
  return (
    <li className={m.open ? 'open' : ''}>
      <span className="lx-dot">{st === 'meets' ? <Svg d={P.check} /> : n}</span>
      <div>
        <b>{m.title}</b>
        <p>{st === 'meets' ? 'Accepted.' : st === 'submitted' ? 'Handed in. A reviewer will look at it soon.' : st === 'needs_changes' ? 'Your reviewer asked for changes.' : m.open ? 'Ready for you to hand in.' : `Opens after ${m.moduleIds.length === 1 ? 'its module' : `its ${m.moduleIds.length} modules`}.`}</p>
        <div className="ax-flags">
          {st ? <WorkStatus status={st} /> : null}
          {m.open && st !== 'meets' && st !== 'submitted' ? (
            <Link href={`/capstone/${capId}#${m.key}`} className="cx-btn sm">
              {st === 'needs_changes' ? 'See feedback' : 'Hand it in'}
            </Link>
          ) : null}
        </div>
      </div>
    </li>
  )
}
