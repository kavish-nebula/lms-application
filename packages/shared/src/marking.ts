import { gapsOf } from './rules.ts'
import type { ItemDoc } from './types.ts'

/* ───────── Marking one answer ─────────
   How an answer a learner built is compared with the right one, for the kinds
   that can be marked from the answer alone. The pre-check and the lessons use
   the same rules. The browser never names an answer by its position: `lineId`
   and `optId` turn a line or an option into the id that learner was given. */

export interface Ids {
  lineId: (n: number) => string
  optId: (key: string) => string
}

export type Mark =
  | { ok: true; right: boolean; /** the option picked */ picked?: string; /** what a miss may say without giving the answer away */ note?: string }
  /** the answer does not belong to this question */
  | { ok: false; error: string }

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

export function markItem(it: ItemDoc, value: string[], { lineId, optId }: Ids): Mark {
  switch (it.kind ?? 'choice') {
    case 'choice': {
      const o = it.options.find((x) => optId(x.key) === value[0])
      return o ? { ok: true, right: !!o.correct, picked: o.key } : { ok: false, error: 'That option is not part of this question.' }
    }
    case 'spot': {
      const n = it.lines.findIndex((_, i) => lineId(i) === value[0])
      return n < 0 ? { ok: false, error: 'That line is not part of this question.' } : { ok: true, right: n === it.target }
    }
    case 'order':
      return { ok: true, right: value.length === it.lines.length && it.lines.every((_, n) => value[n] === lineId(n)) }
    case 'gap': {
      const want = gapsOf(it.gapText).answers
      return { ok: true, right: value.length === want.length && want.every((accepted, n) => accepted.some((a) => same(a, value[n]))) }
    }
    case 'sort': {
      // each value is "cardId:group"; every card must be placed exactly once
      const placed = new Map(value.map((x) => [x.slice(0, x.lastIndexOf(':')), Number(x.slice(x.lastIndexOf(':') + 1))]))
      const ids = it.lines.map((_, n) => lineId(n))
      if (value.length !== ids.length || placed.size !== ids.length || !ids.every((id) => placed.has(id))) return { ok: false, error: 'Put every card in a group first.' }
      const good = ids.filter((id, n) => placed.get(id) === it.sortKey[n]).length
      return good === ids.length ? { ok: true, right: true } : { ok: true, right: false, note: `${good} of ${ids.length} cards are in the right group. Look again at the others, or ask for a hint.` }
    }
    default:
      return { ok: false, error: 'That is not how this question is answered.' }
  }
}

/* ───────── The same question in a newer version ───────── */

/** Everything the learner is asked and how it is marked. How it is explained does not count: an edited reason is still the same question. */
function asked(it: ItemDoc): string {
  const kind = it.kind ?? 'choice'
  const own =
    kind === 'choice'
      ? // options are shown shuffled, so their order is not part of the question
        it.options.map((o) => `${!!o.correct} ${o.text.trim()}`).sort()
      : kind === 'spot'
        ? [it.lines, it.target]
        : kind === 'order'
          ? it.lines
          : kind === 'gap'
            ? [it.gapText, it.bank]
            : [it.lines, it.buckets, it.sortKey]
  return JSON.stringify([kind, it.prompt.trim(), it.figure ?? null, own])
}

/** Answers to the pre-check of an older version that still count: those to questions the new version asks unchanged. */
export function carryOver(was: ItemDoc[], now: ItemDoc[], results: Record<string, boolean>): Record<string, boolean> {
  const known = new Map(was.filter((it) => it.key in results).map((it) => [asked(it), results[it.key]]))
  return Object.fromEntries(now.flatMap((it) => (known.has(asked(it)) ? [[it.key, known.get(asked(it))!]] : [])))
}
