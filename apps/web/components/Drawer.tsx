'use client'

import { store, useStore } from '@/lib/store'
import { completeness, closeDrawer } from '@/lib/actions'
import Dashboard from './Dashboard'

/** The dashboard drawer: open it from the header on any step. */
export default function Drawer() {
  const S = useStore(store)
  const pct = completeness()
  return (
    <div className={`drawer${S.drawerOpen ? ' open' : ''}`} id="drawer" aria-hidden={!S.drawerOpen}>
      <div className="drawer-scrim" onClick={() => closeDrawer()} />
      <aside className="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawerHi">
        <div className="dw-head">
          <div>
            <div className="eyebrow">Your dashboard · live</div>
            <h3 id="drawerHi">{S.name ? `${S.name}'s dashboard` : 'Your dashboard'}</h3>
          </div>
          <button className="icon-btn" id="drawerClose" aria-label="Close dashboard" onClick={() => closeDrawer()}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <div className="meter">
          <div className="row">
            <span>Profile complete</span>
            <b id="meterVal">{pct}%</b>
          </div>
          <div className="bar">
            <i id="meterBar" style={{ width: Math.max(4, pct) + '%' }} />
          </div>
        </div>
        <div className="dw-body" id="drawerBody">
          <Dashboard compact />
        </div>
        <div className="dw-foot">
          <span className="hint">
            Press <kbd>D</kbd> to open or close
          </span>
          <button className="btn" onClick={() => closeDrawer()}>
            Keep going
          </button>
        </div>
      </aside>
    </div>
  )
}
