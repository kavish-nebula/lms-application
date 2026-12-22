'use client'

import { useRouter } from 'next/navigation'
import { ZONES, TOTAL_CLUES, zoneById, objectById, zoneCourses, type LabZone } from '@/lib/lab/data'
import {
  closePuzzle,
  discover,
  focusZone,
  openPuzzle,
  answer,
  resetLab,
  suggestedZone,
  useLab,
  zoneFound,
} from '@/lib/lab/state'
import { catalogTopic, go } from '@/lib/actions'
import { store } from '@/lib/store'
import { TOPIC_IC, CHECK_P, ARROW_P, CLOCK_P, BARS_P } from '@/lib/data'
import { Ic, css } from '@/components/Ic'
import { useEffect, useRef } from 'react'

const LOCK_P = '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
const SPARK_P = '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>'

/** Jump into the onboarding app's course catalog, filtered to a topic. */
function useOpenCatalog() {
  const router = useRouter()
  return (topic: string) => {
    catalogTopic(topic)
    // the old course catalog is gone: discoveries lead to the module library
    void go
    void store
    router.push('/library')
  }
}

/* ───────── Left dock: every zone, its progress, and where to start ───────── */

export function ZoneDock() {
  const s = useLab()
  const suggested = suggestedZone()
  return (
    <nav className="lab-dock" aria-label="Lab zones">
      <button className={'lab-zbtn hub' + (s.focus === null ? ' on' : '')} onClick={() => focusZone(null)}>
        <span className="zi" aria-hidden="true">
          <Ic paths={SPARK_P} />
        </span>
        <span className="zn">Overview</span>
        <kbd>0</kbd>
      </button>
      {ZONES.map((z, i) => {
        const n = zoneFound(s, z.id)
        const solved = !!s.solved[z.id]
        return (
          <button
            key={z.id}
            className={'lab-zbtn' + (s.focus === z.id ? ' on' : '') + (solved ? ' solved' : '')}
            style={css({ '--zc': z.color })}
            onClick={() => focusZone(z.id)}
            aria-current={s.focus === z.id ? 'true' : undefined}
            aria-label={`${z.name}: ${solved ? 'solved' : `${n} of 3 clues found`}${suggested === z.id ? ', suggested for you' : ''}`}
          >
            <span className="zi" aria-hidden="true">
              <Ic paths={solved ? CHECK_P : TOPIC_IC[z.topics[0]]} />
            </span>
            <span className="zn">
              {z.name}
              {suggested === z.id && !solved ? <em>Suggested</em> : null}
            </span>
            <span className="zc" aria-hidden="true">
              {solved ? 'Solved' : `${n}/3`}
            </span>
            <kbd aria-hidden="true">{i + 1}</kbd>
          </button>
        )
      })}
    </nav>
  )
}

/* ───────── Right panel: the focused zone, or the Lab overview ───────── */

function Courses({ zone }: { zone: LabZone }) {
  const openCatalog = useOpenCatalog()
  const list = zoneCourses(zone)
  return (
    <div className="lab-unlock">
      <div className="lab-h">
        <Ic paths={CHECK_P} /> Unlocked: {list.length} {list.length === 1 ? 'course' : 'courses'}
      </div>
      <ul>
        {list.map((c) => (
          <li key={c.id}>
            <b>{c.title}</b>
            <span>
              <Ic paths={BARS_P} /> {c.level}{c.hrs ? <> · <Ic paths={CLOCK_P} /> {c.hrs} hrs</> : null}{c.cert ? ' · certificate' : ''}
            </span>
          </li>
        ))}
      </ul>
      <button className="btn sm" onClick={() => openCatalog(zone.topics[0])}>
        See them in the catalog <Ic paths={ARROW_P} strokeWidth={2} />
      </button>
    </div>
  )
}

function ZonePanel({ zone }: { zone: LabZone }) {
  const s = useLab()
  const n = zoneFound(s, zone.id)
  const solved = !!s.solved[zone.id]
  const selected = objectById(s.selected)
  return (
    <>
      <div className="lab-ph" style={css({ '--zc': zone.color })}>
        <span className="zdot" aria-hidden="true" />
        <div>
          <div className="lab-k">
            Zone {ZONES.indexOf(zone) + 1} · {zone.topics.join(' + ')}
          </div>
          <h2>{zone.name}</h2>
          <p>{zone.blurb}</p>
        </div>
        <button className="icon-btn sm" aria-label="Back to the overview" onClick={() => focusZone(null)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="lab-h">
        Discovery objects <span className="lab-count">{n} / 3 clues</span>
      </div>
      <ul className="lab-objs">
        {zone.objects.map((o) => {
          const found = !!s.found[o.id]
          const on = selected?.id === o.id
          return (
            <li key={o.id}>
              <button
                className={'lab-obj' + (found ? ' found' : '') + (on ? ' on' : '')}
                style={css({ '--zc': zone.color })}
                onClick={() => discover(o.id)}
                aria-pressed={on}
              >
                <span className="ob" aria-hidden="true">
                  {found ? <Ic paths={CHECK_P} /> : '?'}
                </span>
                <span className="on-name">{o.name}</span>
                <span className="ohint">{found ? 'Read clue' : 'Inspect'}</span>
              </button>
              {found && on ? (
                <p className="lab-clue" role="note">
                  {o.clue}
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>

      <div className="lab-puzzle-slot">
        {solved ? (
          <>
            <p className="lab-solved">
              <b>Solved.</b> {zone.puzzle.why}
            </p>
            <Courses zone={zone} />
          </>
        ) : n === 3 ? (
          <button className="btn" onClick={() => openPuzzle(zone.id)}>
            Solve the puzzle <Ic paths={ARROW_P} strokeWidth={2} />
          </button>
        ) : (
          <p className="lab-locked">
            <Ic paths={LOCK_P} /> Find {3 - n} more {3 - n === 1 ? 'clue' : 'clues'} to open this zone’s puzzle.
          </p>
        )}
      </div>
    </>
  )
}

function OverviewPanel() {
  const s = useLab()
  const openCatalog = useOpenCatalog()
  const solvedN = Object.keys(s.solved).length
  const foundN = Object.keys(s.found).length
  const suggested = zoneById(suggestedZone())
  const done = solvedN === ZONES.length
  const name = store.get().name
  return (
    <>
      <div className="lab-k">Discovery Lab</div>
      <h2>{done ? 'Lab complete' : name ? `Explore, ${name}.` : 'Explore the Lab.'}</h2>
      <p>
        {done
          ? 'Every zone is solved and every course is unlocked. Pick up wherever you like.'
          : 'Six zones ring the hub. Inspect the objects in a zone to collect its three clues, then use them to solve the zone’s puzzle and unlock its courses.'}
      </p>
      <div className="lab-meter">
        <div>
          <b>{solvedN}</b>/{ZONES.length} zones solved
        </div>
        <div>
          <b>{foundN}</b>/{TOTAL_CLUES} clues found
        </div>
      </div>
      {done ? (
        <button className="btn" onClick={() => openCatalog('all')}>
          Open the catalog <Ic paths={ARROW_P} strokeWidth={2} />
        </button>
      ) : suggested && !s.solved[suggested.id] ? (
        <button className="btn" onClick={() => focusZone(suggested.id)} style={css({ '--zc': suggested.color })}>
          Start with {suggested.name} <Ic paths={ARROW_P} strokeWidth={2} />
        </button>
      ) : (
        <button className="btn" onClick={() => focusZone((ZONES.find((z) => !s.solved[z.id]) ?? ZONES[0]).id)}>
          Go to the first open zone <Ic paths={ARROW_P} strokeWidth={2} />
        </button>
      )}
      <div className="lab-help">
        <div className="lab-h">How to move</div>
        {s.mode === '3d' ? (
          <ul>
            <li>Click a zone, object or crystal to go there</li>
            <li>Drag to look around · right-drag to pan · scroll or pinch to zoom</li>
            <li>
              <kbd>1</kbd>–<kbd>6</kbd> jump to a zone · <kbd>←</kbd> <kbd>→</kbd> next zone · <kbd>Esc</kbd> back
            </li>
          </ul>
        ) : (
          <ul>
            <li>Tap an object to inspect it and read its clue</li>
            <li>
              <kbd>1</kbd>–<kbd>6</kbd> jump to a zone · <kbd>←</kbd> <kbd>→</kbd> next zone · <kbd>Esc</kbd> back
            </li>
          </ul>
        )}
      </div>
      {foundN > 0 ? (
        <button
          className="link sm"
          onClick={() => {
            if (confirm('Clear all Discovery Lab progress? Found clues and solved zones will be reset.')) resetLab()
          }}
        >
          Reset Lab progress
        </button>
      ) : null}
    </>
  )
}

export function SidePanel() {
  const focus = useLab().focus
  const zone = zoneById(focus)
  return (
    <aside className="lab-panel" aria-label={zone ? zone.name : 'Lab overview'}>
      {zone ? <ZonePanel key={zone.id} zone={zone} /> : <OverviewPanel />}
    </aside>
  )
}

/* ───────── Puzzle dialog ───────── */

export function PuzzleDialog() {
  const s = useLab()
  const zone = zoneById(s.puzzle)
  const first = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!zone) return
    back.current = document.activeElement as HTMLElement | null
    const t = setTimeout(() => first.current?.focus({ preventScroll: true }), 40)
    return () => {
      clearTimeout(t)
      back.current?.focus?.({ preventScroll: true })
    }
  }, [zone])

  if (!zone) return null
  const p = zone.puzzle
  const solved = !!s.solved[zone.id]
  const tries = s.tries[zone.id] ?? 0
  const hintObj = objectById(p.hintFrom)

  return (
    <div className="lab-scrim" onClick={closePuzzle}>
      <div
        className="lab-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="puzzleQ"
        style={css({ '--zc': zone.color })}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          // keep Tab inside the dialog
          if (e.key !== 'Tab') return
          const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled])'))
          if (!items.length) return
          const i = items.indexOf(document.activeElement as HTMLElement)
          if (e.shiftKey && i <= 0) {
            e.preventDefault()
            items[items.length - 1].focus()
          } else if (!e.shiftKey && i === items.length - 1) {
            e.preventDefault()
            items[0].focus()
          }
        }}
      >
        <div className="lab-k">{zone.name} · puzzle</div>
        <h2 id="puzzleQ">{p.question}</h2>
        <details className="lab-cluelist">
          <summary>Your clues</summary>
          <ul>
            {zone.objects.map((o) => (
              <li key={o.id}>
                <b>{o.name}:</b> {o.clue}
              </li>
            ))}
          </ul>
        </details>
        <div className="lab-opts" role="group" aria-label="Answers">
          {p.options.map((opt, i) => {
            const picked = s.verdict?.pick === i
            const state = solved && i === p.answer ? ' right' : picked && !s.verdict?.ok ? ' wrong' : ''
            return (
              <button
                key={i}
                ref={i === 0 ? first : undefined}
                className={'lab-opt' + state}
                disabled={solved && i !== p.answer}
                onClick={() => answer(i)}
              >
                <span className="ok" aria-hidden="true">
                  {String.fromCharCode(65 + i)}
                </span>
                <span>{opt}</span>
              </button>
            )
          })}
        </div>
        <div className="lab-verdict" aria-live="assertive">
          {solved ? (
            <p className="good">
              <b>Correct.</b> {p.why}
            </p>
          ) : s.verdict && !s.verdict.ok ? (
            <p className="bad">
              Not quite.{' '}
              {tries > 1 && hintObj ? (
                <>
                  Look again at the clue from the <b>{hintObj.name}</b>.
                </>
              ) : (
                'Reread your clues and try another answer.'
              )}
            </p>
          ) : null}
        </div>
        <div className="lab-dfoot">
          <button className={solved ? 'btn' : 'link'} onClick={closePuzzle}>
            {solved ? 'Back to the Lab' : 'Keep exploring'}
          </button>
        </div>
      </div>
    </div>
  )
}
