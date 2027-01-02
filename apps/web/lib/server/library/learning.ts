import 'server-only'
import { createHmac } from 'node:crypto'
import { createLearning } from '@knowlab/shared/learning'
import type { NewEvent } from '@knowlab/shared/learning/ports'
import { learners } from '@/lib/server/store'
import { liveCapstone, liveCapstones } from './capstones'
import { draftEditions, servedEditions } from './editions'
import { serverSecret } from './files'
import { logEvent } from './log'
import { getModule, liveModule, liveModules, versionOf } from './modules'

/* The learning rules, working on this app's files. With the new sign-in on, learners use the backend, and only the
   Studio's previews still run here (next.config.ts). */
export const learning = createLearning({
  learners: {
    get: (id) => learners.get(id),
    async update(id, fn) {
      const events: NewEvent[] = []
      const done = await learners.update(id, (rec) => fn(rec, events))
      events.forEach(logEvent)
      return done
    },
    log: async (...events) => events.forEach(logEvent),
  },
  content: {
    liveModule,
    liveModules,
    versionOf,
    servedEditions,
    liveCapstone,
    liveCapstones,
    async draft(id) {
      const rec = await getModule(id)
      return { id: rec.id, doc: rec.draft, editions: await draftEditions(rec.id, rec.draft) }
    },
  },
  sign: (text) => createHmac('sha256', serverSecret()).update(text).digest('hex'),
})
