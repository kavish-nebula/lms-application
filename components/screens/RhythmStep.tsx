'use client'

import { store, useStore } from '@/lib/store'
import { goalDate, fmtDate, paceOf } from '@/lib/actions'
import { esc } from '@/lib/env'
import { css } from '@/components/Ic'
import { NextButton } from '@/components/NextButton'

interface Milestone {
  label: string
  p: number
  cls: string
}

export default function RhythmStep() {
  const S = useStore(store)
  const total = S.hours * S.weeks
  const visited = S.rhythmKey > 0 // derived values only render once the step was visited (client-side)
  const has = (l: string) => S.chips.some((c) => c.label === l)

  let outcome: string
  if (has('Certification')) outcome = total < 50 ? 'covered the core syllabus' : 'become <strong>exam-ready</strong>, with mock tests behind you'
  else if (has('Career switch'))
    outcome = total < 80 ? 'built a solid foundation for your switch' : total < 160 ? 'a portfolio that opens doors' : 'become <strong>interview-ready</strong>, with a portfolio to show'
  else if (has('Solve a problem')) outcome = total < 40 ? 'the tools to start fixing it' : 'solved it, with a method you can reuse'
  else outcome = total < 40 ? 'a confident foundation' : total < 100 ? 'shipped your first real project' : total < 200 ? 'a portfolio-ready body of work' : 'job-ready depth'
  const topic = S.chips.find((c) => c.topic) || S.chips[0]
  const fText = `You'll have ${outcome}${topic ? ` in <strong>${esc(topic.label)}</strong>` : ''}.`

  const m3 = has('Certification') ? 'Mock exam' : has('Career switch') ? 'Portfolio' : 'Deep dive'
  const ms: Milestone[] = [
    { label: 'Today', p: 0, cls: 'start' },
    { label: 'Foundations', p: 25, cls: 'mid' },
    { label: 'First project', p: 54, cls: 'mid' },
    { label: m3, p: 80, cls: 'mid' },
    { label: 'Goal', p: 100, cls: 'end' },
  ]

  const hot = S.hours > 14
  const warn = hot ? "That's a sprint. I'll build rest days into your plan." : total < 20 ? 'A light load. Consider a few more weeks for real momentum.' : ''

  return (
    <div className="q">
      <h2 className="title">
        When does learning <em>fit</em> your week?
      </h2>
      <p className="sub">We plan the length of each session around it.</p>
      <div className="plan-grid">
        <div className="panel">
          <div className="slider">
            <div className="row">
              <span className="name">Time each week</span>
              <span className="val">
                <span id="hVal">{S.hours}</span>
                <small>hrs</small>
              </span>
            </div>
            <input
              type="range"
              id="hours"
              min={1}
              max={20}
              value={S.hours}
              aria-label="Hours per week"
              onChange={(e) => store.update((s) => { s.hours = +e.target.value })}
              style={css({ '--v': ((S.hours - 1) / 19) * 100 + '%' })}
            />
          </div>
          <div className="slider">
            <div className="row">
              <span className="name">Reach my goal in</span>
              <span className="val">
                <span id="wVal">{S.weeks}</span>
                <small>weeks</small>
              </span>
            </div>
            <input
              type="range"
              id="weeks"
              min={4}
              max={52}
              value={S.weeks}
              aria-label="Weeks to goal"
              onChange={(e) => store.update((s) => { s.weeks = +e.target.value })}
              style={css({ '--v': ((S.weeks - 4) / 48) * 100 + '%' })}
            />
          </div>
          <div className="total">
            <span>Total learning time</span>
            <b id="totalVal">
              {total} hours
            </b>
          </div>
        </div>
        <div className="future" aria-live="polite">
          <span className="logo wm" aria-hidden="true" />
          <div className="k">Future you</div>
          <div className="date" id="fDate">
            {visited ? fmtDate(goalDate()) : '—'}
          </div>
          <p id="fText" dangerouslySetInnerHTML={{ __html: visited ? fText : '' }} />
          <div className="tl" id="timeline">
            {visited && <div className="fill" key={`fill-${S.rhythmKey}`} />}
            {visited &&
              ms.map((m, i) => (
                <div className={`ms ${m.cls}`} key={`${S.rhythmKey}-${S.weeks}-${i}`} style={{ left: m.p + '%' }}>
                  <i />
                  <span>
                    {m.label}
                    <em>{m.p === 0 ? 'Wk 0' : 'Wk ' + Math.max(1, Math.round((S.weeks * m.p) / 100))}</em>
                  </span>
                </div>
              ))}
          </div>
          <div className={`pace${hot ? ' hot' : ''}`} id="pace">
            <i />
            <span>
              {paceOf(S.hours)} pace · {Math.round((S.hours / 7) * 60)} min/day
            </span>
          </div>
          <div className="warn" id="warn">
            {visited ? warn : ''}
          </div>
        </div>
      </div>
      <div className="qfoot">
        <NextButton step={5} />
      </div>
    </div>
  )
}
