import 'server-only'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import type { LearnerProfile } from '@knowlab/shared/learner-types'
import type { CourseProgress } from '@/lib/course/types'
import type { LearnerModule, LearnerPath, PlayerPrefs, ReviewState, SectorId } from '@knowlab/shared/types'

/* ───────── Learner storage ─────────
   One record per learner: their onboarding profile and their progress in each
   course. The interface is all the app depends on; the JSON-file
   implementation below is the prototype backend and can be swapped for a
   database (Postgres, SQLite, a KV store) without touching the routes. */

export interface LearnerRecord {
  id: string
  createdAt: string
  updatedAt: string
  profile: LearnerProfile | null
  /** answered in the demo of the new sign-in: an account that takes this over is asked the first questions again */
  demo?: true
  /** six-stage course player progress; absent on records made before it existed */
  courses?: Record<string, CourseProgress>
  /** module library progress, by module id */
  modules?: Record<string, LearnerModule>
  /** Studio preview sandboxes, by module id (never counted as learning) */
  previews?: Record<string, LearnerModule>
  /** player switches the learner changed by hand (the rest follow their learning-style cards) */
  prefs?: Partial<PlayerPrefs>
  /** the field they chose to see examples from; absent means their onboarding field decides */
  sector?: SectorId
  /** the field an admin last looked at in a Studio preview */
  previewSector?: SectorId
  /** the chosen goal project and the modules that lead to it */
  path?: LearnerPath | null
  /** spaced reviews done, by module id */
  reviews?: Record<string, ReviewState>
  /** ids of capstone submissions and certificates that belong to this learner */
  submissions?: string[]
  certificates?: string[]
}

export interface LearnerRepo {
  get(id: string): Promise<LearnerRecord | null>
  /** Read-modify-write under a per-learner lock, so concurrent requests never lose an update. */
  update<T>(id: string, fn: (rec: LearnerRecord) => T | Promise<T>): Promise<{ rec: LearnerRecord; result: T }>
}

const ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
export const validLearnerId = (id: string | undefined | null): id is string => !!id && ID_RE.test(id)

class FileLearnerRepo implements LearnerRepo {
  private locks = new Map<string, Promise<unknown>>()

  constructor(private dir: string) {}

  private file(id: string) {
    if (!validLearnerId(id)) throw new Error('bad learner id')
    return path.join(this.dir, 'learners', `${id}.json`)
  }

  async get(id: string): Promise<LearnerRecord | null> {
    try {
      return JSON.parse(await fs.readFile(this.file(id), 'utf8')) as LearnerRecord
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
      throw e
    }
  }

  private async write(rec: LearnerRecord) {
    const f = this.file(rec.id)
    await fs.mkdir(path.dirname(f), { recursive: true })
    const tmp = `${f}.${process.pid}.${Date.now()}.tmp`
    await fs.writeFile(tmp, JSON.stringify(rec), 'utf8')
    // rename is atomic; on Windows it can briefly fail while another reader has the file open
    for (let i = 0; ; i++) {
      try {
        await fs.rename(tmp, f)
        return
      } catch (e) {
        const code = (e as NodeJS.ErrnoException).code
        if (i >= 5 || (code !== 'EPERM' && code !== 'EBUSY' && code !== 'EACCES')) {
          await fs.rm(tmp, { force: true })
          throw e
        }
        await new Promise((r) => setTimeout(r, 25 * (i + 1)))
      }
    }
  }

  async update<T>(id: string, fn: (rec: LearnerRecord) => T | Promise<T>) {
    const prev = this.locks.get(id) ?? Promise.resolve()
    const run = prev
      .catch(() => {})
      .then(async () => {
        const now = new Date().toISOString()
        const rec: LearnerRecord = (await this.get(id)) ?? { id, createdAt: now, updatedAt: now, profile: null, courses: {} }
        const result = await fn(rec)
        rec.updatedAt = now
        await this.write(rec)
        return { rec, result }
      })
    this.locks.set(id, run)
    try {
      return await run
    } finally {
      if (this.locks.get(id) === run) this.locks.delete(id)
    }
  }
}

/** Where learner files live. LEARNER_STORE_DIR overrides it (default: .data in the project). */
export const DATA_DIR = process.env.LEARNER_STORE_DIR || path.join(process.cwd(), '.data')

// one instance per server process, kept across dev hot reloads
const g = globalThis as unknown as { __nklRepo?: LearnerRepo }
export const learners: LearnerRepo = g.__nklRepo ?? (g.__nklRepo = new FileLearnerRepo(DATA_DIR))
