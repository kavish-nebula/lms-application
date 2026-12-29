'use client'

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { Badge, Dialog, Toasts, oops, toast } from '@/components/shell/ui'
import { I, P, SPRING, Svg, pop } from '@/components/module/kit'
import { HttpError, ago } from '@/lib/library/http'
import { checkModule } from '@knowlab/shared/rules'
import { loadSession, sapi, useStudio } from '@/lib/library/studio'
import { SAVE_TEXT, useDraft } from '@/lib/library/use-draft'
import { SECTION_LABEL, type DocSection, type HistoryEntry, type Issue, type ModuleDoc, type ModuleRecord } from '@knowlab/shared/types'
import { toggleTheme } from '@/lib/theme'
import { StatusBadge } from './ModuleList'
import { SECTION_GUIDE, SECTION_ICON, SectionForm, hasContent, type OtherModule } from './sections'
import { AiDraftDialog, type DraftScope } from './AiDraft'

/* ───────── Studio · Module editor (/studio/modules/[id]) ─────────
   Sidebar: the nine parts of the module, each showing what is still missing.
   Main: the form for the open part. Changes save by themselves; the publish
   checks run as you type. A module goes draft → in review → published, and a
   published version is frozen: editing it starts a new draft while learners
   keep the live one. */

interface Payload {
  module: ModuleRecord
  issues: Issue[]
  others: OtherModule[]
}

type Panel = 'checks' | 'comments' | 'history'
type Ask = null | 'submit' | 'changes' | 'publish' | 'archive' | 'delete'

const STAGE_OF: Record<DocSection, string> = {
  basics: 'capstone',
  hook: 'hook',
  concept: 'concept',
  worked: 'worked',
  practice: 'practice',
  scenario: 'scenario',
  quiz: 'quiz',
  precheck: 'final',
  cheatSheet: 'capstone',
  overview: 'hook',
}

/* The sidebar order: what every module needs first, then the optional extras.
   (Learners still meet the scenario lab between practice and the quiz.) */
const ESSENTIALS: DocSection[] = ['basics', 'hook', 'concept', 'worked', 'practice', 'quiz']
const EXTRAS: DocSection[] = ['scenario', 'precheck', 'cheatSheet', 'overview']
const NAV: DocSection[] = [...ESSENTIALS, ...EXTRAS]
const NOTES_KEY = (id: string) => `nkl-ai-notes:${id}`

const HISTORY_TEXT: Record<HistoryEntry['action'], string> = {
  created: 'Created the module',
  edited: 'Edited the draft',
  submitted: 'Sent it for review',
  changes_requested: 'Asked for changes',
  approved: 'Approved it',
  published: 'Published',
  archived: 'Archived it',
  restored: 'Restored it',
  ai_draft: 'Drafted with AI',
}

export default function ModuleEditor({ id }: { id: string }) {
  const router = useRouter()
  const params = useSearchParams()
  const { session } = useStudio()
  const [status, setStatus] = useState<'loading' | 'ready' | 'error' | 'missing'>('loading')
  const [loadError, setLoadError] = useState('')
  const [others, setOthers] = useState<OtherModule[]>([])
  const [section, setSection] = useState<DocSection>('basics')
  const [panel, setPanel] = useState<Panel | null>(null)
  const [ask, setAsk] = useState<Ask>(null)
  const [menu, setMenu] = useState(false)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const [drawer, setDrawer] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [aiScope, setAiScope] = useState<DraftScope | null>(null)
  const [aiStart, setAiStart] = useState<{ notes: string; auto: boolean }>({
    notes: '',
    auto: false,
  })
  const [drafting, setDrafting] = useState(false)
  const [welcome, setWelcome] = useState(true)
  const mainRef = useRef<HTMLDivElement>(null)
  const headRef = useRef<HTMLHeadingElement>(null)

  const { rec, doc, save, saveError, adopt, edit, flush, stop } = useDraft<ModuleDoc, ModuleRecord, Payload>(
    `/api/studio/modules/${id}`,
    (p) => p.module,
    (p) => setOthers(p.others),
  )

  const [tick, setTick] = useState(0)
  const load = () => {
    setStatus('loading')
    setTick((n) => n + 1)
  }

  useEffect(() => {
    document.body.dataset.step = 'course'
    void loadSession()
    return () => {
      delete document.body.dataset.step
    }
  }, [])

  useEffect(() => {
    let current = true
    sapi<Payload>(`/api/studio/modules/${id}`).then(
      (r) => {
        if (!current) return
        adopt(r.module)
        setOthers(r.others)
        setStatus('ready')
      },
      (e: Error) => {
        if (!current || (e instanceof HttpError && e.status === 401)) return
        setLoadError(e.message)
        setStatus(e instanceof HttpError && e.status === 404 ? 'missing' : 'error')
      },
    )
    return () => {
      current = false
    }
  }, [id, adopt, tick])

  useEffect(() => {
    if (status !== 'ready') return
    mainRef.current?.scrollTo({ top: 0 })
    headRef.current?.focus({ preventScroll: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section])

  useEffect(() => {
    if (!menu && !drawer && !panel) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenu(false)
      setDrawer(false)
      setPanel(null)
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [menu, drawer, panel])

  const issues = useMemo(() => (doc ? checkModule(doc) : []), [doc])
  const errors = issues.filter((i) => i.level === 'error')
  const openComments = rec?.comments.filter((c) => !c.resolved) ?? []
  const locked = rec?.status === 'in_review' || rec?.status === 'archived'
  // also while an action runs: what comes back replaces the page, so anything typed meanwhile would be lost
  const frozen = locked || save === 'conflict' || drafting || busy

  /** Run a review-flow action. Anything typed is saved first. */
  const act = async (body: Record<string, unknown>, done?: string): Promise<boolean> => {
    if (!(await flush())) {
      toast('Your last changes are not saved yet, so that could not be done.', 'error')
      return false
    }
    setBusy(true)
    try {
      const r = await sapi<{ module: ModuleRecord }>(`/api/studio/modules/${id}/action`, { method: 'POST', body })
      adopt(r.module)
      if (done) toast(done)
      void loadSession()
      return true
    } catch (e) {
      oops(e)
      return false
    } finally {
      setBusy(false)
    }
  }

  const close = () => {
    if (busy) return
    setAsk(null)
    setNote('')
  }
  const confirmed = async (body: Record<string, unknown>, done: string) => {
    if (await act(body, done)) {
      setAsk(null)
      setNote('')
    }
  }

  /** Drafted parts arrive out of order when several are written at once: only a newer record replaces what is shown. */
  const seen = useRef('')
  const takeRecord = (r: ModuleRecord) => {
    if (r.updatedAt < seen.current) return
    seen.current = r.updatedAt
    adopt(r)
  }
  const reload = () =>
    void sapi<Payload>(`/api/studio/modules/${id}`).then(
      (r) => {
        seen.current = r.module.updatedAt
        adopt(r.module)
        setOthers(r.others)
      },
      () => {},
    )
  const openAi = (scope: DraftScope) => {
    setAiStart({ notes: '', auto: false })
    setAiScope(scope)
  }

  // arriving from "Create and draft with AI": open the drafting dialog and start straight away
  const wantsAi = params.get('ai') === '1'
  useEffect(() => {
    if (!wantsAi || status !== 'ready') return
    const notes = sessionStorage.getItem(NOTES_KEY(id)) ?? ''
    sessionStorage.removeItem(NOTES_KEY(id))
    router.replace(`/studio/modules/${id}`, { scroll: false })
    const t = setTimeout(() => {
      setAiStart({ notes, auto: true })
      setAiScope('all')
    }, 0)
    return () => clearTimeout(t)
  }, [wantsAi, status, id, router])

  const duplicate = async () => {
    setMenu(false)
    if (!(await flush())) return
    try {
      const r = await sapi<{ id: string }>(`/api/studio/modules/${id}/action`, {
        method: 'POST',
        body: { type: 'duplicate' },
      })
      toast('Copied. You’re now editing the copy.')
      router.push(`/studio/modules/${r.id}`)
    } catch (e) {
      oops(e)
    }
  }

  const remove = async () => {
    setBusy(true)
    try {
      stop() // no more saves: the record is going away
      await sapi(`/api/studio/modules/${id}`, { method: 'DELETE' })
      router.push('/studio')
    } catch (e) {
      stop(false)
      oops(e)
      setBusy(false)
    }
  }

  const preview = async () => {
    if (await flush()) router.push(`/studio/modules/${id}/preview`)
    else toast('Your last changes are not saved yet. Try again in a moment.', 'error')
  }

  const go = (s: DocSection) => {
    setDrawer(false)
    setPanel(null)
    setSection(s)
  }

  const i = NAV.indexOf(section)
  const prev = NAV[i - 1]
  const next = NAV[i + 1]
  const here = issues.filter((x) => x.section === section)
  const aiHere = !!rec?.aiPending.includes(section)
  const inUse = doc ? NAV.filter((s) => s !== 'scenario' || doc.scenario.enabled) : NAV
  const doneCount = doc ? inUse.filter((s) => hasContent(doc, s) && !issues.some((x) => x.section === s && x.level === 'error')).length : 0
  const unfilled = doc ? NAV.filter((s) => !hasContent(doc, s)).length : 0
  const empty = !!doc && !(['hook', 'concept', 'worked', 'practice', 'quiz'] as DocSection[]).some((s) => hasContent(doc, s))
  const title = doc?.title.trim() || 'Untitled module'
  const ai = session?.ai

  return (
    <MotionConfig reducedMotion="user">
      <div data-stage={STAGE_OF[section]} className={`cx mx sx ${collapsed ? 'collapsed' : ''} ${drawer ? 'side-open' : ''}`}>
        <a href="#cx-stage" className="cx-skip">
          Skip to the form
        </a>

        <aside className="cx-side" aria-label="Module sections">
          <div className="cx-side-top">
            <Link href="/studio" className="cx-home" aria-label="Back to all modules">
              <Svg d={P.back} />
              <span className="logo" aria-hidden="true" />
              <span>Modules</span>
            </Link>
            <button className="cx-icon cx-only-m" aria-label="Close the section menu" onClick={() => setDrawer(false)}>
              <Svg d={P.close} />
            </button>
          </div>

          {rec && doc ? (
            <>
              <div className="cx-course sx-card">
                <div>
                  <span className="cx-kicker">Module</span>
                  <h1>{title}</h1>
                  <StatusBadge m={rec} />
                </div>
              </div>
              <div className="sx-progress" aria-label={`${doneCount} of ${inUse.length} parts done`}>
                <span>
                  <b>{doneCount}</b> of {inUse.length} parts done
                </span>
                <i aria-hidden="true">
                  <motion.i animate={{ width: `${(doneCount / inUse.length) * 100}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
                </i>
              </div>
              {!frozen ? (
                <button className="sx-aicta" onClick={() => openAi('all')}>
                  <Svg d={I.spark} />
                  <span>
                    <b>Draft with AI</b>
                    <small>{empty ? 'Write the whole module for you to check' : unfilled ? `Fill in the ${unfilled} empty ${unfilled === 1 ? 'part' : 'parts'}` : 'Rewrite the module, or one part of it'}</small>
                  </span>
                </button>
              ) : null}
              <nav className="cx-outline" aria-label="Sections">
                {(
                  [
                    ['The essentials', ESSENTIALS],
                    ['Optional extras', EXTRAS],
                  ] as const
                ).map(([group, list]) => (
                  <div key={group} className="sx-group">
                    <span className="sx-group-h">{group}</span>
                    <ol className="cx-stages mx-stages">
                      {list.map((s) => {
                        const on = s === section
                        const errs = issues.filter((x) => x.section === s && x.level === 'error').length
                        const warns = issues.filter((x) => x.section === s && x.level === 'warning').length
                        const off = s === 'scenario' && !doc.scenario.enabled
                        const unused = !off && !errs && !hasContent(doc, s)
                        const notes = openComments.filter((c) => c.section === s).length
                        return (
                          <li key={s}>
                            <button onClick={() => go(s)} className={on ? 'on' : ''} aria-current={on ? 'step' : undefined}>
                              {on ? <motion.span layoutId="sx-side-active" className="cx-side-active" transition={SPRING} /> : null}
                              <span className="cx-sico">
                                <Svg d={SECTION_ICON[s]} />
                              </span>
                              <span className="cx-sl">{SECTION_LABEL[s]}</span>
                              <span className="sx-marks">
                                {rec.aiPending.includes(s) ? (
                                  <span className="sx-mark ai" title="AI draft, not checked yet">
                                    <Svg d={I.spark} />
                                  </span>
                                ) : null}
                                {notes ? (
                                  <span className="sx-mark note" title={`${notes} open ${notes === 1 ? 'comment' : 'comments'}`}>
                                    {notes}
                                  </span>
                                ) : null}
                                {off || unused ? (
                                  <span className="sx-mark off">{off ? 'off' : 'empty'}</span>
                                ) : errs ? (
                                  <span className="sx-mark bad" title={`${errs} to fix`}>
                                    {errs}
                                    <span className="sr-only"> to fix</span>
                                  </span>
                                ) : warns ? (
                                  <span className="sx-mark warn" title={`${warns} ${warns === 1 ? 'suggestion' : 'suggestions'}`} />
                                ) : (
                                  <span className="cx-sdone">
                                    <Svg d={P.check} />
                                    <span className="sr-only">complete</span>
                                  </span>
                                )}
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ol>
                  </div>
                ))}
                <button className={`sx-ready ${errors.length ? '' : 'ok'}`} onClick={() => setPanel('checks')}>
                  <Svg d={errors.length ? I.warn : P.check} />
                  <span>
                    <b>{errors.length ? `${errors.length} to fix before review` : 'Ready for review'}</b>
                    <small>See the publish checks</small>
                  </span>
                </button>
              </nav>
            </>
          ) : (
            <div className="cx-side-skel" aria-hidden="true">
              {Array.from({ length: 6 }, (_, k) => (
                <span key={k} />
              ))}
            </div>
          )}
        </aside>

        <AnimatePresence>{drawer ? <motion.div className="cx-scrim" onClick={() => setDrawer(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} /> : null}</AnimatePresence>

        <div className="cx-main" ref={mainRef}>
          <header className="cx-top">
            <button className="cx-icon cx-only-m" aria-label="Open the section menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
              <Svg d={P.menu} />
            </button>
            <button className="cx-icon cx-only-d" aria-label={collapsed ? 'Show the sections' : 'Hide the sections'} aria-pressed={collapsed} onClick={() => setCollapsed((c) => !c)}>
              <Svg d={P.sidebar} />
            </button>
            <nav className="cx-crumbs" aria-label="You are here">
              <span>Modules</span>
              <Svg d={P.chevron} />
              <b>{rec ? title : 'Loading…'}</b>
            </nav>
            {rec && doc ? (
              <div className="cx-top-r">
                <span className={`sx-save ${save}`} role="status" title={save === 'error' || save === 'conflict' ? saveError : undefined}>
                  <i aria-hidden="true" />
                  <span>{locked ? 'Locked' : SAVE_TEXT[save]}</span>
                </span>
                <button className="cx-icon sx-count" aria-label={`Comments, ${openComments.length} open`} title="Comments" onClick={() => setPanel('comments')}>
                  <Svg d={I.comment} />
                  {openComments.length ? <b>{openComments.length}</b> : null}
                </button>
                <button className="cx-btn ghost sm" onClick={() => void preview()}>
                  <Svg d={I.eye} /> <span className="sx-hide-m">Preview</span>
                </button>
                {rec.status === 'draft' ? (
                  <button className="cx-btn sm" disabled={busy} onClick={() => (errors.length ? setPanel('checks') : setAsk('submit'))}>
                    <span className="sx-hide-m">Send for review</span> <Svg d={I.send} />
                  </button>
                ) : null}
                {rec.status === 'in_review' ? (
                  <>
                    <button className="cx-btn ghost sm" disabled={busy} onClick={() => setAsk('changes')}>
                      <span className="sx-hide-m">Ask for changes</span>
                      <Svg d={I.pencil} />
                    </button>
                    <button className="cx-btn sm" disabled={busy} onClick={() => (errors.length || rec.aiPending.length || openComments.length ? setPanel('checks') : setAsk('publish'))}>
                      Publish <Svg d={P.check} />
                    </button>
                  </>
                ) : null}
                {rec.status === 'archived' ? (
                  <button className="cx-btn sm" disabled={busy} onClick={() => void act({ type: 'restore' }, 'Restored.')}>
                    Restore
                  </button>
                ) : null}
                <div className="mx-pop-wrap">
                  <button className="cx-icon" aria-label="More actions" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((x) => !x)}>
                    <Svg d={I.more} />
                  </button>
                  <AnimatePresence>
                    {menu ? (
                      <motion.div className="mx-pop sx-menu" role="menu" variants={pop} initial="hidden" animate="show" exit="hidden">
                        <button role="menuitem" className="cx-link" onClick={() => (setMenu(false), setPanel('history'))}>
                          <Svg d={I.clock} /> History
                        </button>
                        <button role="menuitem" className="cx-link" onClick={() => (setMenu(false), setPanel('checks'))}>
                          <Svg d={P.check} /> Publish checks
                        </button>
                        <Link role="menuitem" className="cx-link" href={`/studio/modules/${rec.id}/editions`}>
                          <Svg d={I.users} /> Versions by field
                        </Link>
                        {rec.live ? (
                          <Link role="menuitem" className="cx-link" href={`/module/${rec.id}`} target="_blank">
                            <Svg d={I.external} /> Open the live version
                          </Link>
                        ) : null}
                        <button role="menuitem" className="cx-link" onClick={() => void duplicate()}>
                          <Svg d={I.copy} /> Make a copy
                        </button>
                        <button role="menuitem" className="cx-link" onClick={toggleTheme}>
                          <Svg d={P.moon} /> Light or dark
                        </button>
                        {rec.status !== 'archived' ? (
                          <button role="menuitem" className="cx-link danger" onClick={() => (setMenu(false), setAsk('archive'))}>
                            <Svg d={I.archive} /> Archive
                          </button>
                        ) : null}
                        {!rec.live ? (
                          <button role="menuitem" className="cx-link danger" onClick={() => (setMenu(false), setAsk('delete'))}>
                            <Svg d={I.trash} /> Delete
                          </button>
                        ) : null}
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              </div>
            ) : null}
          </header>

          {status === 'loading' ? (
            <div className="cx-content cx-loading" aria-busy="true" aria-label="Loading the module">
              <span className="cx-sk w30" />
              <span className="cx-sk h40 w70" />
              <span className="cx-sk h240" />
            </div>
          ) : null}
          {status === 'error' ? (
            <div className="cx-error" role="alert">
              <h2>The module didn’t load</h2>
              <p>{loadError}</p>
              <button className="cx-btn" onClick={load}>
                Try again
              </button>
            </div>
          ) : null}
          {status === 'missing' ? (
            <div className="cx-error">
              <span className="mx-bigico">
                <Svg d={I.search} />
              </span>
              <h2>We can’t find that module</h2>
              <p>It may have been deleted.</p>
              <Link href="/studio" className="cx-btn">
                Back to all modules
              </Link>
            </div>
          ) : null}

          {status === 'ready' && rec && doc ? (
            <>
              <div className="cx-content">
                {save === 'conflict' ? (
                  <div className="mx-banner sx-bad" role="alert">
                    <Svg d={I.warn} />
                    <p>
                      <b>This module changed somewhere else.</b> {saveError} Anything you typed since your last save is not stored.
                    </p>
                    <button className="cx-btn sm" onClick={load}>
                      Load the latest
                    </button>
                  </div>
                ) : null}
                {rec.status === 'in_review' ? (
                  <div className="mx-banner sx-info" role="status">
                    <Svg d={I.lock} />
                    <p>
                      <b>In review, so it’s locked.</b> A reviewer reads it, comments, then publishes it or asks for changes. Asking for changes unlocks it.
                    </p>
                    <span />
                  </div>
                ) : null}
                {rec.status === 'archived' ? (
                  <div className="mx-banner" role="status">
                    <Svg d={I.archive} />
                    <p>
                      <b>Archived.</b> Learners can’t open it and it isn’t placed on new paths. Restore it to edit or publish again.
                    </p>
                    <span />
                  </div>
                ) : null}
                {rec.status === 'draft' && rec.live ? (
                  <div className="mx-banner sx-info" role="status">
                    <Svg d={I.info} />
                    <p>
                      <b>You’re editing a new draft.</b> Learners keep version {rec.live} until this draft is reviewed and published.
                    </p>
                    <span />
                  </div>
                ) : null}

                <section id="cx-stage" className="cx-stage" aria-labelledby="cx-stage-h">
                  <div className={`cx-shead s-${STAGE_OF[section]}`}>
                    <span className="cx-stile">
                      <Svg d={SECTION_ICON[section]} />
                    </span>
                    <div>
                      <span className="cx-kicker">
                        {EXTRAS.includes(section) ? 'Optional · ' : ''}Part {i + 1} of {NAV.length}
                      </span>
                      <h2 id="cx-stage-h" ref={headRef} tabIndex={-1}>
                        {SECTION_LABEL[section]}
                      </h2>
                      <p>{SECTION_GUIDE[section]}</p>
                    </div>
                    {!frozen ? (
                      <button className="cx-btn ghost sm sx-ai" onClick={() => openAi(section)}>
                        <Svg d={I.spark} /> Write with AI
                      </button>
                    ) : null}
                  </div>

                  <AnimatePresence initial={false}>
                    {aiHere ? (
                      <motion.div key="ai" className="mx-banner sx-aibar" role="status" variants={pop} initial="hidden" animate="show" exit="hidden">
                        <Svg d={I.spark} />
                        <p>
                          <b>AI draft, not checked yet.</b> Read every line and fix what is wrong or made up. The module can’t be published until a person marks this part as checked.
                        </p>
                        <button className="cx-btn sm" disabled={busy} onClick={() => void act({ type: 'ai-checked', section }, 'Marked as checked.')}>
                          I’ve checked it
                        </button>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>

                  {section === 'basics' && empty && welcome && !frozen ? (
                    <div className="sx-welcome">
                      <span className="sx-welcome-ico">
                        <Svg d={I.spark} />
                      </span>
                      <div>
                        <b>Start from a full draft</b>
                        <p>
                          Give Claude the title and a few notes, and it writes every part: the hook, short lessons with pictures and narration, a worked example, hands-on practice and the quiz. You then read it, fix what needs fixing, and send it for
                          review.
                        </p>
                        <div className="sx-welcome-act">
                          <button className="cx-btn sm" onClick={() => openAi('all')}>
                            <Svg d={I.spark} /> Draft the whole module
                          </button>
                          <button className="cx-btn ghost sm" onClick={() => setWelcome(false)}>
                            I’ll write it myself
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {here.length ? (
                    <details className="sx-todo" open={here.length <= 3}>
                      <summary>
                        <Svg d={P.chevron} />
                        <b>To finish this part</b>
                        {here.some((x) => x.level === 'error') ? <span className="sx-mark bad">{here.filter((x) => x.level === 'error').length}</span> : null}
                        {here.some((x) => x.level === 'warning') ? <small>{here.filter((x) => x.level === 'warning').length} optional</small> : null}
                      </summary>
                      <ul>
                        {here.map((x, k) => (
                          <li key={k} className={x.level}>
                            <Svg d={x.level === 'error' ? I.warn : I.info} />
                            <span>{x.text}</span>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : null}

                  <fieldset className="sx-form" disabled={frozen} key={section}>
                    <legend className="sr-only">{SECTION_LABEL[section]}</legend>
                    <SectionForm section={section} doc={doc} edit={edit} others={others} />
                  </fieldset>
                </section>
              </div>

              <footer className="cx-foot">
                <div className="cx-foot-in">
                  {prev ? (
                    <button className="cx-btn ghost" onClick={() => go(prev)}>
                      <Svg d={P.arrowL} />
                      <span>
                        <small>Previous</small>
                        {SECTION_LABEL[prev]}
                      </span>
                    </button>
                  ) : (
                    <span />
                  )}
                  {next ? (
                    <button className="cx-btn next" onClick={() => go(next)}>
                      <span>
                        <small>Next</small>
                        {SECTION_LABEL[next]}
                      </span>
                      <Svg d={P.arrowR} />
                    </button>
                  ) : (
                    <button className="cx-btn next" onClick={() => void preview()}>
                      <span>
                        <small>See it as a learner</small>
                        Preview the module
                      </span>
                      <Svg d={P.arrowR} />
                    </button>
                  )}
                </div>
              </footer>
            </>
          ) : null}
        </div>

        <AnimatePresence>{panel && rec ? <SidePanel tab={panel} setTab={setPanel} rec={rec} issues={issues} section={section} busy={busy} go={go} close={() => setPanel(null)} act={act} /> : null}</AnimatePresence>

        <AnimatePresence>
          {ask === 'submit' ? (
            <Dialog
              title="Send for review?"
              onClose={close}
              actions={
                <>
                  <button className="cx-btn ghost sm" onClick={close} disabled={busy}>
                    Cancel
                  </button>
                  <button className="cx-btn sm" disabled={busy} onClick={() => void confirmed({ type: 'submit', note }, 'Sent for review.')}>
                    {busy ? 'Sending…' : 'Send for review'}
                  </button>
                </>
              }
            >
              <p>A subject-matter expert checks the module before learners see it. It’s locked while it is in review.</p>
              <NoteField label="Note for the reviewer (optional)" value={note} onChange={setNote} placeholder="Anything they should look at closely" />
            </Dialog>
          ) : null}
          {ask === 'changes' ? (
            <Dialog
              title="Ask for changes?"
              onClose={close}
              actions={
                <>
                  <button className="cx-btn ghost sm" onClick={close} disabled={busy}>
                    Cancel
                  </button>
                  <button className="cx-btn sm" disabled={busy} onClick={() => void confirmed({ type: 'request-changes', note }, 'Returned to draft.')}>
                    {busy ? 'Sending…' : 'Return to draft'}
                  </button>
                </>
              }
            >
              <p>The module goes back to draft so the author can edit it. Leave comments on the parts that need work so they know what to change.</p>
              <NoteField label="Summary for the author (optional)" value={note} onChange={setNote} placeholder="What needs to change before this can be published" />
            </Dialog>
          ) : null}
          {ask === 'publish' ? (
            <Dialog
              title={`Publish version ${rec ? rec.live + 1 : 1}?`}
              onClose={close}
              actions={
                <>
                  <button className="cx-btn ghost sm" onClick={close} disabled={busy}>
                    Cancel
                  </button>
                  <button className="cx-btn sm" disabled={busy} onClick={() => void confirmed({ type: 'publish', base: rec?.updatedAt }, 'Published. Learners can see it now.')}>
                    {busy ? 'Publishing…' : 'Publish'}
                  </button>
                </>
              }
            >
              <p>Learners see it straight away, and this version is frozen: later edits start a new draft.</p>
              {rec?.live ? <p>Anyone part-way through version {rec.live} moves to the new version and starts this module again. Learners who already finished it keep their result.</p> : null}
            </Dialog>
          ) : null}
          {ask === 'archive' ? (
            <Dialog
              title="Archive this module?"
              onClose={close}
              actions={
                <>
                  <button className="cx-btn ghost sm" onClick={close} disabled={busy}>
                    Cancel
                  </button>
                  <button className="cx-btn sm" disabled={busy} onClick={() => void confirmed({ type: 'archive' }, 'Archived.')}>
                    Archive
                  </button>
                </>
              }
            >
              <p>Learners can no longer open it and it won’t be placed on new paths. Nothing is deleted, and you can restore it at any time.</p>
            </Dialog>
          ) : null}
          {ask === 'delete' ? (
            <Dialog
              title="Delete this draft?"
              onClose={close}
              actions={
                <>
                  <button className="cx-btn ghost sm" onClick={close} disabled={busy}>
                    Cancel
                  </button>
                  <button className="cx-btn sm sx-danger" disabled={busy} onClick={() => void remove()}>
                    {busy ? 'Deleting…' : 'Delete for good'}
                  </button>
                </>
              }
            >
              <p>“{title}” was never published, so it can be deleted completely. This can’t be undone.</p>
            </Dialog>
          ) : null}
        </AnimatePresence>
        <AnimatePresence>
          {aiScope && doc ? (
            <AiDraftDialog
              key={`${aiScope}`}
              id={id}
              scope={aiScope}
              doc={doc}
              ai={ai}
              initialNotes={aiStart.notes}
              autoStart={aiStart.auto}
              flush={flush}
              onRecord={takeRecord}
              onRunning={setDrafting}
              onFinished={reload}
              onClose={() => setAiScope(null)}
              go={go}
            />
          ) : null}
        </AnimatePresence>
        <Toasts />
      </div>
    </MotionConfig>
  )
}

function NoteField({ label, value, onChange, placeholder, max = 500, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; max?: number; rows?: number }) {
  return (
    <div className="ax-field">
      <label htmlFor="sx-note">
        {label} <small>{value.length > max * 0.7 ? `${value.length}/${max}` : ''}</small>
      </label>
      <textarea id="sx-note" className="ax-area" rows={rows} maxLength={max} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

/* ───────── Checks, comments and history, in one slide-over ───────── */

function SidePanel({
  tab,
  setTab,
  rec,
  issues,
  section,
  busy,
  go,
  close,
  act,
}: {
  tab: Panel
  setTab: (t: Panel) => void
  rec: ModuleRecord
  issues: Issue[]
  section: DocSection
  busy: boolean
  go: (s: DocSection) => void
  close: () => void
  act: (body: Record<string, unknown>, done?: string) => Promise<boolean>
}) {
  const [text, setText] = useState('')
  const errors = issues.filter((x) => x.level === 'error')
  const warnings = issues.filter((x) => x.level === 'warning')
  const open = rec.comments.filter((c) => !c.resolved)
  const comments = [...open.slice().reverse(), ...rec.comments.filter((c) => c.resolved).reverse()]
  const gates: [boolean, string, string][] = [
    [!errors.length, 'Nothing missing', errors.length ? `${errors.length} ${errors.length === 1 ? 'thing' : 'things'} to fix` : 'Every required part is written'],
    [!rec.aiPending.length, 'AI drafts checked by a person', rec.aiPending.length ? `Still to check: ${rec.aiPending.map((s) => SECTION_LABEL[s]).join(', ')}` : 'No unchecked AI text'],
    [!open.length, 'Review comments resolved', open.length ? `${open.length} open` : 'No open comments'],
    [rec.status === 'in_review' || rec.status === 'published', 'Reviewed by a second person', rec.status === 'draft' ? 'Send it for review first' : rec.status === 'archived' ? 'Archived' : 'In review or published'],
  ]
  return (
    <>
      <motion.div className="mx-scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.aside
        className="mx-sheet sx-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Review panel"
        initial={{ x: 40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 40, opacity: 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      >
        <header>
          <div className="ax-tabs" role="tablist" aria-label="Review panel">
            {(
              [
                ['checks', 'Checks', errors.length],
                ['comments', 'Comments', open.length],
                ['history', 'History', 0],
              ] as [Panel, string, number][]
            ).map(([t, label, n]) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
                {label} {n ? <small>{n}</small> : null}
              </button>
            ))}
          </div>
          <button className="cx-icon" aria-label="Close the panel" onClick={close} autoFocus>
            <Svg d={P.close} />
          </button>
        </header>

        <div className="sx-panel-b">
          {tab === 'checks' ? (
            <>
              <div>
                <span className="cx-kicker">Before it can be published</span>
                <ul className="sx-gates">
                  {gates.map(([ok, label, detail]) => (
                    <li key={label} className={ok ? 'ok' : ''}>
                      <span>
                        <Svg d={ok ? P.check : P.close} />
                      </span>
                      <div>
                        <b>{label}</b>
                        <small>{detail}</small>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              {(
                [
                  ['To fix', errors, 'error'],
                  ['Suggestions', warnings, 'warning'],
                ] as [string, Issue[], string][]
              ).map(([label, list, level]) =>
                list.length ? (
                  <div key={label}>
                    <span className="cx-kicker">
                      {label} · {list.length}
                    </span>
                    <ul className="sx-issues">
                      {list.map((x, k) => (
                        <li key={k} className={level}>
                          <Svg d={level === 'error' ? I.warn : I.info} />
                          <span>
                            <button className="sx-jump" onClick={() => go(x.section)}>
                              {SECTION_LABEL[x.section]}
                            </button>
                            {x.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null,
              )}
              {!issues.length ? <p className="sx-none">Every check passes.</p> : null}
            </>
          ) : null}

          {tab === 'comments' ? (
            <>
              <form
                className="ax-field"
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (await act({ type: 'comment', section, text })) setText('')
                }}
              >
                <label htmlFor="sx-comment">
                  Comment on “{SECTION_LABEL[section]}” <small>{text.length > 700 ? `${text.length}/1000` : ''}</small>
                </label>
                <textarea id="sx-comment" className="ax-area" rows={3} maxLength={1000} value={text} placeholder="What should change, and why" onChange={(e) => setText(e.target.value)} />
                <button className="cx-btn sm" disabled={busy || !text.trim()}>
                  Add comment
                </button>
              </form>
              {comments.length ? (
                <ul className="sx-comments">
                  {comments.map((c) => (
                    <li key={c.id} className={c.resolved ? 'done' : ''}>
                      <div>
                        <b>{c.by}</b>
                        <small>{ago(c.at)}</small>
                        <button className="sx-jump" onClick={() => go(c.section)}>
                          {SECTION_LABEL[c.section]}
                        </button>
                      </div>
                      <p>{c.text}</p>
                      <button
                        className="cx-link"
                        disabled={busy}
                        onClick={() =>
                          void act({
                            type: 'resolve',
                            commentId: c.id,
                            resolved: !c.resolved,
                          })
                        }
                      >
                        <Svg d={c.resolved ? I.refresh : P.check} /> {c.resolved ? 'Reopen' : 'Resolve'}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="sx-none">No comments yet. Reviewers leave them here, tied to a part of the module.</p>
              )}
            </>
          ) : null}

          {tab === 'history' ? (
            <ol className="sx-history">
              {[...rec.history].reverse().map((h, k) => (
                <li key={k}>
                  <span />
                  <div>
                    <b>{HISTORY_TEXT[h.action]}</b>
                    {h.note ? <p>{h.note}</p> : null}
                    <small>
                      {h.by} · {ago(h.at)}
                    </small>
                  </div>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
        {tab === 'checks' ? (
          <footer>
            <Badge kind={rec.live ? 'ok' : ''}>{rec.live ? `Version ${rec.live} is live` : 'Never published'}</Badge>
          </footer>
        ) : null}
      </motion.aside>
    </>
  )
}
