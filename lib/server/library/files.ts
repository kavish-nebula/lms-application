import 'server-only'
import { promises as fs, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import path from 'node:path'
import { DATA_DIR } from '@/lib/server/store'

/* ───────── JSON file storage for the module library ─────────
   The same prototype backend as learner records: one JSON file per record,
   written with an atomic rename, and changed under a per-record lock so two
   requests never lose an update. Everything lives under .data/library, and
   only the functions below touch the disk, so a database can replace this
   file without changing the services. */

export const LIBRARY_DIR = path.join(DATA_DIR, 'library')

/** Ids become file names, so they are checked before any path is built. */
const ID_RE = /^[a-z0-9][a-z0-9-]{1,47}$/
export const validId = (id: unknown): id is string => typeof id === 'string' && ID_RE.test(id)

const fileOf = (kind: string, id: string) => {
  if (!validId(id)) throw new Error(`bad ${kind} id`)
  return path.join(LIBRARY_DIR, kind, `${id}.json`)
}

async function writeAtomic(f: string, text: string) {
  await fs.mkdir(path.dirname(f), { recursive: true })
  const tmp = `${f}.${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`
  await fs.writeFile(tmp, text, 'utf8')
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

async function readJson<T>(f: string): Promise<T | null> {
  try {
    return JSON.parse(await fs.readFile(f, 'utf8')) as T
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw e
  }
}

// one lock table per server process, kept across dev hot reloads
const g = globalThis as unknown as { __nklLibLocks?: Map<string, Promise<unknown>> }
const locks = g.__nklLibLocks ?? (g.__nklLibLocks = new Map())

async function locked<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = locks.get(key) ?? Promise.resolve()
  const run = prev.catch(() => {}).then(fn)
  locks.set(key, run)
  try {
    return await run
  } finally {
    if (locks.get(key) === run) locks.delete(key)
  }
}

/** A folder of JSON records of one kind (modules, capstones, submissions, …). */
export class Collection<T extends { id: string }> {
  constructor(private kind: string) {}

  get(id: string): Promise<T | null> {
    return validId(id) ? readJson<T>(fileOf(this.kind, id)) : Promise.resolve(null)
  }

  /** Every record. A damaged one is reported and left out, unless `strict`: then nobody gets an answer that quietly misses one. */
  async list(strict = false): Promise<T[]> {
    let names: string[]
    try {
      names = await fs.readdir(path.join(LIBRARY_DIR, this.kind))
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []
      throw e
    }
    // one damaged file must not take the whole list down: it is reported and skipped
    const recs = await Promise.all(
      names
        .filter((n) => n.endsWith('.json'))
        .map((n) =>
          readJson<T>(path.join(LIBRARY_DIR, this.kind, n)).catch((e) => {
            console.error(`[library] could not read ${this.kind}/${n}:`, (e as Error).message)
            if (strict) throw e
            return null
          }),
        ),
    )
    return recs.filter((r): r is NonNullable<typeof r> => !!r) as T[]
  }

  /** Create a record; fails if the id is taken. */
  create(rec: T): Promise<T> {
    return locked(`${this.kind}:${rec.id}`, async () => {
      const f = fileOf(this.kind, rec.id)
      if (await readJson<T>(f)) throw new Error(`${this.kind} ${rec.id} already exists`)
      await writeAtomic(f, JSON.stringify(rec))
      return rec
    })
  }

  /** Read-modify-write under the record's lock. Returns null when there is no such record. */
  update<R>(id: string, fn: (rec: T) => R | Promise<R>): Promise<{ rec: T; result: R } | null> {
    if (!validId(id)) return Promise.resolve(null)
    return locked(`${this.kind}:${id}`, async () => {
      const f = fileOf(this.kind, id)
      const rec = await readJson<T>(f)
      if (!rec) return null
      const result = await fn(rec)
      await writeAtomic(f, JSON.stringify(rec))
      return { rec, result }
    })
  }

  async remove(id: string): Promise<void> {
    if (!validId(id)) return
    await locked(`${this.kind}:${id}`, () => fs.rm(fileOf(this.kind, id), { force: true }))
  }
}

/* ───────── A secret only this server knows: .data/library/secret ─────────
   Used to derive the option ids learners see, so nobody can work out which
   option is which from their own cookie. Made once, on first use. */

let secret: string | null = null
export function serverSecret(): string {
  if (secret) return secret
  const f = path.join(LIBRARY_DIR, 'secret')
  try {
    secret = readFileSync(f, 'utf8').trim()
  } catch {
    /* first run */
  }
  if (!secret || secret.length < 32) {
    secret = randomBytes(32).toString('hex')
    mkdirSync(LIBRARY_DIR, { recursive: true })
    try {
      writeFileSync(f, secret, { encoding: 'utf8', flag: 'wx' })
    } catch {
      // another request wrote it first: use theirs
      secret = readFileSync(f, 'utf8').trim()
    }
  }
  return secret
}

/** A short random id with a readable prefix, e.g. "mod-3f9a1c2e". */
export const newId = (prefix: string) => `${prefix}-${crypto.randomUUID().replace(/-/g, '').slice(0, 10)}`

/* ───────── Frozen module versions: .data/library/versions/<moduleId>/<n>.json ───────── */

const versionFile = (moduleId: string, n: number) => {
  if (!validId(moduleId) || !Number.isInteger(n) || n < 1) throw new Error('bad version')
  return path.join(LIBRARY_DIR, 'versions', moduleId, `${n}.json`)
}

export const readVersion = <T>(moduleId: string, n: number) => (validId(moduleId) && Number.isInteger(n) && n >= 1 ? readJson<T>(versionFile(moduleId, n)) : Promise.resolve(null))

/**
 * Versions are written once and never changed. `replace` is for the publish
 * step only: it runs under the module's lock with a number the record does not
 * point at yet, so a file already there is left over from a publish that failed half-way.
 */
export async function writeVersion(moduleId: string, n: number, value: unknown, replace = false) {
  const f = versionFile(moduleId, n)
  if (!replace && (await readJson(f))) throw new Error(`version ${n} of ${moduleId} already exists`)
  await writeAtomic(f, JSON.stringify(value))
}

/* ───────── Append-only logs: .data/library/<name>/<yyyy-mm-dd>.jsonl ───────── */

export async function appendLine(name: string, value: unknown) {
  const day = new Date().toISOString().slice(0, 10)
  const f = path.join(LIBRARY_DIR, name, `${day}.jsonl`)
  await fs.mkdir(path.dirname(f), { recursive: true })
  await fs.appendFile(f, JSON.stringify(value) + '\n', 'utf8')
}

/** Read the last `days` daily log files, oldest first. Lines that do not parse are skipped. */
export async function readLines<T>(name: string, days: number): Promise<T[]> {
  const dir = path.join(LIBRARY_DIR, name)
  let names: string[]
  try {
    names = (await fs.readdir(dir)).filter((n) => /^\d{4}-\d{2}-\d{2}\.jsonl$/.test(n)).sort()
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return []
    throw e
  }
  const out: T[] = []
  const since = new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)
  for (const n of names.filter((x) => x.slice(0, 10) >= since)) {
    const text = await fs.readFile(path.join(dir, n), 'utf8')
    for (const line of text.split('\n')) {
      if (!line) continue
      try {
        out.push(JSON.parse(line) as T)
      } catch {
        /* a torn line from a crash mid-append */
      }
    }
  }
  return out
}

/* ───────── Uploaded files (capstone submissions): .data/library/uploads/<owner>/<name> ───────── */

export const uploadPath = (owner: string, name: string) => {
  if (!validId(owner) || !/^[a-z0-9][a-z0-9._-]{0,80}$/i.test(name) || name.includes('..')) throw new Error('bad upload path')
  return path.join(LIBRARY_DIR, 'uploads', owner, name)
}

export async function saveUpload(owner: string, name: string, data: Uint8Array) {
  const f = uploadPath(owner, name)
  await fs.mkdir(path.dirname(f), { recursive: true })
  await fs.writeFile(f, data)
}

export const removeUpload = (owner: string, name: string) => fs.rm(uploadPath(owner, name), { force: true })

export async function readUpload(owner: string, name: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(uploadPath(owner, name))
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null
    throw e
  }
}
