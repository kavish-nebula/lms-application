'use client'

import { store, useStore } from '@/lib/store'
import { replay, next } from '@/lib/actions'
import { ARROW_P } from '@/lib/data'
import Dashboard from '@/components/Dashboard'
import { Ic } from '@/components/Ic'

export default function DashboardStep() {
  const S = useStore(store)

  return (
    <>
      <h2 className="title" id="dashHi">
        {S.greeting}
        {S.name ? (
          <>
            , <em>{S.name}</em>
          </>
        ) : null}
        .
      </h2>
      <div id="dashMain">
        <Dashboard compact={false} />
      </div>
      <div className="dash-foot">
        <button className="btn" onClick={() => next(7)}>
          Next: choose your courses <Ic paths={ARROW_P} strokeWidth={2} />
        </button>
        <button className="link" id="replay" onClick={replay}>
          Replay onboarding
        </button>
      </div>
    </>
  )
}
