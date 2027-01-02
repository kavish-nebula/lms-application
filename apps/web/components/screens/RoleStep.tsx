'use client'

import { useEffect, useRef } from 'react'
import { store, useStore } from '@/lib/store'
import { pickRole, answered, next, edit, fieldName } from '@/lib/actions'
import { FIELDS, CHECK_P, roleIcon } from '@/lib/data'
import { $ } from '@/lib/env'
import { Ic, css } from '@/components/Ic'
import { NextButton } from '@/components/NextButton'

export default function RoleStep() {
  const S = useStore(store)
  const f = FIELDS.find((x) => x.id === S.field)
  const roles = f?.roles ?? []
  const showOther = S.role === 'else'
  const prevShow = useRef(false)

  useEffect(() => {
    if (showOther && !prevShow.current) {
      setTimeout(() => $('#roleOtherInput')?.focus({ preventScroll: true }), 60)
    }
    prevShow.current = showOther
  }, [showOther])

  return (
    <div className="q">
      <h2 className="title">
        What is your <em>role</em> or study level?
      </h2>
      <p className="sub">We frame each opening problem for you.</p>
      <div className="ctx" id="roleCtx">
        Showing roles in
        <span className="pill">
          {f ? <Ic paths={f.icon} /> : null}
          {fieldName()}
        </span>
        <button className="link sm" onClick={() => edit(1)}>
          Change
        </button>
      </div>
      <div className={`ogrid tiles${roles.length <= 6 ? ' t3' : ''}`} id="roleGrid" role="radiogroup" aria-label="Role">
        {roles.map((r, i) => (
          <button
            key={r.id}
            className="ocard"
            role="radio"
            aria-checked={S.role === r.id}
            style={css({ '--i': i, '--c': `var(--c${i % 4})` })}
            onClick={() => pickRole(r.id)}
          >
            <span className="oi">
              <Ic paths={roleIcon(r)} />
            </span>
            <span className="ol">{r.label}</span>
            <span className="ck">
              <Ic paths={CHECK_P} />
            </span>
          </button>
        ))}
      </div>
      <div className={`fld other${showOther ? ' show' : ''}`} id="roleOther">
        <label htmlFor="roleOtherInput">Your role</label>
        <input
          id="roleOtherInput"
          maxLength={40}
          placeholder="Type your role or study level"
          autoComplete="off"
          value={S.roleOther}
          onChange={(e) => store.update((s) => { s.roleOther = e.target.value })}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && answered(2)) next(2)
          }}
        />
      </div>
      <div className="qfoot">
        <NextButton step={2} disabled={!answered(2)} />
      </div>
    </div>
  )
}
