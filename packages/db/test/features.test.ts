import pg from 'pg'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { attempt, id, ownDatabase } from './session.ts'

/* The access rules of organisations, content, learning, projects and reports, tried as each kind of person. Every statement runs as
   the real database user and is undone. The rules are in specs/003-database/rls-policy.md; those of sign-in are in access.test.ts.
   A database of its own, so the people here do not change what the other tests count. */

/* people n: their learner is 100 + n, their session 200 + n */
const ADMIN = 1, AUTHOR = 2, REVIEWER = 3, MANAGER = 4, LEARNER = 5, OTHER = 6, MANAGER_B = 7, SECOND_REVIEWER = 8, DEMO = 9, BOTH = 10
const NOBODY = null
const s = (person: number) => 200 + person
const learner = (person: number) => id(100 + person)
const ORG_A = id(301), ORG_B = id(302)

let db: Awaited<ReturnType<typeof ownDatabase>>, admin: pg.Client
const as: Record<string, pg.Client> = {}
beforeAll(async () => {
  db = await ownDatabase()
  admin = db.admin
  for (const [user, key] of [['api', 'DATABASE_URL'], ['auth', 'DATABASE_AUTH_URL'], ['worker', 'DATABASE_WORKER_URL'], ['owner', 'DATABASE_OWNER_URL']]) {
    as[user] = new pg.Client({ connectionString: db.url(key) })
    await as[user].connect()
  }
  const staff: Record<number, string> = { [ADMIN]: 'admin', [AUTHOR]: 'author', [REVIEWER]: 'reviewer', [SECOND_REVIEWER]: 'reviewer' }
  for (let n = ADMIN; n <= SECOND_REVIEWER; n++) {
    await admin.query(`insert into users (id, email) values ($1, $2)`, [id(n), `p${n}@example.test`])
    await admin.query(`insert into learners (id, user_id) values ($1, $2)`, [learner(n), id(n)])
    await admin.query(`insert into sessions (id, kind, user_id, second_step_at, expires_at) values ($1, $2, $3, $4, now() + interval '1 day')`, [id(s(n)), staff[n] ? 'staff' : 'learner', id(n), staff[n] ? new Date() : null])
    if (staff[n]) await admin.query(`insert into user_roles (user_id, role) values ($1, $2)`, [id(n), staff[n]])
  }
  await admin.query(`
    insert into learners (id, demo_expires_at) values ('${learner(DEMO)}', now() + interval '1 day');
    insert into sessions (id, kind, learner_id, expires_at) values ('${id(s(DEMO))}', 'demo', '${learner(DEMO)}', now() + interval '1 day');

    insert into organisations (id, name, slug) values ('${ORG_A}', 'Org A', 'org-a'), ('${ORG_B}', 'Org B', 'org-b');
    insert into memberships (organisation_id, user_id, role) values
      ('${ORG_A}', '${id(MANAGER)}', 'manager'), ('${ORG_A}', '${id(LEARNER)}', 'learner'), ('${ORG_B}', '${id(MANAGER_B)}', 'manager');
    insert into invitations (id, email, kind, organisation_id, role, token_hash, invited_by, expires_at) values
      ('${id(311)}', 'new@example.test', 'organisation', '${ORG_A}', 'learner', 'h1', '${id(MANAGER)}', now() + interval '7 days'),
      ('${id(312)}', 'staff@example.test', 'staff', null, 'author', 'h2', '${id(ADMIN)}', now() + interval '7 days');
    insert into second_steps (user_id, secret_encrypted) values ('${id(ADMIN)}', 'x');
    -- one person who writes and reviews
    insert into users (id, email) values ('${id(BOTH)}', 'p10@example.test');
    insert into sessions (id, kind, user_id, second_step_at, expires_at) values ('${id(s(BOTH))}', 'staff', '${id(BOTH)}', now(), now() + interval '1 day');
    insert into user_roles (user_id, role) values ('${id(BOTH)}', 'author'), ('${id(BOTH)}', 'reviewer');
    -- a phone they signed out
    insert into sessions (id, kind, user_id, expires_at, revoked_at) values ('${id(299)}', 'learner', '${id(LEARNER)}', now() + interval '1 day', now());

    begin;
    insert into modules (id, title, topic, level, status, live_version, draft) values ('mod-live', 'New title', 'New topic', 'advanced', 'published', 1, '{"secret": true}');
    insert into module_versions (module_id, version, content, shape, title) values ('mod-live', 1, '{"labels": {"topic": "Live topic", "level": "beginner"}}', 'shape', 'Live title');
    insert into editions (id, module_id, sector, status, live_version, draft) values ('mod-live-it', 'mod-live', 'it', 'live', 1, '{}');
    insert into edition_versions (edition_id, version, content, core_version, core_shape) values ('mod-live-it', 1, '{}', 1, 'shape');
    insert into capstones (id, title, status, live_version, draft) values ('cap-live', 'Project', 'published', 1, '{}');
    insert into capstone_versions (capstone_id, version, content, title) values ('cap-live', 1, '{}', 'Project');
    commit;
    insert into modules (id, status, draft, revision, submitted_revision, submitted_by, contributors) values
      ('mod-draft', 'draft', '{}', 1, null, null, '{}'),
      ('mod-review', 'in_review', '{}', 4, 4, '${id(AUTHOR)}', '{${id(AUTHOR)},${id(SECOND_REVIEWER)}}'),
      ('mod-moved-on', 'in_review', '{}', 5, 4, '${id(AUTHOR)}', '{${id(AUTHOR)}}'),
      ('mod-own', 'in_review', '{}', 2, 2, '${id(BOTH)}', '{${id(BOTH)}}');
    insert into editions (id, module_id, sector, status, draft, revision, submitted_revision, submitted_by, contributors) values
      ('mod-live-health', 'mod-live', 'health', 'in_review', '{}', 2, 2, '${id(AUTHOR)}', '{${id(SECOND_REVIEWER)}}');
    insert into capstones (id, status, draft, revision, submitted_revision, submitted_by) values ('cap-review', 'in_review', '{}', 1, 1, '${id(SECOND_REVIEWER)}');
    insert into review_comments (id, entity_type, entity_id, section, author_id, body) values ('${id(321)}', 'module', 'mod-review', 'quiz', '${id(REVIEWER)}', 'Too long');
    insert into content_history (entity_type, entity_id, action) values ('module', 'mod-live', 'published');
    insert into media_assets (id, kind, storage_key, content_hash, bytes, mime, status, origin, scan_status, created_by) values
      ('${id(331)}', 'picture', 'a', 'a', 1, 'image/png', 'approved', 'imported', 'not_needed', null),
      ('${id(332)}', 'picture', 'b', 'b', 1, 'image/png', 'ready', 'upload', 'clean', '${id(AUTHOR)}'),
      ('${id(333)}', 'picture', 'c', 'c', 1, 'image/png', 'pending', 'upload', 'pending', '${id(AUTHOR)}'),
      ('${id(334)}', 'picture', 'd', 'd', 1, 'image/png', 'ready', 'upload', 'clean', '${id(REVIEWER)}');
    insert into media_uses (asset_id, module_id, place) values ('${id(331)}', 'mod-live', 'hook')`)
  // the same work for a member of Org A, for someone in no organisation, and for a reviewer
  for (const n of [LEARNER, OTHER, REVIEWER]) {
    await admin.query(`
      insert into learner_profiles (learner_id, goal_text) values ('${learner(n)}', 'private');
      insert into learning_paths (id, learner_id, capstone_id, capstone_version) values ('${id(400 + n)}', '${learner(n)}', 'cap-live', 1);
      insert into path_modules (path_id, module_id, position) values ('${id(400 + n)}', 'mod-live', 0);
      insert into module_progress (id, learner_id, module_id, version) values ('${id(410 + n)}', '${learner(n)}', 'mod-live', 1);
      insert into quiz_attempts (id, progress_id, version, kind, cycle, variant, score, total, passed, items) values ('${id(420 + n)}', '${id(410 + n)}', 1, 'quiz', 1, 0, 4, 5, true, '{}');
      insert into review_progress (learner_id, module_id, day, due_at) values ('${learner(n)}', 'mod-live', 1, now());
      insert into files (id, purpose, owner_learner_id, storage_key, name, size, type, scan_status) values ('${id(430 + n)}', 'hand_in', '${learner(n)}', 'f${n}', 'work.pdf', 10, 'application/pdf', 'clean');
      insert into submissions (id, learner_id, capstone_id, capstone_version, part, status, learner_name, capstone_title, part_title) values
        ('${id(440 + n)}', '${learner(n)}', 'cap-live', 1, 'final', 'submitted', 'N', 'Project', 'Final'),
        ('${id(450 + n)}', '${learner(n)}', 'cap-live', 1, 'one', 'meets', 'N', 'Project', 'One');
      insert into submission_attempts (id, submission_id, number, kind, capstone_version, file_id) values ('${id(460 + n)}', '${id(440 + n)}', 1, 'file', 1, '${id(430 + n)}')`)
    await admin.query(`insert into learning_events (learner_id, verb, object_type, object_id) values ('${learner(n)}', 'launched', 'module', 'mod-live')`)
    await admin.query(`insert into jobs (id, kind, created_by) values ('${id(470 + n)}', 'export', '${id(n)}')`)
    await admin.query(`insert into notifications (id, user_id, kind) values ('${id(480 + n)}', '${id(n)}', 'review.due')`)
  }
  // Other has finished: accepted, reviewed and certified
  await admin.query(`
    update submissions set status = 'meets' where id = '${id(440 + OTHER)}';
    insert into submission_reviews (id, attempt_id, reviewer_id, status) values ('${id(491)}', '${id(460 + OTHER)}', '${id(REVIEWER)}', 'meets');
    insert into certificates (id, submission_id, learner_id, capstone_id, learner_name, project_title, modules, skills, reviewed_by_name)
      values ('cert-${'a'.repeat(20)}', '${id(440 + OTHER)}', '${learner(OTHER)}', 'cap-live', 'N', 'Project', '[]', '[]', 'R');
    insert into event_totals (month, verb, events, learners) values ('2026-12-01', 'launched', 3, 3);
    insert into report_cache (key, data) values ('insights:90d', '{}')`)
})
afterAll(async () => {
  for (const c of Object.values(as)) await c.end()
  await db.drop()
})

type Row = [label: string, user: string, session: number | null, want: number | 'refused' | 'broken rule', text: string]
const check = (rows: Row[]) =>
  test.each(rows)('%s', async (_label, user, session, want, text) => {
    expect(await attempt(as[user], session, text)).toBe(want)
  })

const EVERY = ['organisations', 'memberships', 'invitations', 'second_steps', 'modules', 'module_versions', 'editions', 'edition_versions', 'capstones', 'capstone_versions', 'review_comments',
  'content_history', 'media_assets', 'media_uses', 'learner_profiles', 'learning_paths', 'path_modules', 'module_progress', 'quiz_attempts', 'review_progress', 'preview_progress', 'files', 'submissions',
  'submission_attempts', 'submission_reviews', 'certificates', 'learning_events', 'event_totals', 'report_cache', 'jobs', 'notifications']
const VIEWS = ['published_modules', 'live_editions', 'published_capstones', 'member_progress']

describe('without a session', () => {
  test.each([...EVERY, ...VIEWS])('%s shows nothing', async (t) => {
    expect(await attempt(as.api, NOBODY, `select from ${t}`)).toBe(t === 'second_steps' ? 'refused' : 0)
  })
})

describe('organisations', () => {
  const invite = (org: string, role: string, by: number) => `insert into invitations (id, email, kind, organisation_id, role, token_hash, invited_by, expires_at) values ('${id(999)}', 'x@example.test', 'organisation', '${org}', '${role}', 'h', '${id(by)}', now())`
  check([
    ['a learner sees their own organisation', 'api', s(LEARNER), 1, 'select from organisations'],
    ['a learner sees only their own membership', 'api', s(LEARNER), 1, 'select from memberships'],
    ['a learner can leave', 'api', s(LEARNER), 1, 'delete from memberships'],
    ['a person signs a device out', 'api', s(LEARNER), 1, `update sessions set revoked_at = now() where id = '${id(s(LEARNER))}'`],
    ['a device that was signed out stays out', 'api', s(LEARNER), 0, `update sessions set revoked_at = null where id = '${id(299)}'`],
    ['a learner cannot join one', 'api', s(OTHER), 'refused', `insert into memberships values ('${ORG_A}', '${id(OTHER)}', 'learner')`],
    ['a learner cannot become a manager', 'api', s(LEARNER), 0, `update memberships set role = 'manager'`],
    ['a learner sees no invitations', 'api', s(LEARNER), 0, 'select from invitations'],
    ['a manager sees the members', 'api', s(MANAGER), 2, 'select from memberships'],
    ['a manager sees only the members among people', 'api', s(MANAGER), 2, 'select from users'],
    ['a manager removes a learner', 'api', s(MANAGER), 1, `delete from memberships where user_id = '${id(LEARNER)}'`],
    ['a manager cannot touch another organisation', 'api', s(MANAGER_B), 0, `delete from memberships where organisation_id = '${ORG_A}'`],
    ['a manager cannot rename the organisation', 'api', s(MANAGER), 0, `update organisations set name = 'Mine'`],
    ['a manager sees only their own invitations', 'api', s(MANAGER), 1, 'select from invitations'],
    ['a manager invites a learner', 'api', s(MANAGER), 1, invite(ORG_A, 'learner', MANAGER)],
    ['a manager cannot invite a manager', 'api', s(MANAGER), 'refused', invite(ORG_A, 'manager', MANAGER)],
    ['a manager cannot invite into another organisation', 'api', s(MANAGER), 'refused', invite(ORG_B, 'learner', MANAGER)],
    ['an admin sees both organisations', 'api', s(ADMIN), 2, 'select from organisations'],
    ['an admin makes an organisation', 'api', s(ADMIN), 1, `insert into organisations (id, name, slug) values ('${id(999)}', 'Org C', 'org-c')`],
    ['a person cannot be in two organisations', 'api', s(ADMIN), 'broken rule', `insert into memberships values ('${ORG_B}', '${id(LEARNER)}', 'learner')`],
    ['an invitation cannot mix staff and organisation', 'api', s(ADMIN), 'broken rule', invite(ORG_A, 'admin', ADMIN)],
    ['no request reads second steps, not even an admin’s', 'api', s(ADMIN), 'refused', 'select from second_steps'],
    ['the sign-in part reads second steps', 'auth', NOBODY, 1, 'select secret_encrypted from second_steps'],
    ['the worker cannot read their secret', 'worker', NOBODY, 'refused', 'select secret_encrypted from second_steps'],
  ])
  test('a manager of a suspended organisation manages nothing', async () => {
    await admin.query(`update organisations set status = 'suspended' where id = '${ORG_A}'`)
    try {
      expect(await attempt(as.api, s(MANAGER), 'select from invitations')).toBe(0)
      expect(await attempt(as.api, s(MANAGER), 'select from member_progress')).toBe(0)
    } finally {
      await admin.query(`update organisations set status = 'active' where id = '${ORG_A}'`)
    }
  })
})

describe('content', () => {
  const publish = (module: string, by: number) => `insert into module_versions (module_id, version, content, shape, title, published_by) values ('${module}', 1, '{}', 's', 'T', '${id(by)}')`
  const approve = (by: number) => `insert into edition_versions (edition_id, version, content, core_version, core_shape, approved_by) values ('mod-live-health', 1, '{}', 1, 'shape', '${id(by)}')`
  const project = (by: number) => `insert into capstone_versions (capstone_id, version, content, title, published_by) values ('cap-review', 1, '{}', 'T', '${id(by)}')`
  const upload = (by: number, status = 'pending') => `insert into media_assets (id, kind, storage_key, content_hash, bytes, mime, origin, created_by, status) values ('${id(999)}', 'picture', 'z', 'z', 1, 'image/png', 'upload', '${id(by)}', '${status}')`
  const passMedia = (asset: number, by: number) => `update media_assets set status = 'approved', approved_by = '${id(by)}', approved_at = now() where id = '${id(asset)}'`
  check([
    ['a learner sees no drafts', 'api', s(LEARNER), 0, 'select from modules'],
    ['a learner lists published modules', 'api', s(LEARNER), 1, 'select from published_modules'],
    ['the list gives the published title, not the draft’s', 'api', s(LEARNER), 1, `select from published_modules where title = 'Live title'`],
    ['and the published topic and level', 'api', s(LEARNER), 1, `select from published_modules where topic = 'Live topic' and level = 'beginner'`],
    ['a demo visitor lists them too', 'api', s(DEMO), 1, 'select from published_modules'],
    ['a learner lists live field versions', 'api', s(LEARNER), 1, 'select from live_editions'],
    ['a learner lists published projects', 'api', s(LEARNER), 1, 'select from published_capstones'],
    ['a learner cannot write a module', 'api', s(LEARNER), 'refused', `insert into modules (id, draft) values ('mod-x', '{}')`],
    ['a learner sees no comments', 'api', s(LEARNER), 0, 'select from review_comments'],
    ['a learner sees no history', 'api', s(LEARNER), 0, 'select from content_history'],
    ['a learner sees approved media only', 'api', s(LEARNER), 1, 'select from media_assets'],
    ['an author sees every draft', 'api', s(AUTHOR), 5, 'select from modules'],
    ['an author adds a module', 'api', s(AUTHOR), 1, `insert into modules (id, draft) values ('mod-x', '{}')`],
    ['an author deletes a draft', 'api', s(AUTHOR), 1, `delete from modules where id = 'mod-draft'`],
    ['an author cannot delete a published module', 'api', s(AUTHOR), 0, `delete from modules where id = 'mod-live'`],
    ['an author cannot publish', 'api', s(AUTHOR), 'refused', publish('mod-review', AUTHOR)],
    ['a reviewer publishes and sets it live together', 'api', s(REVIEWER), 1, `${publish('mod-review', REVIEWER)}; update modules set live_version = 1, status = 'published' where id = 'mod-review'`],
    ['a reviewer cannot publish what they helped write', 'api', s(SECOND_REVIEWER), 'refused', publish('mod-review', SECOND_REVIEWER)],
    ['a reviewer cannot publish in another name', 'api', s(SECOND_REVIEWER), 'refused', publish('mod-review', REVIEWER)],
    ['a reviewer cannot publish a draft nobody sent', 'api', s(REVIEWER), 'refused', publish('mod-draft', REVIEWER)],
    ['a reviewer cannot publish words changed since they read them', 'api', s(REVIEWER), 'refused', publish('mod-moved-on', REVIEWER)],
    ['a reviewer approves a field version', 'api', s(REVIEWER), 1, approve(REVIEWER)],
    ['but not one they helped write', 'api', s(SECOND_REVIEWER), 'refused', approve(SECOND_REVIEWER)],
    ['a reviewer publishes a project', 'api', s(REVIEWER), 1, project(REVIEWER)],
    ['but not one they sent', 'api', s(SECOND_REVIEWER), 'refused', project(SECOND_REVIEWER)],
    ['a module cannot be live in a version that does not exist', 'api', s(REVIEWER), 'refused', `update modules set live_version = 9 where id = 'mod-live'`],
    ['not even for the owner', 'owner', NOBODY, 'broken rule', `update modules set live_version = 9 where id = 'mod-live'`],
    ['an admin cannot change a published version', 'api', s(ADMIN), 'refused', `update module_versions set content = '{}'`],
    ['an admin cannot delete one', 'api', s(ADMIN), 'refused', 'delete from module_versions'],
    ['the worker cannot change one', 'worker', NOBODY, 'refused', `update edition_versions set content = '{}'`],
    ['the worker cannot add one', 'worker', NOBODY, 'refused', project(REVIEWER)],
    ['a reviewer comments in their own name', 'api', s(REVIEWER), 1, `insert into review_comments values ('${id(999)}', 'module', 'mod-live', 'quiz', '${id(REVIEWER)}', 'x')`],
    ['and not in another', 'api', s(REVIEWER), 'refused', `insert into review_comments values ('${id(999)}', 'module', 'mod-live', 'quiz', '${id(AUTHOR)}', 'x')`],
    ['a comment’s words cannot be changed', 'api', s(REVIEWER), 'refused', `update review_comments set body = 'x'`],
    ['history cannot be removed', 'api', s(ADMIN), 'refused', 'delete from content_history'],
    ['an author uploads media', 'api', s(AUTHOR), 1, upload(AUTHOR)],
    ['but not as approved', 'api', s(AUTHOR), 'refused', upload(AUTHOR, 'approved')],
    ['a reviewer approves scanned media', 'api', s(REVIEWER), 1, passMedia(332, REVIEWER)],
    ['but not before its scan', 'api', s(REVIEWER), 'broken rule', passMedia(333, REVIEWER)],
    ['and not their own', 'api', s(REVIEWER), 0, passMedia(334, REVIEWER)],
    ['who wrote a draft cannot be wiped, to publish it alone', 'api', s(BOTH), 'refused', `update modules set contributors = '{}', submitted_by = null where id = 'mod-own'; ${publish('mod-own', BOTH)}`],
    ['nor who sent it', 'api', s(BOTH), 'refused', `update modules set submitted_by = '${id(AUTHOR)}' where id = 'mod-own'`],
    ['nobody sends a draft for review in another name', 'api', s(BOTH), 'refused', `update modules set status = 'in_review', submitted_by = '${id(AUTHOR)}' where id = 'mod-draft'`],
    ['an author sends a draft for review', 'api', s(AUTHOR), 1, `update modules set status = 'in_review', submitted_by = '${id(AUTHOR)}', submitted_revision = revision where id = 'mod-draft'`],
    ['a new draft names its writer, so they cannot publish it', 'api', s(BOTH), 'refused', `insert into modules (id, draft, status, submitted_by, submitted_revision) values ('mod-x', '{}', 'in_review', '${id(BOTH)}', 1); update modules set submitted_by = null where id = 'mod-x'; ${publish('mod-x', BOTH)}`],
    ['a change adds the person to the writers', 'api', s(BOTH), 1, `update modules set draft = '{"a": 1}', revision = 2 where id = 'mod-draft'; select from modules where id = 'mod-draft' and contributors = '{${id(BOTH)}}'`],
    ['a change without a new revision is refused', 'api', s(AUTHOR), 'refused', `update modules set draft = '{"a": 1}' where id = 'mod-review'`],
    ['a reviewer publishes only the words they read', 'api', s(REVIEWER), 'refused', publish('mod-review', REVIEWER).replace("'{}'", `'{"other": 1}'`)],
    ['the list of writers is emptied by publishing', 'api', s(REVIEWER), 1, `${publish('mod-review', REVIEWER)}; update modules set live_version = 1, status = 'published', contributors = '{}', submitted_by = null where id = 'mod-review'`],
    ['nothing is published without a version', 'api', s(AUTHOR), 'broken rule', `update modules set status = 'published' where id = 'mod-draft'`],
    ['a live version is never taken back', 'api', s(AUTHOR), 'refused', `update editions set live_version = null where id = 'mod-live-it'`],
    ['a field version with approved versions stays, even for the owner', 'owner', NOBODY, 'broken rule', `update editions set status = 'off', live_version = null where id = 'mod-live-it'; delete from editions where id = 'mod-live-it'`],
    ['a field version is switched off', 'api', s(AUTHOR), 1, `update editions set status = 'off' where id = 'mod-live-it'`],
    ['a module is archived and brought back', 'api', s(AUTHOR), 1, `update modules set status = 'archived', archived_at = now() where id = 'mod-live'; update modules set status = 'published', archived_at = null where id = 'mod-live'`],
    ['the worker cannot wipe the writers either', 'worker', NOBODY, 'refused', `update modules set contributors = '{}' where id = 'mod-review'`],
    ['a writer cannot empty the list by naming a version before it exists', 'api', s(SECOND_REVIEWER), 'refused', `update modules set live_version = 1, contributors = '{}' where id = 'mod-review'; ${publish('mod-review', SECOND_REVIEWER)}`],
    ['the same for a field version', 'api', s(SECOND_REVIEWER), 'refused', `update editions set live_version = 1, contributors = '{}' where id = 'mod-live-health'; ${approve(SECOND_REVIEWER)}`],
    ['a draft changed during review is sent again before it can be published', 'api', s(AUTHOR), 'refused', `update modules set submitted_revision = revision where id = 'mod-moved-on'`],
    ['a draft is taken back and sent again', 'api', s(AUTHOR), 1, `update modules set status = 'draft' where id = 'mod-moved-on'; update modules set status = 'in_review', submitted_by = '${id(AUTHOR)}', submitted_revision = revision where id = 'mod-moved-on'`],
    ['a published item does not stay in review', 'api', s(REVIEWER), 'refused', `${publish('mod-review', REVIEWER)}; update modules set live_version = 1 where id = 'mod-review'`],
    ['a reviewer cannot say a scan was clean', 'api', s(REVIEWER), 'refused', `update media_assets set scan_status = 'clean' where id = '${id(333)}'`],
    ['or that an upload was imported', 'api', s(REVIEWER), 'refused', `update media_assets set origin = 'imported' where id = '${id(333)}'`],
    ['or swap the file behind approved media', 'api', s(REVIEWER), 'refused', `update media_assets set storage_key = 'other' where id = '${id(331)}'`],
    ['a comment is settled in one’s own name', 'api', s(AUTHOR), 1, `update review_comments set resolved_at = now(), resolved_by = '${id(AUTHOR)}'`],
    ['and not in another', 'api', s(AUTHOR), 'refused', `update review_comments set resolved_at = now(), resolved_by = '${id(REVIEWER)}'`],
  ])
})

describe('learning', () => {
  const PRIVATE = ['learner_profiles', 'module_progress', 'quiz_attempts', 'review_progress', 'files', 'submission_attempts', 'submission_reviews', 'learning_events']
  test.each(['learner_profiles', 'learning_paths', 'path_modules', 'module_progress', 'quiz_attempts', 'review_progress'])('a learner sees only their own %s', async (t) => {
    expect(await attempt(as.api, s(LEARNER), `select from ${t}`)).toBe(1)
    expect(await attempt(as.api, s(DEMO), `select from ${t}`)).toBe(0)
  })
  test.each(PRIVATE)('a manager never sees %s', async (t) => {
    expect(await attempt(as.api, s(MANAGER), `select from ${t}`)).toBe(0)
  })
  test.each(['learner_profiles', 'module_progress', 'quiz_attempts', 'review_progress'])('an admin does not see %s', async (t) => {
    expect(await attempt(as.api, s(ADMIN), `select from ${t}`)).toBe(0)
  })
  const progress = (person: number) => `insert into module_progress (id, learner_id, module_id, version) values ('${id(999)}', '${learner(person)}', 'mod-live', 1)`
  check([
    ['a demo visitor starts a module', 'api', s(DEMO), 1, progress(DEMO)],
    ['nobody starts one for someone else', 'api', s(DEMO), 'refused', progress(LEARNER)],
    ['a learner changes only their own progress', 'api', s(LEARNER), 1, `update module_progress set last_stage = 'quiz'`],
    ['progress cannot be given to someone else', 'api', s(LEARNER), 'refused', `update module_progress set learner_id = '${learner(DEMO)}'`],
    ['progress needs a version that exists', 'api', s(DEMO), 'broken rule', progress(DEMO).replace(', 1)', ', 9)')],
    ['a quiz result cannot be changed', 'api', s(LEARNER), 'refused', 'update quiz_attempts set passed = true'],
    ['a quiz result cannot be added to someone else’s progress', 'api', s(LEARNER), 'refused', `insert into quiz_attempts values ('${id(999)}', '${id(410 + OTHER)}', 1, 'quiz', 1, 0, 5, 5, true, '{}')`],
    ['a learner has one active path', 'api', s(LEARNER), 'broken rule', `insert into learning_paths (id, learner_id, capstone_id, capstone_version) values ('${id(999)}', '${learner(LEARNER)}', 'cap-live', 1)`],
    ['a manager sees members’ paths', 'api', s(MANAGER), 1, 'select from learning_paths'],
    ['and the modules in them', 'api', s(MANAGER), 1, 'select from path_modules'],
    ['and when they started and finished', 'api', s(MANAGER), 1, 'select started_at, completed_at from member_progress'],
    ['a manager cannot change a member’s path', 'api', s(MANAGER), 0, 'update learning_paths set active = false'],
    ['another manager sees none of it', 'api', s(MANAGER_B), 0, 'select from member_progress'],
    ['a learner sees nothing there', 'api', s(LEARNER), 0, 'select from member_progress'],
    ['staff keep a preview', 'api', s(AUTHOR), 1, `insert into preview_progress (user_id, module_id) values ('${id(AUTHOR)}', 'mod-draft')`],
    ['a learner cannot', 'api', s(LEARNER), 'refused', `insert into preview_progress (user_id, module_id) values ('${id(LEARNER)}', 'mod-draft')`],
    ['the worker sees every review that is due', 'worker', NOBODY, 3, 'select from review_progress'],
  ])
})

describe('projects', () => {
  const file = (person: number, scan = 'pending', size = 10) => `insert into files (id, purpose, owner_learner_id, storage_key, name, size, type, scan_status) values ('${id(999)}', 'hand_in', '${learner(person)}', 'new', 'a.pdf', ${size}, 'application/pdf', '${scan}')`
  const handIn = (person: number, status = 'submitted') => `insert into submissions (id, learner_id, capstone_id, capstone_version, part, status, learner_name, capstone_title, part_title) values ('${id(999)}', '${learner(person)}', 'cap-live', 1, 'two', '${status}', 'N', 'P', 'T')`
  const attach = (submission: number, fileOf: number) => `insert into submission_attempts (id, submission_id, number, kind, file_id, capstone_version) values ('${id(999)}', '${id(submission)}', 2, 'file', '${id(430 + fileOf)}', 1)`
  const review = (person: number, by: number, status = 'meets', feedback = '') => `insert into submission_reviews (id, attempt_id, reviewer_id, status, feedback) values ('${id(999)}', '${id(460 + person)}', '${id(by)}', '${status}', '${feedback}')`
  const mark = (person: number, status = 'meets') => `update submissions set status = '${status}' where id = '${id(440 + person)}'`
  // the rest of a statement is done by somebody else
  const by = (person: number) => `select set_config('app.session_id', '${id(s(person))}', true)`
  const certify = (person: number) => `insert into certificates (id, submission_id, learner_id, capstone_id, learner_name, project_title, modules, skills, reviewed_by_name) values ('cert-${'b'.repeat(20)}', '${id(440 + person)}', '${learner(person)}', 'cap-live', 'N', 'P', '[]', '[]', 'R')`
  check([
    ['a learner sees only their own files', 'api', s(LEARNER), 1, 'select from files'],
    ['a learner adds a file, waiting for its scan', 'api', s(LEARNER), 1, file(LEARNER)],
    ['but cannot call it scanned', 'api', s(LEARNER), 'refused', file(LEARNER, 'clean')],
    ['a file over 10 MB is refused', 'api', s(LEARNER), 'broken rule', file(LEARNER, 'pending', 10_485_761)],
    ['a learner hands in', 'api', s(LEARNER), 1, handIn(LEARNER)],
    ['a demo visitor cannot', 'api', s(DEMO), 'refused', handIn(DEMO)],
    ['a learner cannot accept their own work', 'api', s(LEARNER), 'refused', mark(LEARNER)],
    ['or hand it in as accepted', 'api', s(LEARNER), 'refused', handIn(LEARNER, 'meets')],
    ['a learner adds an attempt with their file', 'api', s(LEARNER), 1, attach(440 + LEARNER, LEARNER)],
    ['but not with someone else’s file', 'api', s(LEARNER), 'refused', attach(440 + LEARNER, OTHER)],
    ['and not to someone else’s hand-in', 'api', s(LEARNER), 'refused', attach(440 + OTHER, LEARNER)],
    ['an attempt cannot be changed', 'api', s(LEARNER), 'refused', `update submission_attempts set note = 'x'`],
    ['a learner reads the decision on their work', 'api', s(OTHER), 1, 'select from submission_reviews'],
    ['others do not', 'api', s(LEARNER), 0, 'select from submission_reviews'],
    ['a manager sees which parts were handed in', 'api', s(MANAGER), 2, 'select from submissions'],
    ['a reviewer sees every attempt', 'api', s(REVIEWER), 3, 'select from submission_attempts'],
    ['a reviewer decides', 'api', s(REVIEWER), 1, review(LEARNER, REVIEWER)],
    ['a decision is given once', 'api', s(SECOND_REVIEWER), 'broken rule', review(OTHER, SECOND_REVIEWER)],
    ['asking for changes needs a reason', 'api', s(REVIEWER), 'broken rule', review(LEARNER, REVIEWER, 'needs_changes', 'no')],
    ['a reviewer cannot decide on their own work', 'api', s(REVIEWER), 'refused', review(REVIEWER, REVIEWER)],
    ['or mark it', 'api', s(REVIEWER), 'refused', mark(REVIEWER)],
    ['an author cannot decide', 'api', s(AUTHOR), 'refused', review(LEARNER, AUTHOR)],
    ['a reviewer accepts and certifies together', 'api', s(REVIEWER), 1, `${review(LEARNER, REVIEWER)}; ${mark(LEARNER)}; ${certify(LEARNER)}`],
    ['no certificate before the project is accepted', 'api', s(REVIEWER), 'refused', certify(LEARNER)],
    ['a learner cannot make a certificate', 'api', s(LEARNER), 'refused', certify(LEARNER)],
    ['an admin withdraws a certificate', 'api', s(ADMIN), 1, `update certificates set revoked_at = now(), revoked_by = '${id(ADMIN)}', revoke_reason = 'Issued by mistake'`],
    ['a reviewer cannot', 'api', s(REVIEWER), 0, 'update certificates set revoked_at = now()'],
    ['nobody rewrites one', 'api', s(ADMIN), 'refused', `update certificates set learner_name = 'X'`],
    ['an admin cannot withdraw one in another name', 'api', s(ADMIN), 'refused', `update certificates set revoked_at = now(), revoked_by = '${id(REVIEWER)}'`],
    ['a withdrawn one is not given back', 'api', s(ADMIN), 'refused', `update certificates set revoked_at = null, revoked_by = null`],
    ['accepted work is not opened again', 'api', s(OTHER), 0, `update submissions set status = 'submitted' where id = '${id(440 + OTHER)}'`],
    ['and gets no more attempts', 'api', s(OTHER), 'refused', attach(440 + OTHER, OTHER)],
    ['work is handed in again after a decision', 'api', s(LEARNER), 1, `update submissions set status = 'submitted', updated_at = now() where id = '${id(440 + LEARNER)}'; ${attach(440 + LEARNER, LEARNER)}`],
    ['a reviewer cannot give their own hand-in to someone else, accepted', 'api', s(REVIEWER), 'refused', `update submissions set learner_id = '${learner(DEMO)}', status = 'meets' where id = '${id(440 + REVIEWER)}'`],
    ['a hand-in cannot move to another part', 'api', s(LEARNER), 'refused', `update submissions set part = 'two', status = 'submitted' where id = '${id(440 + LEARNER)}'`],
    ['a reviewer only accepts or asks for changes', 'api', s(REVIEWER), 'refused', `update submissions set status = 'void' where id = '${id(440 + LEARNER)}'`],
    ['a file is not decided on before its scan', 'api', s(LEARNER), 'refused', `${file(LEARNER)}; ${attach(440 + LEARNER, 569)}; ${by(REVIEWER)}; ${review(539, REVIEWER)}`],
    ['a learner cannot end the scan', 'api', s(LEARNER), 'refused', `${handIn(LEARNER, 'scanning')}; update submissions set status = 'submitted' where id = '${id(999)}'`],
    ['the worker does', 'worker', NOBODY, 1, `update submissions set status = 'scanning' where id = '${id(440 + LEARNER)}'; update submissions set status = 'submitted' where id = '${id(440 + LEARNER)}'`],
    ['a reviewer asks for changes', 'api', s(REVIEWER), 1, `${review(LEARNER, REVIEWER, 'needs_changes', 'Say more about this')}; ${mark(LEARNER, 'needs_changes')}`],
    ['a decided hand-in stays as it is', 'api', s(SECOND_REVIEWER), 0, mark(OTHER, 'needs_changes')],
    ['nothing is accepted without a decision', 'api', s(REVIEWER), 'refused', mark(LEARNER)],
    ['or against it', 'api', s(REVIEWER), 'refused', `${review(LEARNER, REVIEWER, 'needs_changes', 'Say more about this')}; ${mark(LEARNER)}`],
    ['or by a decision on an earlier attempt', 'api', s(REVIEWER), 'refused', `${review(LEARNER, REVIEWER)}; ${by(LEARNER)}; ${attach(440 + LEARNER, LEARNER)}; ${by(REVIEWER)}; ${mark(LEARNER)}`],
    ['a reviewer cannot change the name on a hand-in', 'api', s(REVIEWER), 'refused', `${review(LEARNER, REVIEWER)}; update submissions set status = 'meets', learner_name = 'X' where id = '${id(440 + LEARNER)}'`],
    ['an attempt names the project version of its hand-in', 'api', s(LEARNER), 'refused', attach(440 + LEARNER, LEARNER).replace(/, 1\)$/, ', 9)')],
    ['anyone can check one by its number', 'api', NOBODY, 1, `select * from app.public_certificate('cert-${'a'.repeat(20)}')`],
    ['a wrong number finds nothing', 'api', NOBODY, 0, `select * from app.public_certificate('cert-${'c'.repeat(20)}')`],
  ])
})

describe('reports and background work', () => {
  const event = (person: number, verb = 'launched') => `insert into learning_events (learner_id, verb, object_type, object_id) values ('${learner(person)}', '${verb}', 'module', 'mod-live')`
  check([
    ['a demo visitor’s action is recorded', 'api', s(DEMO), 1, event(DEMO)],
    ['not in another person’s name', 'api', s(LEARNER), 'refused', event(OTHER)],
    ['a reviewer records a decision', 'api', s(REVIEWER), 1, event(LEARNER, 'reviewed')],
    ['a learner cannot read events', 'api', s(LEARNER), 0, 'select from learning_events'],
    ['an author reads them for Insights', 'api', s(AUTHOR), 3, 'select from learning_events'],
    ['nobody changes them', 'api', s(ADMIN), 'refused', 'delete from learning_events'],
    ['a learner cannot read totals', 'api', s(LEARNER), 0, 'select from event_totals'],
    ['a learner cannot read reports', 'api', s(LEARNER), 0, 'select from report_cache'],
    ['staff keep a report', 'api', s(AUTHOR), 1, `update report_cache set data = '{"n": 1}'`],
    ['a person sees their own jobs', 'api', s(LEARNER), 1, 'select from jobs'],
    ['an admin too, only their own', 'api', s(ADMIN), 0, 'select from jobs'],
    ['a person cannot write a job’s result', 'api', s(LEARNER), 'refused', `update jobs set result = '{}'`],
    ['a person sees their own notices', 'api', s(LEARNER), 1, 'select from notifications'],
    ['and marks them read', 'api', s(LEARNER), 1, 'update notifications set read_at = now()'],
    ['but writes none', 'api', s(LEARNER), 'refused', `insert into notifications (id, user_id, kind) values ('${id(999)}', '${id(OTHER)}', 'x')`],
    ['the worker does everyone’s jobs', 'worker', NOBODY, 3, `update jobs set status = 'running'`],
    ['the sign-in part cannot read learning', 'auth', NOBODY, 'refused', 'select from module_progress'],
  ])
})

test('deleting a learner removes all their work, and keeps events that name nobody', async () => {
  await admin.query('begin')
  try {
    await admin.query(`delete from learners where id = '${learner(OTHER)}'`)
    for (const [t, left] of [['learner_profiles', 2], ['path_modules', 2], ['quiz_attempts', 2], ['files', 2], ['submission_attempts', 2], ['submission_reviews', 0], ['certificates', 0], ['learning_events', 3]] as const)
      expect((await admin.query(`select from ${t}`)).rowCount, t).toBe(left)
  } finally {
    await admin.query('rollback')
  }
})
