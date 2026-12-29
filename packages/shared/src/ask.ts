import type { AskDoc } from './types.ts'

/* ───────── Matching a question to a checked answer ─────────
   The Ask panel answers from questions and answers people have written and
   checked. This finds the one that fits, and says how sure it is, so the panel
   can say "I don't have an answer for that" instead of guessing. */

const STOP = new Set(
  'a an and are as at be been but by can cant could did do does dont for from get had has have how i if in is it its just like me my of on or our out should so some than that the their them then there these they this those to up us use used using was we were what when where which who why will with would you your about any more also into tell explain mean means really actually please thing something happen happens'.split(
    ' ',
  ),
)

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/'/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** A light stem, so "tools", "tool" and "coding", "code" meet. */
const stem = (w: string) => (w.length > 4 ? w.replace(/(ations?|ings?|ed|es|s|e)$/, '') : w.length > 3 ? w.replace(/(s|e)$/, '') : w)
const tokens = (s: string) =>
  norm(s)
    .split(' ')
    .filter((w) => w && !STOP.has(w))
    .map(stem)

export interface AskMatch {
  ask: AskDoc
  score: number
}

/** Every answer that shares something with the question, best first. */
export function rankAsk(question: string, asks: AskDoc[]): AskMatch[] {
  const said = tokens(question)
  const flat = ` ${said.join(' ')} `
  const has = new Set(said)
  if (!has.size) return []
  return asks
    .map((ask) => {
      let score = 0
      // a phrase the author named counts most; a longer phrase is a surer sign
      const hits = [...new Set(ask.words.map((w) => tokens(w).join(' ')))].filter((t) => t && flat.includes(` ${t} `))
      // "injection" inside "prompt injection" is the same evidence, so only the longest counts
      const found = hits.filter((t) => !hits.some((u) => u !== t && ` ${u} `.includes(` ${t} `)))
      for (const t of found) score += t.includes(' ') ? 1 + 2 * t.split(' ').length : 2
      // a named word that is half the question or more is what the question is about
      if (found.length && new Set(found.join(' ').split(' ')).size * 2 >= has.size) score += 1
      // sharing words with the written question helps too, measured against how much was asked
      const own = new Set(tokens(ask.q))
      const shared = [...has].filter((w) => own.has(w)).length
      score += (3 * shared) / Math.max(3, Math.min(has.size, own.size))
      return { ask, score }
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
}

/** Below this, the panel says it has no answer. */
export const ASK_SURE = 2.5

export function findAnswer(question: string, asks: AskDoc[]): AskMatch | null {
  const best = rankAsk(question, asks)[0]
  return best && best.score >= ASK_SURE ? best : null
}
