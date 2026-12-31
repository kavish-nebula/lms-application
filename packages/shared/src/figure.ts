/* ───────── Figures: pictures written as a few lines of text ─────────
   A figure is drawn by the player from plain lines, so an author never needs a
   drawing tool, every figure matches the app's look, and a figure can be
   edited like any other text. There are five kinds:

     window   an app window: a terminal, a code editor, a chat or a browser
     flow     boxes joined by arrows, in a line or as a loop
     iso      an isometric picture: a stack of layers, or blocks joined by links
     compare  two cards side by side (a weak version and a strong one)
     image    a picture file, with a description

   Numbered notes sit next to the picture. Writing {1} at the end of a line in
   the body puts marker 1 on that line, box or block; note 1 explains it.
   This file is shared by the player, the Studio preview and the publish checks. */

export const FIGURE_KINDS = ['window', 'flow', 'iso', 'compare', 'image'] as const
export type FigureKind = (typeof FIGURE_KINDS)[number]
export const FIGURE_KIND_LABEL: Record<FigureKind, string> = { window: 'App window', flow: 'Flow', iso: 'Isometric', compare: 'Side by side', image: 'Picture file' }

export const FIGURE_VARIANTS: Record<FigureKind, readonly string[]> = {
  window: ['terminal', 'editor', 'chat', 'browser'],
  flow: ['line', 'loop'],
  iso: ['stack', 'blocks'],
  compare: ['cards'],
  image: ['plain'],
}

export const TONES = ['teal', 'plum', 'rust', 'sand', 'slate', 'green'] as const
export type Tone = (typeof TONES)[number]

/** Line icons a box or block can carry. */
export const ICONS = [
  'terminal', 'code', 'file', 'folder', 'globe', 'gear', 'person', 'team', 'agent', 'chat', 'check', 'lock', 'key', 'database', 'cloud',
  'plug', 'book', 'bolt', 'eye', 'search', 'branch', 'warning', 'list', 'brain', 'tool', 'test', 'doc', 'mail', 'calendar', 'chart', 'server', 'shield',
] as const
export type IconName = (typeof ICONS)[number]

export interface FigureDoc {
  kind: FigureKind
  /** window: terminal | editor | chat | browser. flow: line | loop. iso: stack | blocks. compare: cards. image: plain */
  variant: string
  /** the window title, file name or heading over the picture */
  title: string
  /** the picture itself, written as lines (see the grammar below) */
  body: string
  /** numbered notes shown beside the picture; {n} in the body places marker n */
  notes: string[]
  /** image only */
  src: string
  alt: string
}

/** The picture on its own, for a test question: its notes explain what to see, which would give the answer away. */
export const withoutNotes = (f: FigureDoc): FigureDoc => ({ ...f, notes: [], body: f.body.replace(/ *\{\d+\}/g, '') })

export const emptyFigure = (kind: FigureKind = 'window'): FigureDoc => ({ kind, variant: FIGURE_VARIANTS[kind][0], title: '', body: '', notes: [], src: '', alt: '' })

/* ───────── The grammar, per kind ─────────

   window: one line per line of the window. The first character says what it is:
     > text   something the person types (a prompt, or a chat message)
     $ text   a shell command
     ~ text   something the agent does (reads a file, runs a tool)
     ? text   a question or permission request waiting for an answer
     + text   a line added (a diff)
     - text   a line removed (a diff)
     = text   a success line
     ! text   a warning or an error
     # text   a quiet comment
     text     ordinary output
   In a chat window, plain lines are the assistant's reply.

   flow and iso: one box or block per line, fields split by |
     Label | detail | icon | tone
   Only the label is needed. iso blocks may add a grid place, @column,row
   (for example @1,0); without one they are laid out for you. Links between
   iso blocks are lines of their own:  Label A -> Label B : what flows
   (use <-> for both ways).

   compare: two halves split by a line holding only ---. Each half starts with
   a heading, written "bad: Heading", "good: Heading" or just "Heading".
   Then the text of the card, then optional points: "= point" (a strength)
   and "! point" (a weakness). */

export type LineRole = 'user' | 'cmd' | 'agent' | 'ask' | 'add' | 'del' | 'ok' | 'warn' | 'dim' | 'out' | 'gap'

export interface FigLine {
  role: LineRole
  text: string
  mark: number
}

export interface FigNode {
  label: string
  detail: string
  icon: IconName | ''
  tone: Tone
  mark: number
  at: [number, number] | null
}

export interface FigLink {
  from: number
  to: number
  label: string
  both: boolean
}

export interface FigSide {
  tone: 'good' | 'bad' | 'plain'
  heading: string
  text: string[]
  pros: string[]
  cons: string[]
  mark: number
}

export type ParsedFigure =
  | { kind: 'window'; variant: string; lines: FigLine[] }
  | { kind: 'flow'; variant: string; nodes: FigNode[] }
  | { kind: 'iso'; variant: string; nodes: FigNode[]; links: FigLink[] }
  | { kind: 'compare'; sides: FigSide[] }
  | { kind: 'image' }

const ROLE: Record<string, LineRole> = { '>': 'user', $: 'cmd', '~': 'agent', '?': 'ask', '+': 'add', '-': 'del', '=': 'ok', '!': 'warn', '#': 'dim' }

/** Pull a trailing {n} marker off a line. */
function takeMark(line: string): [string, number] {
  const m = /\s*\{(\d{1,2})\}\s*$/.exec(line)
  return m ? [line.slice(0, m.index), Number(m[1])] : [line, 0]
}

const lines = (body: string) => body.replace(/\r/g, '').split('\n')

function parseNode(raw: string, i: number): FigNode {
  let [line, mark] = takeMark(raw.trim())
  let at: [number, number] | null = null
  const pos = /\s*@(\d{1,2}),(\d{1,2})\s*$/.exec(line)
  if (pos) {
    at = [Number(pos[1]), Number(pos[2])]
    line = line.slice(0, pos.index)
  }
  // a marker may also sit before the grid place
  if (!mark) [line, mark] = takeMark(line)
  const [label = '', detail = '', icon = '', tone = ''] = line.split('|').map((s) => s.trim())
  return {
    label,
    detail,
    icon: (ICONS as readonly string[]).includes(icon) ? (icon as IconName) : '',
    tone: (TONES as readonly string[]).includes(tone) ? (tone as Tone) : TONES[i % 4],
    mark,
    at,
  }
}

const LINK = /^(.+?)\s*(<->|->)\s*(.+?)(?:\s*:\s*(.*))?$/

export function parseFigure(f: Pick<FigureDoc, 'kind' | 'variant' | 'body'>): ParsedFigure {
  const variant = FIGURE_VARIANTS[f.kind]?.includes(f.variant) ? f.variant : (FIGURE_VARIANTS[f.kind]?.[0] ?? '')
  if (f.kind === 'window') {
    const out: FigLine[] = []
    for (const raw of lines(f.body)) {
      const [line, mark] = takeMark(raw)
      if (!line.trim()) {
        out.push({ role: 'gap', text: '', mark })
        continue
      }
      // a mark counts only at the very start of the line and followed by a space, so indented file
      // content (a YAML "  - item", a Markdown "  # note") and values like "-1" or "+5%" stay as written
      const role = ROLE[line[0]]
      if (role && (line[1] === ' ' || line.length === 1)) out.push({ role, text: line.slice(2), mark })
      else out.push({ role: 'out', text: line, mark })
    }
    // drop blank lines at either end
    while (out.length && out[0].role === 'gap' && !out[0].mark) out.shift()
    while (out.length && out[out.length - 1].role === 'gap' && !out[out.length - 1].mark) out.pop()
    return { kind: 'window', variant, lines: out }
  }
  if (f.kind === 'flow') {
    return { kind: 'flow', variant, nodes: lines(f.body).filter((l) => l.trim()).map(parseNode) }
  }
  if (f.kind === 'iso') {
    const nodes: FigNode[] = []
    const pending: { a: string; b: string; label: string; both: boolean }[] = []
    for (const raw of lines(f.body)) {
      if (!raw.trim()) continue
      const l = LINK.exec(raw.trim())
      if (l && !raw.includes('|')) pending.push({ a: l[1].trim(), b: l[3].trim(), label: (l[4] ?? '').trim(), both: l[2] === '<->' })
      else nodes.push(parseNode(raw, nodes.length))
    }
    const find = (s: string) => nodes.findIndex((n) => n.label.toLowerCase() === s.toLowerCase())
    const links = pending.map((p) => ({ from: find(p.a), to: find(p.b), label: p.label, both: p.both })).filter((k) => k.from >= 0 && k.to >= 0 && k.from !== k.to)
    return { kind: 'iso', variant, nodes, links }
  }
  if (f.kind === 'compare') {
    const halves: string[][] = [[]]
    for (const raw of lines(f.body)) {
      if (raw.trim() === '---') halves.push([])
      else halves[halves.length - 1].push(raw)
    }
    const sides = halves.map((h): FigSide => {
      const body = h.filter((l, i) => l.trim() || (i > 0 && i < h.length - 1))
      while (body.length && !body[0].trim()) body.shift()
      const [head0 = '', ...rest] = body
      const [head, mark] = takeMark(head0.trim())
      const t = /^(good|bad)\s*:\s*/i.exec(head)
      const side: FigSide = { tone: t ? (t[1].toLowerCase() as 'good' | 'bad') : 'plain', heading: t ? head.slice(t[0].length) : head, text: [], pros: [], cons: [], mark }
      for (const r of rest) {
        const s = r.trimStart()
        if (s.startsWith('= ')) side.pros.push(s.slice(2))
        else if (s.startsWith('! ')) side.cons.push(s.slice(2))
        else side.text.push(r)
      }
      while (side.text.length && !side.text[side.text.length - 1].trim()) side.text.pop()
      return side
    })
    return { kind: 'compare', sides }
  }
  return { kind: 'image' }
}

/** Every marker number placed in a parsed figure. */
export function marksOf(p: ParsedFigure): number[] {
  if (p.kind === 'window') return p.lines.map((l) => l.mark).filter(Boolean)
  if (p.kind === 'flow' || p.kind === 'iso') return p.nodes.map((n) => n.mark).filter(Boolean)
  if (p.kind === 'compare') return p.sides.map((s) => s.mark).filter(Boolean)
  return []
}

/** Problems that would make a figure draw badly or not at all. Empty when it is fine. */
export function figureIssues(f: FigureDoc): string[] {
  const out: string[] = []
  if (!(FIGURE_KINDS as readonly string[]).includes(f.kind)) return ['Pick what kind of picture this is.']
  if (!FIGURE_VARIANTS[f.kind].includes(f.variant)) return [`There is no "${f.variant}" kind of ${f.kind} picture. Use ${FIGURE_VARIANTS[f.kind].join(', ')}.`]
  if (f.kind === 'image') {
    if (!f.src.trim()) out.push('The picture needs a file address.')
    if (!f.alt.trim()) out.push('The picture needs a description for people who cannot see it.')
    return out
  }
  if (!f.body.trim()) return ['The picture is empty: write its lines.']
  const p = parseFigure(f)
  const marks = marksOf(p)
  const high = marks.find((m) => m > f.notes.length || m < 1)
  if (high) out.push(`Marker {${high}} has no note ${high} to go with it.`)
  if (p.kind === 'window' && p.lines.length > 22) out.push('A window shows at most 22 lines; split it into two steps.')
  if (p.kind === 'flow' && (p.nodes.length < 2 || p.nodes.length > 7)) out.push('A flow needs 2 to 7 boxes.')
  if (p.kind === 'iso') {
    if (p.nodes.length < 1 || p.nodes.length > (p.variant === 'stack' ? 6 : 8)) out.push(p.variant === 'stack' ? 'A stack holds 1 to 6 layers.' : 'An isometric picture holds 1 to 8 blocks.')
    const raw = lines(f.body).filter((l) => LINK.test(l.trim()) && !l.includes('|')).length
    if (raw > p.links.length) out.push('A link names a block that is not in the picture (check the spelling of both labels).')
    if (p.variant === 'stack' && p.links.length) out.push('Links are drawn only between blocks, not in a stack.')
  }
  if (p.kind === 'compare' && (p.sides.length !== 2 || p.sides.some((s) => !s.heading))) out.push('Side by side needs two halves split by a line of ---, each starting with a heading.')
  if ((p.kind === 'flow' || p.kind === 'iso') && p.nodes.some((n) => !n.label)) out.push('Every box or block needs a label.')
  return out
}
