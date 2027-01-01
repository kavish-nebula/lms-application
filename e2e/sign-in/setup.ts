import { type ChildProcess, spawn, spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, rmSync } from 'node:fs'
import { createServer, type AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fakeResend } from '../../apps/api/test/stand-ins'
import { importContent } from '../../packages/db/src/import'
import { startDatabase } from '../../tests/database'

const root = path.resolve(import.meta.dirname, '../..')
const freePort = () =>
  new Promise<number>((done) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address() as AddressInfo
      s.close(() => done(port))
    })
  })

export default async function setup() {
  const [db, resend, web, api] = await Promise.all([startDatabase(), fakeResend(), freePort(), freePort()])
  // lessons are read from the database, hand-ins and the Studio from the files below
  await importContent(db.env.DATABASE_OWNER_URL, path.join(root, 'deploy/content'))
  const site = `http://localhost:${web}`
  // the published course and nobody's progress
  const LEARNER_STORE_DIR = mkdtempSync(path.join(tmpdir(), 'knowlab-sign-in-'))
  const loaded = spawnSync(process.execPath, [path.join(root, 'deploy/load-content.mjs')], { env: { ...process.env, LEARNER_STORE_DIR }, encoding: 'utf8' })
  const running: ChildProcess[] = []
  let log = ''
  const run = (args: string[], cwd: string, env: Record<string, string>) => {
    const p = spawn(process.execPath, args, { cwd, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', ...env }, stdio: ['ignore', 'pipe', 'pipe'] })
    for (const out of [p.stdout, p.stderr]) out.on('data', (d) => (log += d))
    running.push(p)
  }
  const secret = () => randomBytes(32).toString('hex')
  run([path.join(root, 'apps/api/dist/main.js')], root, { ...db.env, PORT: String(api), PUBLIC_URL: site, JWT_SECRET: secret(), CODE_SECRET: secret(), MAIL_MODE: 'resend', RESEND_API_KEY: 'key', MAIL_FROM: 'KnowLab <hello@example.test>', RESEND_TEST_URL: resend.url })
  run([path.join(root, 'node_modules/next/dist/bin/next'), 'dev', '-p', String(web)], path.join(root, 'apps/web'), { BACKEND_URL: `http://127.0.0.1:${api}`, WEB_TEST_DIST: '.next/sign-in-test', LEARNER_STORE_DIR })

  const stop = async () => {
    await Promise.all(running.map((p) => new Promise((done) => (p.exitCode === null ? (p.once('exit', done), p.kill()) : done(null)))))
    resend.stop()
    await db.stop()
    rmSync(LEARNER_STORE_DIR, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }
  if (loaded.status !== 0) {
    await stop()
    throw new Error(`The course could not be loaded:\n${loaded.stdout}${loaded.stderr}`)
  }
  // both answer, and the pages are made ready before the first journey is timed
  for (const end = Date.now() + 60_000; ; ) {
    if (await fetch(`${site}/api/auth`).then((r) => r.ok, () => false)) break
    if (Date.now() > end || running.some((p) => p.exitCode !== null)) {
      await stop()
      throw new Error(`It did not start:\n${log}`)
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  const demo = await fetch(`${site}/api/auth/demo`, { method: 'POST', headers: { origin: site } })
  const cookie = demo.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ')
  await Promise.all(['/login', '/', '/account', '/library', '/path', '/api/learner'].map((p) => fetch(site + p, { headers: p === '/login' ? {} : { cookie } })))
  process.env.E2E_BASE_URL = site
  process.env.E2E_MAIL_URL = resend.url
  process.env.E2E_DATABASE = db.admin
  process.env.E2E_DATA_DIR = LEARNER_STORE_DIR
  return stop
}
