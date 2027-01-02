/* Starts everything for development, with one command: the web app on 3000, the backend on 4000 and the worker.
   The backend is always 1000 above the web app, so two copies can run side by side.
     npm run dev                 all three
     npm run dev -- --port 3001  the web app on another port
     npm run dev -- --backend    sign in on the new backend and learn there (needs `npm run db:setup` and `npm run db:import -- deploy/content` once)
   Stop with Ctrl+C. */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { parseArgs, parseEnv } from 'node:util'

const root = path.resolve(import.meta.dirname, '..')
const { values } = parseArgs({ options: { port: { type: 'string', short: 'p', default: '3000' }, backend: { type: 'boolean', default: false } } })
const backendPort = String(Number(values.port) + 1000)
const bin = (p) => path.join(root, 'node_modules', p)
const tsc = bin('typescript/bin/tsc')

const services = ['api', 'worker']
for (const s of services) {
  const built = spawnSync(process.execPath, [tsc, '-p', `apps/${s}/tsconfig.build.json`], { cwd: root, stdio: 'inherit' })
  if (built.status) process.exit(built.status)
}

// learners' lessons come from the database, but the Studio and its previews still use the data folder (until feature 006):
// an empty one gets the published course
if (values.backend) {
  const settings = path.join(root, '.env.local')
  const data = process.env.LEARNER_STORE_DIR || (existsSync(settings) && parseEnv(readFileSync(settings, 'utf8')).LEARNER_STORE_DIR) || path.join(root, '.data')
  if (!existsSync(path.join(data, 'library/modules'))) {
    const loaded = spawnSync(process.execPath, ['deploy/load-content.mjs'], { cwd: root, stdio: 'inherit', env: { ...process.env, LEARNER_STORE_DIR: data } })
    if (loaded.status) process.exit(loaded.status)
  }
}

const running = []
let stopping = false
function stop(code = 0) {
  if (stopping) return
  stopping = true
  for (const p of running) p.kill()
  process.exitCode = code
}
function run(name, args, cwd = root, env = {}) {
  const p = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] })
  for (const [from, to] of [[p.stdout, process.stdout], [p.stderr, process.stderr]]) {
    let rest = ''
    from.on('data', (d) => {
      const lines = (rest + d).split('\n')
      rest = lines.pop()
      for (const l of lines) to.write(`${name.padEnd(7)}| ${l}\n`)
    })
  }
  // one part gone means the whole is not running: say so instead of half-working
  p.on('exit', (code) => {
    if (!stopping) console.error(`${name} stopped (${code}). Stopping the rest.`)
    stop(code ?? 1)
  })
  running.push(p)
}

run('web', [bin('next/dist/bin/next'), 'dev', '-p', values.port], path.join(root, 'apps/web'), values.backend ? { BACKEND_URL: `http://127.0.0.1:${backendPort}` } : {})
for (const s of services) {
  run(`${s}-ts`, [tsc, '-p', `apps/${s}/tsconfig.build.json`, '--watch', '--preserveWatchOutput'])
  run(s, ['--watch', '--enable-source-maps', `apps/${s}/dist/main.js`], root, { PORT: backendPort, PUBLIC_URL: `http://localhost:${values.port}` })
}
process.on('SIGINT', () => stop())
process.on('SIGTERM', () => stop())
