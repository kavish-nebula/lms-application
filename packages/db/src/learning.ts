import { createHmac } from 'node:crypto'
import { createLearning, type Learning } from '@knowlab/shared/learning'
import type { ContentStore, LearnerStore, Ports } from '@knowlab/shared/learning/ports'
import type { Tx } from './client.ts'
import { contentStore, type Shelf } from './content.ts'
import { type Audience, learnerStore } from './learners.ts'

/** Calls wait for each other: the rules ask for several things at once, and one transaction does one thing at a time. */
function inTurn<T extends object>(store: T): T {
  let last: Promise<unknown> = Promise.resolve()
  return Object.fromEntries(
    Object.entries(store).map(([name, call]: [string, (...args: unknown[]) => Promise<unknown>]) => [
      name,
      (...args: unknown[]) => {
        const next = last.then(() => call(...args))
        last = next.catch(() => {})
        return next
      },
    ]),
  ) as T
}

/** The key for option ids, made from CODE_SECRET: a key of its own, so that the ids in lessons help nobody with sign-in codes. */
export const optionKey = (codeSecret: string) => createHmac('sha256', codeSecret).update('lesson options').digest('hex')

/** The learning rules, working inside one transaction. */
export function learningIn(tx: Tx, { shelf, audience, sign }: { shelf: Shelf; audience: Audience; sign: Ports['sign'] }): Learning & { learners: LearnerStore } {
  const both = inTurn({ ...learnerStore(tx, audience), ...contentStore(tx, shelf) } as LearnerStore & ContentStore)
  return Object.assign(createLearning({ learners: both, content: both, sign }), { learners: both })
}
