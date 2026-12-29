'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { Badge, Empty, LoadError, Loading, PageHead } from '@/components/shell/ui'
import { Bar, I, P, Svg } from '@/components/module/kit'
import { useLoad } from '@/lib/library/use-load'
import { LEVEL_LABEL, type CatalogModule, type ModuleStanding } from '@knowlab/shared/types'

/* ───────── Library (/library): every published module, and where you stand in each ───────── */

export const STANDING: Record<ModuleStanding, { label: string; kind: '' | 'ok' | 'info' | 'warn'; cta: string }> = {
  new: { label: 'Not started', kind: '', cta: 'Start' },
  in_progress: { label: 'In progress', kind: 'info', cta: 'Continue' },
  done: { label: 'Finished', kind: 'ok', cta: 'Open again' },
  tested_out: { label: 'Already known', kind: 'ok', cta: 'Open' },
  locked: { label: 'Locked', kind: '', cta: 'See what it needs' },
}

export function Standing({ s }: { s: ModuleStanding }) {
  return (
    <Badge kind={STANDING[s].kind} icon={s === 'locked' ? I.lock : s === 'done' || s === 'tested_out' ? P.check : undefined}>
      {STANDING[s].label}
    </Badge>
  )
}

type Show = 'all' | 'todo' | 'done'

export default function LibraryPage() {
  const { data, error, reload } = useLoad<{ modules: CatalogModule[] }>('/api/library')
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState('')
  const [show, setShow] = useState<Show>('all')
  const list = data?.modules ?? null

  const topics = useMemo(() => [...new Set((list ?? []).map((m) => m.topic).filter(Boolean))].sort(), [list])
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (list ?? []).filter((m) => {
      const finished = m.standing === 'done' || m.standing === 'tested_out'
      if (show === 'todo' && finished) return false
      if (show === 'done' && !finished) return false
      if (topic && m.topic !== topic) return false
      return !needle || [m.title, m.summary, m.topic, ...m.teaches].join(' ').toLowerCase().includes(needle)
    })
  }, [list, q, topic, show])

  return (
    <>
      <PageHead kicker="Browse" title="Library">
        Every module, each one about a single skill. Take any of them on its own, or follow your path and get them in the right order.
      </PageHead>

      {error ? <LoadError text={error} retry={reload} /> : null}
      {!list && !error ? <Loading /> : null}

      {list && !list.length ? (
        <Empty
          icon={I.grid}
          title="The library is being built"
          action={
            <Link href="/path" className="cx-btn">
              Go to my path <Svg d={P.arrowR} />
            </Link>
          }
        >
          There are no modules here yet. As soon as one is published, it appears on this page.
        </Empty>
      ) : null}

      {list?.length ? (
        <>
          <div className="ax-toolbar">
            <label className="ax-search">
              <span className="sr-only">Search the library</span>
              <Svg d={I.search} />
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by skill or title" />
            </label>
            <div className="ax-tabs" role="group" aria-label="Show">
              {(
                [
                  ['all', 'All'],
                  ['todo', 'To do'],
                  ['done', 'Finished'],
                ] as [Show, string][]
              ).map(([k, label]) => (
                <button key={k} aria-pressed={show === k} onClick={() => setShow(k)}>
                  {label}
                </button>
              ))}
            </div>
            {topics.length > 1 ? (
              <label className="lx-topic">
                <span className="sr-only">Topic</span>
                <select className="ax-select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                  <option value="">All topics</option>
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>

          {shown.length ? (
            <div className="ax-grid">
              {shown.map((m) => (
                <ModuleCard key={m.id} m={m} />
              ))}
            </div>
          ) : (
            <Empty slim icon={I.search} title="Nothing matches">
              Try a different word, or clear the filters.
            </Empty>
          )}
        </>
      ) : null}
    </>
  )
}

export function ModuleCard({ m }: { m: CatalogModule }) {
  const s = STANDING[m.standing]
  return (
    <Link href={`/module/${m.id}`} className={`ax-card ${m.standing === 'locked' ? 'locked' : ''}`}>
      <div className="ax-card-top">
        <span className="cx-kicker">{m.topic || 'Module'}</span>
        <Standing s={m.standing} />
      </div>
      <h3>{m.title}</h3>
      {m.summary ? <p>{m.summary}</p> : null}
      <div className="ax-meta">
        <span>{LEVEL_LABEL[m.level]}</span>
        <span>
          <Svg d={I.clock} /> {m.minutes} min
        </span>
        {m.setIn ? (
          <span className="lx-setin">
            <Svg d={I.users} /> {m.setIn} examples
          </span>
        ) : null}
      </div>
      <div className="ax-card-foot">
        {m.standing === 'in_progress' ? <Bar value={m.progress.done} max={m.progress.total} /> : null}
        <div>
          <span>{m.standing === 'in_progress' ? `${m.progress.done} of ${m.progress.total} stages` : m.teaches.slice(0, 2).join(' · ')}</span>
          <b>
            {s.cta} <Svg d={P.arrowR} />
          </b>
        </div>
      </div>
    </Link>
  )
}
