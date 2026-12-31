'use client'

import { go } from '@/lib/actions'
import { ARROW_P } from '@/lib/data'
import { hasAccountName } from '@/lib/profile-sync'
import { Ic, css } from '@/components/Ic'

const WORDMARK = 'Nebula KnowLab'

const PERKS = [
  {
    cls: 'pi-teal',
    icon: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    b: 'A path made for you',
    delay: 'd2',
  },
  {
    cls: 'pi-plum',
    icon: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
    b: 'Learn by doing',
    delay: 'd2b',
  },
  {
    cls: 'pi-rust',
    icon: '<path d="M4 19h16"/><path d="M6 15l4-4 3 3 5-6"/><path d="M15 8h3v3"/>',
    b: 'Progress you can see',
    delay: 'd2c',
  },
]

export default function Welcome() {
  return (
    <div className="welcome">
      <span className="logo hero" role="img" aria-label="Nebula KnowLab logo" />
      <p className="hello fade d0">Welcome to</p>
      <h1 className="wordmark" id="wordmark" aria-label="Nebula KnowLab">
        {WORDMARK.split('').map((ch, i) => (
          <span key={i} style={css({ '--i': i })} aria-hidden="true">
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </h1>
      <p className="tagline fade d1">Learning that orbits around you.</p>
      <ul className="perks">
        {PERKS.map((p) => (
          <li key={p.cls} className={`perk fade ${p.delay}`}>
            <span className={`pi ${p.cls}`}>
              <Ic paths={p.icon} strokeWidth={1.8} />
            </span>
            <span>
              <b>{p.b}</b>
            </span>
          </li>
        ))}
      </ul>
      <div className="cta fade d3">
        <button className="btn" id="startBtn" onClick={() => go(hasAccountName() ? 1 : 0)}>
          Get started <Ic paths={ARROW_P} strokeWidth={2} />
        </button>
        <span className="meta">About 2 minutes</span>
      </div>
    </div>
  )
}
