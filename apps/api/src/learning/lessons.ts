import { createHmac } from 'node:crypto'
import { Inject, Injectable } from '@nestjs/common'
import { emptyShelf } from '@knowlab/db/content'
import { learningIn, optionKey } from '@knowlab/db/learning'
import type { Session } from '../core/sessions.ts'
import { Sessions } from '../core/sessions.ts'
import { SETTINGS, type Settings } from '../core/settings.ts'

/** Somebody with a record of their own: an account, or a visitor on the free demo. */
export type Learner = Session & { learnerId: string }
type Rules = ReturnType<typeof learningIn>

/** Runs the learning rules for one person, in one transaction: what a request changes is saved completely or not at all. */
@Injectable()
export class Lessons {
  private readonly shelf = emptyShelf()
  private readonly sessions: Sessions
  private readonly key: string
  constructor(sessions: Sessions, @Inject(SETTINGS) settings: Settings) {
    this.sessions = sessions
    this.key = optionKey(settings.CODE_SECRET)
  }

  run<T>(who: Learner, work: (rules: Rules, learnerId: string) => Promise<T>) {
    return this.sessions.run(who, (tx) => work(learningIn(tx, { shelf: this.shelf, audience: who.kind, sign: (text) => createHmac('sha256', this.key).update(text).digest('hex') }), who.learnerId))
  }
}
