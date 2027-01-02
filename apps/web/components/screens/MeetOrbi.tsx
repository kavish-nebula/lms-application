'use client'

import { useRef } from 'react'
import { store } from '@/lib/store'
import { next, go, LAST } from '@/lib/actions'
import { orbi } from '@/lib/orbi'
import { cap } from '@/lib/env'
import { ARROW_P } from '@/lib/data'
import { Ic } from '@/components/Ic'
import { NovaBot } from '@/components/Orbi'

export default function MeetOrbi() {
  const nameInput = useRef<HTMLInputElement>(null)

  return (
    <div className="meet">
      <button
        className="big-nova"
        id="bigNova"
        ref={(el) => orbi.setBigNova(el)}
        onClick={() => orbi.bigWave()}
        aria-label="Orbi waves hello"
      >
        <NovaBot uid="Big" />
      </button>
      <div className="eyebrow">Meet your guide</div>
      <h2 className="title">
        Hi, I&apos;m <em>Orbi</em>.
      </h2>
      <p className="sub">What should I call you?</p>
      <form
        className="namefield"
        id="nameForm"
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault()
          const v = (nameInput.current?.value ?? '').trim()
          store.update((s) => {
            // an empty box never wipes a name they gave before
            if (v) s.name = cap(v)
          })
          next(0)
        }}
      >
        <label className="sr" htmlFor="nameInput">
          Your first name
        </label>
        <input id="nameInput" placeholder="Your first name" maxLength={24} ref={nameInput} onChange={() => orbi.bigPerk()} />
        <button className="round" type="submit" aria-label="Begin">
          <Ic paths={ARROW_P} strokeWidth={2} />
        </button>
      </form>
      <div className="meta">
        <button
          className="link"
          id="skipAll"
          onClick={() => {
            const v = (nameInput.current?.value ?? '').trim()
            store.update((s) => {
              if (v) s.name = cap(v)
              s.returnTo = null
              s.max = LAST
            })
            go(LAST)
          }}
        >
          Skip for now
        </button>
      </div>
    </div>
  )
}
