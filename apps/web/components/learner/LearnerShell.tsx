'use client'

import { useEffect } from 'react'
import AppShell, { type NavGroup } from '@/components/shell/AppShell'
import { I, Svg } from '@/components/module/kit'
import { signOut } from '@/lib/library/studio'
import { useLoad } from '@/lib/library/use-load'
import type { ReviewPayload } from '@knowlab/shared/types'

/* ───────── The learner's frame: their path, the library and their reviews ───────── */

/** A page fires this after it changes something the menu counts (a review was finished). */
export const NAV_CHANGED = 'nkl:nav-changed'

export default function LearnerShell({ children }: { children: React.ReactNode }) {
  // only for the "reviews waiting" number in the menu; the pages load their own data
  const { data, reload } = useLoad<ReviewPayload>('/api/review')
  useEffect(() => {
    addEventListener(NAV_CHANGED, reload)
    return () => removeEventListener(NAV_CHANGED, reload)
  }, [reload])
  const auth = useLoad<{ user: { name: string; role: string } | null; demo: boolean }>('/api/auth').data
  const who = auth?.user
  const groups: NavGroup[] = [
    {
      items: [
        { href: '/', label: 'Home', icon: I.home, exact: true },
        { href: '/path', label: 'My path', icon: I.route, also: ['/capstone/'] },
        { href: '/library', label: 'Library', icon: I.grid },
        { href: '/review', label: 'Review', icon: I.refresh, count: data?.due.length },
      ],
    },
  ]
  return (
    <AppShell brand="Nebula KnowLab" home={{ href: '/', label: 'Nebula KnowLab' }} groups={groups}
      foot={
        who ? (
          <>
            <div className="ax-who">
              <span className="ax-avatar" aria-hidden="true">
                {who.name.slice(0, 1).toUpperCase()}
              </span>
              <span>
                <b>{who.name}</b>
                {who.role === 'admin' ? 'Admin' : 'Learner'}
              </span>
            </div>
            {process.env.NEXT_PUBLIC_NEW_SIGN_IN ? (
              <a href="/account" className="cx-link">
                <Svg d={I.user} /> My account
              </a>
            ) : null}
            {who.role === 'admin' ? (
              <a href="/studio" className="cx-link">
                <Svg d={I.external} /> Content Studio
              </a>
            ) : null}
            <button className="cx-link" onClick={() => void signOut()}>
              <Svg d={I.logout} /> Sign out
            </button>
          </>
        ) : auth?.demo ? (
          <>
            <div className="ax-who">
              <span className="ax-avatar" aria-hidden="true">
                D
              </span>
              <span>
                <b>Demo visitor</b>
                Progress is kept for 7 days
              </span>
            </div>
            {/* not a sign-out: the new account takes over what they did in the demo */}
            <a href="/login" className="cx-link">
              <Svg d={I.logout} /> Create an account or sign in
            </a>
          </>
        ) : null
      }
    >
      {children}
    </AppShell>
  )
}
