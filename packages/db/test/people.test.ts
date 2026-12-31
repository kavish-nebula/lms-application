import pg from 'pg'
import { beforeAll, expect, inject, test } from 'vitest'
import { migrate } from '../src/migrate.ts'
import { createFirstAdmin, createTestPeople, TEST_PEOPLE } from '../src/people.ts'
import { createDatabase } from '../src/roles.ts'

// a database of its own: "is there an admin yet?" depends on everyone in it
const database = inject('database')
const on = (url: string) => Object.assign(new URL(url), { pathname: '/people_test' }).href
const admin = on(database.server)
const env = { DATABASE_OWNER_URL: on(database.env.DATABASE_OWNER_URL) }
beforeAll(async () => {
  const c = new pg.Client({ connectionString: database.server })
  await c.connect()
  await c.query('drop database if exists people_test with (force)')
  await createDatabase(c, 'people_test', () => admin).finally(() => c.end())
  await migrate(env.DATABASE_OWNER_URL)
})

const query = async (text: string) => {
  const c = new pg.Client({ connectionString: admin })
  await c.connect()
  return (await c.query(text).finally(() => c.end())).rows
}
const admins = () => query(`select u.email from user_roles r join users u on u.id = r.user_id where r.role = 'admin' and u.email like '%first%'`)

test('someone who becomes staff has to sign in again', async () => {
  await query(`insert into users (id, email) values ('00000000-0000-4000-8000-000000000001', 'author@example.test')`)
  await query(`insert into sessions (id, kind, user_id, expires_at) values (gen_random_uuid(), 'learner', '00000000-0000-4000-8000-000000000001', now() + interval '30 days')`)
  await createTestPeople(env.DATABASE_OWNER_URL, {})
  expect(await query('select from sessions where revoked_at is null')).toHaveLength(0)
  await query('delete from user_roles')
})

test('the first admin is made once, and only once', async () => {
  await expect(createFirstAdmin(env.DATABASE_OWNER_URL, 'not an email')).rejects.toThrow('not an email address')
  const tries = await Promise.allSettled([createFirstAdmin(env.DATABASE_OWNER_URL, ' First.A@Example.Test '), createFirstAdmin(env.DATABASE_OWNER_URL, 'first.b@example.test')])
  expect(tries.map((t) => t.status).sort()).toEqual(['fulfilled', 'rejected'])
  expect(await admins()).toHaveLength(1)
  await expect(createFirstAdmin(env.DATABASE_OWNER_URL, 'first.c@example.test')).rejects.toThrow('already an admin')
  expect(await query(`select from audit_log where action = 'role.given'`)).toHaveLength(1)
})

test('test people can be made twice, and never in production or on another server', async () => {
  await createTestPeople(env.DATABASE_OWNER_URL, {})
  await createTestPeople(env.DATABASE_OWNER_URL, {})
  expect(await query(`select from users where email in (${TEST_PEOPLE.map(([e]) => `'${e}'`).join()})`)).toHaveLength(TEST_PEOPLE.length)
  await expect(createTestPeople(env.DATABASE_OWNER_URL, { NODE_ENV: 'production' })).rejects.toThrow('only for')
  await expect(createTestPeople('postgres://x:y@db.example.com/knowlab', {})).rejects.toThrow('only for')
})
