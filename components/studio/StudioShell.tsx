'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import AppShell, { type NavGroup } from '@/components/shell/AppShell'
import { I, P, Svg } from '@/components/module/kit'
import { loadSession, signOut, useStudio } from '@/lib/library/studio'

/* ───────── Content Studio frame: the admin side of the library ───────── */

export default function StudioShell({ children }: { children: React.ReactNode }) {
  const { session, error } = useStudio()

  useEffect(() => {
    void loadSession()
  }, [])

  const c = session?.counts
  const groups: NavGroup[] = [
    {
      title: 'Content',
      items: [
        { href: '/studio', label: 'Modules', icon: I.grid, exact: true },
        { href: '/studio/capstones', label: 'Capstones', icon: I.flag },
        { href: '/studio/figures', label: 'Figure guide', icon: I.spark },
      ],
    },
    {
      title: 'Review',
      items: [
        { href: '/studio/review', label: 'Module reviews', icon: I.inbox, count: c?.review },
        { href: '/studio/submissions', label: 'Submissions', icon: I.send, count: c?.submissions },
      ],
    },
    { title: 'Results', items: [{ href: '/studio/insights', label: 'Insights', icon: I.chart }] },
  ]

  const admin = session?.admin
  return (
    <AppShell
      brand="Content Studio"
      home={{ href: '/studio', label: 'Content Studio' }}
      groups={groups}
      foot={
        <>
          {admin ? (
            <div className="ax-who">
              <span className="ax-avatar" aria-hidden="true">
                {admin.name.slice(0, 1).toUpperCase()}
              </span>
              <span>
                <b>{admin.name}</b>
                Admin
              </span>
            </div>
          ) : null}
          <Link href="/" className="cx-link">
            <Svg d={I.external} /> Learner view
          </Link>
          <button className="cx-link" onClick={() => void signOut()}>
            <Svg d={I.logout} /> Sign out
          </button>
        </>
      }
    >
      {error && !admin ? (
        <div className="cx-error" role="alert">
          <h2>The Studio didn’t load</h2>
          <p>{error}</p>
          <button className="cx-btn" onClick={() => void loadSession()}>
            Try again <Svg d={P.arrowR} />
          </button>
        </div>
      ) : (
        // pages load their own data through guarded APIs, so they can render before the session arrives
        children
      )}
    </AppShell>
  )
}
