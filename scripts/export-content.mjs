/* Makes deploy/content: the published course, ready for a host. The next deploy
   loads it on an empty disk, or updates the course there (deploy/load-content.mjs).

     node scripts/export-content.mjs [data folder, default .data]

   Only what learners can already see is copied: published modules with their live
   version, the approved field versions, and published goal projects. Accounts,
   learner records, activity, the server's secret, drafts and archived work are
   never read. Run it again after publishing something new. */

import fs from 'node:fs'
import path from 'node:path'

const from = path.join(path.resolve(process.argv[2] ?? '.data'), 'library')
const out = path.resolve('deploy', 'content')

const read = (...p) => JSON.parse(fs.readFileSync(path.join(from, ...p), 'utf8'))
const all = (kind) => (fs.existsSync(path.join(from, kind)) ? fs.readdirSync(path.join(from, kind)).filter((n) => n.endsWith('.json')).map((n) => read(kind, n)) : [])
const files = new Map()
const add = (name, value) => files.set(name, JSON.stringify(value))

// who did it is a role, not a person's name. deploy/load-content.mjs knows its own work by it
const BY = 'Content Admin'
const published = (at, version) => [{ at, by: BY, action: 'published', note: `Version ${version}` }]

const modules = all('modules').filter((m) => m.status === 'published' && m.live)
const ids = new Set(modules.map((m) => m.id))
for (const m of modules) {
  const live = read('versions', m.id, `${m.live}.json`)
  add(`modules/${m.id}.json`, { ...m, draft: live.doc, aiPending: [], comments: [], history: published(m.publishedAt, m.live) })
  add(`versions/${m.id}/${m.live}.json`, { ...live, publishedBy: BY })
}

const editions = all('editions').filter((e) => ids.has(e.moduleId) && e.live)
for (const e of editions) {
  add(`editions/${e.id}.json`, { ...e, writtenBy: BY, status: 'live', doc: e.live.doc, live: { ...e.live, by: BY }, history: [{ at: e.live.at, by: BY, action: 'approved' }] })
}

const projects = all('capstones').filter((c) => c.status === 'published' && c.live)
for (const c of projects) {
  add(`capstones/${c.id}.json`, { ...c, draft: c.live.doc, live: { ...c.live, by: BY }, history: published(c.live.at, c.live.version) })
}

// stop rather than ship a course with holes in it
const text = [...files.values()].join('\n')
const problems = []
for (const id of new Set(text.match(/\bmod-[0-9a-f]{10}\b/g))) if (!ids.has(id)) problems.push(`refers to ${id}, which is not published`)
for (const ref of new Set(text.match(/"\/(?:media|slides)\/[^"?]+/g))) if (!fs.existsSync(path.join('apps', 'web', 'public', ref.slice(1)))) problems.push(`uses ${ref.slice(1)}, which is not in apps/web/public/`)
if (!modules.length) problems.push('has no published modules')
if (problems.length) {
  console.error(`Nothing written. The content ${problems.join('\n  and ')}.`)
  process.exit(1)
}

fs.rmSync(out, { recursive: true, force: true })
for (const [name, body] of files) {
  const f = path.join(out, name)
  fs.mkdirSync(path.dirname(f), { recursive: true })
  fs.writeFileSync(f, body)
}
console.log(`deploy/content: ${modules.length} modules, ${editions.length} field versions, ${projects.length} goal project${projects.length === 1 ? '' : 's'}, ${(text.length / 1e6).toFixed(1)} MB`)
for (const m of modules) console.log(`  ${m.draft.title} (version ${m.live})`)
