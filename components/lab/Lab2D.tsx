'use client'

import { ZONES } from '@/lib/lab/data'
import { discover, focusZone, openPuzzle, suggestedZone, useLab, zoneFound } from '@/lib/lab/state'
import { TOPIC_IC, CHECK_P } from '@/lib/data'
import { Ic, css } from '@/components/Ic'

/**
 * The 2D Lab: the same zones, objects, clues and puzzles as the 3D scene, laid
 * out as a map of cards. Used when a device can't (or shouldn't) run WebGL,
 * or when the learner picks the 2D view. Nothing here is view-only.
 */
export default function Lab2D() {
  const s = useLab()
  const solvedN = Object.keys(s.solved).length
  const suggested = suggestedZone()
  return (
    <div className="lab2d">
      <button
        className={'l2-hub' + (s.focus === null ? ' on' : '')}
        onClick={() => focusZone(null)}
        style={css({ '--p': (solvedN / ZONES.length) * 100 + '%' })}
        aria-label={`Hub: ${solvedN} of ${ZONES.length} zones solved. Show the overview.`}
      >
        <span className="l2-ring" aria-hidden="true">
          <b>{solvedN}</b>/{ZONES.length}
        </span>
        <span>Hub</span>
      </button>
      <div className="l2-grid">
        {ZONES.map((z) => {
          const n = zoneFound(s, z.id)
          const solved = !!s.solved[z.id]
          return (
            <section
              key={z.id}
              className={'l2-zone' + (s.focus === z.id ? ' on' : '') + (solved ? ' solved' : '')}
              style={css({ '--zc': z.color })}
              aria-label={z.name}
            >
              <button className="l2-zhead" onClick={() => focusZone(z.id)}>
                <span className="zi" aria-hidden="true">
                  <Ic paths={solved ? CHECK_P : TOPIC_IC[z.topics[0]]} />
                </span>
                <span className="zn">
                  <b>{z.name}</b>
                  <small>{solved ? 'Solved' : `${n} / 3 clues`}{suggested === z.id && !solved ? ' · suggested' : ''}</small>
                </span>
              </button>
              <div className="l2-objs">
                {z.objects.map((o) => {
                  const found = !!s.found[o.id]
                  return (
                    <button
                      key={o.id}
                      className={'l2-obj' + (found ? ' found' : '') + (s.selected === o.id ? ' on' : '')}
                      onClick={() => discover(o.id)}
                      aria-label={`${o.name}${found ? ', clue found' : ', not inspected yet'}`}
                    >
                      <span className="ob" aria-hidden="true">
                        {found ? <Ic paths={CHECK_P} /> : '?'}
                      </span>
                      {o.name}
                    </button>
                  )
                })}
              </div>
              {n === 3 && !solved ? (
                <button className="l2-solve" onClick={() => openPuzzle(z.id)}>
                  Solve the puzzle
                </button>
              ) : null}
            </section>
          )
        })}
      </div>
    </div>
  )
}
