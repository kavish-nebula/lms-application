'use client'

import Link from 'next/link'
import { useStore, store } from '@/lib/store'
import { openDrawer } from '@/lib/actions'
import { signInOrOut } from '@/lib/library/studio'
import { ARROW_P } from '@/lib/data'
import { useLoad } from '@/lib/library/use-load'
import type { PathPayload, ReviewPayload } from '@/lib/library/types'
import { Ic } from '@/components/Ic'

/* ───────── Home ─────────
   One thing to do next, and three quiet ways to go somewhere else. What the
   learner told us is behind the avatar, not on the page. */

interface NextUp {
  kicker: string
  title: string
  line: string
  cta: string
  href: string
  /** how far the path is, 0 to 1 */
  part?: number
}

function nextUp(p: PathPayload): NextUp {
  if (!p.capstone) return { kicker: 'Start here', title: 'Choose a project to work towards', line: 'We put the modules it needs in order and fit them to your week.', cta: 'Choose a project', href: '/path' }
  const { done, total } = p.stats
  const part = total ? done / total : 0
  const next = p.steps.find((s) => s.moduleId === p.next)
  if (next) {
    const going = next.standing === 'in_progress'
    return {
      kicker: `${going ? 'Carry on' : 'Up next'} · module ${p.steps.indexOf(next) + 1} of ${total}`,
      title: next.title,
      line: going ? `${next.progress.done} of ${next.progress.total} stages done.` : `About ${next.minutes} minutes. You can stop and come back at any time.`,
      cta: going ? 'Continue' : 'Start',
      href: `/module/${next.moduleId}`,
      part,
    }
  }
  if (p.final.certificateId) return { kicker: 'Project accepted', title: p.capstone.title, line: 'Your certificate is ready.', cta: 'View certificate', href: `/certificate/${p.final.certificateId}`, part: 1 }
  return { kicker: 'Your project', title: p.capstone.title, line: total && done === total ? 'You finished every module. Now build the project.' : 'See what is open and what comes next.', cta: 'Open the project', href: total && done === total ? `/capstone/${p.capstone.id}` : '/path', part }
}

export default function DashboardStep() {
  const S = useStore(store)
  const path = useLoad<PathPayload>('/api/path')
  const due = useLoad<ReviewPayload>('/api/review').data?.due.length ?? 0
  const auth = useLoad<{ user: unknown }>('/api/auth').data
  const n = path.data ? nextUp(path.data) : null

  return (
    <div className="home">
      <h2 className="title" id="dashHi">
        {S.greeting}
        {S.name ? (
          <>
            , <em>{S.name}</em>
          </>
        ) : null}
        .
      </h2>
      <div className="upnext home-next" id="dashMain" aria-busy={!n && !path.error}>
        <span className="logo wm" aria-hidden="true" />
        {n ? (
          <>
            <div className="k">{n.kicker}</div>
            <h3>{n.title}</h3>
            <p>{n.line}</p>
            <Link className="btn" href={n.href}>
              {n.cta} <Ic paths={ARROW_P} strokeWidth={2} />
            </Link>
            {n.part !== undefined ? (
              <div className="home-bar" role="img" aria-label={`${Math.round(n.part * 100)}% of your path done`}>
                <i style={{ transform: `scaleX(${n.part})` }} />
              </div>
            ) : null}
          </>
        ) : path.error ? (
          <>
            <h3>Your next step could not be loaded.</h3>
            <p>{path.error}</p>
            <button className="btn" onClick={path.reload}>
              Try again
            </button>
          </>
        ) : null}
      </div>
      <nav className="home-links" aria-label="Go to">
        <Link href="/path">My path</Link>
        <Link href="/library">Library</Link>
        <Link href="/review">
          Review{due ? <b aria-label={`, ${due} waiting`}>{due}</b> : null}
        </Link>
        <button onClick={() => openDrawer()}>Your answers</button>
        {auth ? <button onClick={() => void signInOrOut()}>{auth.user ? 'Sign out' : 'Sign in'}</button> : null}
      </nav>
    </div>
  )
}
