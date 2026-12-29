'use client'

import { Badge } from './ui'
import { I, Svg } from '@/components/module/kit'
import type { Submission, SubmissionAttempt, SubmissionStatus } from '@knowlab/shared/types'

/* ───────── Handed-in work, shown the same way to the learner and the reviewer ───────── */

const STATUS: Record<SubmissionStatus, { label: string; kind: '' | 'ok' | 'warn' | 'info' }> = {
  submitted: { label: 'Waiting for review', kind: 'info' },
  meets: { label: 'Accepted', kind: 'ok' },
  needs_changes: { label: 'Changes requested', kind: 'warn' },
}

export const WorkStatus = ({ status }: { status: SubmissionStatus }) => <Badge kind={STATUS[status].kind}>{STATUS[status].label}</Badge>

const size = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`)

/** One hand-in: the write-up, link or file, plus the learner's note. */
export function AttemptView({ sub, n, a }: { sub: Pick<Submission, 'id'>; n: number; a: SubmissionAttempt }) {
  return (
    <div className="sx-work">
      {a.kind === 'text' ? <p className="sx-work-text">{a.text}</p> : null}
      {a.kind === 'link' ? (
        <a className="sx-work-link" href={a.link} target="_blank" rel="noopener noreferrer nofollow">
          <Svg d={I.link} />
          <span>{a.link}</span>
          <Svg d={I.external} />
        </a>
      ) : null}
      {a.kind === 'file' && a.file ? (
        <a className="sx-work-link" href={`/api/submission/${sub.id}/file/${n}`} download>
          <Svg d={I.download} />
          <span>
            {a.file.name} <small>{size(a.file.size)}</small>
          </span>
        </a>
      ) : null}
      {a.note ? (
        <p className="sx-work-note">
          <b>Note:</b> {a.note}
        </p>
      ) : null}
    </div>
  )
}
