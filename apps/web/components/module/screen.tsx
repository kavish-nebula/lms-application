'use client'

import { createContext, Fragment, useContext, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { boxesOf, buttonText, callsOf, cells, isRow, linesOf, paneLines, pressed, turnOf, type PaneDoc, type SceneUi, type ToneLine } from '@knowlab/shared/screen'
import type { IconName } from '@knowlab/shared/figure'
import type { PromptPart, SceneDoc } from '@knowlab/shared/types'
import { FigIcon } from './icons'
import { I, P, SPRING, Svg } from './kit'

/* ───────── Tool screens ─────────
   Simplified drawings of the tools the modules teach: Antigravity, a Claude Code
   terminal, the MCP Inspector, an agent's run and an AI chat. A worked scene is
   acted out inside one, and a practice task shows a panel of one as "what you
   should see". They are drawn from plain lines (lib/library/screen.ts) and are
   hidden from screen readers, which get the same thing in words. */

export const EASE = [0.22, 1, 0.36, 1] as const

/** The acts of a scene, in order. */
export const TITLE = 0
export const BUILD = 1
export const SENT = 2
export const THINKING = 3
export const REPLY = 4
export const MARKS = 5

const TYPE_MS = 45
const PART_MS = 650
const LINE_MS = 260
const PANE_MS = 110

/* ───────── The prompt ───────── */

/** One piece of a prompt: its label in its own colour, then its words. */
export const Piece = ({ part, tone }: { part: PromptPart; tone: number }) => (
  <span className="sc-piece" data-tone={tone % 6}>
    {part.label ? <b>{part.label}</b> : null}
    <span>{part.text}</span>
  </span>
)

function Typed({ text, on, still }: { text: string; on: boolean; still: boolean }) {
  const [n, setN] = useState(still ? text.length : 0)
  useEffect(() => {
    if (!on || still || n >= text.length) return
    const t = setTimeout(() => setN(n + 1), TYPE_MS)
    return () => clearTimeout(t)
  }, [on, still, n, text])
  const cut = still ? text.length : n
  return (
    <span className="sc-typed">
      {text.slice(0, cut)}
      {on && cut < text.length ? <i className="sc-caret" /> : null}
      <span className="sc-unseen">{text.slice(cut)}</span>
    </span>
  )
}

const isTyped = (s: SceneDoc) => s.parts.length === 1 && !s.parts[0].label

interface Play {
  s: SceneDoc
  act: number
  still: boolean
}

/** What the person sends: the pieces already agreed as small labels, the new ones flying in. */
function Me({ s, act, still }: Play) {
  const old = s.parts.slice(0, s.parts.length - s.fresh)
  const fresh = s.parts.slice(s.parts.length - s.fresh)
  const sent = act >= SENT
  return (
    <motion.div className={`sc-me ${sent ? 'sent' : ''}`} initial={false} animate={{ y: act === BUILD ? 10 : 0 }} transition={SPRING}>
      {old.length ? (
        <span className="sc-old">
          {old.map((p, i) => (
            <span key={i} data-tone={i % 6}>
              <Svg d={P.check} /> {p.label || 'First try'}
            </span>
          ))}
        </span>
      ) : null}
      {isTyped(s) ? (
        <Typed text={s.parts[0].text} on={act >= BUILD} still={still || act > BUILD} />
      ) : (
        fresh.map((p, i) => (
          <motion.span
            key={i}
            className="sc-fly"
            initial={still ? false : { opacity: 0, x: 70, rotate: 3 }}
            animate={act >= BUILD ? { opacity: 1, x: 0, rotate: 0 } : undefined}
            transition={{ ...SPRING, stiffness: 240, damping: 22, delay: act === BUILD ? (i * PART_MS) / 1000 : 0 }}
          >
            <Piece part={p} tone={old.length + i} />
          </motion.span>
        ))
      )}
      <motion.span className="sc-send" animate={act === SENT ? { scale: [1, 0.8, 1.15, 1] } : { scale: 1 }} transition={{ duration: 0.4 }}>
        <Svg d={sent ? P.check : I.up} />
      </motion.span>
    </motion.div>
  )
}

const Dots = ({ act }: { act: number }) => (
  <motion.span className="sc-dots" initial={false} animate={{ opacity: act === THINKING ? 1 : 0 }} transition={{ duration: 0.2 }}>
    <i />
    <i />
    <i />
  </motion.span>
)

/* ───────── Lines that arrive one after another ───────── */

interface Showing {
  on: boolean
  /** the marks have landed: weak and good lines show as such */
  marks: boolean
  /** the chosen button has been pressed */
  press: boolean
  still: boolean
  /** seconds before the first line */
  delay: number
  step: number
}
const Show = createContext<Showing>({ on: true, marks: true, press: true, still: true, delay: 0, step: 0 })

function L({ i, tone = '', className = '', style, children }: { i: number; tone?: string; className?: string; style?: React.CSSProperties; children: React.ReactNode }) {
  const { on, marks, still, delay, step } = useContext(Show)
  const judged = tone === 'bad' || tone === 'good'
  return (
    <motion.div
      className={`${className} ${judged && !marks ? '' : tone}`.trim()}
      style={style}
      initial={still ? false : { opacity: 0, y: 7 }}
      animate={on ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.32, ease: EASE, delay: still ? 0 : delay + i * step }}
    >
      {children}
    </motion.div>
  )
}

/** The buttons under a panel. The first is the main one; the pressed one shows it. */
function Buttons({ list, i }: { list: string[]; i: number }) {
  const { press } = useContext(Show)
  if (!list.length) return null
  return (
    <L i={i} className="pn-btns">
      {list.map((b, j) => (
        <span key={j} className={`${j === 0 ? 'main' : ''} ${pressed(b) && press ? 'hit' : ''}`.trim()}>
          {pressed(b) && press ? <Svg d={P.check} /> : null}
          {buttonText(b)}
        </span>
      ))}
    </L>
  )
}

const Note = ({ text, i }: { text: string; i: number }) => (
  <L i={i} className="pn-note">
    <b>You</b> {text}
  </L>
)

/** How wide each column of a small table is: as wide as its longest cell needs, within reason. */
function columnsOf(lines: ToneLine[]): string {
  const rows = lines.filter((l) => isRow(l.text)).map((l) => cells(l.text))
  const n = Math.max(0, ...rows.map((r) => r.length))
  return Array.from({ length: n }, (_, j) => Math.min(20, Math.max(4, ...rows.map((r) => (r[j] ?? '').length))) + 2)
    .map((w) => `minmax(0, ${w}fr)`)
    .join(' ')
}

/** Rows of "a | b | c", as a small table: the first row is its head. */
function PaneRow({ l, i, head, columns }: { l: ToneLine; i: number; head: boolean; columns: string }) {
  return (
    <L i={i} tone={l.tone} className={`pn-tr ${head ? 'head' : ''}`} style={{ gridTemplateColumns: columns }}>
      {cells(l.text).map((x, j) => (
        <span key={j}>{x}</span>
      ))}
    </L>
  )
}

const DIFF: Record<string, string> = { '@': 'at', '+': 'add', '-': 'del' }
const TONE_WORDS = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5']

/** What is inside a panel, by its kind. */
export function PaneBody({ p }: { p: PaneDoc }) {
  const lines = paneLines(p)
  const noteAt = p.note ? Math.max(0, lines.findIndex((l) => l.tone === 'bad' || l.tone === 'good')) : -1
  const after = (i: number) => (i === noteAt ? <Note text={p.note} i={i + 1} /> : null)
  const end = lines.length + 1
  const firstRow = lines.findIndex((l) => isRow(l.text))
  const columns = columnsOf(lines)
  const body = () => {
    switch (p.kind) {
      case 'doc':
        return lines.map((l, i) => {
          const h = /^#+ (.*)$/.exec(l.text)
          const li = /^(-|\d+\.) (.*)$/.exec(l.text)
          return (
            <Fragment key={i}>
              <L i={i} tone={l.tone} className={h ? 'pn-h' : li ? 'pn-li' : 'pn-p'}>
                {h ? h[1] : li ? <><i>{li[1] === '-' ? '•' : li[1]}</i><span>{li[2]}</span></> : l.text}
              </L>
              {after(i)}
            </Fragment>
          )
        })
      case 'file':
        return lines.map((l, i) => (
          <Fragment key={i}>
            <L i={i} tone={l.tone} className={`pn-code ${l.text.startsWith('# ') ? 'dim' : ''}`}>
              {l.text || ' '}
            </L>
            {after(i)}
          </Fragment>
        ))
      case 'diff':
        return lines.map((l, i) => {
          const kind = DIFF[l.text[0]] ?? ''
          return (
            <L key={i} i={i} className={`pn-code ${kind}`} tone={l.tone}>
              {kind === 'at' ? l.text.slice(2) : l.text || ' '}
            </L>
          )
        })
      case 'files':
        return lines.map((l, i) => {
          const [path, change = ''] = cells(l.text)
          return (
            <L key={i} i={i} tone={l.tone} className="pn-file">
              <FigIcon name="file" size={14} />
              <span>{path}</span>
              <em>{change}</em>
            </L>
          )
        })
      case 'tools':
        return lines.map((l, i) => {
          const [name, does = ''] = cells(l.text)
          return (
            <L key={i} i={i} tone={l.tone} className="pn-tool">
              <b>{name}</b>
              <span>{does}</span>
            </L>
          )
        })
      case 'context': {
        const parts = lines.map((l) => cells(l.text)).map(([label, share]) => ({ label, share: Number(share) || 0 }))
        return (
          <>
            <div className="pn-meter">
              {parts.map((x, i) => (
                <L key={i} i={i} className={TONE_WORDS[i % 6]} style={{ flexBasis: `${x.share}%` }}>
                  {' '}
                </L>
              ))}
            </div>
            {parts.map((x, i) => (
              <L key={i} i={i} className="pn-share">
                <i className={TONE_WORDS[i % 6]} />
                <span>{x.label}</span>
                <em>{x.share}%</em>
              </L>
            ))}
          </>
        )
      }
      case 'ask':
        return lines.map((l, i) => (
          <L key={i} i={i} tone={l.tone} className="pn-code">
            {l.text}
          </L>
        ))
      default:
        return lines.map((l, i) => {
          if (isRow(l.text)) return <PaneRow columns={columns} key={i} l={l} i={i} head={i === firstRow} />
          const boxes = boxesOf(l.text)
          const h = /^#+ (.*)$/.exec(l.text)
          return (
            <L key={i} i={i} tone={l.tone} className={boxes ? 'pn-boxes' : h ? 'pn-h' : 'pn-p'}>
              {boxes ? boxes.map((b, j) => <span key={j}>{b}</span>) : h ? h[1] : l.text}
            </L>
          )
        })
    }
  }
  return (
    <div className={`pn pn-${p.kind}`}>
      {p.kind === 'page' ? (
        <div className="pn-url">
          <FigIcon name="lock" size={12} /> <span>{p.title}</span>
        </div>
      ) : null}
      <div className="pn-in">{body()}</div>
      <Buttons list={p.buttons} i={end} />
    </div>
  )
}

/** A panel with its name above it, for tools that show panels one under the other. */
const Titled = ({ p, icon }: { p: PaneDoc; icon?: IconName }) => (
  <L i={0} className={`pn-box pn-b-${p.kind}`}>
    <div className="pn-title">
      <FigIcon name={icon ?? PANE_ICON[p.kind]} size={15} /> <span>{p.title}</span>
    </div>
    <PaneBody p={p} />
  </L>
)

const PANE_ICON: Record<PaneDoc['kind'], IconName> = { doc: 'doc', file: 'file', page: 'globe', table: 'chart', files: 'folder', diff: 'code', tools: 'tool', context: 'brain', ask: 'lock' }

/* ───────── When each panel comes in ───────── */

/** A pressed button gets a moment of its own before the next thing arrives. */
const PRESS = 8
const paneCount = (p: PaneDoc) => Math.min(16, paneLines(p).length + (p.note ? 1 : 0) + (p.buttons.length ? 1 : 0)) + (!p.early && p.buttons.some(pressed) ? PRESS : 0)
const replyCount = (s: SceneDoc) => linesOf(s.reply).length

/** How long each act lasts, in milliseconds. */
export function actMs(s: SceneDoc, act: number): number {
  const panes = (early: boolean) => (s.panes ?? []).filter((p) => p.early === early).reduce((n, p) => n + paneCount(p), 0)
  return [
    1150,
    s.before ? 2800 + (s.panes ?? []).reduce((n, p) => n + paneCount(p), 0) * PANE_MS : Math.max(panes(true) * PANE_MS, isTyped(s) ? s.parts[0].text.length * TYPE_MS + 500 : s.fresh * PART_MS + 700),
    s.panes?.some((p) => p.early && p.buttons.some(pressed)) ? 1000 : 450,
    1100,
    replyCount(s) * LINE_MS + panes(false) * PANE_MS + 900,
  ][act]
}

/** One panel, coming in at its own moment. */
function Coming({ s, act, still, p, at, children }: Play & { p: PaneDoc; at: number; children: React.ReactNode }) {
  const list = s.panes ?? []
  const from = p.early || s.before ? BUILD : REPLY
  const ahead = list.slice(0, at).filter((x) => x.early === p.early).reduce((n, x) => n + paneCount(x), 0) * PANE_MS
  const wait = ahead + (from === REPLY ? replyCount(s) * LINE_MS : 0)
  const [hit, setHit] = useState(false)
  useEffect(() => {
    if (act !== from || p.early || !p.buttons.some(pressed)) return
    const t = setTimeout(() => setHit(true), wait + (paneCount(p) - PRESS / 2) * PANE_MS)
    return () => clearTimeout(t)
  }, [act, from, p, wait])
  return <Show value={{ on: act >= from, marks: act >= MARKS, press: hit || act >= (p.early ? SENT : MARKS), still, delay: act === from ? wait / 1000 : 0, step: act === from ? PANE_MS / 1000 : 0 }}>{children}</Show>
}

/** The reply's own lines, one after another. */
const Replying = ({ act, still, children }: { act: number; still: boolean; children: React.ReactNode }) => (
  <Show value={{ on: act >= REPLY, marks: act >= MARKS, press: act >= MARKS, still, delay: 0, step: act === REPLY ? LINE_MS / 1000 : 0 }}>{children}</Show>
)

/** A reply's tool calls with the number of the first line of each, so that the lines arrive in order. */
function numbered(reply: string) {
  let n = 0
  return callsOf(reply).map((c) => {
    const at = n
    n += c.lines.length + (c.call ? 1 : 0)
    return { ...c, at }
  })
}

/* ───────── The windows ───────── */

const Bar = ({ icon, name, file, right }: { icon: React.ReactNode; name: string; file: string; right?: React.ReactNode }) => (
  <div className="sn-bar">
    {icon}
    <b>{name}</b>
    {file ? <span className="sn-file">{file}</span> : null}
    {right}
  </div>
)

const CALL_ICON: [RegExp, IconName][] = [
  [/^(edit|fix|added|wrote|updat)/i, 'code'],
  [/^(ran|run) |npm/i, 'terminal'],
  [/browser|localhost/i, 'globe'],
  [/^(read|opened|look|check)/i, 'search'],
]
const callIcon = (call: string): IconName => CALL_ICON.find(([re]) => re.test(call))?.[1] ?? 'tool'

/**
 * The Antigravity App: conversations on the left, the talk in the middle, plans, pages and walkthroughs on the right.
 * A question it asks stands in the talk. A table is something the person has on paper, so it lies under the window.
 */
function Antigravity({ s, act, still }: Play) {
  const all = (s.panes ?? []).map((p, i) => ({ p, i }))
  const asks = all.filter(({ p }) => p.kind === 'ask')
  const panes = all.filter(({ p }) => p.kind !== 'table' && p.kind !== 'ask')
  const paper = all.filter(({ p }) => p.kind === 'table')
  // the side panel shows the newest thing that has arrived; the others stay as tabs
  const here = panes.filter(({ p }) => p.early || act >= REPLY || still)
  const top = here[here.length - 1]
  const app = (
    <div className="sn sn-ag">
      <Bar icon={<span className="sn-mark ag" />} name="Antigravity" file={s.file} />
      <div className={`sn-cols ${panes.length ? 'side' : ''}`}>
        <div className="sn-rail">
          <span className="new">
            <Svg d={I.plus} /> <em>New Conversation</em>
          </span>
          <span>
            <FigIcon name="bolt" size={14} /> <em>Automations</em>
          </span>
          <span>
            <FigIcon name="plug" size={14} /> <em>Plugins</em>
          </span>
          <small>Projects</small>
          <span className="on">
            <FigIcon name="folder" size={14} /> <em>{s.file}</em>
          </span>
        </div>
        <div className="sn-talk">
          <Me s={s} act={act} still={still} />
          <div className="sn-reply">
            <Dots act={act} />
            <Replying act={act} still={still}>
              {numbered(s.reply).map((c, i) => (
                <div key={i} className="sn-step">
                  {c.call ? (
                    <L i={c.at} className="sn-call">
                      <FigIcon name={callIcon(c.call)} size={15} /> <span>{c.call}</span>
                    </L>
                  ) : null}
                  {c.lines.map((l, j) => (
                    <L key={j} i={c.at + j + (c.call ? 1 : 0)} tone={l.tone} className="sn-line">
                      {l.text}
                    </L>
                  ))}
                </div>
              ))}
            </Replying>
            {asks.map(({ p, i }) => (
              <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
                <Titled p={p} />
              </Coming>
            ))}
          </div>
          <div className="sn-box">
            <span>Ask anything, @ to mention, / for actions</span>
            <small>
              <Svg d={I.plus} /> <em>Model</em> <em>{s.status || 'Request Review'}</em>
            </small>
          </div>
        </div>
        {panes.length ? (
          <div className="sn-side">
            <div className="sn-tabs">
              {panes.map(({ p, i }) => (
                <span key={i} className={`${top?.i === i ? 'on' : ''} ${here.some((h) => h.i === i) ? '' : 'wait'}`.trim()}>
                  {p.kind === 'page' ? 'Browser' : p.title}
                </span>
              ))}
            </div>
            {top ? (
              <Coming key={top.i} s={s} act={act} still={still} p={top.p} at={top.i}>
                <PaneBody p={top.p} />
              </Coming>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
  if (!paper.length) return app
  return (
    <div className="sn-desk">
      {app}
      <div className="sn-paper">
        {paper.map(({ p, i }) => (
          <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
            <Titled p={p} />
          </Coming>
        ))}
      </div>
    </div>
  )
}

/** A Claude Code session in a terminal. A file it reads opens beside it; everything else is printed in the terminal. */
function ClaudeCode({ s, act, still }: Play) {
  const panes = (s.panes ?? []).map((p, i) => ({ p, i }))
  const files = panes.filter(({ p }) => p.kind === 'file')
  const asked = panes.filter(({ p }) => p.kind !== 'file' && p.early)
  const inline = panes.filter(({ p }) => p.kind !== 'file' && !p.early)
  return (
    <div className={`sn-desk ${files.length ? 'two' : ''}`}>
      {files.length ? (
        <div className="sn-notes">
          {files.map(({ p, i }) => (
            <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
              <Titled p={p} />
            </Coming>
          ))}
        </div>
      ) : null}
      <div className="sn sn-cc">
        <Bar icon={<FigIcon name="terminal" size={16} />} name={s.file || 'terminal'} file="" right={<span className="sn-file">Claude Code</span>} />
        <div className={`sn-term ${asked.length && inline.length ? 'asked' : ''}`}>
          {asked.map(({ p, i }) => (
            <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
              <TermPane p={p} />
            </Coming>
          ))}
          <div className="sn-prompt">
            <i>❯</i>
            <Me s={s} act={act} still={still} />
          </div>
          <div className={`sn-reply ${inline.length && !asked.length && !files.length ? (inline.length === 1 ? 'pair one' : 'pair') : ''}`}>
            <Dots act={act} />
            <Replying act={act} still={still}>
              {numbered(s.reply).map((c, i) => (
                <div key={i} className="sn-step">
                  {c.call ? (
                    <L i={c.at} className="sn-call">
                      <i>●</i> <span>{c.call}</span>
                    </L>
                  ) : null}
                  {c.lines.map((l, j) => (
                    <L key={j} i={c.at + j + (c.call ? 1 : 0)} tone={l.tone} className={`sn-line ${c.call ? 'under' : 'own'}`}>
                      <i>{c.call ? (j ? '' : '⎿') : j ? '' : '●'}</i> <span>{l.text}</span>
                    </L>
                  ))}
                </div>
              ))}
            </Replying>
            {inline.map(({ p, i }) => (
              <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
                <TermPane p={p} />
              </Coming>
            ))}
          </div>
          <div className="sn-foot">
            <span>❯</span>
            <em>{s.status || '? for shortcuts'}</em>
          </div>
        </div>
      </div>
    </div>
  )
}

/** A panel as a terminal prints it: a ruled box, with its choices as a numbered list. */
function TermPane({ p }: { p: PaneDoc }) {
  const { press } = useContext(Show)
  const n = paneLines(p).length
  return (
    <L i={0} className={`pn-box pn-b-${p.kind}`}>
      <div className="pn-title">{p.title}</div>
      <PaneBody p={{ ...p, buttons: [] }} />
      {p.buttons.length ? (
        <div className="pn-opts">
          {p.buttons.map((b, i) => {
            // the arrow rests on the first answer until one is chosen
            const on = press && p.buttons.some(pressed) ? pressed(b) : !i
            return (
              <L key={i} i={n + 1} className={on ? 'on' : ''}>
                <i>{on ? '❯' : ' '}</i> {i + 1}. {buttonText(b)}
              </L>
            )
          })}
        </div>
      ) : null}
    </L>
  )
}

/** The MCP Inspector: the server's tools on the left, one tool's form and its results on the right. */
function Inspector({ s, act, still }: Play) {
  const tools = s.panes?.find((p) => p.kind === 'tools')
  const calls = numbered(s.reply)
  const lines = tools ? paneLines(tools).map((l) => cells(l.text)) : []
  return (
    <div className="sn sn-in">
      <div className="sn-bar">
        <span className="sn-mark in" />
        <b>{s.file}</b>
        <span className="sn-intabs">
          <span>Servers</span>
          <span className="on">Tools</span>
          <span>Protocol</span>
        </span>
        <span className="sn-live">Connected</span>
      </div>
      <div className="sn-incols">
        <div className="sn-card">
          <h5>Tools ({lines.length})</h5>
          {lines.map(([name], i) => (
            <span key={i} className={`sn-tool ${s.parts.some((x) => x.text.startsWith(name)) ? 'on' : ''}`}>
              {name}
            </span>
          ))}
        </div>
        <div className="sn-runs">
          {s.parts.map((x, i) => {
            const m = /^([\w-]+), (\w+) = (.+)$/.exec(x.text)
            const c = calls[i]
            return (
              <motion.div key={i} className="sn-card" initial={still ? false : { opacity: 0, y: 16 }} animate={act >= BUILD ? { opacity: 1, y: 0 } : undefined} transition={{ duration: 0.4, ease: EASE, delay: act === BUILD ? (i * PART_MS) / 1000 : 0 }}>
                <h5>
                  {m?.[1] ?? x.text} <small data-tone={i}>{x.label}</small>
                </h5>
                <div className="sn-form">
                  <span className="sn-label">{m?.[2] ?? 'input'}</span>
                  <span className="sn-input">{m?.[3] ?? ''}</span>
                  <span className={`sn-exec ${act >= SENT ? 'hit' : ''}`}>Execute Tool</span>
                </div>
                <Replying act={act} still={still}>
                  <div className="sn-results">
                    <span className="sn-label">Results</span>
                    {c?.lines.map((l, j) => (
                      <L key={j} i={c.at + j} tone={l.tone} className="sn-line">
                        {l.text}
                      </L>
                    ))}
                  </div>
                </Replying>
              </motion.div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const PHASES = [
  ['gather', 'Gather context'],
  ['act', 'Take action'],
  ['check', 'Check the result'],
] as const

/** An agent at work: the loop and what the model can see on the left, every turn on the right. */
function AgentRun({ s, act, still }: Play) {
  const calls = numbered(s.reply)
  const panes = (s.panes ?? []).map((p, i) => ({ p, i }))
  const context = panes.find(({ p }) => p.kind === 'context')
  const asked = panes.filter(({ p }) => p.kind !== 'context' && p.early)
  const inline = panes.filter(({ p }) => p.kind !== 'context' && !p.early)
  const turns = calls.map((c) => turnOf(c.call))
  // the loop shows where the agent is: it goes round while turns come in and rests on the last one
  const last = turns.findLast((t) => t)?.phase ?? ''
  const [spin, setSpin] = useState(0)
  useEffect(() => {
    if (still || (act !== THINKING && act !== REPLY)) return
    const t = setInterval(() => setSpin((n) => n + 1), 600)
    return () => clearInterval(t)
  }, [act, still])
  const now = act >= MARKS || still ? last : act >= THINKING ? PHASES[spin % 3][0] : ''
  return (
    <div className="sn sn-run">
      <Bar icon={<FigIcon name="agent" size={16} />} name={s.app || 'AI agent'} file={s.file} />
      <div className="sn-runcols">
        <div className="sn-gauge">
          <div className="sn-loop">
            <h5>The loop</h5>
            {PHASES.map(([id, label]) => (
              <span key={id} className={now === id ? `on ${id}` : id}>
                <i /> {label}
              </span>
            ))}
          </div>
          {context ? (
            <Coming s={s} act={act} still={still} p={context.p} at={context.i}>
              <div className="sn-ctx">
                <h5>{context.p.title}</h5>
                <PaneBody p={context.p} />
              </div>
            </Coming>
          ) : null}
        </div>
        <div className="sn-talk">
          {asked.map(({ p, i }) => (
            <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
              <Titled p={p} />
            </Coming>
          ))}
          <Me s={s} act={act} still={still} />
          <div className="sn-reply">
            <Dots act={act} />
            <Replying act={act} still={still}>
              {calls.map((c, i) => {
                const t = turns[i]
                return (
                  <div key={i} className={`sn-turn ${t ? t.phase : 'own'}`}>
                    {c.call ? (
                      <L i={c.at} className="sn-call">
                        {t ? <small>Round {t.n}</small> : null}
                        <code>{t ? t.call : c.call}</code>
                      </L>
                    ) : null}
                    {c.lines.map((l, j) => (
                      <L key={j} i={c.at + j + (c.call ? 1 : 0)} tone={l.tone} className="sn-line">
                        {l.text}
                      </L>
                    ))}
                  </div>
                )
              })}
            </Replying>
          </div>
          {inline.length ? (
            <div className={`sn-pair ${inline.length > 1 ? 'two' : ''}`}>
              {inline.map(({ p, i }) => (
                <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
                  <Titled p={p} />
                </Coming>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

/** A line of a chat reply: an action has an arrow, a question a lock. */
export const Line = ({ l }: { l: ToneLine }) => (
  <>
    {l.tone === 'did' ? <Svg d={P.arrowR} /> : l.tone === 'asks' ? <Svg d={I.lock} /> : null}
    {l.text}
  </>
)

/** An AI chat, with the attached data on the message and a table of test runs beside it when the scene has one. */
function Chat({ s, act, still }: Play) {
  const panes = (s.panes ?? []).map((p, i) => ({ p, i }))
  return (
    <div className={`sn-desk ${panes.length ? 'right' : ''}`}>
      <div className="sn sn-chat">
        <Bar icon={<Svg d={I.comment} />} name={s.app || 'AI chat'} file="" right={<span className="sn-file">New chat</span>} />
        <div className="sn-talk">
          {s.file ? (
            <span className="sn-attach">
              <FigIcon name="doc" size={18} />
              <span>
                <b>{s.file}</b>
                <small>Attached</small>
              </span>
            </span>
          ) : null}
          <Me s={s} act={act} still={still} />
          <div className="sn-reply">
            <Dots act={act} />
            <Replying act={act} still={still}>
              {linesOf(s.reply).map((l, i) => (
                <L key={i} i={i} tone={l.tone} className="sn-line">
                  <Line l={l} />
                </L>
              ))}
            </Replying>
          </div>
          <div className="sn-box">
            <span>Reply…</span>
            <small>
              <Svg d={I.plus} /> <em>Attach</em>
            </small>
          </div>
        </div>
      </div>
      {panes.length ? (
        <div className="sn-notes">
          {panes.map(({ p, i }) => (
            <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
              <Titled p={p} />
            </Coming>
          ))}
        </div>
      ) : null}
    </div>
  )
}

const FRAMES: Record<SceneUi, (p: Play) => React.ReactNode> = { chat: Chat, antigravity: Antigravity, 'claude-code': ClaudeCode, inspector: Inspector, agent: AgentRun }

/** The tool a scene happens in, playing its part. */
export function Screen(p: Play) {
  const Frame = FRAMES[p.s.ui ?? 'chat'] ?? Chat
  return <Frame {...p} />
}

export const TOOL_NAME: Record<SceneUi, string> = { chat: 'an AI chat', antigravity: 'the Antigravity App', 'claude-code': 'Claude Code in a terminal', inspector: 'the MCP Inspector', agent: 'an AI agent' }

/** What a terminal prints itself; a document or a page is opened somewhere else. */
const printed = (p: PaneDoc) => ['ask', 'diff', 'files', 'tools'].includes(p.kind)

/** The panels of a scene that compares two results: what was kept at the end. */
export const KeptPanes = ({ s, act, still }: Play) =>
  (s.panes ?? []).map((p, i) => (
    <Coming key={i} s={s} act={act} still={still} p={p} at={i}>
      {s.ui === 'claude-code' && printed(p) ? (
        <div className="sn-one sn-one-claude-code">
          <TermPane p={p} />
        </div>
      ) : (
        <Titled p={p} />
      )}
    </Coming>
  ))

/** One panel on its own, at rest: "what you should see" next to a practice step. */
export const StillPane = ({ p, ui }: { p: PaneDoc; ui: SceneUi }) => (
  <div className={`sn-one sn-one-${ui}`} aria-hidden="true">
    {ui === 'claude-code' && p.kind !== 'file' ? <TermPane p={p} /> : <Titled p={p} />}
  </div>
)
