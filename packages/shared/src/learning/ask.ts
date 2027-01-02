import type { AskReply } from '../types.ts'
import { ASK_SURE, rankAsk } from '../ask.ts'
import { looksPrivate } from '../private.ts'
import { ApiError } from './error.ts'
import { cleanText } from '../clean.ts'
import type { Player } from './player.ts'
import type { AskModel, Ports } from './ports.ts'

/* ───────── Ask Orbi about this module ─────────
   Without an AI key it answers from questions and answers people have written
   and checked, and says plainly when it has none. With a key, Claude answers
   from this module's own text and nothing else, and the reply says a model
   wrote it. If the model fails, the checked answers still work. Only people
   with an account reach the model: its limits count per person, and anyone
   without one could start over as somebody new.

   What a learner asks is never stored or logged, only that they asked and
   whether there was an answer. A question that seems to hold someone's details
   is refused before anything reads it. */

export function createAsk({ learners }: Ports, { placeIn, sourceForLearner }: Player) {
  async function askModule(lid: string, moduleId: string, raw: unknown, { preview = false, model }: { preview?: boolean; model?: AskModel } = {}): Promise<AskReply> {
    const question = cleanText(raw, 300)
    if (question.length < 3) throw new ApiError('Type a question first.')
    const priv = looksPrivate(question)
    if (priv) throw new ApiError(`Your question seems to hold ${priv}. Ask it again without any personal details.`)
    const src = await sourceForLearner(lid, moduleId, preview)
    const { doc } = src
    const asks = doc.adapt.ask
    if (!asks.length) throw new ApiError('This module has no question panel.', 404)

    const ranked = rankAsk(question, asks)
    const best = ranked[0]
    const sure = !!best && best.score >= ASK_SURE
    const others = (skip?: string) =>
      [...ranked.map((r) => r.ask), ...asks]
        .filter((a, i, xs) => a.key !== skip && xs.findIndex((x) => x.key === a.key) === i)
        .slice(0, 3)
        .map((a) => a.q)

    // word for word one of the checked questions (a suggestion was tapped): the checked answer is the best there is
    const exact = asks.find((a) => a.q.toLowerCase() === question.toLowerCase())
    let reply: AskReply | null = null
    if (!exact && model) reply = await model({ learner: lid, moduleId, version: src.version, doc, sector: src.sector, question })
    if (reply) reply.suggestions = others()
    else if (exact || sure) {
      const a = exact ?? best.ask
      reply = { kind: 'checked', text: a.a, question: exact ? undefined : a.q, see: placeIn(doc, a.see), suggestions: others(a.key) }
    } else
      reply = {
        kind: 'none',
        text: best ? 'I don’t have an answer for that. These are the closest questions I can answer.' : 'I don’t have an answer for that, and I’d rather say so than guess. Here are some I can answer.',
        suggestions: others(),
      }
    if (!preview) await learners.log({ actor: lid, verb: 'asked', object: { type: 'module', id: moduleId }, result: { success: reply.kind !== 'none' }, context: { moduleId, version: src.version, edition: src.sector } })
    return reply
  }

  return { askModule }
}
