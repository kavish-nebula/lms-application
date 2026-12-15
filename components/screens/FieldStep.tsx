'use client'

import { useEffect, useRef } from 'react'
import { store, useStore } from '@/lib/store'
import { pickField, answered, next } from '@/lib/actions'
import { FIELDS, CHECK_P } from '@/lib/data'
import { $ } from '@/lib/env'
import { Ic, css } from '@/components/Ic'
import { NextButton } from '@/components/NextButton'

export default function FieldStep() {
  const S = useStore(store)
  const showOther = S.field === 'other'
  const prevShow = useRef(false)

  // picking "Something else" opens the input and focuses it
  useEffect(() => {
    if (showOther && !prevShow.current) {
      setTimeout(() => $('#fieldOtherInput')?.focus({ preventScroll: true }), 60)
    }
    prevShow.current = showOther
  }, [showOther])

  return (
    <div className="q">
      <h2 className="title">
        What field do you <em>work or study</em> in?
      </h2>
      <p className="sub">We set examples in your field.</p>
      <div className="ogrid tiles" id="fieldGrid" role="radiogroup" aria-label="Field">
        {FIELDS.map((f, i) => (
          <button
            key={f.id}
            className="ocard"
            role="radio"
            aria-checked={S.field === f.id}
            style={css({ '--i': i, '--c': `var(--c${i % 4})` })}
            onClick={() => pickField(f.id)}
          >
            <span className="oi">
              <Ic paths={f.icon} />
            </span>
            <span className="ol">{f.label}</span>
            <span className="ck">
              <Ic paths={CHECK_P} />
            </span>
          </button>
        ))}
      </div>
      <div className={`fld other${showOther ? ' show' : ''}`} id="fieldOther">
        <label htmlFor="fieldOtherInput">Your field</label>
        <input
          id="fieldOtherInput"
          maxLength={40}
          placeholder="For example: Hospitality, Law, Agriculture"
          autoComplete="off"
          value={S.fieldOther}
          onChange={(e) => store.update((s) => { s.fieldOther = e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && answered(1)) next(1)
          }}
        />
      </div>
      <div className="qfoot">
        <NextButton step={1} disabled={!answered(1)} />
      </div>
    </div>
  )
}
