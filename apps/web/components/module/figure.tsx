'use client'

import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { FIGURE_KINDS, parseFigure, type FigLine, type FigLink, type FigNode, type FigSide, type FigureDoc, type LineRole, type ParsedFigure } from '@knowlab/shared/figure'
import { FigIcon, ICON_PATHS } from './icons'

/* ───────── Figures, drawn ─────────
   Turns a FigureDoc (a picture written as a few lines of text, see
   lib/library/figure.ts) into an illustration in the app's own look: an app
   window, a flow of boxes, an isometric stack or block diagram, two cards side
   by side, or a picture file. Numbered markers in the picture pair with the
   notes beside it: pointing at or focusing either one lights up the other.

   Styles live in app/styles/figure.css (classes start with fg-). Window lines,
   flow boxes and blocks appear once, one after another, when the figure first
   scrolls into view; nothing moves under prefers-reduced-motion. */

type Vars = CSSProperties & Record<`--${string}`, string | number>
const vars = (o: Record<`--${string}`, string | number>, extra?: CSSProperties): Vars => ({ ...extra, ...o }) as Vars

/* ───────── Markers and notes ───────── */

interface HotState {
  hot: number
  set: (n: number) => void
  id: string
  count: number
}
const Hot = createContext<HotState>({ hot: 0, set: () => {}, id: '', count: 0 })

const noteId = (id: string, n: number) => `${id}-note-${n}`

/** Marker n in the picture: a numbered dot that pairs with note n. */
function Mark({ n, style, className = '' }: { n: number; style?: CSSProperties; className?: string }) {
  const h = useContext(Hot)
  if (!n) return null
  const has = n <= h.count
  return (
    <button
      type="button"
      className={`fg-mk ${h.hot === n ? 'on' : ''} ${className}`}
      style={style}
      aria-label={has ? `Note ${n}` : `Marker ${n}`}
      aria-describedby={has ? noteId(h.id, n) : undefined}
      onPointerEnter={() => h.set(n)}
      onPointerLeave={() => h.set(0)}
      onFocus={() => h.set(n)}
      onBlur={() => h.set(0)}
      onClick={() => {
        if (has) document.getElementById(noteId(h.id, n))?.focus()
      }}
    >
      {n}
    </button>
  )
}

/** The end of a line and its marker stay together: the last few characters (never a whole long
    word, so a narrow window still wraps) are held on one line with the marker. */
function splitTail(text: string): [string, string] {
  const t = text.replace(/\s+$/, '')
  const m = /\S{1,10}$/.exec(t)
  return m ? [t.slice(0, m.index), m[0]] : [t, '']
}

function Tail({ text, mark }: { text: string; mark: number }) {
  if (!mark) return <>{text}</>
  const [head, tail] = splitTail(text)
  return (
    <>
      {head}
      <span className="fg-nw">
        {tail}
        <Mark n={mark} />
      </span>
    </>
  )
}

/** Highlighted code that ends in a marker, held together the same way. */
function CodeTail({ nodes, mark }: { nodes: ReactNode[]; mark: number }) {
  const list = nodes.filter((n) => n !== '')
  if (!mark) return <>{list}</>
  const last = list[list.length - 1]
  if (typeof last === 'string') {
    const [head, tail] = splitTail(last)
    return (
      <>
        {list.slice(0, -1)}
        {head}
        <span className="fg-nw">
          {tail}
          <Mark n={mark} />
        </span>
      </>
    )
  }
  return (
    <>
      {list}
      <Mark n={mark} />
    </>
  )
}

/** Is marker n the one being pointed at? */
function useOn(n: number) {
  const { hot } = useContext(Hot)
  return n > 0 && hot === n ? 'on' : ''
}

function Notes({ notes }: { notes: string[] }) {
  const h = useContext(Hot)
  return (
    <ol className="fg-notes">
      {notes.map((t, i) => {
        const n = i + 1
        if (!t.trim()) return null
        return (
          <li
            key={i}
            id={noteId(h.id, n)}
            tabIndex={0}
            className={h.hot === n ? 'on' : ''}
            onPointerEnter={() => h.set(n)}
            onPointerLeave={() => h.set(0)}
            onFocus={() => h.set(n)}
            onBlur={() => h.set(0)}
          >
            <span className="fg-nb" aria-hidden="true">
              {n}
            </span>
            <p>
              <span className="fg-sr">Note {n}: </span>
              {t}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

/* ───────── Small shared drawing helpers ───────── */

const glyphPath: Partial<Record<LineRole, ReactNode>> = {
  user: <path d="M8.5 5.5L15 12l-6.5 6.5" />,
  ok: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  warn: <path d="M12 4.5l8.5 15h-17zM12 10.5v4M12 17.2v.1" />,
}
const glyphText: Partial<Record<LineRole, string>> = { cmd: '$', add: '+', del: '\u2212', ask: '?' }
const roleWord: Partial<Record<LineRole, string>> = { user: 'Typed: ', cmd: 'Command: ', agent: 'Agent: ', ask: 'Question: ', add: 'Added: ', del: 'Removed: ', ok: 'Done: ', warn: 'Warning: ' }

function Glyph({ role }: { role: LineRole }) {
  const p = glyphPath[role]
  return (
    <span className="fg-g" aria-hidden="true">
      {p ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {p}
        </svg>
      ) : role === 'agent' ? (
        <i className="fg-pip" />
      ) : (
        glyphText[role] ?? ''
      )}
    </span>
  )
}

const RoleWord = ({ role }: { role: LineRole }) => (roleWord[role] ? <span className="fg-sr">{roleWord[role]}</span> : null)

/** A tiny, forgiving highlighter for code and config shown in an editor window. */
function highlight(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let k = 0
  let rest = text
  const lead = /^(\s*)([A-Za-z_$][\w.$-]*)(\s*(?::(?!:)|=(?!=)))/.exec(text)
  if (lead && !/^(const|let|var|return|if|else|import|export|function)$/.test(lead[2])) {
    out.push(
      lead[1],
      <span className="fg-sx-key" key={k++}>
        {lead[2]}
      </span>,
      lead[3],
    )
    rest = text.slice(lead[0].length)
  }
  const re = /("(?:[^"\\]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`[^`]*`)(\s*:)?|(\/\/.*$|(?:^|\s)#\s.*$)|\b(true|false|null|undefined|None|True|False|const|let|var|function|return|import|export|from|default|await|async|if|else|new|def|class)\b|(\b\d+(?:\.\d+)?\b)/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(rest))) {
    if (m.index > last) out.push(rest.slice(last, m.index))
    if (m[1]) {
      out.push(
        <span key={k++} className={m[2] ? 'fg-sx-key' : 'fg-sx-str'}>
          {m[1]}
        </span>,
      )
      if (m[2]) out.push(m[2])
    } else if (m[3])
      out.push(
        <span key={k++} className="fg-sx-com">
          {m[3]}
        </span>,
      )
    else if (m[4])
      out.push(
        <span key={k++} className="fg-sx-kw">
          {m[4]}
        </span>,
      )
    else if (m[5])
      out.push(
        <span key={k++} className="fg-sx-num">
          {m[5]}
        </span>,
      )
    last = re.lastIndex
    if (m[0] === '') re.lastIndex++
  }
  out.push(rest.slice(last))
  return out
}

/* ───────── window: terminal, editor, chat, browser ───────── */

const OPTION = /^\s*\d{1,2}[.)]\s/

type Row = { t: 'line'; line: FigLine; no: number } | { t: 'ask'; q: FigLine; opts: FigLine[] }

/** Lines into rows; a question takes the numbered options under it into its box. */
function rowsOf(lines: FigLine[]): Row[] {
  const rows: Row[] = []
  let no = 0
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (line.role !== 'del') no++
    if (line.role === 'ask') {
      const opts: FigLine[] = []
      while (i + 1 < lines.length && lines[i + 1].role === 'out' && OPTION.test(lines[i + 1].text)) {
        opts.push(lines[++i])
        no++
      }
      rows.push({ t: 'ask', q: line, opts })
    } else rows.push({ t: 'line', line, no: line.role === 'del' ? 0 : no })
  }
  return rows
}

function AskBox({ q, opts, i }: { q: FigLine; opts: FigLine[]; i: number }) {
  const on = useOn(q.mark)
  const marks = opts.map((o) => o.mark)
  const anyOn = useContext(Hot).hot
  return (
    <div className={`fg-ask fg-rv ${on || (anyOn && marks.includes(anyOn) ? 'on' : '')}`} style={vars({ '--i': i })}>
      <p className="fg-ask-q">
        <Glyph role="ask" />
        <span className="fg-tx">
          <RoleWord role="ask" />
          <Tail text={q.text} mark={q.mark} />
        </span>
      </p>
      {opts.length ? (
        <ol className="fg-ask-opts">
          {opts.map((o, j) => (
            <li key={j} className={j === 0 ? 'sel' : ''}>
              <span className="fg-tx">
                <Tail text={o.text.trim().replace(OPTION, (s) => s.trim() + ' ')} mark={o.mark} />
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  )
}

function Line({ line, i, no, code }: { line: FigLine; i: number; no?: number; code?: boolean }) {
  const on = useOn(line.mark)
  if (line.role === 'gap')
    return (
      <div className={`fg-ln fg-r-gap ${on}`} style={vars({ '--i': i })}>
        {code ? (
          <span className="fg-no" aria-hidden="true">
            {no || ''}
          </span>
        ) : null}
        <span className="fg-tx">
          <Mark n={line.mark} />
        </span>
      </div>
    )
  return (
    <div className={`fg-ln fg-r-${line.role} fg-rv ${on}`} style={vars({ '--i': i })}>
      {code ? (
        <span className="fg-no" aria-hidden="true">
          {no || ''}
        </span>
      ) : null}
      <Glyph role={line.role} />
      <span className="fg-tx">
        <RoleWord role={line.role} />
        {code && (line.role === 'out' || line.role === 'add' || line.role === 'del') ? (
          <CodeTail nodes={highlight(line.text)} mark={line.mark} />
        ) : (
          <Tail text={line.text} mark={line.mark} />
        )}
      </span>
    </div>
  )
}

function Dots() {
  return (
    <span className="fg-dots" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  )
}

function Terminal({ title, lines, code }: { title: string; lines: FigLine[]; code?: boolean }) {
  const rows = rowsOf(lines)
  return (
    <div className={`fg-win ${code ? 'fg-editor' : 'fg-term'}`}>
      <div className="fg-bar">
        <Dots />
        {code ? (
          <span className="fg-tab">
            <FigIcon name="file" size={14} />
            <span>{title || 'untitled'}</span>
          </span>
        ) : (
          <span className="fg-bar-t">
            <FigIcon name="terminal" size={14} />
            <span>{title || 'Terminal'}</span>
          </span>
        )}
      </div>
      <div className="fg-scr">
        {rows.map((r, i) => (r.t === 'ask' ? <AskBox key={i} q={r.q} opts={r.opts} i={i} /> : <Line key={i} line={r.line} i={i} no={r.no} code={code} />))}
      </div>
    </div>
  )
}

/** A sentence written over two lines reads as one: the box wraps it to its own width. */
const continues = (a: string, b: string) => /[^.?!:;]$/.test(a.trim()) && /^[a-z]/.test(b)

type ChatItem = { t: 'user' | 'bot' | 'code'; lines: FigLine[] } | { t: 'ask'; q: FigLine; opts: FigLine[] } | { t: 'row'; line: FigLine }

function chatItems(lines: FigLine[]): ChatItem[] {
  const items: ChatItem[] = []
  let cur: { t: 'user' | 'bot' | 'code'; lines: FigLine[] } | null = null
  const push = (t: 'user' | 'bot' | 'code', l: FigLine) => {
    if (!cur || cur.t !== t) {
      cur = { t, lines: [] }
      items.push(cur)
    }
    const prev = cur.lines[cur.lines.length - 1]
    if (t !== 'code' && prev && !(prev.mark && l.mark) && continues(prev.text, l.text)) cur.lines[cur.lines.length - 1] = { ...prev, text: `${prev.text.trim()} ${l.text}`, mark: l.mark || prev.mark }
    else cur.lines.push(l)
  }
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]
    if (l.role === 'gap') {
      cur = null
      if (l.mark) items.push({ t: 'row', line: l })
    } else if (l.role === 'user') push('user', l)
    else if (l.role === 'out') push('bot', l)
    else if (l.role === 'add' || l.role === 'del' || l.role === 'cmd') push('code', l)
    else if (l.role === 'ask') {
      cur = null
      const opts: FigLine[] = []
      while (i + 1 < lines.length && lines[i + 1].role === 'out' && OPTION.test(lines[i + 1].text)) opts.push(lines[++i])
      items.push({ t: 'ask', q: l, opts })
    } else {
      cur = null
      items.push({ t: 'row', line: l })
    }
  }
  return items
}

function ChatLine({ l }: { l: FigLine }) {
  const on = useOn(l.mark)
  return (
    <span className={`fg-cl fg-r-${l.role} ${on}`}>
      {l.role === 'add' || l.role === 'del' || l.role === 'cmd' ? <Glyph role={l.role} /> : null}
      <span className="fg-tx">
        <RoleWord role={l.role} />
        <Tail text={l.text} mark={l.mark} />
      </span>
    </span>
  )
}

function ChatRow({ line, i }: { line: FigLine; i: number }) {
  const on = useOn(line.mark)
  return (
    <div className={`fg-crow fg-r-${line.role} fg-rv ${on}`} style={vars({ '--i': i })}>
      {line.role === 'agent' ? (
        <span className="fg-g" aria-hidden="true">
          <FigIcon name="tool" size={13} />
        </span>
      ) : line.role !== 'dim' && line.role !== 'gap' ? (
        <Glyph role={line.role} />
      ) : null}
      <span className="fg-tx">
        <RoleWord role={line.role} />
        <Tail text={line.text} mark={line.mark} />
      </span>
    </div>
  )
}

function Chat({ title, lines }: { title: string; lines: FigLine[] }) {
  const items = chatItems(lines)
  return (
    <div className="fg-win fg-chat">
      <div className="fg-bar">
        <Dots />
        <span className="fg-bar-t">
          <span className="fg-ava" aria-hidden="true">
            <FigIcon name="agent" size={13} />
          </span>
          <span>{title || 'Chat'}</span>
        </span>
      </div>
      <div className="fg-scr">
        {items.map((it, i) => {
          if (it.t === 'row') return <ChatRow key={i} line={it.line} i={i} />
          if (it.t === 'ask') return <AskBox key={i} q={it.q} opts={it.opts} i={i} />
          if (it.t === 'user')
            return (
              <div key={i} className="fg-msg me fg-rv" style={vars({ '--i': i })}>
                <div className="fg-bub">
                  <span className="fg-sr">You: </span>
                  {it.lines.map((l, j) => (
                    <ChatLine key={j} l={l} />
                  ))}
                </div>
              </div>
            )
          return (
            <div key={i} className={`fg-msg ${it.t === 'code' ? 'code' : 'bot'} fg-rv`} style={vars({ '--i': i })}>
              <span className="fg-ava" aria-hidden="true">
                <FigIcon name="agent" size={13} />
              </span>
              <div className="fg-bub">
                {it.t === 'bot' ? <span className="fg-sr">Assistant: </span> : null}
                {it.lines.map((l, j) => (
                  <ChatLine key={j} l={l} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function BrowserLine({ line, i, head }: { line: FigLine; i: number; head: boolean }) {
  const on = useOn(line.mark)
  const mark = <Mark n={line.mark} />
  const cls = `fg-rv ${on}`
  const st = vars({ '--i': i })
  switch (line.role) {
    case 'gap':
      return <div className={`fg-pg-gap ${on}`}>{mark}</div>
    case 'user':
      return (
        <div className={`fg-pg-input ${cls}`} style={st}>
          <span className="fg-sr">Typed into a field: </span>
          <span className="fg-tx">
            {line.text}
            <i className="fg-caret" aria-hidden="true" />
          </span>
          {mark}
        </div>
      )
    case 'cmd':
      return (
        <div className={`fg-pg-btnrow ${cls}`} style={st}>
          <span className="fg-pg-btn">
            <span className="fg-sr">Button: </span>
            {line.text}
          </span>
          {mark}
        </div>
      )
    case 'agent':
      return (
        <p className={`fg-pg-link ${cls}`} style={st}>
          <span className="fg-sr">Link: </span>
          <span>{line.text}</span>
          {mark}
        </p>
      )
    case 'ask':
      return (
        <div className={`fg-pg-ask ${cls}`} style={st}>
          <Glyph role="ask" />
          <span className="fg-tx">
            <RoleWord role="ask" />
            <Tail text={line.text} mark={line.mark} />
          </span>
        </div>
      )
    case 'ok':
    case 'warn':
      return (
        <div className={`fg-pg-note fg-r-${line.role} ${cls}`} style={st}>
          <Glyph role={line.role} />
          <span className="fg-tx">
            <RoleWord role={line.role} />
            <Tail text={line.text} mark={line.mark} />
          </span>
        </div>
      )
    case 'add':
    case 'del':
      return (
        <p className={`fg-pg-diff fg-r-${line.role} ${cls}`} style={st}>
          <Glyph role={line.role} />
          <span className="fg-tx">
            <RoleWord role={line.role} />
            <Tail text={line.text} mark={line.mark} />
          </span>
        </p>
      )
    case 'dim':
      return (
        <p className={`fg-pg-dim ${cls}`} style={st}>
          <Tail text={line.text} mark={line.mark} />
        </p>
      )
    default:
      return head ? (
        <p className={`fg-pg-h ${cls}`} style={st}>
          <Tail text={line.text} mark={line.mark} />
        </p>
      ) : (
        <p className={`fg-pg-p ${cls}`} style={st}>
          <Tail text={line.text} mark={line.mark} />
        </p>
      )
  }
}

function Browser({ title, lines: raw }: { title: string; lines: FigLine[] }) {
  const lines = raw.reduce<FigLine[]>((out, l) => {
    const prev = out[out.length - 1]
    if (prev && prev.role === l.role && (l.role === 'dim' || l.role === 'out') && !l.mark && continues(prev.text, l.text)) out[out.length - 1] = { ...prev, text: `${prev.text.trim()} ${l.text}` }
    else out.push(l)
    return out
  }, [])
  const first = lines.findIndex((l) => l.role === 'out')
  return (
    <div className="fg-win fg-browser">
      <div className="fg-bar">
        <Dots />
        <span className="fg-nav" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </span>
        <span className="fg-url">
          <FigIcon name="lock" size={12} />
          <span>{title || 'about:blank'}</span>
        </span>
      </div>
      <div className="fg-scr">
        {lines.map((l, i) => (
          <BrowserLine key={i} line={l} i={i} head={i === first} />
        ))}
      </div>
    </div>
  )
}

/* ───────── measuring: SVG kinds are laid out for the width they get ───────── */

function useWidth<T extends HTMLElement>(): [React.RefObject<T | null>, number] {
  const ref = useRef<T>(null)
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver((es) => {
      const next = Math.round(es[0].contentRect.width)
      setW((old) => (Math.abs(old - next) > 1 ? next : old))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

/** A rough height for a label and detail set in a column of the given width. */
function textHeight(label: string, detail: string, width: number) {
  const lines = (s: string, px: number) => (s ? Math.max(1, Math.ceil((s.length * px) / Math.max(40, width))) : 0)
  return lines(label, 7.4) * 19 + lines(detail, 6.5) * 17 + 2
}

/* ───────── flow: line ───────── */

function FlowBox({ node, i, loop, style }: { node: FigNode; i: number; loop?: boolean; style?: CSSProperties }) {
  const on = useOn(node.mark)
  return (
    <li className={`fg-step fg-t-${node.tone} ${on}`} style={vars({ '--i': i }, style)}>
      {loop && i > 0 ? <span className="fg-varrow" aria-hidden="true" /> : null}
      <div className="fg-box fg-rv" style={vars({ '--i': i })}>
        <span className="fg-ico" aria-hidden="true">
          {node.icon ? <FigIcon name={node.icon} size={18} /> : <i />}
        </span>
        <span className="fg-box-t">
          <b>{node.label}</b>
          {node.detail ? <small>{node.detail}</small> : null}
        </span>
        <Mark n={node.mark} className="fg-mk-corner" />
      </div>
      {!loop ? (
        <span className="fg-arrow" aria-hidden="true">
          <svg viewBox="0 0 32 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 8h26M22 3l6 5-6 5" />
          </svg>
        </span>
      ) : null}
    </li>
  )
}

function FlowLine({ nodes }: { nodes: FigNode[] }) {
  return (
    <ol className="fg-flow" data-n={Math.min(nodes.length, 7)}>
      {nodes.map((n, i) => (
        <FlowBox key={i} node={n} i={i} />
      ))}
    </ol>
  )
}

/* ───────── flow: loop (boxes on a ring, a dot travelling round) ───────── */

const RING = { w: 1000, h: 640, cx: 500, cy: 320, rx: 350, ry: 212 }
const ringPt = (deg: number): [number, number] => {
  const t = (deg * Math.PI) / 180
  return [RING.cx + RING.rx * Math.cos(t), RING.cy + RING.ry * Math.sin(t)]
}

function FlowLoop({ nodes }: { nodes: FigNode[] }) {
  const n = nodes.length
  const t0 = n === 2 ? 180 : n % 2 ? 270 : 180 + 180 / n
  const angles = nodes.map((_, i) => t0 + (i * 360) / n)
  const [sx, sy] = ringPt(t0)
  const [ex, ey] = ringPt(t0 + 180)
  const ring = `M${sx.toFixed(1)} ${sy.toFixed(1)}A${RING.rx} ${RING.ry} 0 0 1 ${ex.toFixed(1)} ${ey.toFixed(1)}A${RING.rx} ${RING.ry} 0 0 1 ${sx.toFixed(1)} ${sy.toFixed(1)}`
  const cardW = n <= 3 ? 28 : n === 4 ? 27 : n === 5 ? 24 : 21
  return (
    <div className="fg-loop" data-n={n} style={vars({ '--cw': `${cardW}%` })}>
      <svg className="fg-ring" viewBox={`0 0 ${RING.w} ${RING.h}`} aria-hidden="true">
        <ellipse className="fg-ring-fill" cx={RING.cx} cy={RING.cy} rx={RING.rx - 40} ry={RING.ry - 30} />
        <ellipse className="fg-ring-track" cx={RING.cx} cy={RING.cy} rx={RING.rx} ry={RING.ry} />
        {n > 1
          ? angles.map((a, i) => {
              const m = a + 180 / n
              const [x, y] = ringPt(m)
              const t = (m * Math.PI) / 180
              const rot = (Math.atan2(RING.ry * Math.cos(t), -RING.rx * Math.sin(t)) * 180) / Math.PI
              return (
                <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
                  <circle className="fg-ring-chev-bg" r="15" />
                  <path className="fg-ring-chev" d="M-4 -6.5L3.5 0L-4 6.5" />
                </g>
              )
            })
          : null}
        <g className="fg-ring-mid" transform={`translate(${RING.cx - 22} ${RING.cy - 22}) scale(1.8333)`}>
          <path d="M20 12a8 8 0 0 1-13.7 5.6M4 12a8 8 0 0 1 13.7-5.6M17.7 2.5v4h-4M6.3 21.5v-4h4" />
        </g>
        {n > 1 ? (
          <g className="fg-dot">
            <circle r="12" className="fg-dot-halo" />
            <circle r="5.5" />
            <animateMotion dur={`${Math.max(5, n * 1.7)}s`} repeatCount="indefinite" path={ring} />
          </g>
        ) : null}
      </svg>
      <ol>
        {nodes.map((nd, i) => {
          const [x, y] = ringPt(angles[i])
          return <FlowBox key={i} node={nd} i={i} loop style={vars({ '--x': `${(x / RING.w) * 100}%`, '--y': `${(y / RING.h) * 100}%` })} />
        })}
      </ol>
    </div>
  )
}

/* ───────── iso: shared ───────── */

const COS = Math.cos(Math.PI / 6)
type P2 = [number, number]
const pts = (a: P2[]) => a.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

/** The icon drawn on an isometric top face: (u, v) on the face map to the screen. */
function FaceIcon({ name, origin, u, v }: { name: FigNode['icon']; origin: P2; u: P2; v: P2 }) {
  if (!name) return null
  return (
    <g className="fg-face-ico" transform={`matrix(${u[0].toFixed(4)} ${u[1].toFixed(4)} ${v[0].toFixed(4)} ${v[1].toFixed(4)} ${origin[0].toFixed(1)} ${origin[1].toFixed(1)})`}>
      {ICON_PATHS[name]}
    </g>
  )
}

/** A box seen from above: top, left and right faces from its top-face corners and its height. */
function IsoBox({ top, h, tone, icon, iconFrac = 0.42, iconAt = 0.5 }: { top: [P2, P2, P2, P2]; h: number; tone: string; icon: FigNode['icon']; iconFrac?: number; iconAt?: number }) {
  // corners of the top face: back (up), right, front (down), left
  const [b, r, f, l] = top
  const down = (p: P2): P2 => [p[0], p[1] + h]
  const u: P2 = [(r[0] - b[0]) / 24, (r[1] - b[1]) / 24]
  const v: P2 = [(l[0] - b[0]) / 24, (l[1] - b[1]) / 24]
  // where the icon starts on the face: centred on (iconAt, iconAt), 0 is the back corner and 1 the front
  const off = iconAt - iconFrac / 2
  const origin: P2 = [b[0] + (r[0] - b[0]) * off + (l[0] - b[0]) * off, b[1] + (r[1] - b[1]) * off + (l[1] - b[1]) * off]
  return (
    <g className={`fg-t-${tone}`}>
      <polygon className="fg-fl" points={pts([l, f, down(f), down(l)])} />
      <polygon className="fg-fr" points={pts([f, r, down(r), down(f)])} />
      <polygon className="fg-ft" points={pts([b, r, f, l])} />
      <polyline className="fg-hi" points={pts([l, f, r])} />
      <FaceIcon name={icon} origin={origin} u={[u[0] * iconFrac, u[1] * iconFrac]} v={[v[0] * iconFrac, v[1] * iconFrac]} />
    </g>
  )
}

function useSafeId() {
  return useId().replace(/[^a-zA-Z0-9_-]/g, '')
}

/* ───────── iso: stack ───────── */

function IsoStack({ nodes, width }: { nodes: FigNode[]; width: number }) {
  const uid = useSafeId()
  const { hot } = useContext(Hot)
  const n = nodes.length
  const W = width
  const narrow = W < 520
  // no taller than about half the window, so its notes stay in sight below it
  const fits = Math.max(70, (window.innerHeight * 0.5 - 44) / (1.12 + 0.56 * (n - 1)))
  const k = Math.min((W * (narrow ? 0.46 : 0.42)) / (2 * COS), 170, fits) // px per unit: a slab is one unit square
  const t = Math.max(10, k * 0.12) // slab thickness, px
  const ox = COS * k + 4
  const lead = narrow ? 18 : 40
  const labelX = 2 * COS * k + 8 + lead + 10
  const labelW = Math.max(90, W - labelX - 4)
  const heights = nodes.map((nd) => textHeight(nd.label, nd.detail, labelW))
  const pitch = Math.max(k * 0.56, t + 22, ...heights.map((h) => h + 16))
  const oy = 14
  const tops = nodes.map((_, i) => oy + i * pitch)
  const bottom = tops[n - 1] + k + t
  const H = Math.ceil(Math.max(bottom + 30, ...tops.map((y, i) => y + k / 2 + t / 2 - 11 + heights[i] + 8)))
  const face = (y: number): [P2, P2, P2, P2] => [
    [ox, y],
    [ox + COS * k, y + k / 2],
    [ox, y + k],
    [ox - COS * k, y + k / 2],
  ]
  const last = tops[n - 1]
  const blur = Math.max(4, k * 0.07)
  return (
    <div className="fg-iso fg-stack" style={{ height: H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <filter id={`${uid}-sh`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        </defs>
        {/* ground shadow under the lowest slab */}
        <polygon className="fg-shadow" filter={`url(#${uid}-sh)`} points={pts(face(last + t + k * 0.1).map(([x, y]) => [ox + (x - ox) * 1.02, y] as P2))} />
        {/* guides through the corners, behind the slabs */}
        {n > 1 ? (
          <g className="fg-guide">
            <line x1={ox - COS * k} y1={tops[0] + k / 2 + t} x2={ox - COS * k} y2={last + k / 2} />
            <line x1={ox} y1={tops[0] + k + t} x2={ox} y2={last + k} />
            <line x1={ox + COS * k} y1={tops[0] + k / 2 + t} x2={ox + COS * k} y2={last + k / 2} />
          </g>
        ) : null}
        {nodes
          .map((nd, i) => ({ nd, i }))
          .reverse()
          .map(({ nd, i }) => {
            const on = nd.mark && hot === nd.mark
            const ry = tops[i] + k / 2 + t / 2
            return (
              <g key={i} className="fg-rv fg-drop" style={vars({ '--i': i })}>
                <g className={`fg-lift ${on ? 'on' : ''}`}>
                  <IsoBox top={face(tops[i])} h={t} tone={nd.tone} icon={nd.icon} iconFrac={0.26} iconAt={0.79} />
                  <line className="fg-leader" x1={ox + COS * k + 4} y1={ry} x2={labelX - 8} y2={ry} />
                  <circle className="fg-leader-end" cx={labelX - 8} cy={ry} r="2.5" />
                </g>
              </g>
            )
          })}
      </svg>
      {nodes.map((nd, i) => {
        const ry = tops[i] + k / 2 + t / 2
        return (
          <StackLabel key={i} node={nd} i={i} style={{ left: labelX, top: ry - 11, width: labelW }} mark={{ left: ox + COS * k + lead / 2 + 6, top: ry }} />
        )
      })}
    </div>
  )
}

function StackLabel({ node, i, style, mark }: { node: FigNode; i: number; style: CSSProperties; mark: CSSProperties }) {
  const on = useOn(node.mark)
  return (
    <>
      <div className={`fg-ilabel fg-rv ${on}`} style={vars({ '--i': i }, style)}>
        <b>{node.label}</b>
        {node.detail ? <small>{node.detail}</small> : null}
      </div>
      <Mark n={node.mark} className="fg-mk-abs" style={mark} />
    </>
  )
}

/* ───────── iso: blocks ───────── */

const HC = 0.55 // block height, in block widths

function blockPlaces(nodes: FigNode[], narrow: boolean): P2[] {
  const n = nodes.length
  if (nodes.some((nd) => nd.at)) {
    const G = 2.6
    const used = new Set(nodes.filter((nd) => nd.at).map((nd) => `${nd.at![0]},${nd.at![1]}`))
    const cols = Math.max(1, ...nodes.map((nd) => (nd.at ? nd.at[0] + 1 : 1)))
    let cell = 0
    return nodes.map((nd) => {
      if (nd.at) return [nd.at[0] * G, nd.at[1] * G]
      while (used.has(`${cell % cols},${Math.floor(cell / cols)}`)) cell++
      used.add(`${cell % cols},${Math.floor(cell / cols)}`)
      const c = cell++
      return [(c % cols) * G, Math.floor(c / cols) * G]
    })
  }
  // automatic: rows that run straight across the screen, centred
  const per = narrow ? 2 : n <= 4 ? n : Math.ceil(n / 2)
  const step = 1.6
  const rowShift = 3.1
  const out: P2[] = []
  for (let r = 0; r * per < n; r++) {
    const m = Math.min(per, n - r * per)
    for (let j = 0; j < m; j++) {
      const s = j - (m - 1) / 2
      out.push([step * s + r * rowShift, -step * s + r * rowShift])
    }
  }
  return out
}

interface LinkPath {
  d: string
  heads: P2[][]
  label: P2
  /** points along the drawn path, for keeping labels off it */
  along: P2[]
}

const sample = (a: P2, b: P2, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as P2)

const turns = (a: P2, b: P2) => Math.abs(b[0] - a[0]) >= 0.86 && Math.abs(b[1] - a[1]) >= 0.86

/**
 * Which way each turning link goes: along x first, or y first. Never through a
 * third block if that can be helped, then no two links on the same corner, then
 * the corner nearer the viewer (earlier links get their pick first).
 */
function pickTurns(links: FigLink[], places: P2[]): Map<number, boolean> {
  const idx = links.map((_, i) => i).filter((i) => turns(places[links[i].from], places[links[i].to]))
  const through = (a: P2, b: P2, skip: number[]) =>
    places.filter((p, n) => !skip.includes(n) && p[0] > Math.min(a[0], b[0]) - 0.6 && p[0] < Math.max(a[0], b[0]) + 0.6 && p[1] > Math.min(a[1], b[1]) - 0.6 && p[1] < Math.max(a[1], b[1]) + 0.6).length
  const options = idx.map((i, n) => {
    const { from, to } = links[i]
    const a = places[from]
    const b = places[to]
    return [true, false].map((xFirst) => {
      const c: P2 = xFirst ? [b[0], a[1]] : [a[0], b[1]]
      const o = xFirst ? [a[0], b[1]] : [b[0], a[1]]
      const far = c[0] + c[1] < o[0] + o[1] || (c[0] + c[1] === o[0] + o[1] && !xFirst)
      return { xFirst, key: c.join(','), cost: (through(a, c, [from, to]) + through(c, b, [from, to])) * 100 + (far ? 1 + (idx.length - n) * 0.01 : 0) }
    })
  })
  let best: boolean[] = []
  let bestCost = Infinity
  const walk = (n: number, cost: number, used: string[], way: boolean[]) => {
    if (cost >= bestCost) return
    if (n === options.length) {
      bestCost = cost
      best = way
      return
    }
    for (const o of options[n]) walk(n + 1, cost + o.cost + (used.includes(o.key) ? 10 : 0), [...used, o.key], [...way, o.xFirst])
  }
  walk(0, 0, [], [])
  return new Map(idx.map((i, n) => [i, best[n]]))
}

/** Links run on the ground between blocks, along the grid: straight, or with one turn. */
function linkPaths(links: FigLink[], places: P2[], proj: (x: number, y: number, z?: number) => P2): LinkPath[] {
  const way = pickTurns(links, places)
  const trim = 0.5 + 0.16
  const head = (tip: [number, number], dir: [number, number]): P2[] => {
    const [dx, dy] = dir
    const back: [number, number] = [tip[0] - dx * 0.24, tip[1] - dy * 0.24]
    return [proj(tip[0], tip[1]), proj(back[0] - dy * 0.12, back[1] + dx * 0.12), proj(back[0] + dy * 0.12, back[1] - dx * 0.12)]
  }
  return links.map((lk, i) => {
    const a: [number, number] = [places[lk.from][0] + 0.5, places[lk.from][1] + 0.5]
    const b: [number, number] = [places[lk.to][0] + 0.5, places[lk.to][1] + 0.5]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const straight = !way.has(i)
    if (straight) {
      const len = Math.hypot(dx, dy) || 1
      const ux = dx / len
      const uy = dy / len
      const tt = 0.5 / Math.max(Math.abs(ux), Math.abs(uy)) + 0.16
      const s: [number, number] = [a[0] + ux * tt, a[1] + uy * tt]
      const e: [number, number] = [b[0] - ux * tt, b[1] - uy * tt]
      const ps = proj(...s)
      const pe = proj(...e)
      return {
        d: `M${ps[0].toFixed(1)} ${ps[1].toFixed(1)}L${pe[0].toFixed(1)} ${pe[1].toFixed(1)}`,
        heads: [head(e, [ux, uy]), ...(lk.both ? [head(s, [-ux, -uy])] : [])],
        label: proj((s[0] + e[0]) / 2, (s[1] + e[1]) / 2),
        along: sample(ps, pe, 14),
      }
    }
    const xFirst = way.get(i) ?? true
    const corner: [number, number] = xFirst ? [b[0], a[1]] : [a[0], b[1]]
    const d1: [number, number] = xFirst ? [Math.sign(dx), 0] : [0, Math.sign(dy)]
    const d2: [number, number] = xFirst ? [0, Math.sign(dy)] : [Math.sign(dx), 0]
    const s: [number, number] = [a[0] + d1[0] * trim, a[1] + d1[1] * trim]
    const e: [number, number] = [b[0] - d2[0] * trim, b[1] - d2[1] * trim]
    const rr = 0.32
    const q1 = proj(corner[0] - d1[0] * rr, corner[1] - d1[1] * rr)
    const q2 = proj(corner[0] + d2[0] * rr, corner[1] + d2[1] * rr)
    const pc = proj(...corner)
    const ps = proj(...s)
    const pe = proj(...e)
    const f = (p: P2) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`
    const firstLonger = Math.hypot(corner[0] - s[0], corner[1] - s[1]) >= Math.hypot(e[0] - corner[0], e[1] - corner[1])
    return {
      d: `M${f(ps)}L${f(q1)}Q${f(pc)} ${f(q2)}L${f(pe)}`,
      heads: [head(e, d2), ...(lk.both ? [head(s, [-d1[0], -d1[1]])] : [])],
      // the label sits halfway along the longer leg
      label: firstLonger ? proj((s[0] + corner[0]) / 2, (s[1] + corner[1]) / 2) : proj((corner[0] + e[0]) / 2, (corner[1] + e[1]) / 2),
      along: [...sample(ps, pc), ...sample(pc, pe)],
    }
  })
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}
const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))
type Side = 'below' | 'right' | 'left' | 'above'

/** The same blocks, further apart from top to bottom. Across the screen nothing moves. */
const spread = (places: P2[], by: number): P2[] =>
  places.map(([x, y]) => {
    const down = ((x + y) * by) / 2
    const across = (x - y) / 2
    return [down + across, down - across]
  })

/** Where everything goes for one set of places, and how much of it would sit on top of something else. */
function layoutBlocks(nodes: FigNode[], links: FigLink[], W: number, narrow: boolean, places: P2[]) {
  // bounds in units (x across, y down), before scaling
  const unit = (x: number, y: number, z = 0): P2 => [(x - y) * COS, (x + y) * 0.5 - z]
  const xs: number[] = []
  const ys: number[] = []
  for (const [x, y] of places) {
    xs.push((x - y - 1) * COS, (x - y + 1) * COS)
    ys.push((x + y) * 0.5 - HC, (x + y + 2) * 0.5)
  }
  for (const lp of linkPaths(links, places, (x, y) => unit(x, y, HC))) {
    // the whole arrow, not only its label: one that turns outside the blocks must stay in the frame
    for (const q of lp.along) {
      xs.push(q[0])
      ys.push(q[1])
    }
  }
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const padX = narrow ? 30 : 48
  const k = Math.min(nodes.length === 1 ? 96 : 84, (W - padX * 2) / Math.max(0.5, maxX - minX))
  const ox = (W - (maxX - minX) * k) / 2 - minX * k
  const oy = 30 - minY * k
  const at = (x: number, y: number, z = 0): P2 => [ox + (x - y) * COS * k, oy + ((x + y) * 0.5 - z) * k]
  // links run between the blocks at the height of their tops, so a block never hides an arrow
  const lpaths = linkPaths(links, places, (x, y) => at(x, y, HC))

  // labels: below each block if there is room, else beside it or above it, wherever they collide least
  const labelW = Math.round(Math.max(104, Math.min(176, k * 2.5)))
  const cubesAt: Box[] = places.map(([x, y]) => {
    const l = at(x, y + 1)[0]
    const r = at(x + 1, y)[0]
    const t = at(x, y, HC)[1]
    const b = at(x + 1, y + 1)[1]
    return { x: l, y: t, w: r - l, h: b - t }
  })
  const cubes = cubesAt
  // link labels sit mid-way along their link; when two would collide, the later one slides along its own link
  const pillMove: P2[] = []
  const pills: Box[] = []
  lpaths.forEach((lp, i) => {
    const w = links[i].label ? Math.min(210, links[i].label.length * 6.6 + 22) : 0
    const h = links[i].label ? 22 : 0
    const boxAt = ([px, py]: P2): Box => ({ x: px - w / 2, y: py - 11, w, h })
    // the least crowded spot on the link, preferring the middle; other labels count most, blocks a little
    let pt = lp.label
    if (h) {
      const crowd = (q: P2) => pills.reduce((n, o) => n + overlap(boxAt(q), o) * 4, 0) + cubesAt.reduce((n, c) => n + overlap(boxAt(q), c) * 0.4, 0) + Math.hypot(q[0] - lp.label[0], q[1] - lp.label[1]) * 3
      for (const q of lp.along) if (crowd(q) < crowd(pt)) pt = q
    }
    pillMove.push([pt[0] - lp.label[0], pt[1] - lp.label[1]])
    pills.push(boxAt(pt))
  })
  // numbered markers sit on each marked block's back corner: a label must not cover one
  const marks: Box[] = nodes.flatMap((nd, i) => {
    if (!nd.mark) return []
    const [mx, my] = at(places[i][0], places[i][1], HC)
    return [{ x: mx - 16, y: my - 30, w: 32, h: 32 }]
  })
  const placed: { box: Box; side: Side }[] = []
  // inside the frame on a phone, where there is no margin to spill into
  const keepIn = (b: Box): Box => (narrow ? { ...b, x: Math.max(0, Math.min(W - b.w, b.x)) } : b)
  const place = (nd: FigNode, i: number) => {
    const [x, y] = places[i]
    const h = textHeight(nd.label, nd.detail, labelW - 16) + 8
    const front = at(x + 1, y + 1)
    const right = at(x + 1, y, HC / 2)
    const left = at(x, y + 1, HC / 2)
    const top = at(x, y, HC)
    const options: [Side, Box, number][] = [
      ['below', { x: front[0] - labelW / 2, y: front[1] + 8, w: labelW, h }, 0],
      ['right', { x: right[0] + 12, y: right[1] - h / 2, w: labelW, h }, 900],
      ['left', { x: left[0] - 12 - labelW, y: left[1] - h / 2, w: labelW, h }, 1100],
      ['above', { x: top[0] - labelW / 2, y: top[1] - 18 - h, w: labelW, h }, 1500],
    ]
    let best: { box: Box; side: Side } | null = null
    let bestScore = Infinity
    for (const [side, raw, cost] of options) {
      const box = keepIn(raw)
      let score = cost + Math.abs(box.x - raw.x) * 12
      cubes.forEach((c) => (score += overlap(box, c) * 2))
      pills.forEach((p) => (score += overlap(box, p) * 5))
      marks.forEach((m) => (score += overlap(box, m) * 6))
      placed.forEach((p, j) => j !== i && (score += overlap(box, p.box) * 3))
      for (const lp of lpaths) for (const [px, py] of lp.along) if (px > box.x && px < box.x + box.w && py > box.y && py < box.y + box.h) score += 220
      score += (Math.max(0, -box.x) + Math.max(0, box.x + box.w - W)) * h * 3
      if (score < bestScore) {
        bestScore = score
        best = { box, side }
      }
    }
    placed[i] = best!
  }
  nodes.forEach(place)
  // the first labels were placed before the last ones were known: on a phone, let them all settle
  if (narrow)
    for (let pass = 0; pass < 3; pass++) {
      lpaths.forEach((lp, i) => {
        const p = pills[i]
        if (!p.h) return
        const boxAt = (q: P2): Box => keepIn({ ...p, x: q[0] - p.w / 2, y: q[1] - 11 })
        const crowd = (b: Box) =>
          pills.reduce((n, o, j) => n + (j === i ? 0 : overlap(b, o) * 4), 0) +
          placed.reduce((n, o) => n + overlap(b, o.box) * 4, 0) +
          marks.reduce((n, o) => n + overlap(b, o) * 4, 0) +
          cubes.reduce((n, o) => n + overlap(b, o) * 0.4, 0) +
          Math.hypot(b.x + b.w / 2 - lp.label[0], b.y + 11 - lp.label[1]) * 2
        const best = lp.along.map(boxAt).reduce((a, b) => (crowd(b) < crowd(a) ? b : a), keepIn(p))
        pills[i] = best
        pillMove[i] = [best.x + best.w / 2 - lp.label[0], best.y + 11 - lp.label[1]]
      })
      nodes.forEach(place)
    }

  // words on words are worst, then words off the edge, then words on a block
  let clash = 0
  placed.forEach(({ box }, i) => {
    for (const o of placed.slice(i + 1)) clash += overlap(box, o.box)
    for (const o of pills) clash += overlap(box, o)
    for (const o of marks) clash += overlap(box, o)
    for (const o of cubes) clash += overlap(box, o) * 0.4
    clash += (Math.max(0, -box.x) + Math.max(0, box.x + box.w - W)) * box.h
  })
  pills.forEach((a, i) => pills.slice(i + 1).forEach((b) => (clash += overlap(a, b))))
  return { places, k, at, cubes, pills, pillMove, placed, clash }
}

function IsoBlocks({ nodes, links, width }: { nodes: FigNode[]; links: FigLink[]; width: number }) {
  const uid = useSafeId()
  const { hot } = useContext(Hot)
  const W = width
  const narrow = W < 480
  const flat = blockPlaces(nodes, narrow)
  // A phone shrinks the blocks but not the words, so labels can land on each other. There is room
  // below, so try the blocks further apart that way, and keep the first spread that is clearly better.
  let plan = layoutBlocks(nodes, links, W, narrow, flat)
  if (narrow && plan.clash > 60)
    for (const by of [1.4, 1.8, 2.2, 2.6, 3, 3.4]) {
      const next = layoutBlocks(nodes, links, W, narrow, spread(flat, by))
      if (next.clash < plan.clash * 0.8) plan = next
      if (plan.clash <= 60) break
    }
  const { places, k, at, cubes, pills, pillMove, placed } = plan

  // everything must start below the top edge
  const top = Math.min(0, ...placed.map((p) => p.box.y - 6))
  const shift = -top
  const H = Math.ceil(
    Math.max(...placed.map((p) => p.box.y + p.box.h), ...cubes.map((c) => c.y + c.h + 14), ...pills.map((p) => p.y + p.h)) + shift + 16,
  )
  const proj = (x: number, y: number, z = 0): P2 => {
    const p = at(x, y, z)
    return [p[0], p[1] + shift]
  }
  const lines = linkPaths(links, places, (x, y) => proj(x, y, HC))
  const shadows = linkPaths(links, places, (x, y) => proj(x, y))

  // the ground grid, faded at the edges
  const gx0 = Math.floor(Math.min(...places.map((p) => p[0]))) - 2
  const gx1 = Math.ceil(Math.max(...places.map((p) => p[0]))) + 3
  const gy0 = Math.floor(Math.min(...places.map((p) => p[1]))) - 2
  const gy1 = Math.ceil(Math.max(...places.map((p) => p[1]))) + 3
  const grid: string[] = []
  for (let x = gx0; x <= gx1; x += 0.5) {
    const a = proj(x, gy0)
    const b = proj(x, gy1)
    grid.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`)
  }
  for (let y = gy0; y <= gy1; y += 0.5) {
    const a = proj(gx0, y)
    const b = proj(gx1, y)
    grid.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`)
  }

  // draw back to front
  const order = places.map((p, i) => i).sort((a, b) => places[a][0] + places[a][1] - (places[b][0] + places[b][1]) || places[a][0] - places[b][0])
  const blur = Math.max(3, k * 0.09)
  const mid = proj((gx0 + gx1) / 2, (gy0 + gy1) / 2)

  return (
    <div className="fg-iso fg-blocks" style={{ height: H }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
          <filter id={`${uid}-sh`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation={blur} />
          </filter>
          <filter id={`${uid}-ls`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={Math.max(1.5, k * 0.03)} />
          </filter>
          <radialGradient id={`${uid}-fade`} cx={mid[0]} cy={mid[1]} r={Math.max(W, H) * 0.55} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id={`${uid}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <rect width={W} height={H} fill={`url(#${uid}-fade)`} />
          </mask>
        </defs>
        <path className="fg-grid" d={grid.join('')} mask={`url(#${uid}-m)`} />
        {places.map(([x, y], i) => (
          <polygon key={i} className="fg-shadow" filter={`url(#${uid}-sh)`} points={pts([proj(x + 0.08, y + 0.14), proj(x + 1.16, y + 0.14), proj(x + 1.16, y + 1.22), proj(x + 0.08, y + 1.22)])} />
        ))}
        {shadows.map((lp, i) => (
          <path key={i} className="fg-link-shadow fg-rv" style={vars({ '--i': nodes.length + i })} d={lp.d} filter={`url(#${uid}-ls)`} />
        ))}
        {order.map((i) => {
          const [x, y] = places[i]
          const nd = nodes[i]
          const face: [P2, P2, P2, P2] = [proj(x, y, HC), proj(x + 1, y, HC), proj(x + 1, y + 1, HC), proj(x, y + 1, HC)]
          return (
            <g key={i} className="fg-rv fg-drop" style={vars({ '--i': i })}>
              <g className={`fg-lift ${nd.mark && hot === nd.mark ? 'on' : ''}`}>
                <IsoBox top={face} h={HC * k} tone={nd.tone} icon={nd.icon} />
              </g>
            </g>
          )
        })}
        {lines.map((lp, i) => (
          <g key={i} className="fg-link fg-rv" style={vars({ '--i': nodes.length + i })}>
            <path d={lp.d} />
            {lp.heads.map((h, j) => (
              <polygon key={j} points={pts(h)} />
            ))}
          </g>
        ))}
      </svg>
      {lines.map((lp, i) =>
        links[i].label ? (
          <span key={i} className="fg-linklabel fg-rv" style={vars({ '--i': nodes.length + i }, { left: lp.label[0] + pillMove[i][0], top: lp.label[1] + pillMove[i][1] })}>
            {links[i].label}
          </span>
        ) : null,
      )}
      {nodes.map((nd, i) => {
        const { box, side } = placed[i]
        const [x, y] = places[i]
        const mk = side === 'above' ? proj(x + 1, y, HC) : proj(x, y, HC)
        return (
          <BlockLabel
            key={i}
            node={nd}
            i={i}
            side={side}
            style={{ left: box.x, top: box.y + shift, width: box.w }}
            mark={side === 'above' ? { left: mk[0] + 8, top: mk[1] - 4 } : { left: mk[0], top: mk[1] - 12 }}
          />
        )
      })}
    </div>
  )
}

function BlockLabel({ node, i, side, style, mark }: { node: FigNode; i: number; side: Side; style: CSSProperties; mark: CSSProperties }) {
  const on = useOn(node.mark)
  return (
    <>
      <div className={`fg-blabel ${side} fg-rv ${on}`} style={vars({ '--i': i }, style)}>
        <b>{node.label}</b>
        {node.detail ? <small>{node.detail}</small> : null}
      </div>
      <Mark n={node.mark} className="fg-mk-abs" style={mark} />
    </>
  )
}

function Iso({ variant, nodes, links }: { variant: string; nodes: FigNode[]; links: FigLink[] }) {
  const [ref, w] = useWidth<HTMLDivElement>()
  return (
    <div ref={ref} className={`fg-isowrap ${w ? 'ready' : ''}`}>
      {w ? variant === 'stack' ? <IsoStack nodes={nodes} width={w} /> : <IsoBlocks nodes={nodes} links={links} width={w} /> : <div className="fg-iso-wait" />}
    </div>
  )
}

/* ───────── compare ───────── */

const Tick = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5.5 12.5l4 4 9-9" />
  </svg>
)
const Cross = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 7l10 10M17 7L7 17" />
  </svg>
)

function Card({ side, i }: { side: FigSide; i: number }) {
  const on = useOn(side.mark)
  const raw = side.text.join('\n').replace(/^\n+|\n+$/g, '')
  // plain sentences flow to the card's width; anything that looks like code keeps its own lines
  const prose = !/[{}()[\];=<>#`]|^\s|--/m.test(raw)
  const text = prose
    ? raw
        .split('\n')
        .reduce<string[]>((out, l) => (out.length && continues(out[out.length - 1], l) ? [...out.slice(0, -1), `${out[out.length - 1]} ${l}`] : [...out, l]), [])
        .join('\n')
    : raw
  return (
    <section className={`fg-card fg-c-${side.tone} fg-rv ${on}`} style={vars({ '--i': i })}>
      <header>
        {side.tone !== 'plain' ? <span className="fg-cbadge">{side.tone === 'good' ? <Tick /> : <Cross />}</span> : null}
        <p>
          {side.tone !== 'plain' ? <span className="fg-sr">{side.tone === 'good' ? 'Stronger: ' : 'Weaker: '}</span> : null}
          {side.heading}
        </p>
        <Mark n={side.mark} />
      </header>
      {text ? <pre className="fg-quote">{text}</pre> : null}
      {side.pros.length || side.cons.length ? (
        <ul className="fg-points">
          {side.pros.map((p, j) => (
            <li key={`p${j}`} className="pro">
              <Tick />
              <span>
                <span className="fg-sr">Strength: </span>
                {p}
              </span>
            </li>
          ))}
          {side.cons.map((p, j) => (
            <li key={`c${j}`} className="con">
              <Cross />
              <span>
                <span className="fg-sr">Weakness: </span>
                {p}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function Compare({ sides }: { sides: FigSide[] }) {
  return (
    <div className="fg-cmp">
      {sides[0] ? <Card side={sides[0]} i={0} /> : null}
      {sides.length === 2 ? (
        <span className="fg-vs" aria-hidden="true">
          <span>vs</span>
        </span>
      ) : null}
      {sides[1] ? <Card side={sides[1]} i={1} /> : null}
    </div>
  )
}

/* ───────── the accessible name ───────── */

const andList = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`)
const WINDOW_WORD: Record<string, string> = { terminal: 'A terminal session', editor: 'A code editor', chat: 'A chat', browser: 'A web page' }

function describe(p: ParsedFigure, f: FigureDoc): string {
  switch (p.kind) {
    case 'window': {
      const n = p.lines.filter((l) => l.role !== 'gap').length
      return `${WINDOW_WORD[p.variant] ?? 'A window'} of ${n} ${n === 1 ? 'line' : 'lines'}`
    }
    case 'flow': {
      const labels = p.nodes.map((n) => n.label)
      return p.variant === 'loop' ? `A loop of ${labels.length} steps: ${labels.join(', then ')}, and back to ${labels[0]}` : `A flow of ${labels.length} steps: ${labels.join(', then ')}`
    }
    case 'iso': {
      const labels = p.nodes.map((n) => n.label)
      if (p.variant === 'stack') return `A stack of ${labels.length} layers, from the top: ${andList(labels)}`
      const links = p.links.map((l) => `${p.nodes[l.from].label} ${l.both ? 'and' : 'to'} ${p.nodes[l.to].label}${l.label ? ` (${l.label})` : ''}`)
      return `A diagram of ${labels.length} blocks: ${andList(labels)}${links.length ? `. Links: ${links.join('; ')}` : ''}`
    }
    case 'compare':
      return `Two versions side by side: ${p.sides.map((s) => `${s.tone === 'bad' ? 'weaker, ' : s.tone === 'good' ? 'stronger, ' : ''}${s.heading}`).join('; ')}`
    default:
      return f.alt
  }
}

/** Nothing worth drawing? */
function isEmpty(p: ParsedFigure, f: FigureDoc) {
  switch (p.kind) {
    case 'window':
      return !p.lines.length
    case 'flow':
    case 'iso':
      return !p.nodes.some((n) => n.label)
    case 'compare':
      return !p.sides.some((s) => s.heading || s.text.some((t) => t.trim()))
    default:
      return !f.src.trim()
  }
}

/* ───────── the figure ───────── */

export function Figure({ f, className = '' }: { f: FigureDoc; className?: string }) {
  const id = useSafeId()
  const [hot, setHot] = useState(0)
  const ref = useRef<HTMLElement>(null)
  const kind = f?.kind
  const variant = f?.variant ?? ''
  const body = f?.body ?? ''
  const p = useMemo<ParsedFigure | null>(() => {
    if (!(FIGURE_KINDS as readonly string[]).includes(kind)) return null
    try {
      return parseFigure({ kind, variant, body })
    } catch {
      return null
    }
  }, [kind, variant, body])

  // play the entrance once, when the figure first scrolls into view
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer = 0
    el.dataset.play = 'wait'
    const io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return
        el.dataset.play = 'in'
        io.disconnect()
        timer = window.setTimeout(() => {
          el.dataset.play = 'done'
        }, 2600)
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
      delete el.dataset.play
    }
  }, [])

  const rawNotes = f?.notes
  const notes = useMemo(() => (Array.isArray(rawNotes) ? rawNotes.map((n) => (typeof n === 'string' ? n : '')) : []), [rawNotes])
  const ctx = useMemo<HotState>(() => ({ hot, set: setHot, id, count: notes.length }), [hot, id, notes.length])

  if (!p || isEmpty(p, f)) return null
  const title = (f.title ?? '').trim()
  const hasNotes = notes.some((t) => t.trim())
  const label = [title, describe(p, f)].filter(Boolean).join('. ')

  let pic: ReactNode
  switch (p.kind) {
    case 'window':
      pic =
        p.variant === 'chat' ? <Chat title={title} lines={p.lines} /> : p.variant === 'browser' ? <Browser title={title} lines={p.lines} /> : <Terminal title={title} lines={p.lines} code={p.variant === 'editor'} />
      break
    case 'flow':
      pic = p.variant === 'loop' ? <FlowLoop nodes={p.nodes} /> : <FlowLine nodes={p.nodes} />
      break
    case 'iso':
      pic = <Iso variant={p.variant} nodes={p.nodes} links={p.links} />
      break
    case 'compare':
      pic = <Compare sides={p.sides} />
      break
    default:
      pic = (
        <div className="fg-image">
          {/* an author's picture can live anywhere, so this stays a plain img */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={f.src} alt={f.alt || title} loading="lazy" decoding="async" />
        </div>
      )
  }

  return (
    <Hot.Provider value={ctx}>
      <figure ref={ref} className={`fg fg-k-${p.kind} fg-v-${p.kind === 'compare' ? 'cards' : p.kind === 'image' ? 'plain' : p.variant} ${p.kind === 'iso' && p.variant === 'blocks' && p.nodes.length >= 5 ? 'fg-wide' : ''} ${className}`.replace(/\s+/g, ' ').trim()}>
        {title ? <figcaption className={p.kind === 'window' ? 'fg-sr' : 'fg-title'}>{title}</figcaption> : null}
        <div className={`fg-body ${hasNotes ? 'has-notes' : ''}`}>
          <div className="fg-pic" {...(p.kind === 'image' ? {} : { role: 'group', 'aria-label': label })}>
            {pic}
          </div>
          {hasNotes ? <Notes notes={notes} /> : null}
        </div>
      </figure>
    </Hot.Provider>
  )
}

export default Figure
