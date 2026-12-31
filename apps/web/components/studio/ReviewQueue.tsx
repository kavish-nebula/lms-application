'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { Empty, LoadError, Loading, PageHead } from '@/components/shell/ui'
import { I, P, Svg } from '@/components/module/kit'
import { ago } from '@/lib/library/http'
import { sapi } from '@/lib/library/studio'
import { useLoad } from '@/lib/library/use-load'
import { LEVEL_LABEL, type ModuleSummary } from '@knowlab/shared/types'
import { Flags } from './ModuleList'

/* ───────── Studio · Module reviews: what is waiting for a subject-matter expert ───────── */

export default function ReviewQueue() {
  const { data, error, reload: load } = useLoad<{ modules: ModuleSummary[] }>('/api/studio/modules', sapi)
  const list = useMemo(() => data?.modules.filter((m) => m.status === 'in_review').sort((a, b) => (a.submitted?.at ?? '').localeCompare(b.submitted?.at ?? '')) ?? null, [data])

  return (
    <>
      <PageHead kicker="Review" title="Module reviews">
        Modules waiting for a subject-matter expert, longest wait first. Open one, preview it as a learner, comment on anything that needs work, then publish it or ask for changes.
      </PageHead>

      {error ? <LoadError text={error} retry={load} /> : null}
      {!list && !error ? <Loading /> : null}

      {list && !list.length ? (
        <Empty icon={I.inbox} title="Nothing is waiting for review">
          When an author sends a module for review, it shows up here.
        </Empty>
      ) : null}

      {list?.length ? (
        <div className="ax-grid">
          {list.map((m) => (
            <article key={m.id} className="ax-card">
              <div className="ax-card-top">
                <span className="cx-kicker">{m.topic || 'No topic'}</span>
                <span className="ax-flags">
                  <Flags m={m} />
                </span>
              </div>
              <h3>{m.title || 'Untitled module'}</h3>
              <div className="ax-meta">
                <span>{LEVEL_LABEL[m.level]}</span>
                <span>
                  <Svg d={I.clock} /> {m.minutes} min
                </span>
              </div>
              {m.submitted?.note ? <p>“{m.submitted.note}”</p> : null}
              <div className="ax-card-foot">
                <div>
                  <span>
                    Sent by <b>{m.submitted?.by ?? 'someone'}</b> {ago(m.submitted?.at)}
                  </span>
                </div>
                <div>
                  <Link href={`/studio/modules/${m.id}/preview`} className="cx-link">
                    <Svg d={I.eye} /> Preview
                  </Link>
                  <Link href={`/studio/modules/${m.id}`} className="cx-btn sm">
                    Review <Svg d={P.arrowR} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </>
  )
}
