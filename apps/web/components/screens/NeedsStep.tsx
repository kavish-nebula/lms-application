'use client'

import { useEffect, useRef } from 'react'
import { NEEDS, needLabels, needsDone } from '@knowlab/shared/needs'
import { store, useStore } from '@/lib/store'
import { needGo, needNext, needPrevious, pickNeed, skipNeed } from '@/lib/actions'
import { ARROW_P, CHECK_P } from '@/lib/data'
import { Ic, css } from '@/components/Ic'
import { NextButton } from '@/components/NextButton'

/** Seven short questions, one at a time. Each answer decides something the learner will see (packages/shared/src/needs.ts). */
export default function NeedsStep() {
  const S = useStore(store)
  const n = NEEDS.length
  const at = Math.min(S.needAt, n)
  const q = NEEDS[at]
  const given = q ? S.needs[q.id] : undefined
  const done = needsDone(S.needs)
  const count = NEEDS.filter((x) => S.needs[x.id]).length
  const several = q?.max === 2

  // the next question replaces this one, so whoever uses a keyboard or a screen reader is taken to it
  const title = useRef<HTMLHeadingElement>(null)
  const before = useRef(at)
  useEffect(() => {
    if (before.current !== at && store.get().step === 6) title.current?.focus({ preventScroll: true })
    before.current = at
  }, [at])

  return (
    <>
      <div className="needs-grid">
        <div className="needs-main">
          {q ? (
            <div className="needs-q" key={q.id}>
              <span className="count">
                Question {at + 1} of {n}
              </span>
              <h2 className="title" ref={title} tabIndex={-1} id="needTitle">
                {q.ask}
              </h2>
              <p className="sub">{q.hint}</p>
              <div className="ogrid needs-opts" id="needGrid" role={several ? 'group' : 'radiogroup'} aria-labelledby="needTitle">
                {q.options.map((o, i) => (
                  <button key={o.id} className="ocard" role={several ? 'checkbox' : 'radio'} aria-checked={!!given?.includes(o.id)} style={css({ '--i': i })} onClick={() => pickNeed(q, o.id)}>
                    <span className="ol">{o.label}</span>
                    <span className="ck">
                      <Ic paths={CHECK_P} />
                    </span>
                  </button>
                ))}
              </div>
              <div className="qfoot needs-foot">
                {at > 0 ? (
                  <button className="link" onClick={needPrevious}>
                    Previous question
                  </button>
                ) : null}
                <span className="sp" />
                {given?.length ? null : (
                  <button className="link" onClick={() => skipNeed(q)}>
                    Skip this one
                  </button>
                )}
                {given?.length ? (
                  <button className="btn" onClick={needNext}>
                    Continue <Ic paths={ARROW_P} strokeWidth={2} />
                  </button>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="needs-done panel">
              <span className="logo mini" aria-hidden="true" />
              <h2 ref={title} tabIndex={-1}>
                That’s all I need
              </h2>
              <p className="sub">Your recommendations are on your dashboard, each with the reason for it. Change any answer whenever you like.</p>
              <NextButton step={6} label="See my dashboard" />
            </div>
          )}
        </div>
        <aside className="panel learn">
          <h4>
            <span className="live" />
            {done ? 'What Orbi knows' : 'Orbi is getting to know you'}
          </h4>
          <ul>
            {count ? (
              NEEDS.map((x, i) =>
                S.needs[x.id] ? (
                  <li key={x.id}>
                    <button className={`need-row${i === at ? ' on' : ''}`} onClick={() => needGo(i)} aria-label={`${x.name}: ${needLabels(x, S.needs).join(', ') || 'Skipped'}. Change`}>
                      <small>{x.name}</small>
                      <span>{needLabels(x, S.needs).join(', ') || 'Skipped'}</span>
                    </button>
                  </li>
                ) : null,
              )
            ) : (
              <li className="empty">Your answers appear here. Tap one to change it.</li>
            )}
          </ul>
          <div className="lvl">
            <div className="row">
              <span>Answered</span>
              <b>
                {count} of {n}
              </b>
            </div>
            <div className="bar">
              <i style={{ width: 8 + (92 * count) / n + '%' }} />
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}
