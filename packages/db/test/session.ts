import { randomBytes } from 'node:crypto'
import pg from 'pg'
import { inject } from 'vitest'
import { migrate } from '../src/migrate.ts'
import { createDatabase } from '../src/roles.ts'

/** A database of its own with all tables, so a group of tests does not change what others count. */
export async function ownDatabase() {
  const { env, server } = inject('database')
  const name = `t_${randomBytes(5).toString('hex')}`
  const at = (url: string, db = name) => Object.assign(new URL(url), { pathname: `/${db}` }).href
  const root = new pg.Client({ connectionString: server })
  await root.connect()
  await createDatabase(root, name, (db) => at(server, db))
  await migrate(at(env.DATABASE_OWNER_URL))
  const admin = new pg.Client({ connectionString: at(server) })
  await admin.connect()
  return {
    admin,
    owner: at(env.DATABASE_OWNER_URL),
    url: (key: string) => at(env[key]),
    drop: async () => {
      await admin.end()
      await root.query(`drop database if exists ${name} with (force)`)
      await root.end()
    },
  }
}

/** A made-up id that is easy to recognise: 5 becomes 00000000-0000-7000-8000-000000000005. */
export const id = (n: number) => `00000000-0000-7000-8000-${String(n).padStart(12, '0')}`

/** What one statement does in this session, undone afterwards: the rows it touched, 'refused' by an access rule, or 'broken rule' for a
    CHECK or a link. Several statements separated by ; count the last one. */
export async function attempt(c: pg.Client, session: number | null, text: string): Promise<number | 'refused' | 'broken rule' | null> {
  await c.query('begin')
  try {
    await c.query(`select set_config('app.session_id', $1, true)`, [session === null ? '' : id(session)])
    const r = (await c.query(text)) as pg.QueryResult | pg.QueryResult[]
    // links that are checked at the end of a transaction are checked here, because it never ends
    await c.query('set constraints all immediate')
    return Array.isArray(r) ? r[r.length - 1].rowCount : r.rowCount
  } catch (e) {
    const code = (e as { code?: string }).code ?? ''
    if (code === '42501') return 'refused'
    if (code.startsWith('23')) return 'broken rule'
    throw e
  } finally {
    await c.query('rollback')
  }
}
