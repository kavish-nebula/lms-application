'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useMemo, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { Badge, Dialog, LoadError, Loading, NotFound, oops, toast } from '@/components/shell/ui'
import { I, P, Svg } from '@/components/module/kit'
import { FIELDS } from '@/lib/data'
import { HttpError, ago } from '@/lib/library/http'
import { checkCapstone, type CapstoneIssue } from '@knowlab/shared/rules'
import { sapi } from '@/lib/library/studio'
import { SAVE_TEXT, useDraft } from '@/lib/library/use-draft'
import { LEVELS, LEVEL_LABEL, type CapstoneDoc, type CapstoneRecord } from '@knowlab/shared/types'
import { CapstoneStatus } from './CapstoneList'
import { Area, Blocks, Num, Pick, Text } from './fields'

/* ───────── Studio · Capstone editor (/studio/capstones/[id]) ─────────
   One page: what the project is, its milestones (each naming the modules it
   needs), what the finished project must include, and the rubric it is
   reviewed against. Changes save by themselves. Publishing freezes a
   snapshot; learners keep the last published one while a new draft is edited. */

interface ModuleOption {
  id: string
  title: string
  live: boolean
  topic: string
  minutes: number
}
interface Payload {
  capstone: CapstoneRecord
  issues: CapstoneIssue[]
  modules: ModuleOption[]
}
type Ask = null | 'publish' | 'archive' | 'delete'

export default function CapstoneEditor({ id }: { id: string }) {
  const router = useRouter()
  const url = `/api/studio/capstones/${id}`
  const [modules, setModules] = useState<ModuleOption[]>([])
  const { rec, doc, save, saveError, adopt, edit, flush, stop } = useDraft<CapstoneDoc, CapstoneRecord, Payload>(
    url,
    (p) => p.capstone,
    (p) => setModules(p.modules),
  )
  const [error, setError] = useState<{ text: string; missing: boolean } | null>(null)
  const [tick, setTick] = useState(0)
  const [ask, setAsk] = useState<Ask>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let current = true
    sapi<Payload>(url).then(
      (p) => {
        if (!current) return
        adopt(p.capstone)
        setModules(p.modules)
        setError(null)
      },
      (e: Error) => current && !(e instanceof HttpError && e.status === 401) && setError({ text: e.message, missing: e instanceof HttpError && e.status === 404 }),
    )
    return () => {
      current = false
    }
  }, [url, adopt, tick])

  const published = useMemo(() => new Set(modules.filter((m) => m.live).map((m) => m.id)), [modules])
  const issues = useMemo(() => (doc ? checkCapstone(doc, published) : []), [doc, published])
  const errors = issues.filter((x) => x.level === 'error')

  const act = async (type: 'publish' | 'archive' | 'restore', done: string) => {
    if (!(await flush())) return toast('Your last changes are not saved yet. Try again in a moment.', 'error')
    setBusy(true)
    try {
      const r = await sapi<Payload>(`${url}/action`, { method: 'POST', body: { type } })
      adopt(r.capstone)
      setAsk(null)
      toast(done)
    } catch (e) {
      oops(e)
    } finally {
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    stop()
    try {
      await sapi(url, { method: 'DELETE' })
      router.push('/studio/capstones')
    } catch (e) {
      stop(false)
      oops(e)
      setBusy(false)
    }
  }

  if (error?.missing)
    return (
      <NotFound title="We can’t find that capstone" href="/studio/capstones" label="Back to capstones">
        It may have been deleted.
      </NotFound>
    )
  if (error) return <LoadError text={error.text} retry={() => setTick((n) => n + 1)} />
  if (!rec || !doc) return <Loading />

  const locked = rec.status === 'archived' || save === 'conflict'
  const unchanged = !!rec.live && rec.status === 'published'

  return (
    <>
      <header className="ax-head sx-caphead">
        <div>
          <Link href="/studio/capstones" className="cx-link sx-back">
            <Svg d={P.back} /> Capstones
          </Link>
          <h1>{doc.title.trim() || 'Untitled capstone'}</h1>
          <div className="ax-flags">
            <CapstoneStatus c={{ status: rec.status, version: rec.live?.version ?? 0 }} />
            <span className={`sx-save ${save}`} role="status" title={save === 'error' || save === 'conflict' ? saveError : undefined}>
              <i aria-hidden="true" />
              <span>{rec.status === 'archived' ? 'Archived' : SAVE_TEXT[save]}</span>
            </span>
          </div>
        </div>
        <div className="ax-head-actions">
          {rec.status === 'archived' ? (
            <button className="cx-btn sm" disabled={busy} onClick={() => void act('restore', 'Restored.')}>
              Restore
            </button>
          ) : (
            <>
              {!rec.live ? (
                <button className="cx-link danger" disabled={busy} onClick={() => setAsk('delete')}>
                  <Svg d={I.trash} /> Delete
                </button>
              ) : null}
              <button className="cx-link" disabled={busy} onClick={() => setAsk('archive')}>
                <Svg d={I.archive} /> Archive
              </button>
              <button className="cx-btn sm" disabled={busy || unchanged || errors.length > 0} title={errors.length ? 'Fix the problems listed below first' : unchanged ? 'Nothing has changed since it was published' : undefined} onClick={() => setAsk('publish')}>
                Publish <Svg d={P.check} />
              </button>
            </>
          )}
        </div>
      </header>

      {save === 'conflict' ? (
        <div className="mx-banner sx-bad" role="alert">
          <Svg d={I.warn} />
          <p>
            <b>This capstone changed somewhere else.</b> {saveError}
          </p>
          <button className="cx-btn sm" onClick={() => setTick((n) => n + 1)}>
            Load the latest
          </button>
        </div>
      ) : null}

      {issues.length ? (
        <details className="sx-todo" open={issues.length <= 4}>
          <summary>
            <Svg d={P.chevron} />
            <b>Before it can be published</b>
            {errors.length ? <span className="sx-mark bad">{errors.length}</span> : null}
            {issues.length > errors.length ? <small>{issues.length - errors.length} optional</small> : null}
          </summary>
          <ul>
            {issues.map((x, k) => (
              <li key={k} className={x.level}>
                <Svg d={x.level === 'error' ? I.warn : I.info} />
                <span>{x.text}</span>
              </li>
            ))}
          </ul>
        </details>
      ) : (
        <p className="cx-notice ok" role="status">
          Every check passes{unchanged ? '. This version is live.' : '. Ready to publish.'}
        </p>
      )}

      <fieldset className="sx-form" disabled={locked || busy}>
        <legend className="sr-only">Capstone</legend>

        <Part title="The project" blurb="What the learner is working towards, and who it suits.">
          <Text label="Title" value={doc.title} max={120} onChange={(v) => edit((d) => void (d.title = v))} />
          <Area label="Summary" hint="One or two sentences for the goal picker." value={doc.summary} max={400} rows={2} onChange={(v) => edit((d) => void (d.summary = v))} />
          <Area label="The brief" hint="The real-world task, written the way a client or manager would give it: the situation, what is needed, any limits." value={doc.brief} max={4000} tall words onChange={(v) => edit((d) => void (d.brief = v))} />
          <div className="ax-fields three">
            <Text label="Topic" value={doc.topic} max={60} placeholder="For example: Web development" onChange={(v) => edit((d) => void (d.topic = v))} />
            <Pick label="Level" value={doc.level} options={LEVELS.map((l) => [l, LEVEL_LABEL[l]] as const)} onChange={(v) => edit((d) => void (d.level = v))} />
            <Num label="Project time (hours)" hint="For the project itself, on top of the modules." value={doc.estimateHours} min={0} max={400} onChange={(v) => edit((d) => void (d.estimateHours = v))} />
          </div>
          <FieldPicker value={doc.fields} onChange={(v) => edit((d) => void (d.fields = v))} />
        </Part>

        <Part title="Milestones" blurb="The project in stages. Each milestone names the modules it needs: those go on the learner’s path, and the milestone opens when they are finished.">
          <Blocks
            list={doc.milestones}
            max={12}
            what="Milestone"
            addLabel="Add a milestone"
            empty="No milestones yet. Three to five is typical."
            make={(key) => ({ key, title: '', detail: '', moduleIds: [] })}
            titleOf={(m) => m.title}
            onChange={(next) => edit((d) => void (d.milestones = next))}
            render={(m, i) => (
              <div className="ax-fields">
                <Text label="Milestone title" value={m.title} max={160} onChange={(v) => edit((d) => void (d.milestones[i].title = v))} />
                <Area label="What the learner hands in" hint="Be specific enough that a reviewer can say it meets the bar or needs changes." value={m.detail} max={1500} rows={3} onChange={(v) => edit((d) => void (d.milestones[i].detail = v))} />
                <ModulePicker
                  options={modules}
                  value={m.moduleIds}
                  onChange={(v) => edit((d) => void (d.milestones[i].moduleIds = v))}
                />
              </div>
            )}
          />
        </Part>

        <Part title="Deliverables" blurb="What the finished project must include.">
          <Blocks
            list={doc.deliverables}
            max={10}
            what="Deliverable"
            addLabel="Add a deliverable"
            empty="No deliverables yet."
            make={(key) => ({ key, title: '', detail: '' })}
            titleOf={(x) => x.title}
            onChange={(next) => edit((d) => void (d.deliverables = next))}
            render={(x, i) => (
              <div className="ax-fields">
                <Text label="Name" value={x.title} max={160} onChange={(v) => edit((d) => void (d.deliverables[i].title = v))} />
                <Area label="Details" value={x.detail} max={800} rows={2} onChange={(v) => edit((d) => void (d.deliverables[i].detail = v))} />
              </div>
            )}
          />
        </Part>

        <Part title="Rubric" blurb="What the reviewer checks on the final project. Each row is a yes or no: it meets the bar, or it needs changes. That keeps reviews fair and feedback specific.">
          <Blocks
            list={doc.rubric}
            max={10}
            what="Row"
            addLabel="Add a rubric row"
            empty="No rubric rows yet. Add at least two."
            make={(key) => ({ key, criterion: '', meets: '' })}
            titleOf={(x) => x.criterion}
            onChange={(next) => edit((d) => void (d.rubric = next))}
            render={(x, i) => (
              <div className="ax-fields">
                <Area label="What is checked" value={x.criterion} max={300} rows={2} onChange={(v) => edit((d) => void (d.rubric[i].criterion = v))} />
                <Area label="What meeting the bar looks like" value={x.meets} max={600} rows={2} onChange={(v) => edit((d) => void (d.rubric[i].meets = v))} />
              </div>
            )}
          />
        </Part>

        <Part title="Handing it in" blurb="Learners can send a write-up, a link or a file (up to 10 MB).">
          <Area label="Instructions" hint="What to send and in what form. For example: a link to the live site and a short note on what you’d do next." value={doc.submission} max={1000} rows={3} onChange={(v) => edit((d) => void (d.submission = v))} />
        </Part>
      </fieldset>

      {rec.history.length ? (
        <p className="sx-note">
          Last change by {rec.history.at(-1)!.by}, {ago(rec.updatedAt)}.
        </p>
      ) : null}

      <AnimatePresence>
        {ask === 'publish' ? (
          <Dialog
            title={`Publish version ${(rec.live?.version ?? 0) + 1}?`}
            onClose={() => !busy && setAsk(null)}
            actions={
              <>
                <button className="cx-btn ghost sm" onClick={() => setAsk(null)} disabled={busy}>
                  Cancel
                </button>
                <button className="cx-btn sm" disabled={busy} onClick={() => void act('publish', 'Published. Learners can choose it now.')}>
                  {busy ? 'Publishing…' : 'Publish'}
                </button>
              </>
            }
          >
            <p>Learners can choose this as their goal project straight away.</p>
            {rec.live ? <p>Learners already on it get the new milestones and their paths are rebuilt. Finished modules and accepted work are kept.</p> : null}
          </Dialog>
        ) : null}
        {ask === 'archive' ? (
          <Dialog
            title="Archive this capstone?"
            onClose={() => !busy && setAsk(null)}
            actions={
              <>
                <button className="cx-btn ghost sm" onClick={() => setAsk(null)} disabled={busy}>
                  Cancel
                </button>
                <button className="cx-btn sm" disabled={busy} onClick={() => void act('archive', 'Archived.')}>
                  Archive
                </button>
              </>
            }
          >
            <p>It leaves the goal picker. Learners who already chose it keep their path, and nothing is deleted.</p>
          </Dialog>
        ) : null}
        {ask === 'delete' ? (
          <Dialog
            title="Delete this draft?"
            onClose={() => !busy && setAsk(null)}
            actions={
              <>
                <button className="cx-btn ghost sm" onClick={() => setAsk(null)} disabled={busy}>
                  Cancel
                </button>
                <button className="cx-btn sm sx-danger" disabled={busy} onClick={() => void remove()}>
                  {busy ? 'Deleting…' : 'Delete for good'}
                </button>
              </>
            }
          >
            <p>It was never published, so it can be deleted completely. This can’t be undone.</p>
          </Dialog>
        ) : null}
      </AnimatePresence>
    </>
  )
}

function Part({ title, blurb, children }: { title: string; blurb: string; children: React.ReactNode }) {
  return (
    <section className="sx-part">
      <header>
        <h2>{title}</h2>
        <p>{blurb}</p>
      </header>
      <div className="ax-fields">{children}</div>
    </section>
  )
}

/** Which onboarding fields this project suits. None ticked means it suits everyone. */
function FieldPicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const id = useId()
  return (
    <div className="ax-field" role="group" aria-labelledby={id}>
      <span id={id} className="ax-lab">
        Best suited to <small>{value.length ? `${value.length} selected` : 'everyone'}</small>
      </span>
      <p>Learners in these fields see the project first in the goal picker. Leave all unticked if it suits anyone.</p>
      <ul className="sx-picks">
        {FIELDS.map((f) => (
          <li key={f.id}>
            <label className="ax-check">
              <input type="checkbox" checked={value.includes(f.id)} onChange={(e) => onChange(e.target.checked ? [...value, f.id] : value.filter((x) => x !== f.id))} />
              <span>{f.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** The modules a milestone needs. Only published modules can be used when the capstone is published. */
function ModulePicker({ options, value, onChange }: { options: ModuleOption[]; value: string[]; onChange: (v: string[]) => void }) {
  const id = useId()
  const gone = value.filter((v) => !options.some((o) => o.id === v))
  const minutes = options.filter((o) => value.includes(o.id)).reduce((n, o) => n + o.minutes, 0)
  return (
    <div className="ax-field" role="group" aria-labelledby={id}>
      <span id={id} className="ax-lab">
        Modules this milestone needs <small>{value.length ? `${value.length} selected · ${minutes} min` : 'none yet'}</small>
      </span>
      <p>In the order a learner should take them. Anything a module needs first is added to the path automatically.</p>
      {options.length ? (
        <ul className="sx-picks rows">
          {options.map((o) => {
            const on = value.includes(o.id)
            return (
              <li key={o.id}>
                <label className="ax-check">
                  <input type="checkbox" checked={on} disabled={!on && value.length >= 12} onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((x) => x !== o.id))} />
                  <span>{o.title}</span>
                  {o.live ? <small>{o.minutes} min</small> : <Badge kind="warn">not published</Badge>}
                </label>
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="sx-none">
          There are no modules yet. <Link href="/studio">Create and publish modules</Link> first, then come back to choose them here.
        </p>
      )}
      {gone.length ? (
        <button type="button" className="cx-link danger" onClick={() => onChange(value.filter((v) => !gone.includes(v)))}>
          <Svg d={I.trash} /> Remove {gone.length} {gone.length === 1 ? 'module that no longer exists' : 'modules that no longer exist'}
        </button>
      ) : null}
    </div>
  )
}
