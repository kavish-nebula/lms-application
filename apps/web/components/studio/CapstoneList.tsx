'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Badge, Dialog, Empty, LoadError, Loading, PageHead, oops } from '@/components/shell/ui'
import { I, P, Svg } from '@/components/module/kit'
import { ago } from '@/lib/library/http'
import { sapi } from '@/lib/library/studio'
import { useLoad } from '@/lib/library/use-load'
import { LEVEL_LABEL, type CapstoneSummary } from '@knowlab/shared/types'

/* ───────── Studio · Capstones: the goal projects learners choose and work towards ───────── */

export function CapstoneStatus({ c }: { c: Pick<CapstoneSummary, 'status' | 'version'> }) {
  if (c.status === 'draft' && c.version > 0) return <Badge kind="info">Draft · v{c.version} is live</Badge>
  if (c.status === 'published') return <Badge kind="ok">Published · v{c.version}</Badge>
  if (c.status === 'archived') return <Badge kind="warn">Archived</Badge>
  return <Badge>Draft</Badge>
}

export default function CapstoneList() {
  const router = useRouter()
  const { data, error, reload } = useLoad<{ capstones: CapstoneSummary[] }>('/api/studio/capstones', sapi)
  const list = data?.capstones ?? null
  const [archived, setArchived] = useState(false)
  const inArchive = (list ?? []).filter((c) => c.status === 'archived')
  const active = (list ?? []).filter((c) => c.status !== 'archived')
  // the last archived project may have been restored since
  const showArchive = archived && inArchive.length > 0
  const shown = showArchive ? inArchive : active
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)

  const create = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    try {
      const { id } = await sapi<{ id: string }>('/api/studio/capstones', { method: 'POST', body: { title } })
      // close the dialog first: the list stays in memory behind the editor, and an open dialog would stay on screen
      setCreating(false)
      setBusy(false)
      setTitle('')
      router.push(`/studio/capstones/${id}`)
    } catch (err) {
      oops(err)
      setBusy(false)
    }
  }

  const newButton = (
    <button className="cx-btn sm" onClick={() => setCreating(true)}>
      <Svg d={I.plus} /> New capstone
    </button>
  )

  return (
    <>
      <PageHead kicker="Content" title="Capstones" actions={list?.length ? newButton : null}>
        A capstone is a real project a learner works towards. Its milestones name the modules they need, and that is what each learner’s path is built from.
      </PageHead>

      {error ? <LoadError text={error} retry={reload} /> : null}
      {!list && !error ? <Loading /> : null}

      {list && !list.length ? (
        <Empty icon={I.flag} title="No capstones yet" action={newButton}>
          Create a goal project, break it into milestones and pick the modules each one needs. Publish a few modules first: a milestone can only use published modules.
        </Empty>
      ) : null}

      {inArchive.length ? (
        <div className="ax-toolbar">
          <div className="ax-tabs" role="group" aria-label="Filter by status">
            <button aria-pressed={!showArchive} onClick={() => setArchived(false)}>
              Active <small>{active.length}</small>
            </button>
            <button aria-pressed={showArchive} onClick={() => setArchived(true)}>
              Archived <small>{inArchive.length}</small>
            </button>
          </div>
        </div>
      ) : null}

      {list?.length && !shown.length ? <Empty icon={I.flag} title="No active capstones">Every capstone is archived. Restore one, or create a new one.</Empty> : null}

      {shown.length ? (
        <div className="ax-grid">
          {shown.map((c) => (
            <Link key={c.id} href={`/studio/capstones/${c.id}`} className="ax-card">
              <div className="ax-card-top">
                <span className="cx-kicker">{c.topic || 'No topic yet'}</span>
                <span className="ax-flags">
                  {c.errors && c.status !== 'archived' ? (
                    <Badge kind="bad" icon={I.warn} title="Problems that block publishing">
                      {c.errors}
                    </Badge>
                  ) : null}
                  <CapstoneStatus c={c} />
                </span>
              </div>
              <h3>{c.title || 'Untitled capstone'}</h3>
              <div className="ax-meta">
                <span>{LEVEL_LABEL[c.level]}</span>
                <span>
                  <Svg d={I.flag} /> {c.milestones} {c.milestones === 1 ? 'milestone' : 'milestones'}
                </span>
                <span>
                  <Svg d={I.grid} /> {c.modules} {c.modules === 1 ? 'module' : 'modules'}
                </span>
              </div>
              <div className="ax-card-foot">
                <div>
                  <span>Changed {ago(c.updatedAt)}</span>
                  <b>
                    Open <Svg d={P.arrowR} />
                  </b>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : null}

      <AnimatePresence>
        {creating ? (
          <Dialog title="New capstone" onClose={() => !busy && setCreating(false)}>
            <form onSubmit={create} className="ax-fields">
              <div className="ax-field">
                <label htmlFor="sx-new-cap">
                  Project title <small>{title.length}/120</small>
                </label>
                <input id="sx-new-cap" className="ax-input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="For example: Build and launch a small business website" required autoFocus />
                <p>Name the thing the learner will have made at the end.</p>
              </div>
              <div className="ax-dialog-actions">
                <button type="button" className="cx-btn ghost sm" onClick={() => setCreating(false)} disabled={busy}>
                  Cancel
                </button>
                <button className="cx-btn sm" disabled={busy || !title.trim()}>
                  {busy ? 'Creating…' : 'Create capstone'} <Svg d={P.arrowR} />
                </button>
              </div>
            </form>
          </Dialog>
        ) : null}
      </AnimatePresence>
    </>
  )
}
