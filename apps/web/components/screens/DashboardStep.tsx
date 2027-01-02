'use client'

import Link from 'next/link'
import { useStore, store } from '@/lib/store'
import { openDrawer } from '@/lib/actions'
import { signInOrOut } from '@/lib/library/studio'
import { ARROW_P } from '@/lib/data'
import { useLoad } from '@/lib/library/use-load'
import type { PathPayload, ReviewPayload } from '@knowlab/shared/types'
import Recommended from '@/components/Recommended'
import { Ic } from '@/components/Ic'

/* ───────── Home ─────────
   One thing to do next, and a tile for each other place to go. */

const PATH_P = '<circle cx="6" cy="18.5" r="2.5"/><circle cx="18" cy="5.5" r="2.5"/><path d="M8.5 18.5H15a3.25 3.25 0 0 0 0-6.5H9a3.25 3.25 0 0 1 0-6.5h6.5"/>'
const LIBRARY_P = '<rect x="4" y="4" width="4.5" height="16" rx="1.2"/><rect x="8.5" y="4" width="4.5" height="16" rx="1.2"/><path d="M15 5.6l3.4-.9 3.6 14.3-3.4.9z"/>'
const REVIEW_P = '<path d="M4.5 12a7.5 7.5 0 0 1 13-5.1L20 9.5M20 4.5v5h-5M19.5 12a7.5 7.5 0 0 1-13 5.1L4 14.5M4 19.5v-5h5"/>'
const ANSWERS_P = '<circle cx="12" cy="8" r="3.75"/><path d="M4.5 20c.6-3.9 3.6-6 7.5-6s6.9 2.1 7.5 6"/>'
const ACCOUNT_P = '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7.5l8.5 6 8.5-6"/>'
const SIGN_OUT_P = '<path d="M10 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H10M15 8l4 4-4 4M19 12H9.5"/>'
const SIGN_IN_P = '<path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10.5 8l4 4-4 4M14.5 12H5"/>'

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

/** What a tile under the main card shows: where it goes, and what is there. */
function Tile({ icon, name, line, count = 0 }: { icon: string; name: string; line: string; count?: number }) {
  return (
    <>
      <span className="hi" aria-hidden="true">
        <Ic paths={icon} />
      </span>
      <span className="hn">
        {name}
        <small>{line}</small>
      </span>
      {count ? <b aria-hidden="true">{count}</b> : null}
    </>
  )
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
        <Link className="home-tile" href="/path">
          <Tile icon={PATH_P} name="My path" line="Your modules, in order" />
        </Link>
        <Link className="home-tile" href="/library">
          <Tile icon={LIBRARY_P} name="Library" line="Browse every module" />
        </Link>
        <Link className="home-tile" href="/review">
          <Tile icon={REVIEW_P} name="Review" line={due ? `${due} ${due === 1 ? 'question' : 'questions'} waiting` : 'Quick practice'} count={due} />
        </Link>
        <button type="button" className="home-tile" onClick={() => openDrawer()}>
          <Tile icon={ANSWERS_P} name="Your answers" line="What you told us" />
        </button>
        {process.env.NEXT_PUBLIC_NEW_SIGN_IN ? (
          <Link className="home-tile" href="/account">
            <Tile icon={ACCOUNT_P} name="My account" line="Email and devices" />
          </Link>
        ) : null}
      </nav>
      <Recommended />
      {auth ? (
        <button type="button" className="home-sign" onClick={() => void signInOrOut()}>
          <Ic paths={auth.user ? SIGN_OUT_P : SIGN_IN_P} />
          {auth.user ? 'Sign out' : 'Sign in'}
        </button>
      ) : null}
    </div>
  )
}
