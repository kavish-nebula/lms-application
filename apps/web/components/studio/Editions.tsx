'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Badge, Dialog, LoadError, Loading, PageHead, oops, toast } from '@/components/shell/ui'
import { I, P, Svg } from '@/components/module/kit'
import { ago } from '@/lib/library/http'
import { sapi } from '@/lib/library/studio'
import { useLoad } from '@/lib/library/use-load'
import type { EditionRow, EditionSummary, SectorId } from '@knowlab/shared/types'

/* ───────── Studio · Versions by field ─────────
   One module can be set in several fields. Here a person who knows the field
   reads its version next to the general one and approves it, or takes it down.
   The quiz, the pre-check and the objectives are the same in every version,
   so they are not on this page. */

interface ListPayload {
  module: { id: string; title: string; live: number }
  editions: EditionSummary[]
}

const stateOf = (e: EditionSummary): [string, string] =>
  !e.status
    ? ['', 'Not written']
    : e.status === 'off'
      ? ['', 'Taken down']
      : e.serving && (e.changed || e.status === 'draft')
        ? ['info', 'Live, with new changes']
        : e.serving
          ? ['ok', 'Live']
          : e.approved
            ? ['warn', 'Needs an update']
            : ['warn', 'Waiting for approval']

export function Editions({ id }: { id: string }) {
  const { data, error, reload } = useLoad<ListPayload>(`/api/studio/modules/${encodeURIComponent(id)}/editions`, sapi)
  const [open, setOpen] = useState<SectorId | null>(null)
  if (error && !data) return <LoadError text={error} retry={reload} />
  if (!data) return <Loading />
  const { module: m, editions } = data

  if (open)
    return (
      <Review
        id={id}
        title={m.title}
        sector={open}
        close={() => {
          setOpen(null)
          reload()
        }}
      />
    )

  return (
    <>
      <PageHead
        kicker={m.title}
        title="Versions by field"
        actions={
          <Link href={`/studio/modules/${id}`} className="cx-link">
            <Svg d={P.arrowL} /> Back to the module
          </Link>
        }
      >
        Learners get the version for the field they work in, and the general one when there isn’t any. Stories, examples and practice change; the ideas, the pre-check and the quiz never do.
      </PageHead>
      <div className="ax-table sx-eds" role="table" aria-label="Versions by field">
        <div className="ax-tr head" role="row">
          <span role="columnheader">Field</span>
          <span role="columnheader">What it changes</span>
          <span role="columnheader">Status</span>
          <span role="columnheader">
            <span className="sr-only">Open</span>
          </span>
        </div>
        {editions.map((e) => {
          const [kind, label] = stateOf(e)
          return (
            <div key={e.sector} className={`ax-tr ${e.status ? '' : 'none'}`} role="row">
              <span role="cell">
                <b>{e.label}</b>
                {e.approved ? (
                  <small>
                    Approved by {e.approved.by}, {ago(e.approved.at)}
                  </small>
                ) : null}
              </span>
              <span role="cell" className="sx-covers">
                {e.covers.length ? e.covers.join(' · ') : e.note}
                {e.covers.length && e.note ? <em>{e.note}</em> : null}
              </span>
              <span role="cell">
                <Badge kind={kind as 'ok'}>{label}</Badge>
              </span>
              <span role="cell">
                {e.status ? (
                  <button className="cx-btn ghost sm" onClick={() => setOpen(e.sector)}>
                    Read it<span className="sr-only">: {e.label}</span> <Svg d={P.arrowR} />
                  </button>
                ) : null}
              </span>
            </div>
          )
        })}
      </div>
      <p className="cx-muted sx-edhow">
        Versions are written as files next to the module’s content (<code>scripts/content/ai/editions</code>) and loaded with <code>scripts/seed-ai.mjs</code>. Loading one never reaches learners until it is approved here.
      </p>
    </>
  )
}

function Review({ id, title, sector, close }: { id: string; title: string; sector: SectorId; close: () => void }) {
  const url = `/api/studio/modules/${encodeURIComponent(id)}/editions/${sector}`
  const router = useRouter()
  const { data, error, reload } = useLoad<{ edition: EditionSummary; rows: EditionRow[] }>(url, sapi)
  const [busy, setBusy] = useState(false)
  const [down, setDown] = useState(false)
  if (error && !data) return <LoadError text={error} retry={reload} />
  if (!data) return <Loading />
  const { edition: e, rows } = data
  const errors = e.issues.filter((x) => x.level === 'error')
  const [kind, label] = stateOf(e)
  const parts = [...new Set(rows.map((r) => r.part))]

  const act = async (type: 'approve' | 'take-down', done: string) => {
    setBusy(true)
    try {
      await sapi(url, { method: 'POST', body: { type, base: e.updatedAt } })
      setDown(false)
      toast(done)
      reload()
    } catch (x) {
      oops(x)
    } finally {
      setBusy(false)
    }
  }
  const preview = async () => {
    setBusy(true)
    try {
      await sapi(`/api/studio/modules/${encodeURIComponent(id)}/preview/event`, { method: 'POST', body: { type: 'edition', sector } })
      router.push(`/studio/modules/${id}/preview`)
    } catch (x) {
      oops(x)
    } finally {
      setBusy(false)
    }
  }
  const upToDate = e.status === 'live' && e.serving && !e.changed && !e.note

  return (
    <>
      <PageHead
        kicker={title}
        title={`${e.label} version`}
        actions={
          <>
            <button className="cx-link" onClick={close}>
              <Svg d={P.arrowL} /> All fields
            </button>
            <button className="cx-btn ghost sm" disabled={busy} onClick={() => void preview()}>
              <Svg d={I.eye} /> Preview
            </button>
            {e.approved && e.status !== 'off' ? (
              <button className="cx-btn ghost sm" disabled={busy} onClick={() => setDown(true)}>
                Take it down
              </button>
            ) : null}
            {!upToDate ? (
              <button className="cx-btn sm" disabled={busy || errors.length > 0} onClick={() => void act('approve', `Approved. Learners in ${e.label.toLowerCase()} get this version now.`)}>
                Approve <Svg d={P.check} />
              </button>
            ) : null}
          </>
        }
      >
        Read each part next to the general version. Check that it teaches the same idea, that the facts about the field are right, and that it treats people in the field with respect.
      </PageHead>
      <div className="sx-edstate">
        <Badge kind={kind as 'ok'}>{label}</Badge>
        <span className="cx-muted">{e.note || e.covers.join(' · ')}</span>
      </div>
      {e.issues.length ? (
        <ul className="sx-edissues">
          {e.issues.map((x, i) => (
            <li key={i} className={x.level}>
              <Svg d={x.level === 'error' ? I.warn : I.info} /> {x.text}
            </li>
          ))}
        </ul>
      ) : null}
      {parts.map((part, i) => (
        <details key={part} className="sx-edpart" open={i === 0}>
          <summary>
            <Svg d={P.chevron} /> <b>{part}</b> <small>{rows.filter((r) => r.part === part).length} changed</small>
          </summary>
          {rows
            .filter((r) => r.part === part)
            .map((r) => (
              <section key={r.label} className="sx-edrow">
                <h3>{r.label}</h3>
                <div>
                  <span className="cx-label">General</span>
                  <p>{r.core || 'Not in the general version.'}</p>
                </div>
                <div>
                  <span className="cx-label">{e.label}</span>
                  <p>{r.edition}</p>
                </div>
              </section>
            ))}
        </details>
      ))}
      {down ? (
        <Dialog
          title={`Take down the ${e.label.toLowerCase()} version?`}
          onClose={() => !busy && setDown(false)}
          actions={
            <>
              <button className="cx-btn ghost sm" disabled={busy} onClick={() => setDown(false)}>
                Cancel
              </button>
              <button className="cx-btn sm" disabled={busy} onClick={() => void act('take-down', 'Taken down. Learners get the general version.')}>
                Take it down
              </button>
            </>
          }
        >
          <p>Learners in this field get the general version from now on. Their progress is kept, and you can approve this version again at any time.</p>
        </Dialog>
      ) : null}
    </>
  )
}
