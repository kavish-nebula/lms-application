'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Badge, Dialog, Empty, LoadError, Loading, PageHead, oops } from '@/components/shell/ui'
import { I, P, Svg } from '@/components/module/kit'
import { ago } from '@/lib/library/http'
import { sapi, useStudio } from '@/lib/library/studio'
import { useLoad } from '@/lib/library/use-load'
import { LEVELS, LEVEL_LABEL, MODULE_STATUSES, type Level, STATUS_LABEL, type ModuleStatus, type ModuleSummary } from '@knowlab/shared/types'

/* ───────── Studio · Modules: everything in the library, and where each one is in the review flow ───────── */

export const STATUS_KIND: Record<ModuleStatus, '' | 'ok' | 'warn' | 'info'> = {
  draft: '',
  in_review: 'info',
  published: 'ok',
  archived: 'warn',
}

export function StatusBadge({ m }: { m: Pick<ModuleSummary, 'status' | 'live'> }) {
  // a published module that is being edited again: the live version stays up while the draft changes
  if (m.status === 'draft' && m.live > 0) return <Badge kind="info">Draft · v{m.live} is live</Badge>
  return (
    <Badge kind={STATUS_KIND[m.status]}>
      {STATUS_LABEL[m.status]}
      {m.status === 'published' ? ` · v${m.live}` : ''}
    </Badge>
  )
}

export function Flags({ m }: { m: Pick<ModuleSummary, 'errors' | 'aiPending' | 'openComments'> }) {
  return (
    <>
      {m.errors ? (
        <Badge kind="bad" icon={I.warn} title="Problems that block publishing">
          {m.errors}
        </Badge>
      ) : null}
      {m.aiPending ? (
        <Badge kind="ai" icon={I.spark} title="AI-drafted sections nobody has checked yet">
          {m.aiPending} to check
        </Badge>
      ) : null}
      {m.openComments ? (
        <Badge icon={I.comment} title="Open review comments">
          {m.openComments}
        </Badge>
      ) : null}
    </>
  )
}

type Filter = 'all' | ModuleStatus

export default function ModuleList() {
  const router = useRouter()
  const { data, error, reload: load } = useLoad<{ modules: ModuleSummary[] }>('/api/studio/modules', sapi)
  const list = data?.modules ?? null
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [level, setLevel] = useState<Level>('beginner')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState<false | 'ai' | 'blank'>(false)
  const ai = useStudio().session?.ai
  const aiReady = !!ai?.enabled && ai.ready

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: 0 }
    for (const m of list ?? []) {
      if (m.status !== 'archived') c.all++
      c[m.status] = (c[m.status] ?? 0) + 1
    }
    return c
  }, [list])

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (list ?? []).filter((m) => (filter === 'all' ? m.status !== 'archived' : m.status === filter) && (!needle || `${m.title} ${m.topic}`.toLowerCase().includes(needle)))
  }, [list, q, filter])

  /** Create the module; with AI, the editor opens and starts drafting every part straight away. */
  const create = async (withAi: boolean) => {
    if (!title.trim() || busy) return
    setBusy(withAi ? 'ai' : 'blank')
    try {
      const { id } = await sapi<{ id: string }>('/api/studio/modules', {
        method: 'POST',
        body: { title, level },
      })
      if (withAi) sessionStorage.setItem(`nkl-ai-notes:${id}`, notes.trim())
      // close the dialog first: the list stays in memory behind the editor, and an open dialog would stay on screen
      setCreating(false)
      setBusy(false)
      setTitle('')
      setNotes('')
      setLevel('beginner')
      router.push(`/studio/modules/${id}${withAi ? '?ai=1' : ''}`)
    } catch (err) {
      oops(err)
      setBusy(false)
    }
  }

  const newButton = (
    <button className="cx-btn sm" onClick={() => setCreating(true)}>
      <Svg d={I.plus} /> New module
    </button>
  )

  return (
    <>
      <PageHead kicker="Content" title="Modules" actions={list?.length ? newButton : null}>
        A module is one unit of learning: a problem hook, short lessons, a worked example, guided practice, an optional scenario lab and a quiz. Learners only see modules that have been reviewed and published.
      </PageHead>

      {error ? <LoadError text={error} retry={load} /> : null}
      {!list && !error ? <Loading /> : null}

      {list && !list.length ? (
        <Empty icon={I.grid} title="No modules yet" action={newButton}>
          Start the library with your first module. You’ll get the full six-stage skeleton to fill in, with checks that tell you what is still missing.
        </Empty>
      ) : null}

      {list?.length ? (
        <>
          <div className="ax-toolbar">
            <label className="ax-search">
              <span className="sr-only">Search modules</span>
              <Svg d={I.search} />
              <input type="search" placeholder="Search by title or topic" value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <div className="ax-tabs" role="group" aria-label="Filter by status">
              {(['all', ...MODULE_STATUSES] as Filter[]).map((f) => (
                <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f === 'all' ? 'All' : STATUS_LABEL[f]} <small>{counts[f] ?? 0}</small>
                </button>
              ))}
            </div>
          </div>

          {shown.length ? (
            <div className="ax-table sx-mods" role="table" aria-label="Modules">
              <div className="ax-tr head" role="row">
                <span role="columnheader">Module</span>
                <span role="columnheader">Status</span>
                <span role="columnheader">Length</span>
                <span role="columnheader">Last change</span>
              </div>
              {shown.map((m) => (
                <Link key={m.id} href={`/studio/modules/${m.id}`} className="ax-tr" role="row">
                  <span role="cell">
                    <b>{m.title || 'Untitled module'}</b>
                    <small>
                      {m.topic || 'No topic yet'} · {LEVEL_LABEL[m.level]}
                    </small>
                  </span>
                  <span role="cell" className="ax-flags">
                    <StatusBadge m={m} />
                    <Flags m={m} />
                  </span>
                  <span role="cell" className="num">
                    {m.minutes} min
                  </span>
                  <span role="cell">
                    <small>{ago(m.updatedAt)}</small>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <Empty slim icon={I.search} title="Nothing matches">
              Try a different search, or another status.
            </Empty>
          )}
        </>
      ) : null}

      <AnimatePresence>
        {creating ? (
          <Dialog title="Start a new module" wide onClose={() => !busy && setCreating(false)}>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void create(aiReady)
              }}
              className="ax-fields sx-new"
            >
              <div className="ax-field">
                <label htmlFor="sx-new-title">
                  What is it about? <small>{title.length > 80 ? `${title.length}/120` : ''}</small>
                </label>
                <input id="sx-new-title" className="ax-input sx-new-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="For example: Writing prompts that get reliable answers" required autoFocus />
                <p>Name the one thing a learner can do afterwards. You can change it later.</p>
              </div>
              <div className="ax-field" role="radiogroup" aria-labelledby="sx-new-level">
                <span id="sx-new-level" className="ax-lab">
                  Who is it for?
                </span>
                <div className="sx-chips">
                  {LEVELS.map((l) => (
                    <label key={l} className={level === l ? 'on' : ''}>
                      <input type="radio" name="sx-new-level" checked={level === l} onChange={() => setLevel(l)} />
                      <span>{LEVEL_LABEL[l]}</span>
                    </label>
                  ))}
                </div>
              </div>
              {aiReady ? (
                <div className="ax-field">
                  <label htmlFor="sx-new-notes">
                    Notes for Claude <small>optional</small>
                  </label>
                  <textarea id="sx-new-notes" className="ax-area" rows={3} maxLength={2000} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Who the learners are, what to cover, tools and examples to use, things to avoid." />
                </div>
              ) : null}
              <div className="sx-new-ways">
                {aiReady ? (
                  <button type="submit" className="sx-way main" disabled={!!busy || !title.trim()}>
                    <span className="sx-way-ico">
                      <Svg d={I.spark} />
                    </span>
                    <span>
                      <b>{busy === 'ai' ? 'Creating…' : 'Draft it with AI'}</b>
                      <small>Claude writes every part in a few minutes. You check it and make it yours.</small>
                    </span>
                    <Svg d={P.arrowR} />
                  </button>
                ) : null}
                <button type={aiReady ? 'button' : 'submit'} className={`sx-way ${aiReady ? '' : 'main'}`} disabled={!!busy || !title.trim()} onClick={aiReady ? () => void create(false) : undefined}>
                  <span className="sx-way-ico">
                    <Svg d={I.pencil} />
                  </span>
                  <span>
                    <b>{busy === 'blank' ? 'Creating…' : 'Start with a blank module'}</b>
                    <small>Write each part yourself. The checks tell you what is still missing.</small>
                  </span>
                  <Svg d={P.arrowR} />
                </button>
              </div>
              {!aiReady ? <p className="sx-note">{ai?.enabled ? 'Drafting with AI turns on once Claude has a key on this server; open a module and choose Draft with AI to see how.' : 'Drafting with AI is not switched on for this server.'}</p> : null}
            </form>
          </Dialog>
        ) : null}
      </AnimatePresence>
    </>
  )
}
