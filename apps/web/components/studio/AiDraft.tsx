'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Dialog } from '@/components/shell/ui'
import { I, P, Svg, pop } from '@/components/module/kit'
import { sapi } from '@/lib/library/studio'
import { SECTION_LABEL, type DocSection, type ModuleDoc, type ModuleRecord } from '@knowlab/shared/types'
import { hasContent } from './sections'

/* ───────── Draft with AI ─────────
   One dialog for drafting one part of a module or the whole of it. The whole
   module is drafted in order: the basics first, then the hook and the lessons,
   then everything that is written to the lessons (each lesson's steps, the
   worked example, practice, quiz, pre-check, cheat sheet, overview) three at a
   time. A scenario lab is optional: it is only drafted when an author asks for one. Each part is saved as soon as it is written, and marked as
   an unchecked AI draft until a person has read it. */

type State = 'wait' | 'run' | 'done' | 'fail'
interface Part {
  id: string
  section: DocSection
  lesson?: number
  label: string
  state: State
  error?: string
}

export type DraftScope = 'all' | DocSection
export interface AiInfo {
  enabled: boolean
  ready: boolean
  model: string | null
  local: boolean
  provider: string | null
}

/** What each part brings, in the progress list. */
const WHAT: Record<DocSection, string> = {
  basics: 'Summary, objectives, topic and skills',
  hook: 'The problem, a picture and a first-guess question',
  concept: 'Three or four short lessons with check questions',
  worked: 'A problem solved step by step, with “what next?” questions',
  practice: 'Tasks to choose, sort, write and put in order',
  scenario: 'A judgement call with consequences',
  quiz: 'Two question sets, so a retry gets fresh ones',
  precheck: 'Questions that let experts skip the module',
  cheatSheet: 'Key points to keep',
  overview: 'A two-host conversation to listen to',
}
const LATER: DocSection[] = ['worked', 'practice', 'quiz', 'precheck', 'cheatSheet', 'overview']
/** The parts a whole draft writes. */
const WHOLE: DocSection[] = ['basics', 'hook', 'concept', ...LATER]
const STEPS_PENDING = 'steps'

const part = (section: DocSection): Part => ({
  id: section,
  section,
  label: SECTION_LABEL[section],
  state: 'wait',
})
const stepPart = (lesson: number, title: string): Part => ({
  id: `steps-${lesson}`,
  section: 'concept',
  lesson,
  label: `Lesson ${lesson + 1} steps${title.trim() ? `: ${title.trim()}` : ''}`,
  state: 'wait',
})

const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export function AiDraftDialog({
  id,
  scope,
  doc,
  ai,
  initialNotes = '',
  autoStart = false,
  flush,
  onRecord,
  onRunning,
  onFinished,
  onClose,
  go,
}: {
  id: string
  scope: DraftScope
  doc: ModuleDoc
  ai: AiInfo | null | undefined
  initialNotes?: string
  autoStart?: boolean
  flush: () => Promise<boolean>
  /** a part was saved: here is the module as it now stands */
  onRecord: (rec: ModuleRecord) => void
  onRunning: (on: boolean) => void
  /** every part has finished (some may have failed); reload the module */
  onFinished: () => void
  onClose: () => void
  go: (s: DocSection) => void
}) {
  const whole = scope === 'all'
  const filled = whole ? WHOLE.filter((s) => hasContent(doc, s)) : []
  const [notes, setNotes] = useState(initialNotes)
  const [mode, setMode] = useState<'empty' | 'all'>(filled.length ? 'empty' : 'all')
  const [phase, setPhase] = useState<'setup' | 'running' | 'done'>('setup')
  const [parts, setParts] = useState<Part[]>([])
  const [started, setStarted] = useState(0)
  const [now, setNow] = useState(0)
  const [ended, setEnded] = useState(0)
  const cancel = useRef(false)
  const [stopping, setStopping] = useState(false)
  const latest = useRef<ModuleDoc>(doc)
  const ready = !!ai?.enabled && !!ai.ready

  useEffect(() => {
    if (phase !== 'running') return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [phase])

  const patch = (pid: string, p: Partial<Part>) => setParts((list) => list.map((x) => (x.id === pid ? { ...x, ...p } : x)))

  const post = async (p: Part): Promise<boolean> => {
    patch(p.id, { state: 'run', error: undefined })
    try {
      const r = await sapi<{ module: ModuleRecord }>(`/api/studio/modules/${id}/ai`, {
        method: 'POST',
        body: { section: p.section, notes, lesson: p.lesson },
      })
      latest.current = r.module.draft
      onRecord(r.module)
      patch(p.id, { state: 'done' })
      return true
    } catch (e) {
      patch(p.id, { state: 'fail', error: (e as Error).message })
      return false
    }
  }

  /** Run parts n at a time, in order; a cancelled run starts nothing new. */
  const pool = async (list: Part[], n: number) => {
    let next = 0
    await Promise.all(
      Array.from({ length: Math.min(n, list.length) }, async () => {
        while (next < list.length && !cancel.current) await post(list[next++])
      }),
    )
  }

  /** The steps of each lesson that needs them, once the lessons exist. */
  const stepParts = (redo: boolean) => latest.current.concept.videos.map((v, i) => (v.transcript.trim() && (redo || !v.steps.length) ? stepPart(i, v.title) : null)).filter((x): x is Part => !!x)

  const run = async (plan: Part[], fresh = true) => {
    cancel.current = false
    setStopping(false)
    if (fresh) setParts(plan)
    else setParts((list) => list.map((p) => (p.state === 'fail' ? { ...p, state: 'wait', error: undefined } : p)))
    setPhase('running')
    onRunning(true)
    setStarted(Date.now())
    setNow(Date.now())
    const by = (s: DocSection | typeof STEPS_PENDING) => plan.filter((p) => (s === STEPS_PENDING ? p.id === STEPS_PENDING || p.lesson !== undefined : p.section === s && p.lesson === undefined && p.id !== STEPS_PENDING))
    try {
      for (const p of by('basics')) await post(p)
      await pool([...by('hook'), ...by('concept')], 2)
      // the lessons now exist: the placeholder becomes one part per lesson
      let steps = by(STEPS_PENDING).filter((p) => p.id !== STEPS_PENDING)
      if (plan.some((p) => p.id === STEPS_PENDING)) {
        steps = cancel.current ? [] : stepParts(true)
        setParts((list) =>
          list.flatMap((p) =>
            p.id === STEPS_PENDING
              ? steps.length
                ? steps
                : [
                    {
                      ...p,
                      state: 'fail' as const,
                      error: 'The lessons were not written, so their steps could not be drafted.',
                    },
                  ]
              : [p],
          ),
        )
      }
      await pool([...steps, ...LATER.flatMap((s) => by(s))], 3)
    } finally {
      setEnded(Date.now())
      setPhase('done')
      onRunning(false)
      onFinished()
    }
  }

  const start = async () => {
    if (!(await flush())) return
    latest.current = doc
    if (!whole) {
      const plan = [part(scope)]
      // new lesson words need new steps to go with them
      if (scope === 'concept')
        plan.push({
          id: STEPS_PENDING,
          section: 'concept',
          label: 'Each lesson’s steps: pictures, narration and a question',
          state: 'wait',
        })
      return run(plan)
    }
    const want = (s: DocSection) => mode === 'all' || !hasContent(doc, s)
    const plan: Part[] = (['basics', 'hook', 'concept'] as DocSection[]).filter(want).map(part)
    if (want('concept'))
      plan.push({
        id: STEPS_PENDING,
        section: 'concept',
        label: 'Each lesson’s steps: pictures, narration and a question',
        state: 'wait',
      })
    else plan.push(...stepParts(false))
    plan.push(...LATER.filter(want).map(part))
    if (!plan.length) return
    return run(plan)
  }

  const retry = () => {
    // a lesson-steps placeholder that failed with its lessons is planned again in full
    void run(
      parts.filter((p) => p.state === 'fail').map((p) => ({ ...p, state: 'wait' as const, error: undefined })),
      false,
    )
  }

  // arriving from "Create and draft with AI": start straight away (once)
  const auto = useRef(autoStart)
  useEffect(() => {
    if (!auto.current || !ready) return
    // cleared when it fires, not before: in development React runs this effect twice and cancels the first timer
    const t = setTimeout(() => {
      auto.current = false
      void start()
    }, 0)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready])

  const done = parts.filter((p) => p.state === 'done').length
  const failed = parts.filter((p) => p.state === 'fail')
  const total = parts.length
  const running = phase === 'running'
  const title = whole ? 'Draft the whole module with AI' : `Write “${SECTION_LABEL[scope as DocSection]}” with AI`
  const firstPending = parts.find((p) => p.state === 'done')?.section

  const close = () => {
    if (running) return
    onClose()
  }

  return (
    <Dialog
      title={title}
      wide
      onClose={close}
      actions={
        phase === 'setup' ? (
          <>
            <button className="cx-btn ghost sm" onClick={close}>
              {ready ? 'Cancel' : 'Close'}
            </button>
            {ready ? (
              <button className="cx-btn sm" onClick={() => void start()} disabled={whole && mode === 'empty' && filled.length === WHOLE.length}>
                <Svg d={I.spark} /> {whole ? 'Draft the module' : 'Write it'}
              </button>
            ) : null}
          </>
        ) : running ? (
          <button className="cx-btn ghost sm" onClick={() => ((cancel.current = true), setStopping(true))} disabled={stopping}>
            Stop after the parts being written
          </button>
        ) : (
          <>
            {failed.length ? (
              <button className="cx-btn ghost sm" onClick={retry}>
                <Svg d={I.refresh} /> Try the {failed.length === 1 ? 'failed part' : `${failed.length} failed parts`} again
              </button>
            ) : null}
            <button
              className="cx-btn sm"
              onClick={() => {
                onClose()
                if (firstPending) go(firstPending)
              }}
            >
              {done ? 'Start checking' : 'Close'} {done ? <Svg d={P.arrowR} /> : null}
            </button>
          </>
        )
      }
    >
      {phase === 'setup' ? (
        ready ? (
          <>
            {whole ? (
              <>
                <p>The AI writes a complete first draft from the title and your notes: every part a learner goes through, with pictures, narration and hands-on tasks. {mode === 'empty' && filled.length >= 6 ? 'Filling in a few parts takes a minute or two.' : 'It takes about three to five minutes.'}</p>
                <ul className="sx-ai-what">
                  {WHOLE.map((s) => (
                    <li key={s} className={mode === 'empty' && filled.includes(s) ? 'kept' : ''}>
                      <Svg d={mode === 'empty' && filled.includes(s) ? P.check : I.spark} />
                      <span>
                        <b>{SECTION_LABEL[s]}</b>
                        <small>{mode === 'empty' && filled.includes(s) ? 'Already written: kept as it is' : WHAT[s]}</small>
                      </span>
                    </li>
                  ))}
                </ul>
                {filled.length ? (
                  <div className="sx-ai-mode" role="radiogroup" aria-label="What to draft">
                    <label className={mode === 'empty' ? 'on' : ''}>
                      <input type="radio" name="sx-ai-mode" checked={mode === 'empty'} onChange={() => setMode('empty')} />
                      <span>
                        <b>Fill in the empty parts</b>
                        <small>
                          Keeps the {filled.length} {filled.length === 1 ? 'part' : 'parts'} already written.
                        </small>
                      </span>
                    </label>
                    <label className={mode === 'all' ? 'on' : ''}>
                      <input type="radio" name="sx-ai-mode" checked={mode === 'all'} onChange={() => setMode('all')} />
                      <span>
                        <b>Rewrite everything</b>
                        <small>Replaces what is written now, in every part.</small>
                      </span>
                    </label>
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <p>
                  {WHAT[scope as DocSection]}, written from this module’s title, objectives and what the other parts already say.
                  {scope === 'concept' ? ' Each lesson also gets its click-through steps, with pictures, narration and a question.' : ''}
                </p>
                {hasContent(doc, scope as DocSection) ? (
                  <p className="cx-notice error" role="alert">
                    This replaces what is in “{SECTION_LABEL[scope as DocSection]}” now.
                  </p>
                ) : null}
              </>
            )}
            <div className="ax-field">
              <label htmlFor="sx-ai-notes">
                Notes for the AI <small>{notes.length > 1400 ? `${notes.length}/2000` : 'optional'}</small>
              </label>
              <textarea
                id="sx-ai-notes"
                className="ax-area"
                rows={4}
                maxLength={2000}
                value={notes}
                placeholder="Who it is for, facts and examples to use, your company’s tools, anything to avoid. The draft won’t invent details you don’t give it."
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <p className="sx-note">
              Written by {ai?.model}
              {ai?.local ? ', running on this machine' : ''}. Everything it writes is marked as an unchecked draft: a person reads each part and marks it checked before the module can be published.
            </p>
          </>
        ) : (
          <NotReady ai={ai} />
        )
      ) : (
        <div className="sx-ai-run" aria-live="polite">
          <div className="sx-ai-head">
            <div>
              <b>{running ? (stopping ? 'Finishing the parts being written…' : 'Writing your module…') : failed.length ? `${done} of ${total} parts drafted` : `All ${total} ${total === 1 ? 'part' : 'parts'} drafted`}</b>
              <small>
                {running
                  ? `${mmss(now - started)} so far. Keep this page open; each part is saved as soon as it is written.`
                  : `Took ${mmss(ended - started)}. ${done ? 'Each drafted part is marked “AI draft, not checked yet”: read it, fix anything wrong, and mark it checked.' : ''}`}
              </small>
            </div>
            <span className="sx-ai-count">
              {done}/{total}
            </span>
          </div>
          <div className="sx-ai-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Parts drafted">
            <motion.i animate={{ width: `${total ? (done / total) * 100 : 0}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
          </div>
          <ol className="sx-ai-parts">
            <AnimatePresence initial={false} mode="popLayout">
              {parts.map((p) => (
                <motion.li key={p.id} className={p.state} layout variants={pop} initial="hidden" animate="show" exit="hidden">
                  <span className="sx-ai-dot" aria-hidden="true">
                    {p.state === 'done' ? <Svg d={P.check} /> : p.state === 'fail' ? <Svg d={I.warn} /> : p.state === 'run' ? <i className="sx-spin" /> : null}
                  </span>
                  <span>
                    <b>{p.label}</b>
                    <small>{p.state === 'fail' ? p.error : p.state === 'run' ? 'Writing…' : p.state === 'done' ? 'Drafted and saved' : p.lesson !== undefined ? 'Pictures, narration and a question' : WHAT[p.section]}</small>
                  </span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </div>
      )}
    </Dialog>
  )
}

/** AI is off, or on without credentials: say what whoever runs the server does to switch it on. */
function NotReady({ ai }: { ai: AiInfo | null | undefined }) {
  if (ai?.enabled && ai.provider === 'claude')
    return (
      <div className="sx-ai-setup">
        <p>
          <b>Claude is switched on, but this server doesn’t have a key for it yet.</b> Once it has one, this button writes a full first draft of the module for you to check.
        </p>
        <ol>
          <li>
            Open the file <code>.env.local</code> in the app’s folder.
          </li>
          <li>
            Find the line <code># ANTHROPIC_API_KEY=your-key-here</code>, remove the <code>#</code>, and put your Claude API key after the <code>=</code>.
          </li>
          <li>Restart the app.</li>
        </ol>
        <p className="sx-note">Keys come from the Claude Console (platform.claude.com, under Settings, then API keys). Keep the key in that file only: never paste it into a chat or a document.</p>
      </div>
    )
  return (
    <div className="sx-ai-setup">
      <p>
        <b>AI drafting isn’t switched on for this server yet.</b> Whoever runs it sets <code>AI_PROVIDER</code> and the model’s credentials in the server environment; after a restart this button writes a full first draft for you to check.
      </p>
    </div>
  )
}
