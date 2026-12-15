'use client'

import { useLayoutEffect } from 'react'
import { store, useStore } from '@/lib/store'
import { layoutDeck, deckDown, deckMove, deckEnd, swipe, endTutorial, topStyles } from '@/lib/actions'
import { ART, STYLE_META, STYLE_N, styleCards } from '@/lib/data'
import { css } from '@/components/Ic'
import { NextButton } from '@/components/NextButton'

export default function StyleStep() {
  const S = useStore(store)
  // the deck is positioned imperatively (transforms, z-index, stamps), like the original
  useLayoutEffect(() => {
    layoutDeck()
  }, [S.idx, S.styles])

  const cards = styleCards()
  const seen = STYLE_META.filter((m) => m.id in S.styles)
  const topNames = topStyles().slice(0, 3).map((m) => m.name)
  const names = topNames.length ? topNames : ['Standard lessons']

  return (
    <>
      <h2 className="title">
        How do you like to <em>learn</em>?
      </h2>
      <p className="sub">Swipe right for yes, left for no, or up to skip.</p>
      <div className="taste-grid">
        <div className={`deck-wrap${S.deckDone ? ' done' : ''}${S.tutoring ? ' tutoring' : ''}`} id="deckWrap">
          <div className="deck-zone" id="deckZone">
            <div
              className="deck"
              id="deck"
              onPointerDown={deckDown}
              onPointerMove={deckMove}
              onPointerUp={deckEnd}
              onPointerCancel={deckEnd}
            >
              {cards.map((c, k) => (
                <article className="card" data-k={k} key={c.id}>
                  <div
                    className="card-art"
                    style={{ background: `linear-gradient(135deg,${c.g[0]},${c.g[1]})` }}
                    dangerouslySetInnerHTML={{ __html: ART[c.art] }}
                  />
                  <div className="card-body">
                    <span className="tag">{c.tag}</span>
                    <h3>{c.title}</h3>
                  </div>
                  <span className="stamp s-yes">Yes</span>
                  <span className="stamp s-no">No</span>
                  <span className="stamp s-pass">Skip</span>
                </article>
              ))}
            </div>
            <div className="tut" id="tut" onClick={() => endTutorial()} aria-hidden="true" />
          </div>
          <div className="swipe-ctrl">
            <div className="sb">
              <button className="sbtn no" onClick={() => swipe('no')} aria-label="No (left arrow)" title="No  ←">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
              <span>No</span>
            </div>
            <div className="sb">
              <button className="sbtn pass" onClick={() => swipe('pass')} aria-label="Skip (up arrow)" title="Skip  ↑">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M12 19V5M6 11l6-6 6 6" />
                </svg>
              </button>
              <span>Skip</span>
            </div>
            <div className="sb">
              <button className="sbtn yes" onClick={() => swipe('yes')} aria-label="Yes (right arrow)" title="Yes  →">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </button>
              <span>Yes</span>
            </div>
          </div>
          <div className="count" id="count">
            {Math.min(S.idx + 1, STYLE_N)} / {STYLE_N}
          </div>
          <div className="deck-done panel" id="deckDone">
            <span className="logo mini" aria-hidden="true" />
            <h3>Learning style ready</h3>
            <div className="chips" id="doneChips">
              {names.map((n, i) => (
                <span key={n} className="chip topic pop" style={css({ '--d': i * 80 + 'ms' })}>
                  {n}
                </span>
              ))}
            </div>
            <NextButton step={6} label="See my dashboard" />
          </div>
        </div>
        <aside className="panel learn" aria-live="polite">
          <h4>
            <span className="live" />
            Orbi is learning…
          </h4>
          <ul id="ribbon">
            {seen.length ? (
              seen.map((m) => {
                const v = S.styles[m.id]
                const n = v === 1 ? 3 : v === null ? 1 : 0
                return (
                  <li key={m.id}>
                    <span>{m.name}</span>
                    <span className="dots">
                      {[0, 1, 2].map((d) => (
                        <i key={d} className={d < n ? 'on' : ''} />
                      ))}
                    </span>
                  </li>
                )
              })
            ) : (
              <li className="empty">Your learning style appears here as you swipe.</li>
            )}
          </ul>
          <div className="lvl">
            <div className="row">
              <span>Style calibration</span>
              <b id="lvlLabel">
                {S.idx >= STYLE_META.length ? 'Ready' : S.idx ? 'Building up' : 'Listening…'}
              </b>
            </div>
            <div className="bar">
              <i id="lvlBar" style={{ width: 8 + (92 * S.idx) / STYLE_META.length + '%' }} />
            </div>
          </div>
          <p className="hint" style={{ marginTop: 18 }}>
            <kbd>←</kbd>
            <kbd>↑</kbd>
            <kbd>→</kbd> work too
          </p>
        </aside>
      </div>
    </>
  )
}
