'use client'

import { useEffect, useId, useState } from 'react'
import { I, P, Svg } from '@/components/module/kit'
import Link from 'next/link'
import { Figure } from '@/components/module/figure'
import { criteriaMet, emptyItem, newKey } from '@knowlab/shared/rules'
import { FIGURE_KINDS, FIGURE_KIND_LABEL, FIGURE_VARIANTS, emptyFigure, figureIssues, type FigureDoc, type FigureKind } from '@knowlab/shared/figure'
import { ITEM_KINDS, ITEM_KIND_LABEL, type ItemDoc, type ItemKind } from '@knowlab/shared/types'
import { Dialog } from '@/components/shell/ui'
import { currentVoice, speak, stopVoice, useAudio } from '@/lib/library/audio'

/** A key that is never handed out twice, so work saved against a deleted block cannot attach itself to a new one. */
const freshKey = (prefix: string, used: string[]): string => {
  for (;;) {
    const k = prefix + Math.random().toString(36).slice(2, 8)
    if (!used.includes(k)) return k
  }
}

/* ───────── Form pieces for the Content Studio editors ─────────
   Every control is labelled, shows its length limit, and is disabled as a
   group by the <fieldset disabled> the editor wraps a locked module in. */

interface Base {
  label: string
  hint?: React.ReactNode
  /** hide the label visually (it is still read out) */
  quiet?: boolean
}

function Shell({ id, label, hint, quiet, count, children }: Base & { id: string; count?: string; children: React.ReactNode }) {
  return (
    <div className="ax-field">
      <label htmlFor={id} className={quiet ? 'sr-only' : ''}>
        {label} {count ? <small>{count}</small> : null}
      </label>
      {children}
      {hint ? <p>{hint}</p> : null}
    </div>
  )
}

export function Text({
  value,
  onChange,
  max,
  placeholder,
  type = 'text',
  ...b
}: Base & {
  value: string
  onChange: (v: string) => void
  max: number
  placeholder?: string
  type?: 'text' | 'url'
}) {
  const id = useId()
  return (
    <Shell id={id} {...b} count={value.length > max * 0.7 ? `${value.length}/${max}` : undefined}>
      <input id={id} type={type} className="ax-input" value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Shell>
  )
}

/** An input for a value kept in parsed form (numbers, a list of phrases): what is typed stays as typed until the field is left. */
export function TypedInput({ value, onText, ...rest }: { value: string; onText: (v: string) => void } & Omit<React.ComponentProps<'input'>, 'value' | 'onChange' | 'onBlur'>) {
  const [text, setText] = useState<string | null>(null)
  return (
    <input
      className="ax-input"
      {...rest}
      value={text ?? value}
      onChange={(e) => {
        setText(e.target.value)
        onText(e.target.value)
      }}
      onBlur={() => setText(null)}
    />
  )
}

export function TypedText({ value, onChange, max, ...b }: Base & { value: string; onChange: (v: string) => void; max: number }) {
  const id = useId()
  return (
    <Shell id={id} {...b}>
      <TypedInput id={id} value={value} maxLength={max} onText={onChange} />
    </Shell>
  )
}

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0)

export function Area({
  value,
  onChange,
  max,
  placeholder,
  rows = 3,
  tall,
  words,
  ...b
}: Base & {
  value: string
  onChange: (v: string) => void
  max: number
  placeholder?: string
  rows?: number
  tall?: boolean
  words?: boolean
}) {
  const id = useId()
  const count = words ? `${wordCount(value)} words` : value.length > max * 0.7 ? `${value.length}/${max}` : undefined
  return (
    <Shell id={id} {...b} count={count}>
      <textarea id={id} className={`ax-area ${tall ? 'tall' : ''}`} rows={rows} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Shell>
  )
}

export function Num({
  value,
  onChange,
  min,
  max,
  step = 1,
  ...b
}: Base & {
  value: number
  onChange: (v: number) => void
  min: number
  max: number
  step?: number
}) {
  const id = useId()
  // what is being typed is kept as text and only checked when the field is left, so "75" can be typed over "80"
  const [text, setText] = useState<string | null>(null)
  return (
    <Shell id={id} {...b}>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        className="ax-input"
        value={text ?? (Number.isFinite(value) ? value : '')}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          setText(e.target.value)
          const n = e.target.valueAsNumber
          if (Number.isFinite(n) && n >= min && n <= max) onChange(n)
        }}
        onBlur={(e) => {
          const n = e.target.valueAsNumber
          if (Number.isFinite(n)) onChange(Math.min(max, Math.max(min, n)))
          setText(null)
        }}
      />
    </Shell>
  )
}

export function Pick<T extends string>({
  value,
  onChange,
  options,
  ...b
}: Base & {
  value: T
  onChange: (v: T) => void
  options: readonly (readonly [T, string])[]
}) {
  const id = useId()
  return (
    <Shell id={id} {...b}>
      <select id={id} className="ax-select" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </Shell>
  )
}

export function Toggle({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="mx-switch sx-toggle">
      <span>
        <b>{label}</b>
        {hint ? <small>{hint}</small> : null}
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <i aria-hidden="true" />
    </label>
  )
}

/** Short labels typed one at a time: Enter or a comma adds one, Backspace on an empty box removes the last. */
export function Tags({
  value,
  onChange,
  max,
  placeholder,
  ...b
}: Base & {
  value: string[]
  onChange: (v: string[]) => void
  max: number
  placeholder?: string
}) {
  const id = useId()
  const [text, setText] = useState('')
  const add = (raw: string) => {
    const next = [...value]
    for (const part of raw.split(',')) {
      const t = part.trim().slice(0, 48)
      if (t && next.length < max && !next.some((x) => x.toLowerCase() === t.toLowerCase())) next.push(t)
    }
    if (next.length !== value.length) onChange(next)
    setText('')
  }
  return (
    <Shell id={id} {...b} count={`${value.length}/${max}`}>
      <div className="sx-tags">
        {value.map((t) => (
          <span key={t} className="cx-chip">
            {t}
            <button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}>
              <Svg d={P.close} />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={text}
          placeholder={value.length >= max ? '' : placeholder}
          disabled={value.length >= max}
          onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setText(e.target.value))}
          onBlur={() => text.trim() && add(text)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add(text)
            } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1))
          }}
        />
      </div>
    </Shell>
  )
}

const swap = <T,>(list: T[], i: number, j: number) => {
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

/** Up / down / remove for one entry of a list. */
export function RowTools({ i, n, what, onMove, onRemove }: { i: number; n: number; what: string; onMove: (to: number) => void; onRemove: () => void }) {
  return (
    <span className="sx-tools">
      <button type="button" className="cx-link" aria-label={`Move ${what} up`} disabled={i === 0} onClick={() => onMove(i - 1)}>
        <Svg d={I.up} />
      </button>
      <button type="button" className="cx-link" aria-label={`Move ${what} down`} disabled={i === n - 1} onClick={() => onMove(i + 1)}>
        <Svg d={I.down} />
      </button>
      <button type="button" className="cx-link danger" aria-label={`Remove ${what}`} onClick={onRemove}>
        <Svg d={I.trash} />
      </button>
    </span>
  )
}

/** An ordered list of short texts (objectives, hints, cheat-sheet points). */
/** How a list changed, for lists that other values point into by position (the groups of a sort task). */
export type LinesChange = { swap: [number, number] } | { removed: number }

export function Lines({
  value,
  onChange,
  max,
  maxLen,
  placeholder,
  addLabel,
  what,
  area,
  ...b
}: Base & {
  value: string[]
  onChange: (v: string[], how?: LinesChange) => void
  max: number
  maxLen: number
  placeholder?: string
  addLabel: string
  what: string
  area?: boolean
}) {
  const id = useId()
  return (
    <div className="ax-field" role="group" aria-labelledby={`${id}-l`}>
      <span id={`${id}-l`} className={`ax-lab ${b.quiet ? 'sr-only' : ''}`}>
        {b.label} <small>{`${value.length}/${max}`}</small>
      </span>
      {b.hint ? <p>{b.hint}</p> : null}
      <ol className="sx-lines">
        {value.map((v, i) => (
          <li key={i}>
            <span className="sx-n">{i + 1}</span>
            {area ? (
              <textarea className="ax-area" rows={2} aria-label={`${what} ${i + 1}`} value={v} maxLength={maxLen} placeholder={placeholder} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
            ) : (
              <input className="ax-input" aria-label={`${what} ${i + 1}`} value={v} maxLength={maxLen} placeholder={placeholder} onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))} />
            )}
            <RowTools
              i={i}
              n={value.length}
              what={`${what} ${i + 1}`}
              onMove={(to) => onChange(swap(value, i, to), { swap: [i, to] })}
              onRemove={() =>
                onChange(
                  value.filter((_, j) => j !== i),
                  { removed: i },
                )
              }
            />
          </li>
        ))}
      </ol>
      {value.length < max ? (
        <button type="button" className="cx-link sx-add" onClick={() => onChange([...value, ''])}>
          <Svg d={I.plus} /> {addLabel}
        </button>
      ) : null}
    </div>
  )
}

/** Optional fields, folded away until they are wanted. The summary says what is inside and how much of it is filled in. */
export function More({ label = 'More options', what, filled = 0, children }: { label?: string; what?: string; filled?: number; children: React.ReactNode }) {
  return (
    <details className="sx-more">
      <summary>
        <Svg d={P.chevron} />
        <span>
          <b>{label}</b>
          {what ? <small>{what}</small> : null}
        </span>
        {filled ? <span className="sx-more-n">{filled} filled in</span> : null}
      </summary>
      <div className="ax-fields">{children}</div>
    </details>
  )
}

/** How many of these are filled in (text with words, a list with entries, anything else that is set). */
export const filledCount = (...v: unknown[]) => v.filter((x) => (typeof x === 'string' ? !!x.trim() : Array.isArray(x) ? x.some((y) => (typeof y === 'string' ? y.trim() : y)) : !!x)).length

/** A numbered, collapsible card for one entry of a list (a lesson, a step, a question). */
export function Block({ n, title, empty, tools, children, startOpen = true }: { n: number | string; title: string; empty: string; tools?: React.ReactNode; children: React.ReactNode; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen)
  const id = useId()
  return (
    <section className={`sx-block ${open ? 'open' : ''}`}>
      <header>
        <button type="button" className="sx-block-t" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          <span className="sx-n">{n}</span>
          <span className={title.trim() ? '' : 'cx-ph-inline'}>{title.trim() || empty}</span>
          <Svg d={P.chevron} />
        </button>
        {tools}
      </header>
      {open ? (
        <div id={id} className="sx-block-b">
          {children}
        </div>
      ) : null}
    </section>
  )
}

/** A list of Blocks with an "add" button; moving and removing are handled here. */
export function Blocks<T extends { key: string }>({
  list,
  onChange,
  max,
  what,
  addLabel,
  make,
  titleOf,
  render,
  empty,
}: {
  list: T[]
  onChange: (next: T[]) => void
  max: number
  what: string
  addLabel: string
  make: (key: string) => T
  titleOf: (x: T) => string
  render: (x: T, i: number) => React.ReactNode
  empty: string
}) {
  return (
    <div className="sx-blocks">
      {list.length ? (
        list.map((x, i) => (
          <Block
            key={x.key}
            n={i + 1}
            title={titleOf(x)}
            empty={`${what} ${i + 1}: not written yet`}
            startOpen={!titleOf(x).trim()}
            tools={<RowTools i={i} n={list.length} what={`${what.toLowerCase()} ${i + 1}`} onMove={(to) => onChange(swap(list, i, to))} onRemove={() => onChange(list.filter((_, j) => j !== i))} />}
          >
            {render(x, i)}
          </Block>
        ))
      ) : (
        <p className="sx-none">{empty}</p>
      )}
      {list.length < max ? (
        <button
          type="button"
          className="cx-btn ghost sm sx-add"
          onClick={() =>
            onChange([
              ...list,
              make(
                freshKey(
                  what.slice(0, 1).toLowerCase(),
                  list.map((x) => x.key),
                ),
              ),
            ])
          }
        >
          <Svg d={I.plus} /> {addLabel}
        </button>
      ) : null}
    </div>
  )
}

const VARIANT_LABEL: Record<string, string> = {
  terminal: 'Terminal',
  editor: 'Code editor',
  chat: 'Chat',
  browser: 'Browser',
  line: 'In a line',
  loop: 'As a loop',
  stack: 'Stack of layers',
  blocks: 'Blocks with links',
  cards: 'Two cards',
  plain: 'Picture',
}

const BODY_HINT: Record<FigureKind, string> = {
  window: 'One line per line of the window. Start a line with > for what the person types, $ for a command, ~ for what the agent does, ? for a question, + or - for a changed line, = for success, ! for a warning, # for a quiet comment.',
  flow: 'One box per line: Label | detail | icon | tone. Only the label is needed.',
  iso: 'One block per line: Label | detail | icon | tone, and @column,row to place it. Links: Label A -> Label B : what flows.',
  compare: 'Two halves split by a line of ---. Each starts with "bad: Heading" or "good: Heading", then the text, then "= strength" and "! weakness" points.',
  image: '',
}

/** A picture drawn from a few lines of text, with numbered notes beside it and a live preview. */
export function FigureField({ label, hint, value, onChange }: { label: string; hint: string; value: FigureDoc | null; onChange: (v: FigureDoc | null) => void }) {
  const [editing, setEditing] = useState(false)
  const set = (fn: (f: FigureDoc) => void) => {
    if (!value) return
    const next = { ...value, notes: [...value.notes] }
    fn(next)
    onChange(next)
  }
  if (!value)
    return (
      <div className="sx-sub">
        <span className="cx-label">{label}</span>
        <p>{hint}</p>
        <button type="button" className="cx-btn ghost sm sx-add" onClick={() => onChange(emptyFigure('window'))}>
          <Svg d={I.plus} /> Add a picture
        </button>
      </div>
    )
  const issues = figureIssues(value)
  // a finished picture is shown as it will look; its text opens only to be edited
  if (!editing && value.body.trim() && !issues.length)
    return (
      <div className="sx-sub sx-figure sx-figure-view">
        <span className="cx-label">{label}</span>
        <div className="sx-figprev" aria-label="The picture">
          <Figure f={value} />
        </div>
        <div className="sx-figure-act">
          <button type="button" className="cx-btn ghost sm" onClick={() => setEditing(true)}>
            <Svg d={I.pencil} /> Edit the picture
          </button>
          <button type="button" className="cx-link danger" onClick={() => onChange(null)}>
            <Svg d={I.trash} /> Remove
          </button>
        </div>
      </div>
    )
  return (
    <div className="sx-sub sx-figure">
      <span className="cx-label">{label}</span>
      <div className="ax-fields three">
        <Pick
          label="Kind of picture"
          value={value.kind}
          options={FIGURE_KINDS.map((k) => [k, FIGURE_KIND_LABEL[k]] as const)}
          onChange={(k) =>
            onChange({
              ...emptyFigure(k),
              title: value.title,
              notes: value.notes,
              body: k === 'image' ? '' : value.body,
            })
          }
        />
        <Pick label="Style" value={value.variant} options={FIGURE_VARIANTS[value.kind].map((v) => [v, VARIANT_LABEL[v] ?? v] as const)} onChange={(v) => set((f) => void (f.variant = v))} />
        <Text label="Title" value={value.title} max={120} placeholder="A window title, a file name or a heading" onChange={(v) => set((f) => void (f.title = v))} />
      </div>
      {value.kind === 'image' ? (
        <div className="ax-fields three">
          <Text label="Picture file" type="url" value={value.src} max={500} placeholder="https://… or /media/…" onChange={(v) => set((f) => void (f.src = v))} />
          <Text label="What it shows (for people who cannot see it)" value={value.alt} max={300} onChange={(v) => set((f) => void (f.alt = v))} />
        </div>
      ) : (
        <div className="ax-field">
          <label className="ax-lab">The picture, as lines</label>
          <textarea className="ax-area tall sx-mono" rows={7} value={value.body} maxLength={3000} spellCheck={false} aria-label="The picture, as lines" onChange={(e) => set((f) => void (f.body = e.target.value))} />
          <p>
            {BODY_HINT[value.kind]} Put {'{1}'} at the end of a line to place marker 1. <Link href="/studio/figures">See the figure guide</Link>
          </p>
        </div>
      )}
      <Lines label="Notes beside the picture" hint="One short sentence each: what to notice. Note 1 goes with marker {1}." what="Note" addLabel="Add a note" value={value.notes} max={6} maxLen={300} onChange={(v) => set((f) => void (f.notes = v))} />
      {issues.length ? (
        <ul className="sx-figissues" role="status">
          {issues.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      ) : null}
      <div className="sx-figprev" aria-label="Preview">
        <Figure f={value} />
      </div>
      <div className="sx-figure-act">
        {value.body.trim() && !issues.length ? (
          <button type="button" className="cx-btn ghost sm" onClick={() => setEditing(false)}>
            <Svg d={P.check} /> Done
          </button>
        ) : null}
        <button type="button" className="cx-link danger" onClick={() => onChange(null)}>
          <Svg d={I.trash} /> Remove the picture
        </button>
      </div>
    </div>
  )
}

/** Hear what the narrator will say: the recording when there is one, otherwise the browser's own voice. */
function ListenButton({ text, audio }: { text: string; audio: string }) {
  // the same narrator as the player, so Stop stops a recording too and only one thing speaks at a time
  const id = `studio-${useId()}`
  const on = useAudio().voice === id
  useEffect(() => () => void (currentVoice() === id && stopVoice(true)), [id])
  const play = () => (on ? stopVoice() : speak(id, text, audio))
  return (
    <button type="button" className="cx-link" disabled={!text.trim() && !audio} onClick={play}>
      <Svg d={on ? I.pause : P.play} /> {on ? 'Stop' : audio ? 'Play the recording' : 'Hear it'}
    </button>
  )
}

/** A choice that clears what was written for the old one: asks first while there is something to lose. */
export function SafePick<T extends string>({ loses, onChange, ...pick }: Parameters<typeof Pick<T>>[0] & { loses: boolean }) {
  const [to, setTo] = useState<T | null>(null)
  return (
    <>
      <Pick {...pick} onChange={(v) => (loses ? setTo(v) : onChange(v))} />
      {to ? (
        <Dialog
          title="Change it and lose what is written?"
          onClose={() => setTo(null)}
          actions={
            <>
              <button type="button" className="cx-btn ghost sm" onClick={() => setTo(null)}>
                Keep it as it is
              </button>
              <button
                type="button"
                className="cx-btn sm"
                onClick={() => {
                  onChange(to)
                  setTo(null)
                }}
              >
                Change it
              </button>
            </>
          }
        >
          <p>What you wrote for “{pick.options.find(([k]) => k === pick.value)?.[1] ?? pick.value}” does not fit “{pick.options.find(([k]) => k === to)?.[1] ?? to}”, so it will be cleared.</p>
        </Dialog>
      ) : null}
    </>
  )
}

/** Something was written that only this kind of task uses. */
const hasTaskWork = (it: ItemDoc) => it.kind !== 'choice' && !!(it.lines.some((l) => l.trim()) || it.gapText.trim() || it.starter.trim() || it.solution.trim() || it.explain.trim() || it.checks.length || it.criteria.length || it.mission || it.guide)

/** What the narrator says over a step, and its recording. */
export function NarrationFields({ say, audio, onSay, onAudio, hint }: { say: string; audio: string; onSay: (v: string) => void; onAudio: (v: string) => void; hint?: string }) {
  return (
    <div className="sx-narr">
      <Area
        label="What the narrator says"
        hint={hint ?? 'Spoken explanation over this step: say why, not what is already on screen. Two to four sentences. Written for the ear: no symbols or links.'}
        value={say}
        max={1200}
        rows={3}
        words
        onChange={onSay}
      />
      <div className="sx-narr-row">
        <Text label="Recording" type="url" value={audio} max={500} placeholder="Made by the narration script, or /media/… — empty: the browser reads it aloud" onChange={onAudio} />
        <ListenButton text={say} audio={audio} />
      </div>
    </div>
  )
}

/** The fields of a hands-on task: what differs from multiple choice is how the answer is built. */
function HandsOnFields({ item, change }: { item: ItemDoc; change: (fn: (it: ItemDoc) => void) => void }) {
  const met = item.kind === 'write' ? criteriaMet(item.solution, item.criteria) : []
  return (
    <>
      {item.kind === 'try' ? <p className="cx-muted">Learners do this one in their own AI tool. Its data, prompts and sample replies are kept as they are and are edited in the content files.</p> : null}
      {item.kind === 'do' ? <p className="cx-muted">Learners do this one in the real tool{item.guide ? ` (${item.guide.tool})` : ''}. Its steps, files and accepted answers are kept as they are and are edited in the content files.</p> : null}
      {item.kind === 'sort' ? (
        <>
          <Lines
            label="Groups"
            hint="Two to four groups the cards are sorted into."
            what="Group"
            addLabel="Add a group"
            value={item.buckets}
            max={4}
            maxLen={80}
            onChange={(v, how) =>
              change((it) => {
                it.buckets = v
                // the cards point at groups by position: follow a group that moved, and put the cards of a removed one back in the first group
                it.sortKey = it.sortKey.map((b) => {
                  if (how && 'swap' in how) return b === how.swap[0] ? how.swap[1] : b === how.swap[1] ? how.swap[0] : b
                  if (how && 'removed' in how) return b === how.removed ? 0 : b > how.removed ? b - 1 : b
                  return Math.min(b, Math.max(0, v.length - 1))
                })
              })
            }
          />
          <div className="ax-field" role="group" aria-label="Cards">
            <span className="ax-lab">
              Cards <small>{item.lines.length}/10, each with the group it belongs in</small>
            </span>
            <ul className="sx-lines">
              {item.lines.map((l, i) => (
                <li key={i}>
                  <span className="sx-n">{i + 1}</span>
                  <input className="ax-input" aria-label={`Card ${i + 1}`} value={l} maxLength={300} placeholder="A short statement, example or item" onChange={(e) => change((it) => void (it.lines[i] = e.target.value))} />
                  <select className="ax-input sx-bucket" aria-label={`Group for card ${i + 1}`} value={item.sortKey[i] ?? 0} onChange={(e) => change((it) => void (it.sortKey[i] = Number(e.target.value)))}>
                    {item.buckets.map((b, j) => (
                      <option key={j} value={j}>
                        {b || `Group ${j + 1}`}
                      </option>
                    ))}
                  </select>
                  <button type="button" className="cx-link danger" aria-label={`Remove card ${i + 1}`} onClick={() => change((it) => void (it.lines.splice(i, 1), it.sortKey.splice(i, 1)))}>
                    <Svg d={I.trash} />
                  </button>
                </li>
              ))}
            </ul>
            {item.lines.length < 10 ? (
              <button type="button" className="cx-link sx-add" onClick={() => change((it) => void (it.lines.push(''), it.sortKey.push(0)))}>
                <Svg d={I.plus} /> Add a card
              </button>
            ) : null}
          </div>
        </>
      ) : null}
      {item.kind === 'write' ? (
        <>
          <Area label="What the text box starts with" hint="Often the weak version the learner improves. Leave it empty for a blank box." value={item.starter} max={4000} rows={4} onChange={(v) => change((it) => void (it.starter = v))} />
          <div className="ax-field" role="group" aria-label="Criteria">
            <span className="ax-lab">
              What the answer must do <small>met when the text holds any of the phrases; case is ignored</small>
            </span>
            <ul className="sx-lines">
              {item.criteria.map((c, i) => (
                <li key={i}>
                  <span className="sx-n">{i + 1}</span>
                  <div className="ax-fields three" style={{ flex: 1 }}>
                    <input
                      className="ax-input"
                      aria-label={`Criterion ${i + 1}: what the learner sees`}
                      value={c.label}
                      maxLength={160}
                      placeholder="Shown to the learner: Says who the answer is for"
                      onChange={(e) => change((it) => void (it.criteria[i].label = e.target.value))}
                    />
                    <TypedInput
                      aria-label={`Criterion ${i + 1}: phrases that meet it`}
                      value={c.any.join(', ')}
                      maxLength={900}
                      placeholder="Phrases, separated by commas: audience, for a, reader"
                      onText={(v) => change((it) => void (it.criteria[i].any = v.split(',').map((x) => x.trimStart()).filter(Boolean)))}
                    />
                  </div>
                  <button type="button" className="cx-link danger" aria-label={`Remove criterion ${i + 1}`} onClick={() => change((it) => void it.criteria.splice(i, 1))}>
                    <Svg d={I.trash} />
                  </button>
                </li>
              ))}
            </ul>
            {item.criteria.length < 6 ? (
              <button type="button" className="cx-link sx-add" onClick={() => change((it) => void it.criteria.push({ label: '', any: [] }))}>
                <Svg d={I.plus} /> Add a criterion
              </button>
            ) : null}
          </div>
          <Area
            label="Model answer"
            hint={item.criteria.length ? `Shown after the task is finished. It meets ${met.filter(Boolean).length} of ${met.length} criteria${met.every(Boolean) ? '.' : ': it must meet them all.'}` : 'Shown after the task is finished.'}
            value={item.solution}
            max={4000}
            tall
            onChange={(v) => change((it) => void (it.solution = v))}
          />
        </>
      ) : null}
      {item.kind === 'order' ? (
        <Lines
          label="Lines, in the correct order"
          hint="Learners get them shuffled and put them back. Three to six lines works best."
          what="Line"
          addLabel="Add a line"
          value={item.lines}
          max={12}
          maxLen={300}
          onChange={(v) => change((it) => void (it.lines = v))}
        />
      ) : null}
      {item.kind === 'spot' ? (
        <>
          <Lines
            label="The lines shown"
            hint="Code or text, one line each. Learners tap the line that answers the question."
            what="Line"
            addLabel="Add a line"
            value={item.lines}
            max={12}
            maxLen={300}
            onChange={(v, how) =>
              change((it) => {
                it.lines = v
                // the answer stays on the line it was on when lines move or go
                if (how && 'swap' in how) it.target = how.swap[0] === it.target ? how.swap[1] : how.swap[1] === it.target ? how.swap[0] : it.target
                else if (how && how.removed < it.target) it.target--
                it.target = Math.min(it.target, Math.max(0, v.length - 1))
              })
            }
          />
          <Num label="The answer is line number" value={item.target + 1} min={1} max={Math.max(1, item.lines.length)} onChange={(v) => change((it) => void (it.target = v - 1))} />
        </>
      ) : null}
      {item.kind === 'gap' ? (
        <>
          <Area
            label="Text with blanks"
            hint="Write each blank as [[answer]]. To accept more than one spelling: [[href|HREF]]."
            value={item.gapText}
            max={1500}
            rows={3}
            placeholder={'<a [[href]]="https://example.com">Sign up</a>'}
            onChange={(v) => change((it) => void (it.gapText = v))}
          />
          <Tags label="Extra wrong words to offer" placeholder="Type a word and press Enter" value={item.bank} max={8} onChange={(v) => change((it) => void (it.bank = v))} />
        </>
      ) : null}
      {item.kind === 'code' ? (
        <>
          <Area label="What the editor starts with" hint="HTML the learner edits. Leave room for the part they have to write." value={item.starter} max={4000} tall onChange={(v) => change((it) => void (it.starter = v))} />
          <div className="ax-field" role="group" aria-label="Checks">
            <span className="ax-lab">
              Checks <small>the task is done when the learner’s page passes all of them</small>
            </span>
            <ul className="sx-lines">
              {item.checks.map((c, i) => (
                <li key={i}>
                  <div className="ax-fields three" style={{ flex: 1 }}>
                    <input
                      className="ax-input"
                      aria-label={`Check ${i + 1}: what the learner sees`}
                      value={c.label}
                      maxLength={160}
                      placeholder="Shown to the learner: The page has one main heading"
                      onChange={(e) => change((it) => void (it.checks[i].label = e.target.value))}
                    />
                    <input
                      className="ax-input"
                      aria-label={`Check ${i + 1}: element to look for`}
                      value={c.selector}
                      maxLength={120}
                      placeholder="Element to look for: h1  ·  ul li  ·  a[href]"
                      onChange={(e) => change((it) => void (it.checks[i].selector = e.target.value))}
                    />
                    <input
                      className="ax-input"
                      aria-label={`Check ${i + 1}: text it must contain`}
                      value={c.contains}
                      maxLength={120}
                      placeholder="Text it must contain (optional)"
                      onChange={(e) => change((it) => void (it.checks[i].contains = e.target.value))}
                    />
                  </div>
                  <button type="button" className="cx-link danger" aria-label={`Remove check ${i + 1}`} onClick={() => change((it) => void it.checks.splice(i, 1))}>
                    <Svg d={I.trash} />
                  </button>
                </li>
              ))}
            </ul>
            {item.checks.length < 8 ? (
              <button
                type="button"
                className="cx-link sx-add"
                onClick={() =>
                  change(
                    (it) =>
                      void it.checks.push({
                        label: '',
                        selector: '',
                        contains: '',
                      }),
                  )
                }
              >
                <Svg d={I.plus} /> Add a check
              </button>
            ) : null}
          </div>
          <Area label="Model answer" hint="Shown only to a learner who asks to see the answer after two tries." value={item.solution} max={4000} tall onChange={(v) => change((it) => void (it.solution = v))} />
        </>
      ) : null}
      <Area label="Explanation" hint="Shown once the task is finished: why the answer is the answer." value={item.explain} max={800} rows={2} onChange={(v) => change((it) => void (it.explain = v))} />
    </>
  )
}

/** One task: the prompt, how it is answered (multiple choice, or a hands-on kind where `handsOn` allows), hints and what to review. */
export function ItemEditor({ item, change, hints, review, handsOn }: { item: ItemDoc; change: (fn: (it: ItemDoc) => void) => void; hints?: boolean; review?: boolean; handsOn?: boolean | readonly ItemKind[] }) {
  const name = useId()
  return (
    <div className="ax-fields">
      {handsOn ? (
        <SafePick
          loses={hasTaskWork(item)}
          label="How the learner answers"
          hint="Hands-on kinds make the learner build the answer instead of recognising it."
          value={item.kind}
          options={(Array.isArray(handsOn) ? (handsOn as readonly ItemKind[]) : ITEM_KINDS).filter((k) => (k !== 'try' && k !== 'do') || item.kind === k).map((k) => [k, ITEM_KIND_LABEL[k]] as const)}
          onChange={(v) => change((it) => void (it.kind = v))}
        />
      ) : null}
      <Area label={item.kind === 'choice' ? 'Question' : 'Task'} value={item.prompt} max={1200} rows={2} placeholder="Ask the learner to apply the idea to a small, real situation." onChange={(v) => change((it) => void (it.prompt = v))} />
      {item.kind !== 'choice' ? <HandsOnFields item={item} change={change} /> : null}
      {item.kind === 'choice' ? (
        <div className="ax-field" role="group" aria-label="Answer options">
          <span className="ax-lab">
            Answer options <small>select the correct one</small>
          </span>
          <ul className="sx-opts">
            {item.options.map((o, i) => (
              <li key={o.key} className={o.correct ? 'right' : ''}>
                <label className="sx-radio" title="Mark as the correct answer">
                  <input type="radio" name={name} checked={o.correct} onChange={() => change((it) => it.options.forEach((x, j) => (x.correct = j === i)))} />
                  <span>{String.fromCharCode(65 + i)}</span>
                  <span className="sr-only">Option {String.fromCharCode(65 + i)} is the correct answer</span>
                </label>
                <div>
                  <input
                    className="ax-input"
                    aria-label={`Option ${String.fromCharCode(65 + i)}`}
                    value={o.text}
                    maxLength={400}
                    placeholder={o.correct ? 'The correct answer' : 'A mistake a real learner would make'}
                    onChange={(e) => change((it) => void (it.options[i].text = e.target.value))}
                  />
                  <input
                    className="ax-input sx-why"
                    aria-label={`Why option ${String.fromCharCode(65 + i)} is ${o.correct ? 'right' : 'wrong'}`}
                    value={o.rationale}
                    maxLength={800}
                    placeholder={o.correct ? 'Why this is right (shown as feedback)' : 'Why this is wrong (shown as feedback)'}
                    onChange={(e) => change((it) => void (it.options[i].rationale = e.target.value))}
                  />
                </div>
                <button type="button" className="cx-link danger" aria-label={`Remove option ${String.fromCharCode(65 + i)}`} disabled={item.options.length <= 2} onClick={() => change((it) => void it.options.splice(i, 1))}>
                  <Svg d={I.trash} />
                </button>
              </li>
            ))}
          </ul>
          {item.options.length < 6 ? (
            <button
              type="button"
              className="cx-link sx-add"
              onClick={() =>
                change(
                  (it) =>
                    void it.options.push({
                      key: newKey(
                        'o',
                        it.options.map((x) => x.key),
                      ),
                      text: '',
                      correct: false,
                      rationale: '',
                    }),
                )
              }
            >
              <Svg d={I.plus} /> Add an option
            </button>
          ) : null}
        </div>
      ) : null}
      <More
        what={['a picture', hints && 'hints', review && 'what to review']
          .filter(Boolean)
          .join(', ')
          .replace(/, ([^,]*)$/, ' and $1')}
        filled={filledCount(item.figure, hints && item.hints, review && item.review)}
      >
        <FigureField label="Picture with the task" hint="Make the task about something real: a terminal session, a prompt, a diagram the learner reads." value={item.figure} onChange={(f) => change((it) => void (it.figure = f))} />
        {hints ? (
          <Lines
            label="Hints"
            hint="Shown one at a time, after the learner’s first try. Point to the idea; don’t give the answer."
            what="Hint"
            addLabel="Add a hint"
            value={item.hints}
            max={4}
            maxLen={500}
            onChange={(v) => change((it) => void (it.hints = v))}
          />
        ) : null}
        {review ? <Text label="What to review if missed" value={item.review} max={200} placeholder="For example: Lesson 2, the escalation steps" onChange={(v) => change((it) => void (it.review = v))} /> : null}
      </More>
    </div>
  )
}

/** A list of questions (practice tasks, a quiz set, the pre-check). */
export function Items({
  list,
  change,
  max,
  what,
  addLabel,
  empty,
  hints,
  review,
  handsOn,
}: {
  list: ItemDoc[]
  change: (fn: (list: ItemDoc[]) => ItemDoc[] | void) => void
  max: number
  what: string
  addLabel: string
  empty: string
  hints?: boolean
  review?: boolean
  /** every kind of task, or only the ones named */
  handsOn?: boolean | readonly ItemKind[]
}) {
  return (
    <Blocks
      list={list}
      max={max}
      what={what}
      addLabel={addLabel}
      empty={empty}
      make={(key) => ({ ...emptyItem(key), hints: hints ? ['', ''] : [] })}
      titleOf={(it) => it.prompt}
      onChange={(next) => change(() => next)}
      render={(it, i) => <ItemEditor item={it} hints={hints} review={review} handsOn={handsOn} change={(fn) => change((l) => void fn(l[i]))} />}
    />
  )
}
