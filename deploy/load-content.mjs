/* Runs before the server on a host. It brings the course in deploy/content to the
   data folder:

   - on an empty disk it copies everything;
   - when the app is deployed with newer content, it updates the modules, their
     field versions and the goal projects;
   - otherwise it changes nothing.

   An update only writes course files. Accounts, progress and uploads are never
   opened for writing, and whatever somebody changed in the Content Studio is left
   as it is. Before the first change the whole data folder is copied to
   backups/, and if anything goes wrong the old course is put back and the app
   starts with it. */

import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const say = (text) => console.log(`[start] ${text}`)
const stop = (why) => {
  console.error(`\n[start] ${why}\n`)
  process.exit(1)
}

const data = process.env.LEARNER_STORE_DIR
if (!data) stop('LEARNER_STORE_DIR is not set, so there is nowhere to keep accounts and progress.')

// without a volume everything looks fine until the next deploy, when every account disappears
if (process.env.RAILWAY_PROJECT_ID && !process.env.RAILWAY_VOLUME_MOUNT_PATH) {
  stop('This service has no volume. Accounts and progress would be lost at every deploy. Add a volume with the mount path /data, then deploy again.')
}

const from = path.join(path.dirname(fileURLToPath(import.meta.url)), 'content')
const library = path.join(data, 'library')
const backups = path.join(data, 'backups')
const marker = path.join(library, 'content-loaded')

try {
  fs.mkdirSync(library, { recursive: true })
  fs.accessSync(library, fs.constants.W_OK)
} catch (e) {
  stop(`The data folder ${data} cannot be written to (${e.code}).`)
}

/* ───────── Files ───────── */

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
const readIf = (f) => (fs.existsSync(f) ? read(f) : null)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

function write(f, text) {
  fs.mkdirSync(path.dirname(f), { recursive: true })
  fs.writeFileSync(`${f}.tmp`, text)
  fs.renameSync(`${f}.tmp`, f)
}

/** Every file under a folder, as paths from it, in a fixed order. */
const filesIn = (dir) =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => path.relative(dir, path.join(f.parentPath, f.name)).split(path.sep).join('/'))
    .sort()

/** One number for the contents of some files: it changes when any of them does. */
function fingerprint(dir, names) {
  const h = createHash('sha256')
  for (const n of names) h.update(n).update('\0').update(fs.readFileSync(path.join(dir, n))).update('\0')
  return h.digest('hex')
}

const names = filesIn(from)
const release = fingerprint(from, names)

/** Which content this disk had last. The first version of this file wrote only a date. */
function lastRelease() {
  try {
    return read(marker).release ?? null
  } catch {
    return null
  }
}
const remember = () => write(marker, JSON.stringify({ at: new Date().toISOString(), release }))

/* ───────── What an update may change ───────── */

// the name scripts/export-content.mjs gives as the publisher: anything else was done by a person in the Studio
const BY = 'Content Admin'
const onlyOurs = (history, actions) => history.every((h) => h.by === BY && actions.includes(h.action))
const joined = (have, next) => ({ ...next, createdAt: have.createdAt, history: [...have.history, ...next.history].slice(-100) })

/** Why a module on the disk must be left alone, or null when it is just as it was loaded. */
function keepModule(have, version, editions, next) {
  if (have.status !== 'published' || !version) return 'it is not published, or has changes that are not published yet'
  if (version.publishedBy !== BY || !onlyOurs(have.history, ['published']) || !same(have.draft, version.doc) || have.comments?.length || have.aiPending?.length) return 'it was changed in the Studio'
  if (editions.some((e) => e.status !== 'live' || !e.live || e.live.by !== BY || !onlyOurs(e.history, ['approved']) || !same(e.doc, e.live.doc))) return 'one of its field versions was changed in the Studio'
  if (have.live > next.live) return 'it is newer than the one in this deploy'
  if (have.live === next.live && !same(version.doc, next.draft)) return 'it has the same version number but other content'
  return null
}

function keepProject(have, next) {
  if (have.status !== 'published' || !have.live) return 'it is not published, or has changes that are not published yet'
  if (have.live.by !== BY || !onlyOurs(have.history, ['published']) || !same(have.draft, have.live.doc)) return 'it was changed in the Studio'
  if (have.live.version > next.live.version) return 'it is newer than the one in this deploy'
  if (have.live.version === next.live.version) return 'it has the same version number but other content'
  return null
}

/** The files to write, in an order that is safe if it is cut short: a module points to its new version last. */
function plan() {
  const writes = []
  const kept = []
  const changed = []
  const has = (n) => path.join(library, n)
  const packed = (n) => read(path.join(from, n))

  for (const n of names.filter((x) => x.startsWith('modules/'))) {
    const next = packed(n)
    const title = `“${next.draft.title}”`
    const versionFile = `versions/${next.id}/${next.live}.json`
    const isEdition = (x) => x.startsWith(`editions/${next.id}-`)
    const have = readIf(has(n))
    const version = have?.live ? readIf(has(`versions/${next.id}/${have.live}.json`)) : null
    const editions = fs.existsSync(has('editions')) ? fs.readdirSync(has('editions')).map((x) => `editions/${x}`).filter((x) => isEdition(x) && x.endsWith('.json')) : []

    const newer = names.filter(isEdition).filter((x) => !same(readIf(has(x))?.live, packed(x).live))
    if (have && have.live === next.live && version && same(version.doc, next.draft) && !newer.length) continue

    const why = have ? keepModule(have, version, editions.map((x) => read(has(x))), next) : null
    if (why) {
      kept.push(`${title} was left as it is: ${why}.`)
      continue
    }
    if (!have || have.live !== next.live) writes.push([versionFile, packed(versionFile)])
    for (const x of newer) {
      const old = readIf(has(x))
      writes.push([x, old ? joined(old, packed(x)) : packed(x)])
    }
    if (!have || have.live !== next.live) writes.push([n, have ? joined(have, next) : next])
    changed.push(`${title}: ${have ? (have.live === next.live ? 'field versions updated' : `version ${have.live} to ${next.live}`) : 'added'}`)
  }

  for (const n of names.filter((x) => x.startsWith('capstones/'))) {
    const next = packed(n)
    const have = readIf(has(n))
    if (have?.live && have.live.version === next.live.version && same(have.live.doc, next.live.doc)) continue
    const why = have ? keepProject(have, next) : null
    if (why) kept.push(`“${next.live.doc.title}” was left as it is: ${why}.`)
    else {
      writes.push([n, have ? joined(have, next) : next])
      changed.push(`“${next.live.doc.title}”: ${have ? `version ${have.live.version} to ${next.live.version}` : 'added'}`)
    }
  }
  return { writes: writes.map(([n, value]) => [`library/${n}`, JSON.stringify(value)]), kept, changed }
}

/* ───────── The update ───────── */

const inData = () => filesIn(data).filter((n) => !n.startsWith('backups/') && !n.startsWith('lost+found/') && n !== 'library/content-loaded')

/** Copy everything on the disk to backups/, check the copy, and keep the last three. */
function backUp(files) {
  const name = `${new Date().toISOString().replace(/[:.]/g, '-')}-before-${release.slice(0, 8)}`
  const to = path.join(backups, name)
  const part = `${to}.part`
  for (const n of files) {
    fs.mkdirSync(path.dirname(path.join(part, n)), { recursive: true })
    fs.copyFileSync(path.join(data, n), path.join(part, n))
  }
  if (fingerprint(part, files) !== fingerprint(data, files)) throw new Error('the backup is not the same as the data')
  fs.renameSync(part, to)
  const ours = fs.readdirSync(backups).filter((n) => /^\d{4}-\d\d-\d\dT[\d-]+Z-before-[0-9a-f]{8}(\.part)?$/.test(n)).sort()
  for (const old of ours.slice(0, -3)) fs.rmSync(path.join(backups, old), { recursive: true, force: true })
  return name
}

/** Undo the writes. New files go first, which frees the space the old ones need. Gives the number that failed. */
function putBack(undo) {
  let lost = 0
  for (const [f, old] of [...undo].sort((a, b) => Number(!!a[1]) - Number(!!b[1]))) {
    try {
      fs.rmSync(`${f}.tmp`, { recursive: true, force: true })
      if (!old) fs.rmSync(f, { force: true })
      else if (!fs.existsSync(f) || !fs.readFileSync(f).equals(old)) write(f, old)
    } catch {
      lost++
    }
  }
  return lost
}

function update() {
  const { writes, kept, changed } = plan()
  for (const line of kept) say(line)
  if (!writes.length) {
    remember()
    return say(kept.length ? 'Everything else is already up to date.' : 'The course is already up to date.')
  }

  const files = inData()
  const backup = backUp(files)
  say(`Backup made: backups/${backup} (${files.length} files).`)

  const touched = new Set(writes.map(([n]) => n))
  const others = files.filter((n) => !touched.has(n))
  const before = fingerprint(data, others)
  const undo = []
  try {
    for (const [n, text] of writes) {
      const f = path.join(data, n)
      undo.push([f, fs.existsSync(f) ? fs.readFileSync(f) : null])
      write(f, text)
    }
    const now = inData().filter((n) => !touched.has(n))
    if (!same(now, others) || fingerprint(data, now) !== before) throw new Error('a file that is not part of the course changed')
    remember()
  } catch (e) {
    const lost = putBack(undo)
    if (lost) throw new Error(`${e.message}. ${lost} course files could not be put back: copy them from backups/${backup}`)
    throw e
  }
  for (const line of changed) say(`Updated ${line}.`)
  const count = (dir) => files.filter((n) => n.startsWith(dir) && n.endsWith('.json')).length
  say(`Not touched: ${count('library/accounts/')} accounts, ${count('learners/')} learner records and every other file (${others.length} checked).`)
}

const modules = path.join(library, 'modules')
const started = `${marker}.started`

if (fs.existsSync(started) || !fs.existsSync(modules) || !fs.readdirSync(modules).length) {
  // if this is cut off half-way, the next start carries on from the files that are missing
  fs.writeFileSync(started, '')
  for (const n of names) {
    const to = path.join(library, n)
    if (!fs.existsSync(to)) write(to, fs.readFileSync(path.join(from, n)))
  }
  remember()
  fs.rmSync(started)
  say(`Course loaded: ${names.length} files.`)
} else if (lastRelease() === release) {
  say('The course is already loaded.')
} else {
  try {
    update()
  } catch (e) {
    // the site must not go down because its course could not be updated: the old one still works
    console.error(`[start] The course was not updated. The app starts with the old one. Reason: ${e.message}`)
  }
}

if (!process.env.STUDIO_PASSCODE?.trim()) console.warn('[start] STUDIO_PASSCODE is not set, so nobody can create an admin account yet.')
