'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Orbi from '@/components/Orbi'
import { orbi } from '@/lib/orbi'
import { toggleTheme } from '@/lib/theme'
import { P, Svg } from '@/components/module/kit'
import { Toasts } from './ui'

/* ───────── The frame around every hub page ─────────
   The same sidebar-and-main shell as the module player, so the learner pages,
   the player and the Content Studio read as one product. Pages render inside
   the main column. */

export interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  /** a number shown on the right (things waiting) */
  count?: number
  /** a quiet count is information, not a call to action */
  quiet?: boolean
  /** only this exact path is "here" (default: sub-pages count too) */
  exact?: boolean
  /** other path prefixes that belong to this item (pages reached from it) */
  also?: string[]
}

export interface NavGroup {
  title?: string
  items: NavItem[]
}

const here = (path: string | null, it: NavItem) => !!path && (path === it.href || (!it.exact && path.startsWith(`${it.href}/`)) || !!it.also?.some((p) => path.startsWith(p)))

function Nav({ groups, path, onGo }: { groups: NavGroup[]; path: string | null; onGo: () => void }) {
  return (
    <nav className="ax-nav" aria-label="Sections">
      {groups.map((g, i) => (
        <div key={g.title ?? i} className="ax-nav">
          {g.title ? <span className="cx-kicker">{g.title}</span> : null}
          {g.items.map((it) => {
            const on = here(path, it)
            return (
              <Link key={it.href} href={it.href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={onGo}>
                <span className="cx-fico">
                  <Svg d={it.icon} />
                </span>
                <span>{it.label}</span>
                {it.count ? (
                  <span className={`ax-count ${it.quiet ? 'quiet' : ''}`}>
                    {it.count > 99 ? '99+' : it.count}
                    <span className="sr-only"> waiting</span>
                  </span>
                ) : null}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

// usePathname suspends on routes with runtime params, so everything that reads it sits behind <Suspense>
function LiveNav(p: { groups: NavGroup[]; onGo: () => void }) {
  return <Nav {...p} path={usePathname()} />
}

function Crumb({ brand, groups }: { brand: string; groups: NavGroup[] }) {
  const path = usePathname()
  const item = groups.flatMap((g) => g.items).find((it) => here(path, it))
  return (
    <nav className="cx-crumbs" aria-label="You are here">
      <span>{brand}</span>
      {item ? (
        <>
          <Svg d={P.chevron} />
          <b>{item.label}</b>
        </>
      ) : null}
    </nav>
  )
}

export interface ShellProps {
  /** shown at the start of the breadcrumb */
  brand: string
  /** the link at the top of the sidebar */
  home: { href: string; label: string; back?: boolean }
  groups: NavGroup[]
  /** pinned to the bottom of the sidebar */
  foot?: React.ReactNode
  /** extra controls in the top bar, before the theme switch */
  actions?: React.ReactNode
  /** show the Orbi mascot (learner pages) */
  mascot?: boolean
  narrow?: boolean
  children: React.ReactNode
}

export default function AppShell({ brand, home, groups, foot, actions, mascot, narrow, children }: ShellProps) {
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    document.body.dataset.step = 'course'
    return () => {
      delete document.body.dataset.step
    }
  }, [])

  useEffect(() => {
    if (!mascot) return
    const mv = (e: PointerEvent) => orbi.updateEyes(e.clientX, e.clientY)
    const dn = (e: PointerEvent) => orbi.onGlobalPointerDown(e)
    addEventListener('pointermove', mv)
    addEventListener('pointerdown', dn)
    return () => {
      removeEventListener('pointermove', mv)
      removeEventListener('pointerdown', dn)
    }
  }, [mascot])

  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [drawer])

  const close = () => setDrawer(false)

  return (
    <MotionConfig reducedMotion="user">
      <div data-stage="concept" className={`cx ax ${narrow ? 'narrow' : ''} ${collapsed ? 'collapsed' : ''} ${drawer ? 'side-open' : ''}`}>
        <a href="#ax-main" className="cx-skip">
          Skip to the content
        </a>

        <aside className="cx-side" aria-label={`${brand} navigation`}>
          <div className="cx-side-top">
            <Link href={home.href} className="cx-home" onClick={close}>
              {home.back ? <Svg d={P.back} /> : null}
              <span className="logo" aria-hidden="true" />
              <span>{home.label}</span>
            </Link>
            <button className="cx-icon cx-only-m" aria-label="Close the menu" onClick={close}>
              <Svg d={P.close} />
            </button>
          </div>
          <Suspense fallback={<Nav groups={groups} path={null} onGo={close} />}>
            <LiveNav groups={groups} onGo={close} />
          </Suspense>
          {foot ? <div className="ax-side-foot">{foot}</div> : null}
        </aside>

        <AnimatePresence>
          {drawer ? <motion.div className="cx-scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} /> : null}
        </AnimatePresence>

        <div className="cx-main">
          <header className="cx-top">
            <button className="cx-icon cx-only-m" aria-label="Open the menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
              <Svg d={P.menu} />
            </button>
            <button className="cx-icon cx-only-d" aria-label={collapsed ? 'Show the menu' : 'Hide the menu'} aria-pressed={collapsed} onClick={() => setCollapsed((c) => !c)}>
              <Svg d={P.sidebar} />
            </button>
            <Suspense fallback={<span />}>
              <Crumb brand={brand} groups={groups} />
            </Suspense>
            <div className="cx-top-r">
              {actions}
              <button className="cx-icon" aria-label="Toggle light and dark theme" onClick={toggleTheme}>
                <Svg d={P.moon} className="i-moon" />
                <Svg d={P.sun} className="i-sun" />
              </button>
            </div>
          </header>
          <main id="ax-main" className="cx-content">
            {children}
          </main>
        </div>
        <Toasts />
      </div>
      {mascot ? <Orbi /> : null}
    </MotionConfig>
  )
}
