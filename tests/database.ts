import { spawnSync } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { existsSync, mkdtempSync, openSync, readdirSync, rmSync } from 'node:fs'
import { createServer, type AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import pg from 'pg'
import { migrate } from '../packages/db/src/migrate.ts'
import { createDatabase, createRoles, ROLES, roleNames } from '../packages/db/src/roles.ts'

/* PostgreSQL for the tests. TEST_DATABASE_URL names a server they may use as administrator (GitHub's checks set it).
   Without it a temporary server is started from the PostgreSQL programs on this computer, on a free port, and removed
   afterwards. The server you installed, and what is in it, is never touched. */

export interface TestDatabase {
  /** the administrator's address, for a test that looks behind the scenes */
  admin: string
  /** DATABASE_URL and the others, as the backend expects them */
  env: Record<(typeof ROLES)[keyof typeof ROLES], string>
  /** the administrator's address of another database on the same server */
  other: (name: string) => string
  stop: () => Promise<void>
}

const exe = process.platform === 'win32' ? '.exe' : ''
function programs(): string {
  const parents = process.platform === 'win32' ? ['C:/Program Files/PostgreSQL'] : ['/usr/lib/postgresql', '/opt/homebrew/opt', '/Library/PostgreSQL']
  const found = parents.filter((p) => existsSync(p)).flatMap((p) => readdirSync(p).map((v) => path.join(p, v, 'bin')))
  const bin = [process.env.PG_BIN ?? '', ...found.sort().reverse()].find((d) => d && existsSync(path.join(d, `initdb${exe}`)))
  if (!bin) throw new Error('PostgreSQL 17 was not found. Install it, set PG_BIN to its bin folder, or set TEST_DATABASE_URL.')
  return bin
}

const freePort = () =>
  new Promise<number>((done) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address() as AddressInfo
      s.close(() => done(port))
    })
  })

async function temporaryServer() {
  const bin = programs()
  const dir = mkdtempSync(path.join(tmpdir(), 'knowlab-pg-'))
  const data = path.join(dir, 'data')
  const run = (program: string, ...args: string[]) => {
    // to a file, not a pipe: the server would keep a pipe open and this would never return
    const out = openSync(path.join(dir, `${program}.log`), 'a')
    const r = spawnSync(path.join(bin, program + exe), args, { stdio: ['ignore', out, out], windowsHide: true })
    if (r.status !== 0) throw new Error(`${program} failed; see ${dir}`)
  }
  run('initdb', '-D', data, '-U', 'postgres', '--auth=trust', '-E', 'UTF8', '--locale=C', '--no-sync')
  const port = await freePort()
  // safety against power cuts is of no use here, and slow
  run('pg_ctl', '-D', data, '-w', '-l', path.join(dir, 'server.log'), '-o', `-p ${port} -c listen_addresses=127.0.0.1 -c fsync=off`, 'start')
  return {
    url: `postgres://postgres@127.0.0.1:${port}/postgres`,
    stop: () => {
      run('pg_ctl', '-D', data, '-m', 'immediate', '-w', 'stop')
      rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
    },
  }
}

export async function startDatabase({ migrated = true } = {}): Promise<TestDatabase> {
  const server = process.env.TEST_DATABASE_URL ? { url: process.env.TEST_DATABASE_URL, stop: () => {} } : await temporaryServer()
  const other = (name: string) => Object.assign(new URL(server.url), { pathname: `/${name}` }).href
  const name = `knowlab_test_${randomBytes(4).toString('hex')}`
  // several groups of tests may share the server, and its users: they must all use the same password
  const password = createHash('sha256').update(`test|${server.url}`).digest('hex')
  const admin = new pg.Client({ connectionString: server.url })
  await admin.connect()
  try {
    await admin.query('select pg_advisory_lock(7305115)')
    await createRoles(admin, Object.fromEntries(roleNames.map((r) => [r, password])))
    await createDatabase(admin, name, other)
  } finally {
    await admin.end()
  }
  const env = Object.fromEntries(roleNames.map((r) => [ROLES[r], Object.assign(new URL(other(name)), { username: r, password }).href])) as TestDatabase['env']
  if (migrated) await migrate(env.DATABASE_OWNER_URL)
  return {
    admin: other(name),
    env,
    other,
    stop: async () => {
      if (process.env.TEST_DATABASE_URL) {
        const c = new pg.Client({ connectionString: server.url })
        await c.connect()
        await c.query(`drop database ${name} with (force)`).finally(() => c.end())
      }
      server.stop()
    },
  }
}
