'use client'

import { useEffect, useRef, useState } from 'react'
import { store, useStore } from '@/lib/store'
import { addChips, submitGoal, next, answered } from '@/lib/actions'
import { parse, PH_BY_FIELD, ARROW_P } from '@/lib/data'
import { REDUCE } from '@/lib/env'
import { Ic, css } from '@/components/Ic'
import { NextButton } from '@/components/NextButton'

export default function GoalStep() {
  const S = useStore(store)
  const goalInput = useRef<HTMLInputElement>(null)
  const chipIn = useRef<HTMLInputElement>(null)
  const [adding, setAdding] = useState(false)

  // example goals type themselves into the placeholder, matched to the field
  useEffect(() => {
    let phI = 0
    let phK = 0
    let phDel = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const tick = () => {
      const inp = goalInput.current
      if (!inp) return
      const PH = PH_BY_FIELD[store.get().field ?? 'other'] || PH_BY_FIELD.other
      if (inp.value || REDUCE()) {
        inp.placeholder = inp.value ? '' : PH[0]
        timer = setTimeout(tick, 900)
        return
      }
      const w = PH[phI % PH.length]
      phK += phDel ? -1 : 1
      inp.placeholder = w.slice(0, Math.max(0, phK))
      let d = phDel ? 28 : 60
      if (!phDel && phK >= w.length) {
        phDel = true
        d = 1600
      } else if (phDel && phK <= 0) {
        phDel = false
        phI = (phI + 1) % PH.length
        d = 300
      }
      timer = setTimeout(tick, d)
    }
    tick()
    return () => clearTimeout(timer)
  }, [])

  const commitAdd = () => {
    const v = (chipIn.current?.value ?? '').trim()
    if (v) addChips(parse(v))
    setAdding(false)
  }

  return (
    <div className="q">
      <h2 className="title">
        <span id="hiName">Hi {S.name || 'there'}.</span> Stuck on something <em>right now</em>?
      </h2>
      <p className="sub">
        Describe a problem you&rsquo;re facing at work or in your studies. We&rsquo;ll start a short session just for it, no
        full course needed.
      </p>
      <form className="want-line" id="goalForm" autoComplete="off" onSubmit={(e) => { e.preventDefault(); submitGoal() }}>
        <label htmlFor="goalInput">I need help with</label>
        <input id="goalInput" maxLength={80} ref={goalInput} />
        <button className="round" type="submit" aria-label="Add my problem">
          <Ic paths={ARROW_P} strokeWidth={2} />
        </button>
      </form>
      <div className="chips heard" id="chips">
        {S.chips.length > 0 && <span className="lbl">I heard</span>}
        {S.chips.map((c, i) => (
          <span key={`${S.chipsNonce}-${i}`} className={`chip${c.topic ? ' topic' : ''} pop`} style={css({ '--d': i * 70 + 'ms' })}>
            {c.label}
            <button
              className="x"
              onClick={() => store.update((s) => { s.chips = s.chips.filter((_, k) => k !== i) })}
              aria-label={`Remove ${c.label}`}
            >
              <svg viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M2 2l6 6M8 2L2 8" />
              </svg>
            </button>
          </span>
        ))}
        {adding ? (
          <span className="chip">
            <input
              id="chipIn"
              ref={(el) => {
                chipIn.current = el
                el?.focus()
              }}
              placeholder="e.g. Python"
              maxLength={28}
              aria-label="Add a tag"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  commitAdd()
                }
                if (e.key === 'Escape') setAdding(false)
              }}
              onBlur={commitAdd}
            />
          </span>
        ) : (
          <button className="chip" id="addChip" type="button" onClick={() => setAdding(true)}>
            + Add
          </button>
        )}
      </div>
      <div className="qfoot">
        <button className="link" id="skipGoal" type="button" onClick={() => next(3)}>
          Skip for now
        </button>
        <NextButton step={3} disabled={!answered(3)} />
      </div>
    </div>
  )
}
