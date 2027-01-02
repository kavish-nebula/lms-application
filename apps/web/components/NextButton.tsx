'use client'

import { store } from '@/lib/store'
import { answered, next } from '@/lib/actions'
import { ARROW_P } from '@/lib/data'
import { Ic } from './Ic'

/** The pill-shaped Continue button shared by the question steps. */
export function NextButton({ step, disabled, label = 'Continue' }: { step: number; disabled?: boolean; label?: string }) {
  return (
    <button
      className="btn"
      disabled={disabled}
      onClick={() => {
        if (!answered(step)) return
        if (step === 5) store.update((s) => { s.rhythmDone = true })
        next(step)
      }}
    >
      {label} <Ic paths={ARROW_P} strokeWidth={2} />
    </button>
  )
}
