import { createHmac } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { eq, sql } from 'drizzle-orm'
import { optionId } from '@knowlab/shared/learning/player'
import type { LearnerState } from '@knowlab/shared/learning/ports'
import { cleanPrefs, cleanProfile } from '@knowlab/shared/learning/profile'
import { emptyProgress } from '@knowlab/shared/rules'
import type { LearnerModule, LogEvent } from '@knowlab/shared/types'
import { connect, type Tx } from './client.ts'
import { contentStore, emptyShelf } from './content.ts'
import { learnerStore } from './learners.ts'
import { optionKey } from './learning.ts'
import { capstoneVersions, learners, learningEvents, modules as moduleTable, users } from './schema.ts'

/* Brings learners' answers, goals, progress and reviews from the web app's files into the database, once (005-R08). Only for
   people the database already knows, and never over something they have there. The files are only read. */

/** A learner's file. Some parts are only there in some records. */
type Saved = Partial<LearnerState> & { id: string; demo?: boolean }
type Sign = (text: string) => string

export interface CopyReport {
  copied: { learner: string; answers: boolean; goal: boolean; modules: number; events: number }[]
  /** already have something in the database, so they were left alone */
  kept: string[]
  /** learners in the files whom the database does not know: old test accounts and demos */
  unknown: number
  notes: string[]
}

const signWith = (key: string): Sign => (text) => createHmac('sha256', key).update(text).digest('hex')

function readFolder(folder: string) {
  const at = (...p: string[]) => path.join(folder, ...p)
  const list = (dir: string, end: string) => (existsSync(at(dir)) ? readdirSync(at(dir)).filter((f) => f.endsWith(end)).sort() : [])
  const json = <T>(dir: string, file: string): T => {
    try {
      return JSON.parse(readFileSync(at(dir, file), 'utf8')) as T
    } catch (e) {
      throw new Error(`${dir}/${file} is damaged: ${(e as Error).message}`, { cause: e })
    }
  }
  if (!existsSync(at('learners'))) throw new Error(`There are no learners in ${folder}: it has no folder "learners".`)
  const people = new Map(list('learners', '.json').map((f) => [f.slice(0, -5), { ...json<Saved>('learners', f), id: f.slice(0, -5) }]))
  const accounts = list('library/accounts', '.json').map((f) => json<{ email: string; learnerId: string }>('library/accounts', f))
  // a line that was cut off while it was written is skipped, as the app does
  const events = list('library/events', '.jsonl').flatMap((f) =>
    readFileSync(at('library/events', f), 'utf8')
      .split('\n')
      .flatMap((line) => {
        try {
          return [JSON.parse(line) as LogEvent]
        } catch {
          return []
        }
      }),
  )
  const secret = existsSync(at('library/secret')) ? readFileSync(at('library/secret'), 'utf8').trim() : null
  return { people, accounts, events, oldSign: secret ? signWith(secret) : null }
}

const VERBS = new Set<string>(learningEvents.verb.enumValues)

/** What the database should hold for this learner. What it cannot hold is left out and named. */
async function prepare(tx: Tx, from: Saved, to: { id: string; hasAccount: boolean }, signs: { old: Sign | null; now: Sign }, shelf: ReturnType<typeof emptyShelf>, note: (text: string) => void) {
  const content = contentStore(tx, shelf)
  const rec: LearnerState = { id: to.id, profile: cleanProfile(from.profile) }
  const prefs = cleanPrefs(from.prefs)
  if (Object.keys(prefs).length) rec.prefs = prefs
  if (from.sector) rec.sector = from.sector
  // answered in the demo, and an account since: it is asked again, as it would be on its next visit
  if (from.demo && to.hasAccount) {
    if (rec.profile) rec.profile = { ...rec.profile, name: '', max: -1 }
    delete rec.sector
  }

  const modules: Record<string, LearnerModule> = {}
  for (const [id, lm] of Object.entries(from.modules ?? {})) {
    const version = await content.versionOf(id, lm.version)
    if (!version) {
      note(`${to.id}: ${id} version ${lm.version} is not in the database, so progress in it was not copied. Import the course first.`)
      continue
    }
    const progress = { ...emptyProgress(), ...lm.progress }
    // the option they chose is saved under a number made with the old app's key
    if (progress.scenarioChoice) {
      const step = `${id}.scenario`
      const chosen = signs.old && version.doc.scenario.options.find((o) => optionId(signs.old!, from.id, step, o.key) === progress.scenarioChoice)
      progress.scenarioChoice = chosen ? optionId(signs.now, to.id, step, chosen.key) : null
      if (!chosen) note(`${to.id}: the choice in the scenario of ${id} could not be read, so it is open again.`)
    }
    modules[id] = { version: lm.version, startedAt: lm.startedAt, updatedAt: lm.updatedAt, lastStage: lm.lastStage ?? null, progress, completedAt: lm.completedAt ?? null, completedVersion: lm.completedVersion ?? null, precheck: lm.precheck ?? null, restartedFrom: lm.restartedFrom ?? null, ...(lm.probe ? { probe: lm.probe } : {}), ...(lm.known ? { known: lm.known } : {}), ...(lm.own ? { own: lm.own } : {}) }
  }
  if (Object.keys(modules).length) rec.modules = modules

  // a review belongs to a module that was finished
  const reviews = Object.entries(from.reviews ?? {}).filter(([id, r]) => modules[id]?.completedAt && r.done.length)
  if (reviews.length) rec.reviews = Object.fromEntries(reviews)

  if (from.path) {
    const { capstoneId, capstoneVersion } = from.path
    const [goal] = await tx.select({ id: capstoneVersions.capstoneId }).from(capstoneVersions).where(sql`capstone_id = ${capstoneId} and version = ${capstoneVersion}`)
    // the table itself: the list of published modules is only shown to somebody who is signed in
    const there = new Set((await tx.select({ id: moduleTable.id }).from(moduleTable)).map((m) => m.id))
    if (goal) {
      const moduleIds = from.path.moduleIds.filter((id) => there.has(id))
      rec.path = { capstoneId, capstoneVersion, createdAt: from.path.createdAt, moduleIds, milestoneOf: Object.fromEntries(Object.entries(from.path.milestoneOf).filter(([id]) => moduleIds.includes(id))), prerequisites: moduleIds.filter((id) => from.path!.prerequisites.includes(id)) }
    } else note(`${to.id}: their goal project ${capstoneId} is not in the database, so they choose again.`)
  }
  return rec
}

/** The same, whatever the order of the parts, and without the ones that are empty. */
const plain = (v: unknown) => JSON.parse(JSON.stringify(v ?? null)) as unknown

/** Copies, or with `check` only says what would be copied: then everything is undone at the end. */
export async function copyProgress(ownerUrl: string, folder: string, codeSecret: string, { check = false } = {}): Promise<CopyReport> {
  const files = readFolder(folder)
  const signs = { old: files.oldSign, now: signWith(optionKey(codeSecret)) }
  const db = connect(ownerUrl, 1)
  const undo = new Error('only a check')
  const report: CopyReport = { copied: [], kept: [], unknown: 0, notes: [] }
  try {
    await db.transaction(async (tx) => {
      await tx.execute(sql`set local statement_timeout = 0`)
      const known = new Map((await tx.select({ id: learners.id, userId: learners.userId, email: users.email }).from(learners).leftJoin(users, eq(users.id, learners.userId))).map((l) => [l.id, l]))
      const byEmail = new Map([...known.values()].flatMap((l) => (l.email ? [[l.email, l.id]] : [])))

      // the record with the learner's own number comes first; an older account with the same email only fills a gap
      const pairs = new Map<string, Saved>()
      for (const [id, rec] of files.people) if (known.has(id)) pairs.set(id, rec)
      for (const a of files.accounts) {
        const id = byEmail.get(a.email.trim().toLowerCase())
        const rec = files.people.get(a.learnerId)
        if (id && rec && !pairs.has(id)) pairs.set(id, rec)
      }
      const used = new Set([...pairs.values()].map((r) => r.id))
      report.unknown = [...files.people.keys()].filter((id) => !used.has(id)).length

      const shelf = emptyShelf()
      for (const [id, from] of pairs) {
        const person = known.get(id)!
        const audience = person.userId ? 'learner' : 'demo'
        const has = await tx.execute(sql`select from learning_events where learner_id = ${id} limit 1`)
        if (has.rowCount || (await learnerStore(tx, audience).get(id))) {
          report.kept.push(id)
          continue
        }
        const rec = await prepare(tx, from, { id, hasAccount: !!person.userId }, signs, shelf, (n) => report.notes.push(n))
        await learnerStore(tx, audience).update(id, (r) => void Object.assign(r, rec))
        const back = await learnerStore(tx, audience).get(id)
        if (!isDeepStrictEqual(plain(back ?? { id, profile: null }), plain(rec))) throw new Error(`The database would not hold the same as the files for learner ${id}, so nothing was kept.`)

        const events = files.events.filter((e) => e.actor === from.id && VERBS.has(e.verb))
        for (let i = 0; i < events.length; i += 500)
          await tx.insert(learningEvents).values(
            events.slice(i, i + 500).map((e) => ({ at: new Date(e.timestamp), learnerId: id, audience: audience as 'learner' | 'demo', verb: e.verb, objectType: e.object.type, objectId: e.object.id, moduleId: e.context?.moduleId ?? null, version: e.context?.version ?? null, sector: e.context?.edition ?? null, stage: e.context?.stage ?? null, capstoneId: e.context?.capstoneId ?? null, result: e.result ?? null })),
          )
        report.copied.push({ learner: id, answers: !!rec.profile, goal: !!rec.path, modules: Object.keys(rec.modules ?? {}).length, events: events.length })
      }
      if (check) throw undo
    })
  } catch (e) {
    if (e !== undo) throw e
  } finally {
    await db.close()
  }
  return report
}

export const describeCopy = (r: CopyReport, check = false) =>
  [
    `${check ? 'Would copy' : 'Copied'} ${r.copied.length} ${r.copied.length === 1 ? 'learner' : 'learners'}.`,
    ...r.copied.map((c) => `  ${c.learner}  ${[c.answers && 'first answers', c.goal && 'goal project', c.modules && `${c.modules} ${c.modules === 1 ? 'module' : 'modules'}`, c.events && `${c.events} events`].filter(Boolean).join(', ') || 'settings only'}`),
    ...(r.kept.length ? [`Left alone, because they already have progress in the database: ${r.kept.length}`] : []),
    ...(r.unknown ? [`In the files only, not people of the new platform: ${r.unknown}`] : []),
    ...r.notes.map((n) => `! ${n}`),
  ].join('\n')
