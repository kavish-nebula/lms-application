'use client'

import { useState } from 'react'
import { store, useStore } from '@/lib/store'
import { catalogPreview, openCourse } from '@/lib/actions'
import { NEBULA_COURSES, TOPIC_G, TOPIC_IC, ARROW_P, CHECK_P, CLOCK_P } from '@/lib/data'
import { builtCourse, PARTS, type PartId } from '@/lib/courseContent'
import { Ic, css } from '@/components/Ic'

/* one small icon set for the five teaching parts */
const PART_P: Record<PartId, string> = {
  hook: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.4c.6.6 1 1.5 1 2.6h6c0-1.1.4-2 1-2.6A6 6 0 0 0 12 3z"/>',
  concepts: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z"/>',
  example: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  practice: '<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
  quiz: '<path d="M9 11l3 3L22 4M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
}

/**
 * One built course, open as a page: a module rail on the left and the active
 * module's five-part teaching path (hook → concepts → example → practice → quiz)
 * on the right. All state is local — this screen is a UI structure, the real
 * progress store can hook into the same shapes later.
 */
export default function CourseStep() {
  const S = useStore(store)
  const built = builtCourse(S.activeCourse)
  const meta = NEBULA_COURSES.find((c) => c.id === S.activeCourse)

  const [mod, setMod] = useState(0)
  const [done, setDone] = useState<Record<string, true>>({}) // "mod:part"
  const [picks, setPicks] = useState<Record<string, number>>({}) // "mod:question"
  const [checked, setChecked] = useState<Record<number, true>>({})
  const [hints, setHints] = useState<Record<number, number>>({})
  const [sol, setSol] = useState<Record<number, true>>({})

  if (!built || !meta) {
    return (
      <div className="courses">
        <div className="empty-box cempty">
          <span>No course is open yet.</span>
          <button className="edit ans" onClick={() => openCourse(null)}>
            Browse the catalog
          </button>
        </div>
      </div>
    )
  }

  const g = TOPIC_G[meta.topic]
  const mods = built.modules
  const key = (m: number, p: string) => `${m}:${p}`
  const modDoneCount = (m: number) => PARTS.filter((p) => done[key(m, p.id)]).length
  const total = mods.length * PARTS.length
  const doneN = mods.reduce((n, _, m) => n + modDoneCount(m), 0)
  const allDone = doneN === total
  const M = mods[mod]
  const quizChecked = !!checked[mod]
  const quizRight = M.quiz.filter((q, qi) => picks[key(mod, String(qi))] === q.answer).length
  const allPicked = M.quiz.every((_, qi) => picks[key(mod, String(qi))] != null)

  const jump = (m: number, part: PartId) => {
    setMod(m)
    setTimeout(() => {
      document.getElementById(`part-${m}-${part}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }
  const tick = (m: number, part: PartId) => setDone((d) => ({ ...d, [key(m, part)]: true }))

  /* a part's continue button: mark it done, then move to the next part */
  const advance = (m: number, from: PartId) => {
    tick(m, from)
    const at = PARTS.findIndex((p) => p.id === from)
    const nxt = PARTS[Math.min(at + 1, PARTS.length - 1)]
    document.getElementById(`part-${m}-${nxt.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="cs-page" style={css({ '--g1': g[0], '--g2': g[1] })}>
      {/* top: back to catalog, course identity, overall progress */}
      <div className="cs-top">
        <button
          className="link"
          onClick={() => {
            catalogPreview(null)
            openCourse(null)
          }}
        >
          <Ic paths={ARROW_P} className="flip" /> Back to catalog
        </button>
        <div className="cs-id">
          <span className="cart" aria-hidden="true">
            <Ic paths={TOPIC_IC[meta.topic]} />
          </span>
          <div>
            <h2 className="title">{meta.title}</h2>
            <p className="sub">{built.tagline}</p>
          </div>
        </div>
        <div className="cs-badges">
          <span className="cflat">{meta.level}</span>
          <span className="cflat">
            <Ic paths={CLOCK_P} /> {meta.hrs} hrs
          </span>
          {meta.cert ? (
            <span className="cflat">
              <Ic paths={CHECK_P} /> Certificate
            </span>
          ) : null}
        </div>
        <div className="cs-prog" role="progressbar" aria-valuenow={Math.round((doneN / total) * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Course progress">
          <i style={css({ '--p': `${Math.round((doneN / total) * 100)}%` })} />
          <span>
            {doneN}/{total} parts · {mods.length} modules
          </span>
        </div>
        {allDone ? (
          <div className="cs-complete">
            <Ic paths={CHECK_P} />
            <span>
              Course complete — <b>{meta.cert ? 'your certificate is ready' : 'nice work all the way through'}</b>.
            </span>
          </div>
        ) : null}
      </div>

      <div className="cs-grid">
        {/* module rail */}
        <nav className="cs-rail" aria-label="Course modules">
          <div className="cs-rail-h">Modules</div>
          {mods.map((m, i) => {
            const n = modDoneCount(i)
            const full = n === PARTS.length
            return (
              <button key={m.title} className={`cs-mod${i === mod ? ' on' : ''}${full ? ' full' : ''}`} onClick={() => setMod(i)} aria-current={i === mod ? 'true' : undefined}>
                <span className="cs-num">{full ? <Ic paths={CHECK_P} /> : i + 1}</span>
                <span className="cs-mod-t">
                  <b>{m.title}</b>
                  <small>
                    {m.mins} min · {n}/{PARTS.length} parts
                  </small>
                </span>
              </button>
            )
          })}
          <div className="cs-outcomes">
            <div className="cs-rail-h">You will be able to</div>
            <ul>
              {built.outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        </nav>

        {/* the active module: five parts in teaching order */}
        <div className="cs-main">
          <header className="cs-modhead">
            <div className="eyebrow">
              Module {mod + 1} of {mods.length} · {M.mins} min
            </div>
            <h3>{M.title}</h3>
            <p>After this module you can: {M.goal}</p>
            <div className="cs-steps" role="tablist" aria-label="Module parts">
              {PARTS.map((p, i) => (
                <button
                  key={p.id}
                  className={`cs-step${done[key(mod, p.id)] ? ' did' : ''}`}
                  onClick={() => jump(mod, p.id)}
                  title={p.desc}
                >
                  <i>{done[key(mod, p.id)] ? <Ic paths={CHECK_P} /> : i + 1}</i>
                  {p.label}
                </button>
              ))}
            </div>
          </header>

          {/* 1 · problem hook */}
          <section className="cs-part" id={`part-${mod}-hook`}>
            <PartHead n={1} meta={PARTS[0]} />
            <div className="cs-hook">
              <p>{M.hook.scene}</p>
              <div className="cs-hook-q">
                <Ic paths={PART_P.hook} />
                <span>{M.hook.question}</span>
              </div>
            </div>
            <PartFoot label="Start with the concepts" onClick={() => advance(mod, 'hook')} did={!!done[key(mod, 'hook')]} />
          </section>

          {/* 2 · concepts */}
          <section className="cs-part" id={`part-${mod}-concepts`}>
            <PartHead n={2} meta={PARTS[1]} />
            <div className="cs-cards">
              {M.concepts.map((c) => (
                <div className="cs-card" key={c.term}>
                  <b>{c.term}</b>
                  <p>{c.body}</p>
                </div>
              ))}
            </div>
            <PartFoot label="Got it — show me a worked example" onClick={() => advance(mod, 'concepts')} did={!!done[key(mod, 'concepts')]} />
          </section>

          {/* 3 · worked example */}
          <section className="cs-part" id={`part-${mod}-example`}>
            <PartHead n={3} meta={PARTS[2]} />
            <ol className="cs-ex">
              {M.example.steps.map((st, i) => (
                <li key={st.title}>
                  <span className="cs-ex-n">{i + 1}</span>
                  <div>
                    <b>{st.title}</b>
                    <p>{st.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="cs-take">{M.example.takeaway}</div>
            <PartFoot label="Your turn — guided practice" onClick={() => advance(mod, 'example')} did={!!done[key(mod, 'example')]} />
          </section>

          {/* 4 · guided practice */}
          <section className="cs-part" id={`part-${mod}-practice`}>
            <PartHead n={4} meta={PARTS[3]} />
            <div className="cs-task">
              <b>Your task</b>
              <p>{M.practice.prompt}</p>
            </div>
            <div className="cs-hints">
              {M.practice.hints.slice(0, hints[mod] ?? 0).map((h, i) => (
                <div className="cs-hint" key={i}>
                  <span className="cs-hint-n">Hint {i + 1}</span> {h}
                </div>
              ))}
              {(hints[mod] ?? 0) < M.practice.hints.length ? (
                <button className="btn ghost sm" onClick={() => setHints((h) => ({ ...h, [mod]: (h[mod] ?? 0) + 1 }))}>
                  Show a hint <Ic paths={ARROW_P} />
                </button>
              ) : null}
            </div>
            {sol[mod] ? (
              <div className="cs-sol">
                <b>Solution</b>
                <pre>{M.practice.solution}</pre>
              </div>
            ) : (
              <button className="btn ghost sm" onClick={() => setSol((s) => ({ ...s, [mod]: true }))}>
                Show solution
              </button>
            )}
            <PartFoot label="Practice done — take the quiz" onClick={() => advance(mod, 'practice')} did={!!done[key(mod, 'practice')]} />
          </section>

          {/* 5 · quiz assessment */}
          <section className="cs-part" id={`part-${mod}-quiz`}>
            <PartHead n={5} meta={PARTS[4]} />
            <div className="cs-quiz">
              {M.quiz.map((q, qi) => {
                const pick = picks[key(mod, String(qi))]
                const seen = quizChecked && pick != null
                return (
                  <div className={`cs-q${seen ? (pick === q.answer ? ' ok' : ' no') : ''}`} key={qi}>
                    <b>
                      {qi + 1}. {q.q}
                    </b>
                    <div className="cs-opts" role="radiogroup" aria-label={q.q}>
                      {q.options.map((o, oi) => {
                        const cls = seen ? (oi === q.answer ? ' ok' : oi === pick ? ' no' : '') : pick === oi ? ' sel' : ''
                        return (
                          <button
                            key={oi}
                            role="radio"
                            aria-checked={pick === oi}
                            className={`cs-opt${cls}`}
                            disabled={quizChecked}
                            onClick={() => setPicks((p) => ({ ...p, [key(mod, String(qi))]: oi }))}
                          >
                            <span className="cs-opt-n">{String.fromCharCode(65 + oi)}</span> {o}
                          </button>
                        )
                      })}
                    </div>
                    {seen ? (
                      <div className="cs-why">
                        <b>{pick === q.answer ? 'Correct.' : 'Not quite.'}</b> {q.why}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </div>
            {quizChecked ? (
              <div className={`cs-score${quizRight === M.quiz.length ? ' pass' : ''}`}>
                {quizRight === M.quiz.length ? (
                  <>
                    <Ic paths={CHECK_P} />
                    <span>
                      <b>{quizRight}/{M.quiz.length}</b> — module understood. This part is marked done.
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      <b>{quizRight}/{M.quiz.length}</b> correct — review the explanations and try again.
                    </span>
                    <button className="btn ghost sm" onClick={() => setChecked((c) => { const n = { ...c }; delete n[mod]; return n })}>
                      Reset answers
                    </button>
                  </>
                )}
              </div>
            ) : (
              <button className="btn sm" disabled={!allPicked} onClick={() => { setChecked((c) => ({ ...c, [mod]: true })); if (quizRight === M.quiz.length) tick(mod, 'quiz') }}>
                Check my answers
              </button>
            )}
            <PartFoot label="Module complete" onClick={() => { tick(mod, 'quiz'); setMod(Math.min(mod + 1, mods.length - 1)); scrollTo({ top: 0, behavior: 'smooth' }) }} did={!!done[key(mod, 'quiz')]} hide={mod === mods.length - 1} />
          </section>

          {/* module footer nav */}
          <div className="cs-nav">
            <button className="btn ghost sm" disabled={mod === 0} onClick={() => { setMod(mod - 1); scrollTo({ top: 0, behavior: 'smooth' }) }}>
              <Ic paths={ARROW_P} className="flip" /> Previous module
            </button>
            {mod < mods.length - 1 ? (
              <button className="btn sm" onClick={() => { setMod(mod + 1); scrollTo({ top: 0, behavior: 'smooth' }) }}>
                Next module <Ic paths={ARROW_P} strokeWidth={2} />
              </button>
            ) : (
              <button className="btn sm" onClick={() => { catalogPreview(null); openCourse(null) }}>
                Back to catalog <Ic paths={CHECK_P} strokeWidth={2} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* part section header: number badge + label + what it is */
function PartHead({ n, meta }: { n: number; meta: { id: PartId; label: string; desc: string } }) {
  return (
    <div className="cs-part-h">
      <span className="cs-part-ic">
        <Ic paths={PART_P[meta.id]} />
      </span>
      <div>
        <b>
          Part {n} · {meta.label}
        </b>
        <small>{meta.desc}</small>
      </div>
    </div>
  )
}

/* part footer: tick + continue to the next part */
function PartFoot({ label, onClick, did, hide }: { label: string; onClick: () => void; did: boolean; hide?: boolean }) {
  if (hide) return null
  return (
    <div className="cs-part-f">
      {did ? (
        <span className="cs-did">
          <Ic paths={CHECK_P} /> Done
        </span>
      ) : null}
      <button className="btn ghost sm" onClick={onClick}>
        {label} <Ic paths={ARROW_P} strokeWidth={2} />
      </button>
    </div>
  )
}
