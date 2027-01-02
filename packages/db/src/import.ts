import { and, eq, isNull, sql } from 'drizzle-orm'
import { connect, type Tx } from './client.ts'
import { readCourse, type Course, type Thing } from './course.ts'
import { capstones, capstoneVersions, contentHistory, editions, editionVersions, modules, moduleVersions } from './schema.ts'

/* Moves the course content into the database (npm run db:import), and compares the two. It runs as the database's owner, and is
   the only thing that adds published versions without a second person: people approved this content already.

   Everything happens in one transaction, and the comparison is part of it: a difference means nothing is kept. */

/** Any number, as long as nothing else uses it: a second import waits for the first. */
const LOCK = 7_305_116

type Row = Record<string, unknown>
const TABLES = {
  module: { record: modules, versions: moduleVersions, of: 'moduleId' },
  edition: { record: editions, versions: editionVersions, of: 'editionId' },
  capstone: { record: capstones, versions: capstoneVersions, of: 'capstoneId' },
} as const
const KINDS = Object.keys(TABLES) as Thing['type'][]

export interface Report {
  /** what: [in the files, in the database] */
  counts: Record<string, [files: number, database: number]>
  /** each item that is not the same on both sides, and where */
  differences: string[]
  onlyInDatabase: string[]
  notes: string[]
  /** rows added or changed */
  written: number
}

/* ───────── Comparing ───────── */

/** The same value written the same way on both sides: PostgreSQL does not keep the order of the keys in a document. */
const plain = (v: unknown): unknown =>
  v instanceof Date ? v.toISOString() : Array.isArray(v) ? v.map(plain) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, plain(x)])) : (v ?? null)
const same = (a: unknown, b: unknown) => JSON.stringify(plain(a)) === JSON.stringify(plain(b))

/** Where two values differ, as paths such as content.hook.scenario. */
function where(a: unknown, b: unknown, at = ''): string[] {
  if (same(a, b)) return []
  const open = (v: unknown): v is Row => !!v && typeof v === 'object' && !(v instanceof Date)
  if (!open(a) || !open(b)) return [at]
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => where(a[k], b[k], at ? `${at}.${k}` : k))
}
/** Only the columns the files say something about. */
const differs = (want: Row, have: Row) => Object.keys(want).flatMap((k) => where(want[k], have[k], k))

type Held = Map<string, { record: Row; versions: Map<number, Row>; history: Row[] }>
async function held(tx: Tx): Promise<Held> {
  const out: Held = new Map()
  for (const kind of KINDS) {
    const t = TABLES[kind]
    for (const r of (await tx.select().from(t.record)) as Row[]) out.set(r.id as string, { record: r, versions: new Map(), history: [] })
    for (const v of (await tx.select().from(t.versions)) as Row[]) out.get(v[t.of] as string)!.versions.set(v.version as number, v)
  }
  for (const h of await tx.select().from(contentHistory).orderBy(contentHistory.id)) out.get(h.entityId)?.history.push(h)
  return out
}

const labelOf = (t: Thing, version: number) => `${t.id} version ${version}`
const historyOf = (rows: Row[]) => rows.map(({ at, actorName, action, note }) => ({ at, actorName, action, note }))

function compare(course: Course, have: Held): Omit<Report, 'written'> {
  const differences: string[] = []
  const say = (label: string, paths: string[]) => paths.length && differences.push(`${label}: ${paths.slice(0, 5).join(', ')}${paths.length > 5 ? ` and ${paths.length - 5} more` : ''}`)
  const counts: Report['counts'] = {}
  const add = (what: string, files: number, database: number) => {
    const c = (counts[what] ??= [0, 0])
    c[0] += files
    c[1] += database
  }
  const NAMES = { module: ['Modules', 'Published module versions'], edition: ['Field versions', 'Approved field versions'], capstone: ['Goal projects', 'Published goal projects'] }
  for (const t of course.things) {
    const there = have.get(t.id)
    if (there) {
      say(t.id, differs(t.record, there.record))
      if (!same(t.history, historyOf(there.history))) differences.push(`${t.id}: history`)
    } else differences.push(`${t.id}: is not in the database`)
    for (const v of t.versions) {
      const old = there?.versions.get(v.version)
      if (old) say(labelOf(t, v.version), differs(v, old))
      else differences.push(`${labelOf(t, v.version)}: is not in the database`)
    }
    add(NAMES[t.type][0], 1, there ? 1 : 0)
    add(NAMES[t.type][1], t.versions.length, t.versions.filter((v) => there?.versions.has(v.version)).length)
    add('History entries', t.history.length, there?.history.length ?? 0)
  }
  const inFiles = new Set(course.things.map((t) => t.id))
  return { counts, differences, onlyInDatabase: [...have.keys()].filter((id) => !inFiles.has(id)), notes: course.notes }
}

/** The files keep only the approved copy of a field version, without a number: the same copy keeps its number here, a new one gets the next. */
function numberEditions(course: Course, have: Held, next: 'next' | 'latest') {
  for (const t of course.things) {
    const [v] = t.versions
    const numbers = [...(have.get(t.id)?.versions.keys() ?? [])]
    if (t.type !== 'edition' || !v || !numbers.length) continue
    const latest = Math.max(...numbers)
    const isSame = same({ ...v, version: latest }, pick(have.get(t.id)!.versions.get(latest)!, v))
    t.record.liveVersion = v.version = isSame || next === 'latest' ? latest : latest + 1
  }
}
const pick = (row: Row, like: Row) => Object.fromEntries(Object.keys(like).map((k) => [k, row[k]]))

/* ───────── Writing ───────── */

/** Why this item must not be written over what the database has. */
function refuse(t: Thing, have: Held) {
  const there = have.get(t.id)
  if (!there) return
  for (const v of t.versions) {
    const old = there.versions.get(v.version)
    if (old && differs(v, old).length) throw new Error(`${labelOf(t, v.version)} is already published with other content (${differs(v, old)[0]}). A published version is never changed: give the new content the next number.`)
  }
  const isSame = !differs(t.record, there.record).length && same(t.history, historyOf(there.history))
  if (isSame) return
  const people = (there.record.contributors as string[]).length || there.record.submittedBy || there.history.some((h) => h.actorId) || [...there.versions.values()].some((v) => v.publishedBy ?? v.approvedBy)
  if ((there.record.revision as number) > 1 || people) throw new Error(`${t.id} was changed on the platform since the last import. Its files would undo that.`)
  const old = Math.max(0, ...[...there.versions.values()].map((v) => (v.approvedAt as Date | undefined)?.getTime() ?? 0))
  const olderCopy = t.type === 'edition' && t.versions.some((v) => (v.approvedAt as Date).getTime() < old)
  if ((there.record.liveVersion as number ?? 0) > (t.record.liveVersion ?? 0) || olderCopy) throw new Error(`${t.id} is older in these files than in the database.`)
}

/** Writes what is missing or newer. Gives the number of rows. */
async function write(tx: Tx, t: Thing, have: Held) {
  const { record, versions } = TABLES[t.type]
  const there = have.get(t.id)
  let written = 0
  const save = async (label: string, work: () => Promise<unknown>) => {
    try {
      await work()
      written++
    } catch (e) {
      // the outer message repeats the whole document; the reason is inside
      throw new Error(`${label} could not be saved: ${((e as Error).cause as Error | undefined)?.message ?? (e as Error).message}`, { cause: (e as Error).cause })
    }
  }
  if (!there) await save(t.id, () => tx.insert(record).values(t.record as never))
  else if (differs(t.record, there.record).length) await save(t.id, () => tx.update(record).set(t.record as never).where(eq(record.id, t.id)))
  for (const v of t.versions) if (!there?.versions.has(v.version)) await save(labelOf(t, v.version), () => tx.insert(versions).values(v as never))
  if (!same(t.history, historyOf(there?.history ?? [])))
    await save(`The history of ${t.id}`, async () => {
      await tx.delete(contentHistory).where(and(eq(contentHistory.entityType, t.type), eq(contentHistory.entityId, t.id), isNull(contentHistory.actorId)))
      if (t.history.length) await tx.insert(contentHistory).values(t.history.map((h) => ({ ...h, entityType: t.type, entityId: t.id })))
    })
  return written
}

/** Brings the course in this folder into the database, all of it or nothing, and compares the two. */
export async function importContent(ownerUrl: string, folder: string): Promise<Report> {
  // read and checked completely before the database is opened
  const course = readCourse(folder)
  const db = connect(ownerUrl, 1)
  try {
    return await db.transaction(async (tx) => {
      await tx.execute(sql`set local statement_timeout = 0`)
      await tx.execute(sql`select pg_advisory_xact_lock(${LOCK})`)
      const have = await held(tx)
      numberEditions(course, have, 'next')
      for (const t of course.things) refuse(t, have)
      let written = 0
      for (const t of course.things) written += await write(tx, t, have)
      const report = compare(course, await held(tx))
      if (report.differences.length) throw new Error(`The database would not hold the same as the files, so nothing was kept:\n  ${report.differences.join('\n  ')}`)
      return { ...report, written }
    })
  } finally {
    await db.close()
  }
}

/** Compares this folder with the database, and writes nothing. */
export async function checkContent(ownerUrl: string, folder: string): Promise<Report> {
  const course = readCourse(folder)
  const db = connect(ownerUrl, 1)
  try {
    return await db.transaction(
      async (tx) => {
        const have = await held(tx)
        numberEditions(course, have, 'latest')
        return { ...compare(course, have), written: 0 }
      },
      { accessMode: 'read only', isolationLevel: 'repeatable read' },
    )
  } finally {
    await db.close()
  }
}

/** The report as a person reads it. */
export function describe(r: Report) {
  const line = (a: string, b: unknown, c: unknown) => `  ${a.padEnd(28)}${String(b).padStart(9)}${String(c).padStart(13)}`
  return [
    line('', 'In files', 'In database'),
    ...Object.entries(r.counts).map(([what, [a, b]]) => line(what, a, b)),
    '',
    r.differences.length ? `✗ ${r.differences.length} differences:\n${r.differences.map((d) => `    ${d}`).join('\n')}` : '✓ No differences: every item is identical.',
    ...(r.onlyInDatabase.length ? [`  Only in the database, and left as they are: ${r.onlyInDatabase.join(', ')}`] : []),
    ...r.notes.map((n) => `! ${n}`),
  ].join('\n')
}
