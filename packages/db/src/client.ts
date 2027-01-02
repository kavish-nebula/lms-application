import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import pg from 'pg'
import * as schema from './schema.ts'

/** Connections of one database user. */
export function connect(url: string, max = 5) {
  const pool = new pg.Pool({ connectionString: url, max, connectionTimeoutMillis: 5_000, idleTimeoutMillis: 30_000, statement_timeout: 10_000 })
  // a connection that drops while nobody uses it is replaced at the next query; without this it would stop the whole service
  pool.on('error', () => {})
  return Object.assign(drizzle(pool, { schema }), { close: () => pool.end() })
}

export type Database = ReturnType<typeof connect>
export type Tx = Parameters<Parameters<Database['transaction']>[0]>[0]

/**
 * Runs `work` for one session. The database itself looks up whose session it is and shows only what that person may see
 * (specs/003-database/rls-policy.md). The session number is forgotten when the transaction ends.
 */
export const asSession = <T>(db: Database, sessionId: string, work: (tx: Tx) => Promise<T>) =>
  db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('app.session_id', ${sessionId}, true)`)
    return work(tx)
  })
