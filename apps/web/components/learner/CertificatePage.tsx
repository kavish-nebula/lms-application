'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { LoadError, Loading, NotFound } from '@/components/shell/ui'
import { I, P, Svg } from '@/components/module/kit'
import { day } from '@/lib/library/http'
import { useLoad } from '@/lib/library/use-load'
import type { Certificate } from '@knowlab/shared/types'

/* ───────── Certificate (/certificate/[id]) ─────────
   A page of its own, made to be printed or saved as a PDF. It says what was
   actually done: the project that was accepted, the modules behind it, and
   the skills they cover. Anyone with the link can check it. */

export default function CertificatePage({ id }: { id: string }) {
  const { data, error, missing, reload } = useLoad<{ certificate: Certificate }>(`/api/certificate/${encodeURIComponent(id)}`)
  const c = data?.certificate

  useEffect(() => {
    document.body.dataset.step = 'course'
    return () => {
      delete document.body.dataset.step
    }
  }, [])

  const minutes = c?.modules.reduce((n, m) => n + m.minutes, 0) ?? 0

  return (
    <MotionConfig reducedMotion="user">
      <div className="cx lx-certpage" data-stage="final">
        <header className="lx-certbar">
          <Link href="/path" className="cx-link">
            <Svg d={P.back} /> My path
          </Link>
          {c ? (
            <button className="cx-btn sm" onClick={() => print()}>
              <Svg d={I.download} /> Print or save as PDF
            </button>
          ) : null}
        </header>

        {missing ? (
          <NotFound title="We can’t find that certificate" href="/path" label="Go to my path">
            Check the link. A certificate link works for anyone you share it with.
          </NotFound>
        ) : error ? (
          <LoadError text={error} retry={reload} />
        ) : null}
        {!c && !error ? <Loading rows={2} /> : null}

        {c ? (
          <article className="lx-cert" aria-label="Certificate">
            <div className="lx-cert-in">
              <div className="lx-cert-brand">
                <span className="logo" aria-hidden="true" />
                <span>Nebula KnowLab</span>
              </div>
              <p className="cx-kicker">Certificate of completion</p>
              <p className="lx-cert-line">This certifies that</p>
              <h1>{c.learnerName}</h1>
              <p className="lx-cert-line">completed the goal project</p>
              <h2>{c.capstoneTitle}</h2>
              <p className="lx-cert-line">
                The finished project was reviewed against its rubric and accepted{c.modules.length ? `, after ${c.modules.length} ${c.modules.length === 1 ? 'module' : 'modules'} (${minutes < 60 ? `${minutes} min` : `${Math.round((minutes / 60) * 10) / 10} h`} of learning)` : ''}.
              </p>

              {c.skills.length ? (
                <div className="lx-cert-skills">
                  <span className="cx-kicker">Skills shown</span>
                  <ul>
                    {c.skills.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <dl className="lx-cert-foot">
                <div>
                  <dt>Issued</dt>
                  <dd>{day(c.issuedAt)}</dd>
                </div>
                <div>
                  <dt>Reviewed by</dt>
                  <dd>{c.reviewedBy}</dd>
                </div>
                <div>
                  <dt>Certificate ID</dt>
                  <dd>{c.id.replace('cert-', '').toUpperCase()}</dd>
                </div>
              </dl>
            </div>
          </article>
        ) : null}

        {c?.modules.length ? (
          <section className="lx-cert-mods" aria-labelledby="lx-cm">
            <h2 id="lx-cm">Modules completed</h2>
            <ul>
              {c.modules.map((m, i) => (
                <li key={i}>
                  <Svg d={P.check} />
                  <span>{m.title}</span>
                  <small>{m.minutes} min</small>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </MotionConfig>
  )
}
