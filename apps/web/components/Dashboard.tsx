'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { store, useStore } from '@/lib/store'
import { F, RO, answered, completeness, edit, fieldName, roleName, minsPerDay, goalDate, fmtDate, closeDrawer } from '@/lib/actions'
import { FIELDS, STYLE_META, ART, ROLE_IC, PERSON_P, ARROW_P, PLAY_P, PENCIL_P, ST_IC, roleIcon } from '@/lib/data'
import { orbi } from '@/lib/orbi'
import { esc } from '@/lib/env'
import { openBrainGames } from '@/components/loader/boot'
import { api } from '@/lib/library/http'
import { useLoad } from '@/lib/library/use-load'
import type { PathPayload } from '@knowlab/shared/types'
import { Ic, css } from './Ic'

function EditIc({ step, what }: { step: number; what: string }) {
  return (
    <button className="edit ic" onClick={() => edit(step)} aria-label={`Edit ${what}`} title={`Edit ${what}`}>
      <Ic paths={PENCIL_P} strokeWidth={1.8} />
    </button>
  )
}

function AnswerBtn({ step }: { step: number }) {
  return (
    <button className="edit ans" onClick={() => edit(step)}>
      Answer
    </button>
  )
}

function Prow({ icon, label, val, step }: { icon: string; label: string; val: string | null; step: number }) {
  return (
    <div className="prow">
      <span className="pi2">
        <Ic paths={icon} />
      </span>
      <div className="pv">
        <small>{label}</small>
        {val == null ? <span className="na">Not answered</span> : val}
      </div>
      {val == null ? <AnswerBtn step={step} /> : <EditIc step={step} what={label.toLowerCase()} />}
    </div>
  )
}

function StyleRow({ m }: { m: (typeof STYLE_META)[number] }) {
  const S = useStore(store)
  const v = S.styles[m.id]
  const k = v === 1 ? 'y' : v === 0 ? 'n' : v === null ? 's' : 'p'
  const label = { y: 'Yes', n: 'No', s: 'Skipped', p: 'Not answered yet' }[k]
  return (
    <li className={`srow${k === 'p' ? ' wait' : ''}`}>
      <span className="th" style={{ background: `linear-gradient(135deg,${m.g[0]},${m.g[1]})` }} dangerouslySetInnerHTML={{ __html: ART[m.art] }} />
      <span>{m.name}</span>
      <span className={`st ${k}`} title={label} aria-label={label}>
        {k !== 'p' ? <Ic paths={ST_IC[k]} /> : null}
      </span>
    </li>
  )
}

function EmptyBox({ text, step }: { text: string; step: number }) {
  return (
    <div className="empty-box">
      <span>{text}</span>
      <AnswerBtn step={step} />
    </div>
  )
}

/**
 * Where a session goes: the next module on the learner's path, or the path page
 * when there is no next module (no goal project chosen yet, or every module done).
 */
async function sessionStart(): Promise<{ href: string; say: string }> {
  const p = await api<PathPayload>('/api/path').catch(() => null)
  const next = p?.steps.find((s) => s.moduleId === p.next)
  if (next) return { href: `/module/${next.moduleId}`, say: `Your session: <b>${esc(next.title)}</b>.` }
  return { href: '/path', say: p && !p.capstone ? 'Choose a goal project and I’ll line up your modules.' : 'Here’s your path.' }
}

/** The goal project they chose and how far they are, or what a goal project is for. */
function PathLine() {
  const { data } = useLoad<PathPayload>('/api/path')
  if (!data?.capstone) return <span>Pick a goal project and get the modules that lead to it, in order, fitted to your week.</span>
  return (
    <span>
      {data.capstone.title}: {data.stats.done} of {data.stats.total} modules done.
    </span>
  )
}

/** One renderer for the full dashboard page and the compact drawer. */
export default function Dashboard({ compact }: { compact: boolean }) {
  const S = useStore(store)
  const router = useRouter()
  const f = F()
  const r = RO()
  const pct = completeness()

  const goalCard = S.chips.length ? (
    <div className="upnext d-goal">
      <span className="logo wm" aria-hidden="true" />
      <div>
        <div className="k">Focused session</div>
        <h3>Help with {S.goalText || S.chips.map((c) => c.label.toLowerCase()).join(', ')}</h3>
        <div className="chips">
          {S.chips.map((c) => (
            <span key={c.label} className="chip sm">
              {c.label}
            </span>
          ))}
        </div>
      </div>
      {/* the brain games are the warm-up; the session is looked up while they play and opens when they end */}
      <button
        className="btn"
        onClick={() => {
          const session = sessionStart()
          openBrainGames({
            label: 'Preparing your session',
            onDone: () =>
              void session.then(({ href, say }) => {
                closeDrawer()
                router.push(href)
                orbi.say(say, 'happy', true)
              }),
          })
        }}
      >
        Start session <Ic paths={PLAY_P} />
      </button>
    </div>
  ) : (
    <div className="upnext d-goal">
      <span className="logo wm" aria-hidden="true" />
      <div>
        <div className="k">Focused session</div>
        <h3>Stuck on something? Describe it and start a short session.</h3>
      </div>
      <button className="btn" onClick={() => edit(3)}>
        Describe it <Ic paths={ARROW_P} strokeWidth={2} />
      </button>
    </div>
  )

  const profileCard = (
    <div className="panel dcard">
      <div className="who-row">
        <span className="av lg" style={css({ '--pct': pct })}>
          <span>{S.name ? S.name[0].toUpperCase() : <Ic paths={PERSON_P} />}</span>
        </span>
        <div>
          <b>{S.name || 'Learner'}</b>
          <small>{pct}% complete</small>
        </div>
        {S.name ? <EditIc step={0} what="name" /> : <AnswerBtn step={0} />}
      </div>
      <div>
        <Prow icon={f ? f.icon : FIELDS[7].icon} label="Field" val={answered(1) ? fieldName() : null} step={1} />
        <Prow icon={r ? roleIcon(r) : ROLE_IC.pro} label="Role" val={answered(2) ? roleName() : null} step={2} />
      </div>
    </div>
  )

  const h = Math.min(100, Math.max(16, (minsPerDay() / 120) * 100))
  const weekCard = (
    <div className="panel dcard">
      <div className="dh">
        <h4>Your week</h4>
        {S.rhythmDone ? <EditIc step={5} what="weekly time" /> : null}
      </div>
      {S.rhythmDone ? (
        <>
          <div className="wk-big">
            <b>{S.hours} h</b>
            <span>a week</span>
          </div>
          <div className="wk-mini">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <i key={i} className={i < 5 ? 'on' : ''} style={css({ '--h': h + '%' })} />
            ))}
          </div>
          <div className="wk-days">
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="wk-foot">
            <span>Each session</span>
            <b>{minsPerDay()} min</b>
          </div>
          <div className="wk-foot" style={{ marginTop: 0 }}>
            <span>Goal date</span>
            <b>{fmtDate(goalDate())}</b>
          </div>
        </>
      ) : (
        <EmptyBox text="Not set yet" step={5} />
      )}
    </div>
  )

  const styleCard = (
    <div className="panel dcard">
      <div className="dh">
        <h4>How you learn</h4>
        {S.idx >= STYLE_META.length ? <EditIc step={6} what="learning style" /> : <AnswerBtn step={6} />}
      </div>
      <ul className="rib">
        {STYLE_META.map((m) => (
          <StyleRow key={m.id} m={m} />
        ))}
      </ul>
    </div>
  )

  // the way into the module library: a goal project, and the modules that lead to it
  const pathCard = (
    <div className="panel dcard" style={{ gridColumn: '1 / -1' }}>
      <div className="dh">
        <h4>Your learning path</h4>
        <Link href="/library" className="edit ans">
          Browse the library
        </Link>
      </div>
      <div className="wk-foot" style={{ marginTop: 0, alignItems: 'center', gap: 16 }}>
        <PathLine />
        <Link href="/path" className="btn" style={{ flex: 'none', textDecoration: 'none' }}>
          Open my path <Ic paths={ARROW_P} strokeWidth={2} />
        </Link>
      </div>
    </div>
  )

  return (
    <div className={`dgrid${compact ? ' compact' : ''}`}>
      {goalCard}
      {compact ? null : pathCard}
      {profileCard}
      {weekCard}
      {styleCard}
    </div>
  )
}
