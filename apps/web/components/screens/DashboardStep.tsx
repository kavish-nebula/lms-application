'use client'

import Link from 'next/link'
import { store, useStore } from '@/lib/store'
import { replay } from '@/lib/actions'
import { signInOrOut } from '@/lib/library/studio'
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
        <Link className="btn" href="/path" style={{ textDecoration: 'none' }}>
          Open my path <Ic paths={ARROW_P} strokeWidth={2} />
        </Link>
        <Link className="btn ghost" href="/library">
          Browse the library
        </Link>
        <button className="link" id="replay" onClick={replay}>
          Replay onboarding
        </button>
        {process.env.NEXT_PUBLIC_NEW_SIGN_IN ? (
          <Link href="/account" className="link">
            My account
          </Link>
        ) : null}
        <button className="link" onClick={() => void signInOrOut()}>
          Sign in or out
        </button>
      </div>
    </>
  )
}
