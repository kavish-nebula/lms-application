import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import pg from 'pg'

const folder = path.resolve(import.meta.dirname, '../migrations')
/** Any number, as long as nothing else uses it: only one migration may run at a time. */
const LOCK = 7_305_114

/** The migration files in order, with a fingerprint that shows whether one was changed after it ran. */
export const migrations = () =>
  readdirSync(folder)
    .filter((f) => /^\d{4}_\w+\.sql$/.test(f))
    .sort()
    .map((f) => {
      const text = readFileSync(path.join(folder, f), 'utf8').replace(/\r\n/g, '\n')
      return { name: f.slice(0, -4), text, hash: createHash('sha256').update(text).digest('hex') }
    })

/**
 * Brings a database up to date, connected as its owner. Each file runs completely or not at all, and one that has run is
 * skipped. Gives the names of the files that ran.
 */
export async function migrate(url: string, files = migrations()): Promise<string[]> {
  const db = new pg.Client({ connectionString: url })
  await db.connect()
  try {
    // a second migration waits here until the first one is done
    await db.query('select pg_advisory_lock($1)', [LOCK])
    await db.query(`create schema if not exists migrations`)
    await db.query(`create table if not exists migrations.done (name text primary key, hash text not null, ran_at timestamptz not null default now())`)
    const done = new Map((await db.query<{ name: string; hash: string }>('select name, hash from migrations.done')).rows.map((r) => [r.name, r.hash]))

    for (const f of files) if (done.has(f.name) && done.get(f.name) !== f.hash) throw new Error(`${f.name} was changed after it ran. Put it back, and write a new migration instead.`)

    const ran: string[] = []
    for (const f of files) {
      if (done.has(f.name)) continue
      try {
        await db.query('begin')
        // waiting for a busy table must not hold up everyone else who wants it
        await db.query(`set local lock_timeout = '5s'`)
        await db.query(f.text)
        await db.query('insert into migrations.done (name, hash) values ($1, $2)', [f.name, f.hash])
        await db.query('commit')
      } catch (e) {
        await db.query('rollback')
        throw new Error(`${f.name} failed, and nothing in it was kept: ${(e as Error).message}`, { cause: e })
      }
      ran.push(f.name)
    }
    return ran
  } finally {
    await db.end()
  }
}
