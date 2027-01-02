import { type ChildProcess, spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import path from 'node:path'
import type { TestProject } from 'vitest/node'
import { fakeResend } from '../../apps/api/test/stand-ins'
import { moved } from '../../apps/web/moved'
import { importContent } from '../../packages/db/src/import.ts'
import { startApp } from '../app'
import { startDatabase } from '../database'
import './setup'

/* The web app with the backend behind it, as people will use it: lessons from PostgreSQL, hand-ins and the Studio from the
   web app's files. `next start` fixes its rewrites when it is built, and the tests use the ordinary build, so the few
   lines at the end do what next.config.ts does. The journeys in e2e/sign-in go through the real rewrites. */

const root = path.resolve(import.meta.dirname, '../..')

const freePort = async () => {
  const s = http.createServer()
  await new Promise<void>((done) => s.listen(0, '127.0.0.1', done))
  const { port } = s.address() as AddressInfo
  await new Promise((done) => s.close(done))
  return port
}

export default async function setup(project: TestProject) {
  const [db, mail, port] = await Promise.all([startDatabase(), fakeResend(), freePort()])
  await importContent(db.env.DATABASE_OWNER_URL, path.join(root, 'deploy/content'))
  const secret = () => randomBytes(32).toString('hex')
  const api: ChildProcess = spawn(process.execPath, [path.join(root, 'apps/api/dist/main.js')], {
    cwd: root,
    env: { ...process.env, ...db.env, PORT: String(port), PUBLIC_URL: 'http://localhost:3000', TRUST_PROXY: '1', JWT_SECRET: secret(), CODE_SECRET: secret(), MAIL_MODE: 'resend', RESEND_API_KEY: 'key', MAIL_FROM: 'KnowLab <hello@example.test>', RESEND_TEST_URL: mail.url },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let log = ''
  for (const out of [api.stdout!, api.stderr!]) out.on('data', (d) => (log += d))
  const backendUrl = `http://127.0.0.1:${port}`
  const web = await startApp({ BACKEND_URL: backendUrl })

  const front = http.createServer((req, res) => {
    const toBackend = moved.includes(req.url!.split(/[/?]/)[2])
    const on = http.request((toBackend ? backendUrl : web.baseUrl) + req.url, { method: req.method, headers: req.headers }, (r) => {
      res.writeHead(r.statusCode!, r.headers)
      r.pipe(res)
    })
    on.on('error', () => res.destroy())
    req.pipe(on)
  })
  await new Promise<void>((done) => front.listen(0, '127.0.0.1', done))

  project.provide('baseUrl', `http://127.0.0.1:${(front.address() as AddressInfo).port}`)
  project.provide('adminCode', web.adminCode)
  project.provide('dataDir', web.dataDir)
  project.provide('backend', { mail: mail.url, admin: db.admin, owner: db.env.DATABASE_OWNER_URL })
  return async () => {
    const failures = log.split('\n').filter((l) => /error/i.test(l))
    if (failures.length) console.error(`The backend's log:\n${failures.slice(0, 20).join('\n')}`)
    front.closeAllConnections()
    front.close()
    await new Promise((done) => (api.exitCode === null ? (api.once('exit', done), api.kill()) : done(null)))
    await web.stop()
    mail.stop()
    await db.stop()
  }
}
