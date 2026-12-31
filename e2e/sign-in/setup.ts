import { type ChildProcess, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { createServer, type AddressInfo } from 'node:net'
import path from 'node:path'
import { fakeGoogle, fakeResend } from '../../apps/api/test/stand-ins'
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
  const [db, resend, google, web, api] = await Promise.all([startDatabase(), fakeResend(), fakeGoogle('client', 'client-secret'), freePort(), freePort()])
  const site = `http://localhost:${web}`
  const running: ChildProcess[] = []
  let log = ''
  const run = (args: string[], cwd: string, env: Record<string, string>) => {
    const p = spawn(process.execPath, args, { cwd, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', ...env }, stdio: ['ignore', 'pipe', 'pipe'] })
    for (const out of [p.stdout, p.stderr]) out.on('data', (d) => (log += d))
    running.push(p)
  }
  const secret = () => randomBytes(32).toString('hex')
  run([path.join(root, 'apps/api/dist/main.js')], root, { ...db.env, PORT: String(api), PUBLIC_URL: site, JWT_SECRET: secret(), CODE_SECRET: secret(), MAIL_MODE: 'resend', RESEND_API_KEY: 'key', MAIL_FROM: 'KnowLab <hello@example.test>', RESEND_TEST_URL: resend.url, GOOGLE_CLIENT_ID: 'client', GOOGLE_CLIENT_SECRET: 'client-secret', GOOGLE_TEST_URL: google.url })
  run([path.join(root, 'node_modules/next/dist/bin/next'), 'dev', '-p', String(web)], path.join(root, 'apps/web'), { BACKEND_URL: `http://127.0.0.1:${api}`, WEB_TEST_DIST: '.next/sign-in-test' })

  const stop = async () => {
    await Promise.all(running.map((p) => new Promise((done) => (p.exitCode === null ? (p.once('exit', done), p.kill()) : done(null)))))
    resend.stop()
    google.stop()
    await db.stop()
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
  await Promise.all([fetch(`${site}/login`), fetch(`${site}/account`, { headers: { cookie: 'nkl_session=x' } })])
  process.env.E2E_BASE_URL = site
  process.env.E2E_MAIL_URL = resend.url
  process.env.E2E_DATABASE = db.admin
  return stop
}
