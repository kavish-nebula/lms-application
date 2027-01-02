import { randomBytes } from 'node:crypto'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { is } from 'drizzle-orm'
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core'
import pg from 'pg'
import { afterAll, beforeAll, describe, expect, inject, test } from 'vitest'
import { migrate, migrations } from '../src/migrate.ts'
import * as schema from '../src/schema.ts'

const { server, admin: adminUrl, env } = inject('database')
const at = (url: string, name: string, user?: string) => Object.assign(new URL(url), { pathname: `/${name}`, ...(user ? { username: user } : {}) }).href

/** What PostgreSQL itself says about the tables: columns, rules, links and indexes. */
async function catalogue(db: pg.Client, tables: string[]) {
  const q = async (text: string) => (await db.query({ text, values: [tables], rowMode: 'array' })).rows.map((r) => r.join(' | '))
  return {
    columns: await q(`select c.relname, a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull, coalesce(pg_get_expr(d.adbin, d.adrelid), ''), a.attidentity::text
      from pg_attribute a join pg_class c on c.oid = a.attrelid left join pg_attrdef d on d.adrelid = c.oid and d.adnum = a.attnum
      where c.relname = any($1) and c.relkind = 'r' and a.attnum > 0 and not a.attisdropped order by 1, 2`),
    rules: await q(`select conrelid::regclass::text, conname, pg_get_constraintdef(oid) from pg_constraint where conrelid::regclass::text = any($1) order by 1, 2`),
    indexes: await q(`select tablename, indexdef from pg_indexes where schemaname = 'public' and tablename = any($1) order by 1, 2`),
  }
}

let admin: pg.Client
const extra: string[] = []
/** an empty database, thrown away at the end */
async function empty(owner = 'knowlab_owner') {
  const name = `t_${randomBytes(5).toString('hex')}`
  extra.push(name)
  await admin.query(`create database ${name} owner ${owner}`)
  const c = new pg.Client({ connectionString: at(server, name) })
  await c.connect()
  await c.query(`alter schema public owner to ${owner}`)
  await c.end()
  return { asAdmin: at(server, name), asOwner: at(env.DATABASE_OWNER_URL, name) }
}
const use = async <T>(url: string, work: (c: pg.Client) => Promise<T>) => {
  const c = new pg.Client({ connectionString: url })
  await c.connect()
  return work(c).finally(() => c.end())
}

beforeAll(async () => {
  admin = new pg.Client({ connectionString: server })
  await admin.connect()
})
afterAll(async () => {
  for (const name of extra) await admin.query(`drop database if exists ${name} with (force)`)
  await admin.end()
})

describe('the tables', () => {
  const tables = Object.values(schema).filter((t) => is(t, PgTable)).map((t) => getTableConfig(t as PgTable))

  test('are exactly the ones in the design', async () => {
    const design = await empty('postgres')
    const sql = readFileSync(path.resolve(import.meta.dirname, '../../../specs/001-platform-baseline/schema.sql'), 'utf8')
    await use(design.asAdmin, (c) => c.query(sql))
    const made = await use(adminUrl, async (c) => (await c.query<{ t: string }>(`select tablename t from pg_tables where schemaname = 'public' order by 1`)).rows.map((r) => r.t))
    const designed = await use(design.asAdmin, async (c) => (await c.query<{ t: string }>(`select tablename t from pg_tables where schemaname = 'public' order by 1`)).rows.map((r) => r.t))
    expect(made).toEqual(designed)
    expect(made).toHaveLength(39)
    expect(await use(adminUrl, (c) => catalogue(c, made))).toEqual(await use(design.asAdmin, (c) => catalogue(c, made)))
  })

  test('are described the same way in the code', async () => {
    const names = tables.map((t) => t.name)
    expect(names).toHaveLength(39)
    const real = (await use(adminUrl, (c) => catalogue(c, names))).columns.map((r) => r.split(' | ').slice(0, 4).join(' | '))
    const ours = tables.flatMap((t) => t.columns.map((c) => `${t.name} | ${c.name} | ${c.getSQLType()} | ${c.notNull}`))
    expect(ours.sort()).toEqual(real.sort())
  })

  test('allow the same values in the code and in the database', async () => {
    const checks = await use(adminUrl, async (c) => (await c.query<{ t: string; def: string }>(`select conrelid::regclass::text t, pg_get_constraintdef(oid) def from pg_constraint where contype = 'c'`)).rows)
    const real = checks.flatMap(({ t, def }) => {
      const m = /^CHECK \(\((\w+) = ANY \(ARRAY\[(.*)\]\)\)\)$/.exec(def)
      return m && m[2].includes("'") ? [`${t}.${m[1]}: ${[...m[2].matchAll(/'([^']*)'/g)].map((v) => v[1]).sort().join(', ')}`] : []
    })
    const ours = tables.flatMap((t) => t.columns.flatMap((c) => (c.enumValues?.length ? [`${t.name}.${c.name}: ${[...c.enumValues].sort().join(', ')}`] : [])))
    expect(ours.sort()).toEqual(real.sort())
  })

  test('keep an account when the tables of the later features are added', async () => {
    const db = await empty()
    await migrate(db.asOwner, migrations().slice(0, 2))
    await use(db.asAdmin, (c) => c.query(`insert into users (id, email, name) values (gen_random_uuid(), 'a@example.test', 'Asha')`))
    expect(await migrate(db.asOwner)).toHaveLength(migrations().length - 2)
    expect(await use(db.asAdmin, async (c) => (await c.query('select email, name from users')).rows)).toEqual([{ email: 'a@example.test', name: 'Asha' }])
  })

  test('all have row-level security, and no service can get around it', async () => {
    await use(adminUrl, async (c) => {
      expect((await c.query(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`)).rows).toEqual([])
      expect((await c.query(`select rolname from pg_roles where rolname like 'knowlab%' and (rolsuper or rolbypassrls or rolcreaterole or rolcreatedb)`)).rows).toEqual([])
      expect((await c.query(`select tablename from pg_tables where schemaname = 'public' and tableowner <> 'knowlab_owner'`)).rows).toEqual([])
    })
  })
})

describe('migrating', () => {
  test('twice changes nothing the second time', async () => {
    const db = await empty()
    expect(await migrate(db.asOwner)).toEqual(migrations().map((m) => m.name))
    expect(await migrate(db.asOwner)).toEqual([])
  })
  test('at the same moment from two places runs each file once', async () => {
    const db = await empty()
    const both = await Promise.all([migrate(db.asOwner), migrate(db.asOwner)])
    expect(both.flat()).toEqual(migrations().map((m) => m.name))
  })
  test('keeps nothing of a file that fails, and everything before it', async () => {
    const db = await empty()
    const bad = { name: '9999_bad', text: 'create table half (id int); select nonsense;', hash: 'x' }
    await expect(migrate(db.asOwner, [...migrations(), bad])).rejects.toThrow('9999_bad failed')
    expect(await use(db.asAdmin, async (c) => (await c.query(`select to_regclass('half') half, to_regclass('users')::text users`)).rows[0])).toEqual({ half: null, users: 'users' })
  })
  test('refuses when a file that has run was changed', async () => {
    const db = await empty()
    await migrate(db.asOwner)
    await expect(migrate(db.asOwner, migrations().map((m) => ({ ...m, hash: 'different' })))).rejects.toThrow('was changed after it ran')
  })
})
