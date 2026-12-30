import pg from 'pg'
import { afterAll, beforeAll, expect, inject, test } from 'vitest'

/* Every access rule of the sign-in tables, tried as each kind of person. Each statement runs as the real database user, in a
   transaction that is undone. The rules are in specs/003-database/rls-policy.md. */

const { admin: adminUrl, env } = inject('database')
const id = (n: number) => `00000000-0000-7000-8000-${String(n).padStart(12, '0')}`
const PEOPLE = { admin: 1, author: 2, learner: 5, other: 6, suspended: 7, roleOnly: 8 }
/** sessions: 200 + the person, and these */
const DEMO = 209, ENDED = 210, EXPIRED = 211, OLD_DEMO = 212, NOBODY = null, MADE_UP = 999

let admin: pg.Client
const as: Record<string, pg.Client> = {}
beforeAll(async () => {
  admin = new pg.Client({ connectionString: adminUrl })
  await admin.connect()
  for (const [user, key] of [['api', 'DATABASE_URL'], ['auth', 'DATABASE_AUTH_URL'], ['worker', 'DATABASE_WORKER_URL']]) {
    as[user] = new pg.Client({ connectionString: env[key] })
    await as[user].connect()
  }
  for (const n of Object.values(PEOPLE)) {
    const staff = n === PEOPLE.admin || n === PEOPLE.author
    await admin.query(`insert into users (id, email, status) values ($1, $2, $3)`, [id(n), `p${n}@example.test`, n === PEOPLE.suspended ? 'suspended' : 'active'])
    await admin.query(`insert into learners (id, user_id) values ($1, $2)`, [id(100 + n), id(n)])
    await admin.query(`insert into sessions (id, kind, user_id, learner_id, second_step_at, expires_at) values ($1, $2, $3, $4, $5, now() + interval '1 day')`, [id(200 + n), staff || n === PEOPLE.roleOnly ? 'staff' : 'learner', id(n), id(100 + n), staff ? new Date() : null])
  }
  await admin.query(`insert into user_roles (user_id, role) values ($1, 'admin'), ($2, 'author'), ($3, 'admin')`, [id(PEOPLE.admin), id(PEOPLE.author), id(PEOPLE.roleOnly)])
  await admin.query(`insert into learners (id, demo_expires_at) values ($1, now() + interval '1 day'), ($2, now() - interval '1 minute')`, [id(109), id(112)])
  await admin.query(`insert into sessions (id, kind, user_id, learner_id, expires_at, revoked_at) values
    ($1, 'demo', null, $2, now() + interval '1 day', null), ($3, 'learner', $4, null, now() + interval '1 day', now()),
    ($5, 'learner', $4, null, now() - interval '1 minute', null), ($6, 'demo', null, $7, now() + interval '1 day', null)`, [id(DEMO), id(109), id(ENDED), id(PEOPLE.learner), id(EXPIRED), id(OLD_DEMO), id(112)])
  await admin.query(`insert into login_codes (id, email, code_hash, browser_hash, expires_at) values ($1, 'a@example.test', 'h', 'b', now())`, [id(301)])
  await admin.query(`insert into audit_log (action, entity_type, entity_id) values ('x', 'x', 'x')`)
  await admin.query(`insert into email_log (id, to_email, kind) values ($1, 'a@example.test', 'code')`, [id(302)])
})
afterAll(async () => {
  for (const c of [admin, ...Object.values(as)]) await c.end()
})

/** Rows touched, or 'refused'. */
async function attempt(user: string, session: number | null, text: string) {
  const c = as[user]
  await c.query('begin')
  try {
    await c.query(`select set_config('app.session_id', $1, true)`, [session === null ? '' : id(session)])
    return (await c.query(text)).rowCount
  } catch (e) {
    if ((e as { code?: string }).code === '42501') return 'refused'
    throw e
  } finally {
    await c.query('rollback')
  }
}

const me = PEOPLE.learner + 200
const newRole = (user: number, by: number) => `insert into user_roles values ('${id(user)}', 'admin', '${id(by)}')`
const rows: [string, string, number | null, number | 'refused', string][] = [
  ['a stranger sees no people', 'api', NOBODY, 0, 'select from users'],
  ['a stranger sees no sessions', 'api', NOBODY, 0, 'select from sessions'],
  ['a made-up session sees nobody', 'api', MADE_UP, 0, 'select from users'],
  ['an ended session sees nobody', 'api', ENDED, 0, 'select from users'],
  ['an expired session sees nobody', 'api', EXPIRED, 0, 'select from users'],
  ['a suspended person sees nobody', 'api', 200 + PEOPLE.suspended, 0, 'select from users'],
  ['a demo past its 7 days sees nothing', 'api', OLD_DEMO, 0, 'select from learners'],
  ['a learner sees only themselves', 'api', me, 1, 'select from users'],
  ['a learner changes their own name', 'api', me, 1, `update users set name = 'New'`],
  ['a learner cannot change their email', 'api', me, 'refused', `update users set email = 'x@example.test'`],
  ['a learner cannot suspend themselves or anyone', 'api', me, 'refused', `update users set status = 'suspended'`],
  ['a learner sees their own sessions, ended ones too', 'api', me, 3, 'select from sessions'],
  ['a learner ends their own session', 'api', me, 1, `update sessions set revoked_at = now() where id = '${id(me)}'`],
  ['a learner cannot end another person’s', 'api', me, 0, `update sessions set revoked_at = now() where id = '${id(200 + PEOPLE.other)}'`],
  ['a learner cannot make a session last longer', 'api', me, 'refused', `update sessions set expires_at = now() + interval '9 years'`],
  ['a learner cannot give themselves a role', 'api', me, 'refused', newRole(PEOPLE.learner, PEOPLE.learner)],
  ['a learner cannot read the audit log', 'api', me, 0, 'select from audit_log'],
  ['a learner cannot read the email log', 'api', me, 0, 'select from email_log'],
  ['a learner cannot act in another person’s name', 'api', me, 'refused', `insert into audit_log (actor_id, action, entity_type, entity_id) values ('${id(PEOPLE.other)}', 'x', 'x', 'x')`],
  ['a demo visitor sees only their learner record', 'api', DEMO, 1, 'select from learners'],
  ['a demo visitor sees no people', 'api', DEMO, 0, 'select from users'],
  ['an author sees staff, not learners', 'api', 200 + PEOPLE.author, 3, 'select from users'],
  ['an author cannot give roles', 'api', 200 + PEOPLE.author, 'refused', newRole(PEOPLE.learner, PEOPLE.author)],
  ['an admin sees everyone', 'api', 200 + PEOPLE.admin, 6, 'select from users'],
  ['an admin suspends someone', 'api', 200 + PEOPLE.admin, 1, `update users set status = 'suspended' where id = '${id(PEOPLE.other)}'`],
  ['an admin gives a role in their own name', 'api', 200 + PEOPLE.admin, 1, newRole(PEOPLE.learner, PEOPLE.admin)],
  ['an admin cannot give one in another name', 'api', 200 + PEOPLE.admin, 'refused', newRole(PEOPLE.learner, PEOPLE.author)],
  ['an admin cannot change the audit log', 'api', 200 + PEOPLE.admin, 'refused', 'delete from audit_log'],
  ['a role without the second step opens nothing', 'api', 200 + PEOPLE.roleOnly, 1, 'select from users'],
  ['no request reads sign-in codes, not even an admin’s', 'api', 200 + PEOPLE.admin, 'refused', 'select from login_codes'],
  ['no request switches the rules off', 'api', 200 + PEOPLE.admin, 'refused', 'alter table users disable row level security'],
  ['the sign-in part reads codes', 'auth', NOBODY, 1, 'select from login_codes'],
  ['the sign-in part cannot read the audit log', 'auth', NOBODY, 'refused', 'select from audit_log'],
  ['the sign-in part cannot delete people', 'auth', NOBODY, 'refused', 'delete from users'],
  ['the worker cannot read a code', 'worker', NOBODY, 'refused', 'select code_hash from login_codes'],
  ['the worker clears old codes', 'worker', NOBODY, 1, 'delete from login_codes where expires_at <= now()'],
]
test.each(rows)('%s', async (_label, user, session, want, text) => {
  expect(await attempt(user, session, text)).toBe(want)
})

test('the session is forgotten when the transaction ends', async () => {
  await as.api.query('begin')
  await as.api.query(`select set_config('app.session_id', $1, true)`, [id(me)])
  await as.api.query('commit')
  expect((await as.api.query('select from users')).rowCount).toBe(0)
})
