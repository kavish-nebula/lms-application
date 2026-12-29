'use client'

import Link from 'next/link'
import { useEffect, useId, useRef, useState } from 'react'
import { Badge, LoadError, Loading, NotFound, PageHead, oops, toast } from '@/components/shell/ui'
import { AttemptView, WorkStatus } from '@/components/shell/work'
import { I, P, Svg } from '@/components/module/kit'
import { HttpError, api, ago, postForm } from '@/lib/library/http'
import { useLoad } from '@/lib/library/use-load'
import { orbi } from '@/lib/orbi'
import { LEVEL_LABEL, type CapstonePayload, type PathPayload, type RubricRowDoc, type Submission, type SubmissionKind } from '@knowlab/shared/types'
import { Standing } from './LibraryPage'

/* ───────── A goal project (/capstone/[id]) ─────────
   The brief, the milestones, what to deliver and how it is judged. A learner
   on this project hands in each milestone when its modules are done, and the
   finished project when everything before it is accepted. */

export default function CapstonePage({ id }: { id: string }) {
  const url = `/api/capstone/${encodeURIComponent(id)}`
  const { data, error, missing, reload, setData } = useLoad<CapstonePayload>(url)
  const [busy, setBusy] = useState(false)

  // arriving from "Hand it in" on the path: bring that part into view once it exists
  const jumped = useRef(false)
  useEffect(() => {
    if (!data || jumped.current || !location.hash) return
    jumped.current = true
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: 'start' })
  }, [data])

  if (missing)
    return (
      <NotFound title="We can’t find that goal project" href="/path" label="Go to my path">
        It may have been taken down, or the link is not quite right.
      </NotFound>
    )
  if (error && !data) return <LoadError text={error} retry={reload} />
  if (!data) return <Loading />

  const c = data.capstone.doc
  const choose = async () => {
    setBusy(true)
    try {
      await api<PathPayload>('/api/path', { method: 'POST', body: { capstoneId: data.capstone.id } })
      reload()
      orbi.say('It’s yours. Your path is ready.', 'happy', true)
    } catch (e) {
      oops(e)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <PageHead
        kicker={c.topic || 'Goal project'}
        title={c.title}
        actions={
          data.onPath ? (
            <Link href="/path" className="cx-btn ghost sm">
              <Svg d={I.route} /> My path
            </Link>
          ) : (
            <button className="cx-btn sm" disabled={busy} onClick={() => void choose()}>
              {busy ? 'Building your path…' : 'Choose this goal'} <Svg d={P.arrowR} />
            </button>
          )
        }
      >
        {c.summary}
      </PageHead>

      <div className="ax-meta">
        <span>{LEVEL_LABEL[c.level]}</span>
        <span>
          <Svg d={I.flag} /> {c.milestones.length} {c.milestones.length === 1 ? 'milestone' : 'milestones'}
        </span>
        {c.estimateHours ? (
          <span>
            <Svg d={I.clock} /> about {c.estimateHours} h for the project
          </span>
        ) : null}
        {data.onPath ? <Badge kind="info">Your goal</Badge> : null}
      </div>

      <div className="ax-two">
        <div className="ax-stack">
          <section className="lx-panel">
            <h2>The brief</h2>
            <p className="sx-work-text">{c.brief}</p>
          </section>

          <section className="ax-section" aria-labelledby="lx-cm-h">
            <h2 id="lx-cm-h">Milestones</h2>
            {data.milestones.map((m, i) => (
              <article key={m.key} id={m.key} className={`lx-panel lx-part ${m.open ? 'open' : ''}`}>
                <header>
                  <span className="lx-dot">{m.work?.status === 'meets' ? <Svg d={P.check} /> : i + 1}</span>
                  <h3>{m.title}</h3>
                  {m.work ? <WorkStatus status={m.work.status} /> : data.onPath && !m.open ? <Badge icon={I.lock}>Locked</Badge> : null}
                </header>
                <p className="sx-work-text">{m.detail}</p>
                {m.moduleIds.length ? (
                  <ul className="lx-needs" aria-label="Modules this milestone needs">
                    {m.moduleIds.map((mid) =>
                      data.modules[mid] ? (
                        <li key={mid}>
                          <Link href={`/module/${mid}`}>{data.modules[mid].title}</Link>
                          <Standing s={data.modules[mid].standing} />
                        </li>
                      ) : null,
                    )}
                  </ul>
                ) : null}
                {data.onPath ? <Work capId={data.capstone.id} part={m.key} open={m.open} work={m.work} hint="" lockedText="Finish the modules above and this milestone opens." onDone={setData} /> : null}
              </article>
            ))}
          </section>

          <article id="final" className={`lx-panel lx-part ${data.final.open ? 'open' : ''}`}>
            <header>
              <span className="lx-dot">
                <Svg d={data.final.certificateId ? P.check : I.award} />
              </span>
              <h3>Final project</h3>
              {data.final.work ? <WorkStatus status={data.final.work.status} /> : data.onPath && !data.final.open ? <Badge icon={I.lock}>Locked</Badge> : null}
            </header>
            {c.submission ? <p className="sx-work-text">{c.submission}</p> : null}
            {data.final.certificateId ? (
              <div className="mx-banner" role="status">
                <Svg d={I.award} />
                <p>
                  <b>Your project was accepted.</b> Your certificate is ready.
                </p>
                <Link href={`/certificate/${data.final.certificateId}`} className="cx-btn sm">
                  View certificate
                </Link>
              </div>
            ) : null}
            {data.onPath ? <Work capId={data.capstone.id} part="final" open={data.final.open} work={data.final.work} rubric={c.rubric} hint="" lockedText="This opens when every module is finished and every milestone is accepted." onDone={setData} /> : null}
          </article>
        </div>

        <aside className="ax-stack">
          {c.deliverables.length ? (
            <section className="lx-panel">
              <h2>What you deliver</h2>
              <ul className="mx-goals-list">
                {c.deliverables.map((x) => (
                  <li key={x.key}>
                    <Svg d={P.check} />
                    <span>
                      <b>{x.title}</b>
                      {x.detail ? ` ${x.detail}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {c.rubric.length ? (
            <section className="lx-panel">
              <h2>How it’s reviewed</h2>
              <p className="lx-quiet">A reviewer checks each point. Each one either meets the bar or comes back with what to change, and you can hand it in again.</p>
              <ul className="lx-rubric">
                {c.rubric.map((r) => (
                  <li key={r.key}>
                    <b>{r.criterion}</b>
                    <span>{r.meets}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </>
  )
}

const KINDS: [SubmissionKind, string, React.ReactNode][] = [
  ['text', 'Write-up', I.pencil],
  ['link', 'Link', I.link],
  ['file', 'File', I.upload],
]

/** A learner's work on one part: what they sent, the review, and the hand-in form when it is their move. */
const FILE_TYPES = ['pdf', 'zip', 'png', 'jpg', 'jpeg', 'txt', 'md', 'csv', 'docx', 'pptx', 'xlsx']

function Work({ capId, part, open, work, rubric, hint, lockedText, onDone }: { capId: string; part: string; open: boolean; work: Submission | null; rubric?: RubricRowDoc[]; hint: string; lockedText: string; onDone: (p: CapstonePayload) => void }) {
  const uid = useId()
  const [kind, setKind] = useState<SubmissionKind>('text')
  const [text, setText] = useState('')
  const [link, setLink] = useState('')
  const [note, setNote] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')

  // the same limits the server applies, said before the upload instead of after it
  const fileProblem = !file ? '' : !file.size ? 'That file is empty.' : file.size > 10 * 1024 * 1024 ? 'That file is over 10 MB. Share it as a link instead.' : !FILE_TYPES.includes(file.name.split('.').pop()?.toLowerCase() ?? '') ? 'That file type is not accepted.' : ''
  const last = work?.attempts.at(-1)
  const review = work?.reviews.at(-1)
  const canSend = open && (!work || work.status === 'needs_changes')
  const ready = kind === 'text' ? text.trim().length >= 20 : kind === 'link' ? /^https:\/\/[^\s"'<>]{4,}$/.test(link.trim()) : !!file && !fileProblem

  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setProblem('')
    const form = new FormData()
    form.set('part', part)
    form.set('kind', kind)
    form.set('text', text)
    form.set('link', link.trim())
    form.set('note', note)
    if (kind === 'file' && file) form.set('file', file)
    try {
      onDone(await postForm<CapstonePayload>(`/api/capstone/${encodeURIComponent(capId)}`, form))
      setText('')
      setLink('')
      setNote('')
      setFile(null)
      toast('Handed in. Your reviewer has it now.')
      orbi.say('Handed in. Nice work getting it over the line.', 'happy', true)
    } catch (err) {
      if (err instanceof HttpError && err.status !== 0) setProblem(err.message)
      else oops(err)
    } finally {
      setBusy(false)
    }
  }

  if (!work && !open)
    return (
      <p className="lx-quiet lx-locked">
        <Svg d={I.lock} /> {lockedText}
      </p>
    )

  return (
    <div className="lx-work">
      {work && last ? (
        <div className="lx-sent">
          <span className="cx-kicker">
            {work.attempts.length > 1 ? `Attempt ${work.attempts.length}` : 'What you handed in'} · {ago(last.at)}
          </span>
          <AttemptView sub={work} n={work.attempts.length} a={last} />
        </div>
      ) : null}

      {work?.status === 'submitted' ? <p className="lx-quiet">Your reviewer will look at this soon. You’ll see their decision here.</p> : null}

      {review && work?.status !== 'submitted' ? (
        <div className={`cx-fb ${review.status === 'meets' ? 'ok' : 'shown'}`} role="status">
          <b>{review.status === 'meets' ? 'Accepted.' : 'Changes requested.'}</b> {review.feedback}
          {rubric?.some((r) => r.key in review.rubric) ? (
            <ul className="lx-marks">
              {rubric.filter((r) => r.key in review.rubric).map((r) => (
                <li key={r.key} className={review.rubric[r.key] ? 'ok' : 'no'}>
                  <Svg d={review.rubric[r.key] ? P.check : I.refresh} />
                  <span>{r.criterion}</span>
                  <small>{review.rubric[r.key] ? 'Meets the bar' : 'Needs changes'}</small>
                </li>
              ))}
            </ul>
          ) : null}
          <small className="lx-by">
            {review.by} · {ago(review.at)}
          </small>
        </div>
      ) : null}

      {canSend ? (
        <form className="lx-form" onSubmit={send}>
          <div className="lx-form-top">
            <b>{work ? 'Hand in a new version' : 'Hand it in'}</b>
            <div className="ax-tabs" role="group" aria-label="How you’re handing it in">
              {KINDS.map(([k, label, icon]) => (
                <button type="button" key={k} aria-pressed={kind === k} onClick={() => (setKind(k), setFile(null))}>
                  <Svg d={icon} /> {label}
                </button>
              ))}
            </div>
          </div>
          {hint ? <p className="lx-quiet">{hint}</p> : null}

          {kind === 'text' ? (
            <div className="ax-field">
              <label htmlFor={`${uid}-t`}>
                Your write-up <small>{text.length > 9000 ? `${text.length}/10000` : ''}</small>
              </label>
              <textarea id={`${uid}-t`} className="ax-area tall" maxLength={10000} value={text} onChange={(e) => setText(e.target.value)} placeholder="Describe what you made and how it meets the task." />
            </div>
          ) : null}
          {kind === 'link' ? (
            <div className="ax-field">
              <label htmlFor={`${uid}-l`}>Link to your work</label>
              <input id={`${uid}-l`} className="ax-input" type="url" inputMode="url" maxLength={500} value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
              <p>Make sure anyone with the link can open it.</p>
            </div>
          ) : null}
          {kind === 'file' ? (
            <div className="ax-field">
              <label htmlFor={`${uid}-f`}>Your file</label>
              <input id={`${uid}-f`} className="ax-input lx-file" type="file" accept=".pdf,.zip,.png,.jpg,.jpeg,.txt,.md,.csv,.docx,.pptx,.xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              <p>{fileProblem ? <b role="alert">{fileProblem} </b> : null}One file, up to 10 MB: PDF, ZIP, image, text, Word, PowerPoint or Excel.</p>
            </div>
          ) : null}
          <div className="ax-field">
            <label htmlFor={`${uid}-n`}>
              Note for your reviewer <small>optional</small>
            </label>
            <input id={`${uid}-n`} className="ax-input" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything they should know, or where you’d like feedback." />
          </div>
          {problem ? (
            <p className="cx-notice error" role="alert">
              {problem}
            </p>
          ) : null}
          <div className="ax-dialog-actions">
            <button className="cx-btn sm" disabled={busy || !ready}>
              {busy ? 'Sending…' : 'Hand it in'} <Svg d={I.send} />
            </button>
          </div>
        </form>
      ) : null}
    </div>
  )
}
