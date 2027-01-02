/* ───────── Tool screens: the panels of a mock tool, written as lines ─────────
   A worked scene is acted out in a simplified drawing of the tool the module is
   about, and a practice task shows what the learner should see in the real one.
   Both are written as plain lines, so an author never needs a drawing tool.
   This file is shared by the player and the content checker: no imports at run
   time, so the checker can load it straight into Node.

   Every line of a panel may start with a sign:
     ! text   weak or wrong (shown as such once the marks land)
     = text   good
     ~ text   something the tool did
     ? text   something it asks

   What the rest of a line means depends on the panel:
     doc      a document: "# heading", "- point", "1. step", or plain text. The note hangs on the first "!" or "=" line
     file     a text file, line by line
     page     a web page in a browser: "# heading", "[From 3 March] [To 7 March]" for boxes, "a | b | c" for table rows
              (the first row is the head), or plain text
     table    a table without the browser: "a | b | c" rows and plain text
     files    changed files: "path | +12 -3"
     diff     "@ file", "+ added", "- removed", or an unchanged line; "!" in front marks the line with the problem
     tools    a server's tools: "name | what it does"
     context  what fills the model's memory: "label | share", in percent
     ask      a question the tool puts to the person: the buttons are the answers */

export const SCENE_UIS = ['chat', 'antigravity', 'claude-code', 'inspector', 'agent'] as const
export type SceneUi = (typeof SCENE_UIS)[number]

export const PANE_KINDS = ['doc', 'file', 'page', 'table', 'files', 'diff', 'tools', 'context', 'ask'] as const
export type PaneKind = (typeof PANE_KINDS)[number]

export interface PaneDoc {
  kind: PaneKind
  /** the tab, the file name, the address or the question */
  title: string
  body: string
  /** a comment somebody left on it */
  note: string
  /** the buttons under it; the one that starts with "*" is the one pressed */
  buttons: string[]
  /** already on the screen when the scene starts, instead of arriving with the reply */
  early: boolean
}

export type LineTone = '' | 'bad' | 'good' | 'did' | 'asks'
export interface ToneLine {
  tone: LineTone
  text: string
}

const TONES: Record<string, LineTone> = { '!': 'bad', '=': 'good', '~': 'did', '?': 'asks' }

/** One line and what its first sign makes it. */
export function toneOf(line: string): ToneLine {
  const m = /^([!=~?]) (.*)$/.exec(line)
  return m ? { tone: TONES[m[1]], text: m[2] } : { tone: '', text: line }
}

/** The lines of a reply, without the empty ones. */
export const linesOf = (text: string): ToneLine[] =>
  text
    .split('\n')
    .filter((l) => l.trim())
    .map(toneOf)

/** The lines of a panel. A file or a diff keeps its empty lines and its indents. */
export const paneLines = (p: PaneDoc): ToneLine[] => (p.kind === 'file' ? p.body.split('\n').map(toneOf) : p.kind === 'diff' ? p.body.split('\n').map((l) => (l.startsWith('!') ? { tone: 'bad' as const, text: l.slice(1) } : { tone: '' as const, text: l })) : linesOf(p.body))

export const cells = (text: string) => text.split('|').map((c) => c.trim())
export const isRow = (text: string) => text.includes(' | ')

/** "[From 3 March] [To 7 March]" as its boxes, or null for any other line. */
export function boxesOf(text: string): string[] | null {
  const t = text.trim()
  return /^(\[[^\]]+\]\s*)+$/.test(t) ? [...t.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]) : null
}

/** One round of an agent's loop, from "Round 2, gather: read_document(…)". */
export function turnOf(text: string): { n: number; phase: string; call: string } | null {
  const m = /^Round (\d+), (gather|act|check): (.+)$/.exec(text)
  return m ? { n: Number(m[1]), phase: m[2], call: m[3] } : null
}

/**
 * A reply as the tool calls in it, each with what came back. After an empty line the tool speaks for
 * itself again: those lines come as a group without a call.
 */
export function callsOf(reply: string): { call: string; lines: ToneLine[] }[] {
  const out: { call: string; lines: ToneLine[] }[] = []
  let own = true
  for (const raw of reply.split('\n')) {
    if (!raw.trim()) {
      own = true
      continue
    }
    const l = toneOf(raw)
    if (l.tone === 'did') out.push({ call: l.text, lines: [] })
    else if (own) out.push({ call: '', lines: [l] })
    else out[out.length - 1].lines.push(l)
    own = false
  }
  return out
}

export const pressed = (b: string) => b.startsWith('*')
export const buttonText = (b: string) => b.replace(/^\*/, '')

const KIND_SAYS: Record<PaneKind, string> = {
  doc: 'Document',
  file: 'File',
  page: 'Web page',
  table: 'Table',
  files: 'Changed files',
  diff: 'Changes',
  tools: 'Tools',
  context: 'What the model can see',
  ask: 'It asks',
}

/** A panel in words, for a screen reader and for the person who approves the content. */
export function paneText(p: PaneDoc): string {
  const said = paneLines(p)
    .map((l) => l.text.replace(/^(#+|@) /, '').replace(/ \| /g, ', ').trim().replace(/\.$/, ''))
    .filter(Boolean)
    .join('. ')
  const chosen = p.buttons.find(pressed)
  return [`${KIND_SAYS[p.kind]}, ${p.title}${said ? `: ${said}` : ''}.`, p.note ? `Comment: ${p.note}` : '', p.buttons.length ? `Choices: ${p.buttons.map(buttonText).join(', ')}.` : '', chosen ? `Chosen: ${buttonText(chosen)}.` : ''].filter(Boolean).join(' ')
}

/** What is wrong with a panel, in words an author can act on. */
export function paneIssues(p: PaneDoc): string[] {
  const out: string[] = []
  if (!p.title.trim()) out.push('a panel has no title')
  if (p.kind !== 'ask' && !p.body.trim()) out.push(`the panel "${p.title}" is empty`)
  if (p.kind === 'ask' && p.buttons.length < 2) out.push(`the question "${p.title}" needs at least two answers`)
  if (p.buttons.filter(pressed).length > 1) out.push(`the panel "${p.title}" has two buttons pressed`)
  const rows = linesOf(p.body).filter((l) => isRow(l.text))
  if (p.kind === 'page' || p.kind === 'table') {
    const n = rows[0] ? cells(rows[0].text).length : 0
    if (rows.some((r) => cells(r.text).length !== n)) out.push(`the rows of "${p.title}" do not all have ${n} columns`)
    if (p.kind === 'table' && rows.length < 2) out.push(`the table "${p.title}" needs a head and at least one row`)
  }
  if (p.kind === 'context') {
    const shares = rows.map((r) => Number(cells(r.text)[1]))
    if (!shares.length || shares.some((s) => !(s > 0))) out.push(`every line of "${p.title}" needs a label and a share`)
    else if (shares.reduce((a, b) => a + b, 0) > 100) out.push(`the shares in "${p.title}" add up to more than 100`)
  }
  return out
}
