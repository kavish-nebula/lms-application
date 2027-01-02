import pg from 'pg'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { id, ownDatabase } from './session.ts'

/* Every table, by itself: each column keeps what it is given, and each required value, link, unique rule and limit is really enforced.
   What there is to try comes from the database, so a new column or rule without a row or a wrong value here fails. */

const T = new Date('2026-12-01T10:00:00Z'), LATER = new Date('2027-12-01T10:00:00Z')
type Row = Record<string, unknown>
const j = (v: unknown) => JSON.stringify(v)
const U = id(1), V = id(2), L = id(11), ORG = id(20), PATH = id(30), PROGRESS = id(31), FILE = id(40), HAND_IN = id(41), LINK = id(42), TEXT = id(43), ATTEMPT = id(44), MEDIA = id(50)
const draft = { live_version: 1, draft: j({ a: [1] }), revision: 3, submitted_by: U, submitted_at: T, contributors: [U, V], submitted_revision: 3, created_at: T, updated_at: T }

/** In the order they can be added. Together the rows of a table fill each of its columns. */
const ROWS: [table: string, row: Row][] = [
  ['users', { id: U, email: 'a@example.test', name: 'Asha', status: 'active', email_prefs: j({ news: false }), created_at: T, last_sign_in_at: T, deleted_at: T }],
  ['users', { id: V, email: 'b@example.test' }],
  ['login_codes', { id: id(3), email: 'a@example.test', purpose: 'change_email', user_id: U, code_hash: 'c', browser_hash: 'b', wrong_tries: 2, created_at: T, expires_at: LATER, used_at: T, cancelled_at: T }],
  ['user_roles', { user_id: U, role: 'author', granted_by: V, granted_at: T }],
  ['request_limits', { key: 'k', window_start: T, count: 4 }],
  ['learners', { id: L, user_id: U, created_at: T }],
  ['learners', { id: id(12), demo_expires_at: LATER }],
  ['sessions', { id: id(13), kind: 'learner', user_id: U, learner_id: L, second_step_at: T, device: 'Chrome', created_at: T, last_seen_at: T, expires_at: LATER, revoked_at: T }],
  ['audit_log', { at: T, actor_id: U, action: 'role.grant', entity_type: 'user', entity_id: V, note: 'n' }],
  ['email_log', { id: id(14), user_id: U, to_email: 'a@example.test', kind: 'sign_in', status: 'sent', provider_id: 'p', attempts: 1, error: 'e', created_at: T, sent_at: T }],
  ['organisations', { id: ORG, name: 'Org', slug: 'org', status: 'active', created_by: U, created_at: T, updated_at: T }],
  ['second_steps', { user_id: U, secret_encrypted: 's', recovery_code_hashes: ['x', 'y'], created_at: T, confirmed_at: T }],
  ['memberships', { organisation_id: ORG, user_id: U, role: 'manager', invited_by: V, joined_at: T }],
  ['invitations', { id: id(21), email: 'c@example.test', kind: 'organisation', organisation_id: ORG, role: 'learner', token_hash: 'h', invited_by: U, created_at: T, expires_at: LATER, accepted_at: T, accepted_by: V, revoked_at: T }],
  ['modules', { id: 'mod', title: 'M', topic: 't', level: 'l', minutes: 25, status: 'published', ai_pending: ['quiz'], submitted_note: 'n', created_by: U, published_at: T, archived_at: T, ...draft }],
  ['module_versions', { module_id: 'mod', version: 1, content: j({ b: { c: 'é 漢 "' } }), shape: 's', title: 'M', minutes: 25, published_by: V, published_at: T }],
  ['editions', { id: 'mod-it', module_id: 'mod', sector: 'it', status: 'live', ai_pending: ['hook'], ...draft }],
  ['edition_versions', { edition_id: 'mod-it', version: 1, content: j({}), core_version: 1, core_shape: 's', approved_by: V, approved_at: T }],
  ['capstones', { id: 'cap', title: 'C', status: 'published', created_by: U, published_at: T, archived_at: T, ...draft }],
  ['capstone_versions', { capstone_id: 'cap', version: 1, content: j({}), title: 'C', published_by: V, published_at: T }],
  ['review_comments', { id: id(22), entity_type: 'module', entity_id: 'mod', section: 'quiz', author_id: V, body: 'b', created_at: T, resolved_at: T, resolved_by: U }],
  ['content_history', { entity_type: 'module', entity_id: 'mod', at: T, actor_id: V, actor_name: 'V', action: 'published', note: 'n' }],
  ['media_assets', { id: MEDIA, kind: 'narration', text_hash: 't', storage_key: 'k', content_hash: 'c', bytes: 5_000_000_000, mime: 'audio/mpeg', status: 'approved', origin: 'upload', scan_status: 'clean', created_by: U, approved_by: V, created_at: T, approved_at: T }],
  ['media_uses', { asset_id: MEDIA, module_id: 'mod', sector: 'it', place: 'hook' }],
  ['learner_profiles', { learner_id: L, display_name: 'Asha', field: 'it', field_other: 'f', role: 'r', role_other: 'o', goal_text: 'g', topics: j([{ label: 'a', topic: 'b' }]), hours_per_week: 5, weeks: 8, needs: j({ q: ['a'] }), styles: j({ c: null }), chosen_sector: 'it', preferences: j({ speed: 1.5 }), onboarding_step: 7, onboarding_flags: j({ x: true }), updated_at: T }],
  ['learning_paths', { id: PATH, learner_id: L, capstone_id: 'cap', capstone_version: 1, active: true, created_at: T, ended_at: T }],
  ['path_modules', { path_id: PATH, module_id: 'mod', position: 0, milestone_key: 'one', prerequisite: true }],
  ['module_progress', { id: PROGRESS, learner_id: L, module_id: 'mod', version: 1, sector: 'it', cycle: 2, started_at: T, updated_at: T, last_stage: 'quiz', tested_out: true, completed_at: T, completed_version: 1, restarted_from: 1, state: j({ done: ['hook'] }) }],
  ['quiz_attempts', { id: id(32), progress_id: PROGRESS, version: 1, kind: 'quiz', cycle: 2, variant: 1, score: 4, total: 5, passed: true, items: j({ q1: true }), created_at: T }],
  ['review_progress', { learner_id: L, module_id: 'mod', day: 3, due_at: LATER, reminded_at: T, completed_at: T }],
  ['preview_progress', { user_id: U, module_id: 'mod', sector: 'it', state: j({ a: 1 }), updated_at: T }],
  ['files', { id: FILE, purpose: 'hand_in', owner_learner_id: L, owner_user_id: U, storage_key: 'f', name: 'work.pdf', size: 10, type: 'application/pdf', scan_status: 'clean', scanned_at: T, created_at: T, expires_at: LATER }],
  ['submissions', { id: HAND_IN, learner_id: L, capstone_id: 'cap', capstone_version: 1, part: 'final', status: 'meets', learner_name: 'Asha', capstone_title: 'C', part_title: 'Final', created_at: T, updated_at: T }],
  ['submission_attempts', { id: ATTEMPT, submission_id: HAND_IN, number: 1, kind: 'file', file_id: FILE, note: 'n', capstone_version: 1, voided_at: T, created_at: T }],
  ['submission_attempts', { id: LINK, submission_id: HAND_IN, number: 2, kind: 'link', link: 'https://example.test', capstone_version: 1 }],
  ['submission_attempts', { id: TEXT, submission_id: HAND_IN, number: 3, kind: 'text', body: 'Twenty letters at least.', capstone_version: 1 }],
  ['submission_reviews', { id: id(45), attempt_id: ATTEMPT, reviewer_id: V, status: 'meets', feedback: 'Good', rubric: j({ a: true }), created_at: T }],
  ['certificates', { id: `cert-${'a'.repeat(20)}`, submission_id: HAND_IN, learner_id: L, capstone_id: 'cap', learner_name: 'Asha', project_title: 'C', modules: j([{ title: 'M', minutes: 25 }]), skills: j(['s']), reviewed_by_name: 'V', issued_at: T, revoked_at: T, revoked_by: V, revoke_reason: 'r' }],
  ['learning_events', { at: T, learner_id: L, audience: 'learner', verb: 'passed', object_type: 'quiz', object_id: 'q', module_id: 'mod', version: 1, sector: 'it', stage: 'quiz', capstone_id: 'cap', result: j({ score: 4 }) }],
  ['event_totals', { month: '2026-12-01', module_id: 'mod', version: 1, sector: 'it', verb: 'passed', events: 3, learners: 2 }],
  ['report_cache', { key: 'insights:90d', computed_at: T, data: j({ n: 1 }) }],
  ['jobs', { id: id(60), kind: 'file.scan', payload: j({ f: 1 }), status: 'done', attempts: 1, max_attempts: 3, run_after: T, progress: j({ done: 1 }), result: j({ ok: true }), last_error: 'e', dedupe_key: 'd', created_by: U, created_at: T, started_at: T, finished_at: T }],
  ['notifications', { id: id(61), user_id: U, kind: 'review.due', data: j({ m: 'mod' }), link: '/path', created_at: T, read_at: T }],
]

/** For each limit that is not a list of allowed values: changes to a good row that break it. */
const WRONG: Record<string, string[]> = {
  attempts_one_kind: [`kind = 'text'`, `kind = 'link'`, `link = 'https://x.test'`],
  capstone_versions_version_check: ['version = 0'],
  capstones_id_check: [`id = 'Bad Id'`, `id = 'x'`],
  capstones_published_has_version: ['live_version = null'],
  certificates_id_check: [`id = 'cert-1'`],
  edition_versions_version_check: ['version = 0'],
  editions_live_has_version: ['live_version = null'],
  files_hand_in_limit: ['size = 10485761'],
  files_has_owner: ['owner_learner_id = null, owner_user_id = null'],
  files_name_check: [`name = repeat('a', 201)`],
  files_scan_skipped_for_exports: [`scan_status = 'not_needed'`],
  files_size_check: ['size = 0'],
  invitations_email_check: [`email = 'A@example.test'`],
  invitations_kind_matches_role: [`role = 'admin'`, `kind = 'staff'`, 'organisation_id = null'],
  learner_profiles_display_name_check: [`display_name = repeat('a', 41)`],
  learner_profiles_goal_text_check: [`goal_text = repeat('a', 301)`],
  learner_profiles_hours_per_week_check: ['hours_per_week = 0', 'hours_per_week = 41'],
  learner_profiles_weeks_check: ['weeks = 3', 'weeks = 53'],
  learners_account_or_demo: ['user_id = null', 'demo_expires_at = now()'],
  login_codes_email_check: [`email = 'A@example.test'`],
  login_codes_wrong_tries_check: ['wrong_tries = 6', 'wrong_tries = -1'],
  media_assets_bytes_check: ['bytes = -1'],
  media_html_only_for_slides: [`mime = 'text/html'`],
  media_scanned: [`scan_status = 'pending'`, `scan_status = 'infected'`, `scan_status = 'not_needed'`],
  media_second_person: ['approved_by = created_by', 'approved_by = null', 'approved_at = null', 'created_by = null'],
  module_versions_version_check: ['version = 0'],
  modules_id_check: [`id = 'Bad Id'`],
  modules_minutes_check: ['minutes = -1'],
  modules_published_has_version: ['live_version = null'],
  organisations_name_check: [`name = 'x'`, `name = repeat('a', 121)`],
  organisations_slug_check: [`slug = 'Not Ok'`],
  path_modules_position_check: ['position = -1'],
  quiz_attempts_check: ['score = 6'],
  quiz_attempts_score_check: ['score = -1'],
  quiz_attempts_total_check: ['total = 0, score = 0'],
  request_limits_count_check: ['count = -1'],
  review_comments_body_check: [`body = ''`, `body = repeat('a', 2001)`],
  review_progress_day_check: ['day = 2'],
  reviews_changes_need_feedback: [`status = 'needs_changes'`],
  sessions_demo_has_no_user: [`kind = 'demo'`],
  sessions_device_check: [`device = repeat('a', 201)`],
  sessions_someone: ['user_id = null, learner_id = null'],
  submission_attempts_body_check: [`kind = 'text', file_id = null, body = 'short'`, `kind = 'text', file_id = null, body = repeat('a', 10001)`],
  submission_attempts_link_check: [`kind = 'link', file_id = null, link = 'http://x.test'`, `kind = 'link', file_id = null, link = 'javascript:alert(1)'`],
  submission_attempts_note_check: [`note = repeat('a', 501)`],
  submission_attempts_number_check: ['number = 0'],
  users_email_check: [`email = 'A@example.test'`, `email = 'a'`, `email = repeat('a', 255)`],
  users_email_unless_deleted: ['email = null'],
  users_name_check: [`name = repeat('a', 41)`],
}

/** Two rules that stop the same wrong value: the other one is set aside for a moment, so each is really tried. */
const ASIDE: Record<string, string> = {
  submission_attempts_kind_check: 'alter table submission_attempts drop constraint attempts_one_kind',
  submission_reviews_status_check: 'alter table submission_reviews drop constraint reviews_changes_need_feedback',
  module_versions_module_id_fkey: 'alter table module_progress drop constraint module_progress_module_id_version_fkey; alter table modules drop constraint modules_live_version_fk',
  capstone_versions_capstone_id_fkey: 'alter table learning_paths drop constraint learning_paths_capstone_id_capstone_version_fkey; alter table submissions drop constraint submissions_capstone_id_capstone_version_fkey; alter table capstones drop constraint capstones_live_version_fk',
}

let db: Awaited<ReturnType<typeof ownDatabase>>, c: pg.Client
beforeAll(async () => {
  db = await ownDatabase()
  c = db.admin
  await c.query('begin')
  for (const [table, row] of ROWS) await c.query(`insert into ${table} (${Object.keys(row)}) values (${Object.keys(row).map((_, i) => `$${i + 1}`)})`, Object.values(row))
  await c.query('commit')
})
afterAll(() => db.drop())

/** The error code and the rule that stopped a statement; nothing is kept. */
async function stopped(text: string, before = '') {
  await c.query('begin')
  try {
    if (before) await c.query(before)
    const r = await c.query(text)
    await c.query('set constraints all immediate')
    return `allowed for ${r.rowCount} rows`
  } catch (e) {
    const { code, constraint, column } = e as pg.DatabaseError
    return `${code} ${constraint ?? column}`
  } finally {
    await c.query('rollback')
  }
}
const list = async (text: string) => (await c.query(text)).rows as Record<string, string>[]
const firstRow = (table: string) => `ctid = (select min(ctid) from ${table})`

test('there is a row for each of the 39 tables, and it fills every column', async () => {
  const real = await list(`select table_name || '.' || column_name name from information_schema.columns join pg_tables on tablename = table_name and schemaname = table_schema where table_schema = 'public' and is_identity = 'NO'`)
  const filled = new Set(ROWS.flatMap(([t, row]) => Object.keys(row).map((k) => `${t}.${k}`)))
  expect(real.map((r) => r.name).filter((n) => !filled.has(n))).toEqual([])
  expect(new Set(ROWS.map(([t]) => t)).size).toBe(39)
})

describe('keeps what it is given', () => {
  test.each(ROWS)('%s %#', async (table, row) => {
    const text = (v: unknown) => (v instanceof Date ? v.toISOString() : v)
    // the document as written, and anything else as PostgreSQL reads it
    const same = Object.entries(row).map(([k, v], i) => `${k} is not distinct from $${i + 1}::${typeOf(table, k, v)}`)
    expect((await c.query(`select from ${table} where ${same.join(' and ')}`, Object.values(row).map(text))).rowCount).toBe(1)
  })
  const typeOf = (_table: string, column: string, v: unknown) =>
    v instanceof Date ? 'timestamptz' : Array.isArray(v) ? (column === 'contributors' ? 'uuid[]' : 'text[]') : typeof v === 'number' ? 'bigint' : typeof v === 'boolean' ? 'boolean' : column === 'month' ? 'date' : typeof v === 'string' && /^[[{]/.test(v) ? 'jsonb' : typeof v === 'string' && /^0{8}-/.test(v) && column !== 'entity_id' ? 'uuid' : 'text'
})

test('every required value is required', async () => {
  const wrong: string[] = []
  for (const { t, a } of await list(`select c.relname t, a.attname a from pg_attribute a join pg_class c on c.oid = a.attrelid where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and a.attnum > 0 and a.attnotnull and a.attidentity = ''`)) {
    const got = await stopped(`update ${t} set ${a} = null where ${firstRow(t)}`)
    if (got !== `23502 ${a}`) wrong.push(`${t}.${a}: ${got}`)
  }
  expect(wrong).toEqual([])
})

test('every link needs something at the other end', async () => {
  const wrong: string[] = []
  const links = await list(`select k.conrelid::regclass::text t, k.conname n, a.attname a, format_type(a.atttypid, null) type
    from pg_constraint k join pg_attribute a on a.attrelid = k.conrelid and a.attnum = k.conkey[array_length(k.conkey, 1)] where k.contype = 'f' and k.connamespace = 'public'::regnamespace`)
  for (const { t, n, a, type } of links) {
    const nothing = type === 'uuid' ? `'${id(999)}'` : type === 'integer' ? '999' : `'nothing'`
    const got = await stopped(`update ${t} set ${a} = ${nothing} where ${firstRow(t)}`, ASIDE[n])
    // two links on one column: either may be the one that stops it
    if (!links.some((l) => l.t === t && l.a === a && got === `23503 ${l.n}`)) wrong.push(`${n}: ${got}`)
  }
  expect(links.length).toBeGreaterThan(50)
  expect(wrong).toEqual([])
})

test('nothing that must be unique can be there twice', async () => {
  const wrong: string[] = []
  const indexes = await list(`select i.indrelid::regclass::text t, i.indexrelid::regclass::text n, array_to_string(array(select attname from pg_attribute where attrelid = i.indrelid and attnum = any(i.indkey::int2[])), ',') cols
    from pg_index i join pg_class c on c.oid = i.indrelid where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and i.indisunique`)
  const columns = await list(`select table_name t, column_name a, udt_name type, is_identity from information_schema.columns where table_schema = 'public'`)
  for (const { t, n, cols } of indexes) {
    const kept = cols.split(',')
    // the same row again, with everything else that must be unique made new; links are not looked at here
    const fresh = new Set(indexes.filter((i) => i.t === t && i.n !== n).flatMap((i) => i.cols.split(',')).filter((a) => !kept.includes(a)))
    const mine = columns.filter((x) => x.t === t)
    const identity = mine.find((x) => x.is_identity === 'YES')
    const values = mine.map(({ a, type }) => (!fresh.has(a) ? a : type === 'uuid' ? 'gen_random_uuid()' : type.startsWith('int') ? `${a} + 50` : a === 'sector' ? `'pub'` : t === 'certificates' ? `'cert-${'b'.repeat(20)}'` : `${a} || 'x'`))
    const got = await stopped(`insert into ${t} (${mine.map((x) => x.a)}) ${identity ? 'overriding system value' : ''} select ${values} from ${t} where ${firstRow(t)}`, 'set local session_replication_role = replica')
    if (got !== `23505 ${n}`) wrong.push(`${n}: ${got}`)
  }
  expect(indexes.length).toBeGreaterThan(50)
  expect(wrong).toEqual([])
})

test('every limit stops a wrong value', async () => {
  const wrong: string[] = []
  const seen = new Set<string>()
  for (const { t, n, def } of await list(`select conrelid::regclass::text t, conname n, pg_get_constraintdef(oid) def from pg_constraint where contype = 'c' and connamespace = 'public'::regnamespace`)) {
    const allowed = /^CHECK \(\((\w+) = ANY \(ARRAY\['/.exec(def)
    const tries = WRONG[n] ?? (allowed ? [`${allowed[1]} = 'nonsense'`] : [])
    if (!tries.length) wrong.push(`${n}: has no wrong value in this test`)
    for (const set of tries) {
      const got = await stopped(`update ${t} set ${set} where ${firstRow(t)}`, ASIDE[n])
      if (got !== `23514 ${n}`) wrong.push(`${n} with ${set}: ${got}`)
    }
    seen.add(n)
  }
  expect(wrong).toEqual([])
  expect(Object.keys(WRONG).filter((n) => !seen.has(n))).toEqual([])
})
