'use client'

import { ZONES, objectById } from '@/lib/lab/data'
import { suggestedZone, useLab, zoneFound } from '@/lib/lab/state'
import { registerLabel } from '@/lib/lab/labels'
import { css } from '@/components/Ic'

/**
 * Name tags over each zone, plus a tooltip for the object under the pointer
 * (or the one whose clue is open). Positioned by <LabelProjector/> in the
 * scene. Decorative only: the dock and side panel carry the same information
 * for keyboard and screen-reader users.
 */
export default function LabLabels() {
  const s = useLab()
  const suggested = suggestedZone()
  const hoverObj = s.hovered && !s.hovered.startsWith('beacon:') ? s.hovered : null
  const tip = objectById(hoverObj ?? s.selected)
  const found = tip ? !!s.found[tip.id] : false
  return (
    <div className="lab-labels" aria-hidden="true">
      {ZONES.map((z) => {
        const n = zoneFound(s, z.id)
        const solved = !!s.solved[z.id]
        const key = `zone:${z.id}`
        return (
          <div
            key={z.id}
            ref={registerLabel(key)}
            data-anchor={key}
            className={`lab-ztag${solved ? ' solved' : ''}${s.focus === z.id ? ' on' : ''}`}
            style={css({ '--zc': z.color })}
          >
            <b>{z.name}</b>
            <span>{solved ? 'Solved' : n === 3 ? 'Puzzle open · click the crystal' : `${n} / 3 clues`}</span>
            {suggested === z.id && !solved ? <em>Suggested for you</em> : null}
          </div>
        )
      })}
      {tip ? (
        <div ref={registerLabel('tip')} data-anchor={tip.id} className={`lab-tip${found ? ' found' : ''}`}>
          <b>{tip.name}</b>
          <span>{found ? 'Clue found' : 'Click to inspect'}</span>
        </div>
      ) : null}
    </div>
  )
}
