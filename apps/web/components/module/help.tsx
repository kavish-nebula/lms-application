'use client'

import { motion } from 'motion/react'
import { send, usePlayer } from '@/lib/library/client'
import type { ModulePayload, PublicItem } from '@knowlab/shared/types'
import { P, Svg, T, pop } from './kit'

/* ───────── Help with a task ─────────
   The same two parts under every task: the hints asked for so far, and the
   links to the next hint or the answer. */

export function Hints({ d, it }: { d: ModulePayload; it: PublicItem }) {
  const hints = d.reveals.hints[it.stepId] ?? []
  if (!hints.length) return null
  return (
    <ul className="cx-hints">
      {hints.map((h, i) => (
        <motion.li key={i} variants={pop} initial="hidden" animate="show">
          <Svg d={P.hint} />
          <span>
            <small>Hint {i + 1}</small>
            <T s={h} as="span" />
          </span>
        </motion.li>
      ))}
    </ul>
  )
}

/** Hints open after the first try, the answer after the second. */
export function HelpLinks({ d, it }: { d: ModulePayload; it: PublicItem }) {
  const busy = usePlayer().busy
  const tries = d.progress.items[it.stepId]?.tries ?? 0
  const shown = d.reveals.hints[it.stepId]?.length ?? 0
  return (
    <>
      {shown < it.hintCount ? (
        tries ? (
          <button type="button" className="cx-link" disabled={busy} onClick={() => send({ type: 'hint', itemId: it.stepId })}>
            <Svg d={P.hint} /> {shown ? 'Another hint' : 'Show a hint'}
          </button>
        ) : (
          <small className="cx-tries">Hints open after your first try</small>
        )
      ) : null}
      {tries >= 2 ? (
        <button type="button" className="cx-link" disabled={busy} onClick={() => send({ type: 'reveal', itemId: it.stepId })}>
          Show the answer
        </button>
      ) : null}
      {tries ? (
        <small className="cx-tries">
          {tries} {tries === 1 ? 'try' : 'tries'}
        </small>
      ) : null}
    </>
  )
}
