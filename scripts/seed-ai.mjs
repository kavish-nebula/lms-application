// Loads the five AI-tools modules (scripts/content/ai) and their goal project into a
// running Nebula KnowLab, through the same Studio APIs an author uses.
//
//   node scripts/seed-ai.mjs [baseUrl] [adminEmail] [adminPassword] [adminCode]
//
// Before publishing, every module's narration and audio overview are recorded with the
// local Kokoro voice (scripts/narrate.mjs); set NARRATE=0 to skip that (the browser then
// reads the narration aloud). Set UPDATE=1 to publish a new version of modules already live,
// and ONLY=slug,slug to limit it to some of them.
//
// A module's versions for a field (scripts/content/ai/editions) are saved with it, as drafts a
// person still has to read and approve in the Studio (Modules, then Versions by field). On your own
// computer, APPROVE=1 approves them as the admin above, so you can try them as a learner.
// EDITIONS=only leaves the modules as they are and loads just the versions.

import './ts.mjs'
import { resolve } from 'node:path'
import { bindEdition, freshNames } from './content/helpers.mjs'
import { checkDoc, checkEdition, editionsFor } from './content/check.mjs'
import { narrate, narrateEdition } from './narrate.mjs'
import { adminLogin } from './admin-login.mjs'

const { mergeEdition } = await import('../apps/web/lib/library/editions.ts')

const BASE = process.argv[2] || 'http://localhost:3001'
const { EMAIL, PASSWORD } = adminLogin(BASE)
const CODE = process.argv[5] || 'admin'
const UPDATE = process.env.UPDATE === '1'
const NARRATE = process.env.NARRATE !== '0'
const APPROVE = process.env.APPROVE === '1'
const EDITIONS_ONLY = process.env.EDITIONS === 'only'

const ALL = ['prompt-engineering', 'ai-agents', 'claude-code', 'antigravity', 'mcp']
// ONLY=ai-agents,mcp republishes just those (with UPDATE=1); the goal project is then left as it is
const SLUGS = process.env.ONLY ? ALL.filter((s) => process.env.ONLY.split(',').includes(s)) : ALL

/* ───────── talking to the app ───────── */

const jar = {}
async function call(method, url, body) {
  const headers = { cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; '), origin: BASE }
  let payload
  if (body !== undefined) {
    headers['content-type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  const r = await fetch(BASE + url, { method, headers, body: payload, redirect: 'manual' })
  for (const c of r.headers.getSetCookie?.() ?? []) {
    const [kv] = c.split(';')
    const i = kv.indexOf('=')
    if (kv.slice(i + 1)) jar[kv.slice(0, i)] = kv.slice(i + 1)
    else delete jar[kv.slice(0, i)]
  }
  const text = await r.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {}
  return { status: r.status, json, text }
}
const must = (r, what) => {
  if (r.status >= 400) throw new Error(`${what} failed (${r.status}): ${r.json?.error ?? r.text.slice(0, 200)}`)
  return r.json
}

async function signIn() {
  let r = await call('POST', '/api/auth', { mode: 'signin', email: EMAIL, password: PASSWORD })
  if (r.status >= 400) r = await call('POST', '/api/auth', { mode: 'signup', name: 'Content Admin', email: EMAIL, password: PASSWORD, code: CODE })
  must(r, 'Admin sign-in')
  if (r.json.user.role !== 'admin') throw new Error(`${EMAIL} is not an admin account.`)
}

async function publishModule(doc) {
  const list = must(await call('GET', '/api/studio/modules'), 'List modules').modules
  const found = list.find((m) => m.title === doc.title)
  if (found?.live && !UPDATE) return console.log(`  already published: ${doc.title}`), found.id
  const id = found?.id ?? must(await call('POST', '/api/studio/modules', { title: doc.title }), 'Create module').id
  const cur = must(await call('GET', `/api/studio/modules/${id}`), 'Open module')
  if (cur.module.status === 'in_review') must(await call('POST', `/api/studio/modules/${id}/action`, { type: 'request-changes', note: 'Reloading content.' }), 'Return to draft')
  const fresh = must(await call('GET', `/api/studio/modules/${id}`), 'Open module')
  const saved = must(await call('PUT', `/api/studio/modules/${id}`, { draft: doc, base: fresh.module.updatedAt }), 'Save module')
  const errors = saved.issues.filter((i) => i.level === 'error')
  if (errors.length) throw new Error(`"${doc.title}" has problems:\n  ${errors.map((e) => e.text).join('\n  ')}`)
  const warns = saved.issues.filter((i) => i.level === 'warning')
  if (warns.length) console.log(`  advice for ${doc.title}:\n    ${warns.map((e) => e.text).join('\n    ')}`)
  // the same words as the live version: publishing them again would only restart the module for its learners
  if (saved.module.status === 'published') return console.log(`  no changes: ${doc.title}`), id
  const sent = must(await call('POST', `/api/studio/modules/${id}/action`, { type: 'submit', note: 'AI tools series: researched content with pictures, narration and an audio overview.' }), 'Send for review')
  must(await call('POST', `/api/studio/modules/${id}/action`, { type: 'publish', base: sent.module.updatedAt }), 'Publish')
  console.log(`  published: ${doc.title}`)
  return id
}

/** Saves the versions written for a module, tied to what is live now, and approves them only when asked to. */
async function loadEditions(slug, id, editions) {
  const cur = must(await call('GET', `/api/studio/modules/${id}`), 'Open module').module
  // the draft is the live version only while nobody has edited it since
  if (cur.status !== 'published') throw new Error(`${slug} has changes that are not published yet. Publish or undo them in the Studio, then load its versions.`)
  for (const [field, e] of editions) {
    const ed = bindEdition(structuredClone(e), cur.draft)
    if (NARRATE) await narrateEdition(ed, structuredClone(mergeEdition(cur.draft, ed)), `${slug}-${field}`)
    const at = `/api/studio/modules/${id}/editions/${field}`
    const saved = must(await call('PUT', at, { doc: ed }), `Save the ${field} version`).edition
    const errors = saved.issues.filter((i) => i.level === 'error')
    if (errors.length) throw new Error(`The ${field} version of ${slug} has problems:\n  ${errors.map((i) => i.text).join('\n  ')}`)
    for (const i of saved.issues) console.log(`  advice for the ${field} version: ${i.text}`)
    if (APPROVE) must(await call('POST', at, { type: 'approve', base: saved.updatedAt }), `Approve the ${field} version`)
    console.log(`  ${field} version ${APPROVE ? 'approved and live' : 'saved, waiting for approval in the Studio'}`)
  }
}

async function publishCapstone(doc) {
  const list = must(await call('GET', '/api/studio/capstones'), 'List capstones').capstones
  const found = list.find((c) => c.title === doc.title)
  if (found?.version && !UPDATE) return console.log(`  already published: ${doc.title}`)
  const id = found?.id ?? must(await call('POST', '/api/studio/capstones', { title: doc.title }), 'Create capstone').id
  const cur = must(await call('GET', `/api/studio/capstones/${id}`), 'Open capstone')
  const saved = must(await call('PUT', `/api/studio/capstones/${id}`, { draft: doc, base: cur.capstone.updatedAt }), 'Save capstone')
  const errors = saved.issues.filter((i) => i.level === 'error')
  if (errors.length) throw new Error(`"${doc.title}" has problems:\n  ${errors.map((e) => e.text).join('\n  ')}`)
  if (saved.capstone.status === 'published') return console.log(`  no changes: ${doc.title}`)
  must(await call('POST', `/api/studio/capstones/${id}/action`, { type: 'publish' }), 'Publish capstone')
  console.log(`  published: ${doc.title}`)
}

/* ───────── the goal project ───────── */

const capstone = (ids) => ({
  title: 'Ship a small internal tool with an AI coding agent',
  summary: 'Brief an AI agent well, build a useful internal tool with it, connect it safely to real data, and show how you checked its work.',
  brief:
    'Pick a small, real annoyance at your workplace that a simple tool would fix: a page that summarises this week’s support tickets, a script that tidies a shared spreadsheet, a checker for a recurring report.\n\nBuild it with an AI coding agent (Claude Code, Antigravity or a similar tool). You stay the engineer in charge: you write the brief, review the plan, decide what the agent may do on its own, and check every claim it makes.\n\nThen connect the tool to one real source of data through the Model Context Protocol, read-only and with the narrowest access that works. Hand in your work in three stages, then the finished tool with a short write-up of how you made sure it is right.',
  topic: 'AI tools',
  level: 'intermediate',
  fields: ['it'],
  estimateHours: 8,
  milestones: [
    { key: 'brief', title: 'The brief and the prompt', detail: 'Hand in the task brief you will give the agent (goal, how to check it, limits, context) and one prompt you tested on three inputs, with what you changed and why.', moduleIds: [ids['prompt-engineering'], ids['ai-agents']] },
    { key: 'build', title: 'The tool, built with an agent', detail: 'Hand in the working tool, the agent’s plan or walkthrough, and the project memory file (CLAUDE.md or AGENTS.md) you wrote for it. Point out one place where you corrected the agent.', moduleIds: [ids['claude-code'], ids['antigravity']] },
    { key: 'connect', title: 'Connected to real data', detail: 'Hand in your MCP server configuration (no secrets in it), the permission rules you set, and a short log of one real request showing the tool calls.', moduleIds: [ids.mcp] },
  ],
  deliverables: [
    { key: 'd1', title: 'The tool', detail: 'A link to the repository or a ZIP of it, with a README that says how to run it.' },
    { key: 'd2', title: 'How I checked it', detail: 'Half a page: the tests or checks you ran, one mistake the agent made and how you caught it, and what you would not yet trust it to do alone.' },
  ],
  rubric: [
    { key: 'r1', criterion: 'Clear brief', meets: 'The brief states the goal, how success is checked, what is out of scope, and the files or context the agent needs.' },
    { key: 'r2', criterion: 'Verified, not assumed', meets: 'Every claim of “done” is backed by a test run, a screenshot or output the reviewer can see; the diff was reviewed before it was kept.' },
    { key: 'r3', criterion: 'Safe access', meets: 'Risky actions need approval, secrets are not in files, and the MCP connection is read-only or limited to what the tool needs.' },
    { key: 'r4', criterion: 'Useful at work', meets: 'A colleague could run the tool from the README and it solves the problem described in the brief.' },
  ],
  submission: 'Hand in a link to the repository, or upload a ZIP with the tool, its README and your write-up.',
})

/* ───────── run ───────── */

console.log(`Loading the AI tools series into ${BASE} as ${EMAIL}`)
const docs = {}
const editions = {}
for (const slug of SLUGS) {
  freshNames()
  docs[slug] = (await import(`./content/ai/${slug}.mjs`)).default
  editions[slug] = await editionsFor(resolve(import.meta.dirname, 'content', 'ai', `${slug}.mjs`))
  // nothing is recorded or sent until the words pass every check
  const errors = [...checkDoc(docs[slug]).errors, ...editions[slug].flatMap(([f, e]) => checkEdition(e, docs[slug]).errors.map((x) => `[${f}] ${x}`))]
  if (errors.length) throw new Error(`${slug} has problems:\n  ${errors.join('\n  ')}`)
  if (NARRATE && !EDITIONS_ONLY) {
    const t = Date.now()
    process.stdout.write(`  recording narration: ${slug}… `)
    await narrate(docs[slug], slug)
    console.log(`${Math.round((Date.now() - t) / 1000)} s`)
  }
}
await signIn()
const ids = {}
for (const slug of SLUGS) {
  ids[slug] = EDITIONS_ONLY ? must(await call('GET', '/api/studio/modules'), 'List modules').modules.find((m) => m.title === docs[slug].title)?.id : await publishModule(docs[slug])
  if (!ids[slug]) throw new Error(`${slug} is not in the library yet. Run this without EDITIONS=only first.`)
  if (editions[slug].length) await loadEditions(slug, ids[slug], editions[slug])
}
if (SLUGS.length === ALL.length && !EDITIONS_ONLY) await publishCapstone(capstone(ids))
console.log('Done.')
