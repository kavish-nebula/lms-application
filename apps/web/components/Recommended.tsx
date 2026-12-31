'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { needsGiven } from '@knowlab/shared/needs'
import type { Recommendations } from '@knowlab/shared/types'
import { edit } from '@/lib/actions'
import { ARROW_P } from '@/lib/data'
import { api } from '@/lib/library/http'
import { saveAnswers } from '@/lib/profile-sync'
import { store, useStore } from '@/lib/store'
import { Ic } from './Ic'

/** The modules that suit this learner, each with the reason for it. Asked for again whenever an answer it rests on has changed. */
export default function Recommended() {
  const S = useStore(store)
  const here = S.step === 7
  const asked = needsGiven(S.needs)
  const basis = JSON.stringify([S.needs, S.field, S.goalText])
  const [got, setGot] = useState<{ basis: string; data: Recommendations | null } | null>(null)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    if (!here || !asked) return
    let current = true
    // the newest answers have to be saved before the server can use them
    saveAnswers()
      .then(() => api<Recommendations>('/api/recommendations'))
      .then(
        (data) => current && setGot({ basis, data }),
        () => current && setGot({ basis, data: null }),
      )
    return () => {
      current = false
    }
  }, [here, asked, basis, tries])

  const data = got?.basis === basis ? got.data : undefined
  return (
    <section className="panel dcard reco" aria-labelledby="recoTitle">
      <div className="dh">
        <h4 id="recoTitle">Recommended for you</h4>
        <button className="edit ans" onClick={() => edit(6)}>
          {asked ? 'Change my answers' : 'Answer'}
        </button>
      </div>
      {!asked ? (
        <p className="reco-note">Answer seven quick questions and see which modules suit you, and why.</p>
      ) : data === undefined ? (
        <p className="reco-note" role="status">
          Finding the modules that suit you…
        </p>
      ) : data === null ? (
        <p className="reco-note" role="alert">
          We couldn’t load your recommendations.{' '}
          <button className="link" onClick={() => setTries((t) => t + 1)}>
            Try again
          </button>
        </p>
      ) : (
        <>
          {data.project ? (
            <Link href={`/capstone/${data.project.id}`} className="reco-project">
              <span>
                <small>A project that suits you</small>
                <b>{data.project.title}</b>
              </span>
              <Ic paths={ARROW_P} strokeWidth={2} />
            </Link>
          ) : null}
          {data.noProject ? <p className="reco-note">There’s no project made for your field yet, so these modules are the best start.</p> : null}
          {data.modules.length ? (
            <ol className="reco-list">
              {data.modules.map((m) => (
                <li key={m.id}>
                  <Link href={`/module/${m.id}`}>
                    <b>{m.title}</b>
                    <small>
                      {m.level[0].toUpperCase() + m.level.slice(1)} · {m.minutes} min{m.started ? ' · Started' : ''}
                    </small>
                    <ul aria-label="Why we recommend it">
                      {m.reasons.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                    {m.lesson ? <span className="reco-lesson">Look out for the lesson “{m.lesson}”</span> : null}
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="reco-note">
              {data.allDone ? 'You’ve finished every module we have. New ones will show up here.' : 'Nothing fits these answers closely yet.'} <Link href="/library">Browse the library</Link>
            </p>
          )}
        </>
      )}
    </section>
  )
}
