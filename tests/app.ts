import { spawn, spawnSync, type ChildProcess } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/* Starts the app that tests talk to: a production build, on a free port, with an empty temporary data folder
   that holds only the published course. Nobody's real accounts or progress are ever touched.

   A production build matters: on a development server people may approve their own work, so the rule that a
   second person publishes could not be tested. */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const app = path.join(root, 'apps/web')

export interface RunningApp {
  baseUrl: string
  /** lets a test create staff accounts */
  adminCode: string
  dataDir: string
  stop: () => Promise<void>
}

/** Stands in for an AI service, so the operations that need one can succeed without a key or a cost. */
function fakeAi(): Promise<Server> {
  const server = createServer((req, res) => {
    let raw = ''
    req.on('data', (c) => (raw += c))
    req.on('end', () => {
      const messages: { content: string }[] = JSON.parse(raw || '{}').messages ?? []
      const text = messages.map((m) => m.content).join('\n')
      const question = text.split('<question>')[1] ?? ''
      if (question.includes('make the model fail')) return void res.writeHead(500).end()
      const answer = text.includes('You are Orbi')
        ? { answer: 'A stand-in answer from the module.', covered: !question.includes('zebra'), lesson: 1 }
        : { summary: 'A stand-in summary written by the test AI.', objectives: ['Explain the idea', 'Use the idea', 'Decide when to use it'], topic: 'Testing', minutes: 25, teaches: ['stand-in skill'], requires: [] }
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ choices: [{ message: { content: JSON.stringify(answer) } }] }))
    })
  })
  return new Promise((done) => server.listen(0, '127.0.0.1', () => done(server)))
}

const freePort = () =>
  new Promise<number>((done) => {
    const s = createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address() as AddressInfo
      s.close(() => done(port))
    })
  })

/** `more`: settings on top of the usual ones. */
export async function startApp(more: Record<string, string> = {}): Promise<RunningApp> {
  if (!existsSync(path.join(app, '.next/BUILD_ID'))) throw new Error('Build the app first: npm run build')

  const dataDir = mkdtempSync(path.join(tmpdir(), 'knowlab-contract-'))
  const adminCode = randomBytes(12).toString('hex')
  const ai = await fakeAi()
  const port = await freePort()
  const env: NodeJS.ProcessEnv = {
    ...process.env,
    NODE_ENV: 'production',
    NEXT_TELEMETRY_DISABLED: '1',
    LEARNER_STORE_DIR: dataDir,
    STUDIO_PASSCODE: adminCode,
    STUDIO_SELF_REVIEW: '',
    AI_PROVIDER: 'openai-compatible',
    AI_BASE_URL: `http://127.0.0.1:${(ai.address() as AddressInfo).port}`,
    AI_MODEL: 'stand-in',
    AI_API_KEY: '',
    BACKEND_URL: '',
    RAILWAY_PROJECT_ID: '',
    RAILWAY_VOLUME_MOUNT_PATH: '',
    ...more,
  }
  const loaded = spawnSync(process.execPath, [path.join(root, 'deploy/load-content.mjs')], { env, encoding: 'utf8' })
  if (loaded.status !== 0) throw new Error(`The course could not be loaded:\n${loaded.stdout}${loaded.stderr}`)

  const next = path.join(root, 'node_modules/next/dist/bin/next')
  const server: ChildProcess = spawn(process.execPath, [next, 'start', '-H', '127.0.0.1', '-p', String(port)], { cwd: app, env, stdio: ['ignore', 'pipe', 'pipe'] })
  let log = ''
  server.stdout!.on('data', (d) => (log += d))
  server.stderr!.on('data', (d) => (log += d))

  const stop = async () => {
    const gone = new Promise((done) => (server.exitCode === null ? server.once('exit', done) : done(null)))
    server.kill()
    await gone
    ai.closeAllConnections()
    ai.close()
    rmSync(dataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
  }

  const baseUrl = `http://127.0.0.1:${port}`
  for (const end = Date.now() + 40_000; ; ) {
    if (await fetch(`${baseUrl}/login`).then((r) => r.ok, () => false)) break
    if (server.exitCode !== null || Date.now() > end) {
      await stop()
      throw new Error(`The app did not start:\n${log}`)
    }
    await new Promise((r) => setTimeout(r, 200))
  }

  return { baseUrl, adminCode, dataDir, stop }
}
