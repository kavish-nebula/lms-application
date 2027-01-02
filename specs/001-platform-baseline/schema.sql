-- Nebula KnowLab: PostgreSQL schema (design baseline)
--
-- This file is the design of the database. The running schema is produced by
-- Drizzle migrations in packages/db, which must match this file table for table.
-- Explanations, relationships and the mapping from today's JSON files are in
-- specs/003-database/data-modeling.md and migration.md.
--
-- Conventions
--   * Text identifiers kept from today's data: mod-..., cap-..., <module>-<field>, cert-...
--   * Everything else: uuid (version 7, created by the application).
--   * All times are timestamptz in UTC.
--   * Allowed values are CHECK constraints, so adding one is a one-line migration.
--   * "jsonb" holds documents that are always read whole (content, in-lesson state).

-- =====================================================================
-- 1. People and access (9 tables)
-- =====================================================================

CREATE TABLE users (
  id              uuid PRIMARY KEY,
  email           text CHECK (email = lower(email) AND length(email) BETWEEN 3 AND 254),
  name            text NOT NULL DEFAULT '' CHECK (length(name) <= 40),
  status          text NOT NULL DEFAULT 'active'
                  CHECK (status IN ('active', 'suspended', 'deleted')),
  email_prefs     jsonb NOT NULL DEFAULT '{}'::jsonb,   -- optional email kinds switched off
  created_at      timestamptz NOT NULL DEFAULT now(),
  last_sign_in_at timestamptz,
  deleted_at      timestamptz,
  -- a deleted account keeps its row for links, with personal details removed
  CONSTRAINT users_email_unless_deleted CHECK (status = 'deleted' OR email IS NOT NULL)
);
CREATE UNIQUE INDEX users_email_key ON users (email);

CREATE TABLE organisations (
  id         uuid PRIMARY KEY,
  name       text NOT NULL CHECK (length(name) BETWEEN 2 AND 120),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,47}$'),
  status     text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_by uuid REFERENCES users (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE login_codes (
  id           uuid PRIMARY KEY,
  email        text NOT NULL CHECK (email = lower(email)),
  purpose      text NOT NULL DEFAULT 'sign_in' CHECK (purpose IN ('sign_in', 'change_email')),
  user_id      uuid REFERENCES users (id) ON DELETE CASCADE,  -- set for change_email
  code_hash    text NOT NULL,          -- HMAC of the code with the server secret
  browser_hash text NOT NULL,          -- the code only works in the browser that asked
  wrong_tries  smallint NOT NULL DEFAULT 0 CHECK (wrong_tries BETWEEN 0 AND 5),
  created_at   timestamptz NOT NULL DEFAULT now(),
  expires_at   timestamptz NOT NULL,
  used_at      timestamptz,
  cancelled_at timestamptz
);
CREATE INDEX login_codes_email_idx ON login_codes (email, created_at DESC);
CREATE INDEX login_codes_expiry_idx ON login_codes (expires_at);

CREATE TABLE second_steps (
  user_id              uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  secret_encrypted     text NOT NULL,
  recovery_code_hashes text[] NOT NULL DEFAULT '{}',
  created_at           timestamptz NOT NULL DEFAULT now(),
  confirmed_at         timestamptz
);

CREATE TABLE user_roles (
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role       text NOT NULL CHECK (role IN ('author', 'reviewer', 'admin')),
  granted_by uuid REFERENCES users (id),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE memberships (
  organisation_id uuid NOT NULL REFERENCES organisations (id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role            text NOT NULL CHECK (role IN ('learner', 'manager')),
  invited_by      uuid REFERENCES users (id),
  joined_at       timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (organisation_id, user_id),
  -- one organisation per person at a time (spec, Assumptions)
  CONSTRAINT memberships_one_org_per_user UNIQUE (user_id)
);

CREATE TABLE invitations (
  id              uuid PRIMARY KEY,
  email           text NOT NULL CHECK (email = lower(email)),
  kind            text NOT NULL CHECK (kind IN ('staff', 'organisation')),
  organisation_id uuid REFERENCES organisations (id) ON DELETE CASCADE,
  role            text NOT NULL,
  token_hash      text NOT NULL UNIQUE,
  invited_by      uuid NOT NULL REFERENCES users (id),
  created_at      timestamptz NOT NULL DEFAULT now(),
  expires_at      timestamptz NOT NULL,        -- created_at + 7 days
  accepted_at     timestamptz,
  accepted_by     uuid REFERENCES users (id),
  revoked_at      timestamptz,
  CONSTRAINT invitations_kind_matches_role CHECK (
    (kind = 'staff' AND organisation_id IS NULL AND role IN ('author', 'reviewer', 'admin'))
    OR
    (kind = 'organisation' AND organisation_id IS NOT NULL AND role IN ('learner', 'manager'))
  )
);
CREATE INDEX invitations_email_idx ON invitations (email);
CREATE INDEX invitations_org_idx ON invitations (organisation_id) WHERE organisation_id IS NOT NULL;

-- learners is defined in section 2; sessions refers to it, so it is created there.

CREATE TABLE request_limits (
  key          text NOT NULL,          -- for example  code-send:email:<hash>
  window_start timestamptz NOT NULL,
  count        integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  PRIMARY KEY (key, window_start)
);

-- =====================================================================
-- 2. Learners (8 tables)
-- =====================================================================

CREATE TABLE learners (
  id              uuid PRIMARY KEY,
  user_id         uuid UNIQUE REFERENCES users (id) ON DELETE CASCADE,  -- empty for a demo visitor
  demo_expires_at timestamptz,                                          -- set only for a demo visitor
  created_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT learners_account_or_demo CHECK ((user_id IS NULL) = (demo_expires_at IS NOT NULL))
);
CREATE INDEX learners_demo_expiry_idx ON learners (demo_expires_at) WHERE demo_expires_at IS NOT NULL;

CREATE TABLE sessions (
  id             uuid PRIMARY KEY,       -- named in the signed token (JWT); the token itself is never stored
  kind           text NOT NULL CHECK (kind IN ('learner', 'staff', 'demo')),
  user_id        uuid REFERENCES users (id) ON DELETE CASCADE,
  learner_id     uuid REFERENCES learners (id) ON DELETE CASCADE,
  second_step_at timestamptz,            -- when the authenticator code was confirmed
  device         text NOT NULL DEFAULT '' CHECK (length(device) <= 200),
  created_at     timestamptz NOT NULL DEFAULT now(),
  last_seen_at   timestamptz NOT NULL DEFAULT now(),
  expires_at     timestamptz NOT NULL,   -- learner 30 days, staff 12 hours, demo 7 days
  revoked_at     timestamptz,
  CONSTRAINT sessions_someone CHECK (user_id IS NOT NULL OR learner_id IS NOT NULL),
  CONSTRAINT sessions_demo_has_no_user CHECK (kind <> 'demo' OR user_id IS NULL)
);
CREATE INDEX sessions_user_idx ON sessions (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX sessions_learner_idx ON sessions (learner_id) WHERE learner_id IS NOT NULL;
CREATE INDEX sessions_expiry_idx ON sessions (expires_at);

CREATE TABLE learner_profiles (
  learner_id      uuid PRIMARY KEY REFERENCES learners (id) ON DELETE CASCADE,
  display_name    text NOT NULL DEFAULT '' CHECK (length(display_name) <= 40),
  field           text NOT NULL DEFAULT '',
  field_other     text NOT NULL DEFAULT '',
  role            text NOT NULL DEFAULT '',
  role_other      text NOT NULL DEFAULT '',
  goal_text       text NOT NULL DEFAULT '' CHECK (length(goal_text) <= 300),
  topics          jsonb NOT NULL DEFAULT '[]'::jsonb,     -- [{label, topic}]
  hours_per_week  smallint CHECK (hours_per_week BETWEEN 1 AND 40),
  weeks           smallint CHECK (weeks BETWEEN 4 AND 52),
  needs           jsonb NOT NULL DEFAULT '{}'::jsonb,     -- the seven questions: {questionId: [optionId]}
  styles          jsonb NOT NULL DEFAULT '{}'::jsonb,     -- old learning-style cards: {cardId: 1 | 0 | null}
  chosen_sector   text,                                   -- the field the learner switched to
  preferences     jsonb NOT NULL DEFAULT '{}'::jsonb,     -- player settings
  onboarding_step smallint NOT NULL DEFAULT -1,           -- 7 or more means finished
  onboarding_flags jsonb NOT NULL DEFAULT '{}'::jsonb,    -- small UI markers
  updated_at      timestamptz NOT NULL DEFAULT now()
);

-- capstones and capstone_versions are defined in section 3.

-- =====================================================================
-- 3. Content (10 tables)
-- =====================================================================

CREATE TABLE modules (
  id             text PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9-]{1,47}$'),
  title          text NOT NULL DEFAULT '',
  topic          text NOT NULL DEFAULT '',
  level          text NOT NULL DEFAULT '',
  minutes        integer NOT NULL DEFAULT 0 CHECK (minutes >= 0),
  status         text NOT NULL DEFAULT 'draft'
                 CHECK (status IN ('draft', 'in_review', 'published', 'archived')),
  live_version   integer,                       -- FK added after module_versions
  draft          jsonb NOT NULL,                -- the module document being edited
  ai_pending     text[] NOT NULL DEFAULT '{}',  -- sections drafted by AI and not yet checked
  revision       integer NOT NULL DEFAULT 1,    -- raised on every save; stops overwrites
  submitted_by   uuid REFERENCES users (id),
  submitted_at   timestamptz,
  submitted_note text,
  contributors   uuid[] NOT NULL DEFAULT '{}',  -- everyone who changed this draft; none of them may publish it
  submitted_revision integer,                   -- the revision the reviewer is reading
  created_by     uuid REFERENCES users (id),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  published_at   timestamptz,
  archived_at    timestamptz,
  CONSTRAINT modules_published_has_version CHECK (status <> 'published' OR live_version IS NOT NULL)
);
CREATE INDEX modules_status_idx ON modules (status);

CREATE TABLE module_versions (
  module_id    text NOT NULL REFERENCES modules (id) ON DELETE RESTRICT,
  version      integer NOT NULL CHECK (version >= 1),
  content      jsonb NOT NULL,      -- frozen copy; never updated
  shape        text NOT NULL,       -- fingerprint that field versions must match
  title        text NOT NULL,
  minutes      integer NOT NULL DEFAULT 0,
  published_by uuid REFERENCES users (id),
  published_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (module_id, version)
);

ALTER TABLE modules
  ADD CONSTRAINT modules_live_version_fk
  FOREIGN KEY (id, live_version) REFERENCES module_versions (module_id, version)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE editions (
  id           text PRIMARY KEY,                -- <module id>-<sector>
  module_id    text NOT NULL REFERENCES modules (id) ON DELETE CASCADE,
  sector       text NOT NULL CHECK (sector IN ('health', 'finance', 'it', 'mfg', 'mkt', 'edu', 'pub')),
  status       text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'in_review', 'live', 'off')),
  draft        jsonb NOT NULL,
  ai_pending   text[] NOT NULL DEFAULT '{}',
  live_version integer,
  revision     integer NOT NULL DEFAULT 1,
  contributors uuid[] NOT NULL DEFAULT '{}',    -- everyone who changed this draft; none of them may approve it
  submitted_by uuid REFERENCES users (id),
  submitted_at timestamptz,
  submitted_revision integer,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (module_id, sector),
  CONSTRAINT editions_live_has_version CHECK (status <> 'live' OR live_version IS NOT NULL)
);

CREATE TABLE edition_versions (
  edition_id   text NOT NULL REFERENCES editions (id) ON DELETE RESTRICT,
  version      integer NOT NULL CHECK (version >= 1),
  content      jsonb NOT NULL,
  core_version integer NOT NULL,   -- the module version it was approved against
  core_shape   text NOT NULL,      -- served only while this equals the live module's shape
  approved_by  uuid REFERENCES users (id),
  approved_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (edition_id, version)
);

ALTER TABLE editions
  ADD CONSTRAINT editions_live_version_fk
  FOREIGN KEY (id, live_version) REFERENCES edition_versions (edition_id, version)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE capstones (
  id             text PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9-]{1,47}$'),
  title          text NOT NULL DEFAULT '',
  status         text NOT NULL DEFAULT 'draft'
                 CHECK (status IN ('draft', 'in_review', 'published', 'archived')),
  live_version   integer,
  draft          jsonb NOT NULL,
  revision       integer NOT NULL DEFAULT 1,
  contributors   uuid[] NOT NULL DEFAULT '{}',
  submitted_by   uuid REFERENCES users (id),
  submitted_at   timestamptz,
  submitted_revision integer,
  created_by     uuid REFERENCES users (id),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  published_at   timestamptz,
  archived_at    timestamptz,
  CONSTRAINT capstones_published_has_version CHECK (status <> 'published' OR live_version IS NOT NULL)
);

CREATE TABLE capstone_versions (
  capstone_id  text NOT NULL REFERENCES capstones (id) ON DELETE RESTRICT,
  version      integer NOT NULL CHECK (version >= 1),
  content      jsonb NOT NULL,
  title        text NOT NULL,
  published_by uuid REFERENCES users (id),
  published_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (capstone_id, version)
);

ALTER TABLE capstones
  ADD CONSTRAINT capstones_live_version_fk
  FOREIGN KEY (id, live_version) REFERENCES capstone_versions (capstone_id, version)
  DEFERRABLE INITIALLY DEFERRED;

CREATE TABLE review_comments (
  id          uuid PRIMARY KEY,
  entity_type text NOT NULL CHECK (entity_type IN ('module', 'edition', 'capstone')),
  entity_id   text NOT NULL,
  section     text NOT NULL,
  author_id   uuid NOT NULL REFERENCES users (id),
  body        text NOT NULL CHECK (length(body) BETWEEN 1 AND 2000),
  created_at  timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz,
  resolved_by uuid REFERENCES users (id)
);
CREATE INDEX review_comments_entity_idx ON review_comments (entity_type, entity_id);

CREATE TABLE content_history (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entity_type text NOT NULL CHECK (entity_type IN ('module', 'edition', 'capstone')),
  entity_id   text NOT NULL,
  at          timestamptz NOT NULL DEFAULT now(),
  actor_id    uuid REFERENCES users (id) ON DELETE SET NULL,
  actor_name  text NOT NULL DEFAULT '',   -- as shown on the day
  action      text NOT NULL,              -- created, saved, submitted, published, archived, ...
  note        text
);
CREATE INDEX content_history_entity_idx ON content_history (entity_type, entity_id, at DESC);

CREATE TABLE media_assets (
  id           uuid PRIMARY KEY,
  kind         text NOT NULL
               CHECK (kind IN ('narration', 'overview', 'slides', 'picture', 'video', 'captions', 'file')),
  text_hash    text,                      -- narration: hash of voice and words, so nothing is recorded twice
  storage_key  text NOT NULL UNIQUE,      -- path in the media bucket, named by content hash
  content_hash text NOT NULL,
  bytes        bigint NOT NULL CHECK (bytes >= 0),
  mime         text NOT NULL CHECK (mime IN (
                 'image/png', 'image/jpeg', 'image/webp', 'audio/mpeg', 'audio/mp4', 'video/mp4', 'text/vtt',
                 'text/csv', 'text/plain', 'text/markdown', 'application/json', 'text/html')),
  status       text NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending', 'ready', 'approved', 'failed')),
  origin       text NOT NULL CHECK (origin IN ('upload', 'made', 'imported')),  -- imported: already in the course before the move
  scan_status  text NOT NULL DEFAULT 'pending'
               CHECK (scan_status IN ('pending', 'clean', 'infected', 'failed', 'not_needed')),
  created_by   uuid REFERENCES users (id),
  approved_by  uuid REFERENCES users (id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  approved_at  timestamptz,
  -- pages are only ever slides we built ourselves, never an upload
  CONSTRAINT media_html_only_for_slides CHECK (mime <> 'text/html' OR kind = 'slides'),
  -- approved means: a second person said so, and an upload passed its scan. Anything unclear is refused
  CONSTRAINT media_second_person CHECK (status <> 'approved' OR origin = 'imported' OR (
    created_by IS NOT NULL AND approved_by IS NOT NULL AND approved_at IS NOT NULL AND approved_by <> created_by)),
  CONSTRAINT media_scanned CHECK (status <> 'approved' OR scan_status = 'clean' OR (scan_status = 'not_needed' AND origin <> 'upload'))
);

-- one recording or picture can be used in several modules and field versions
CREATE TABLE media_uses (
  asset_id  uuid NOT NULL REFERENCES media_assets (id) ON DELETE CASCADE,
  module_id text NOT NULL REFERENCES modules (id) ON DELETE CASCADE,
  sector    text NOT NULL DEFAULT 'general',
  place     text NOT NULL,                -- where in the module, for example concept.<lesson>.<step>
  PRIMARY KEY (asset_id, module_id, sector, place)
);
CREATE INDEX media_uses_module_idx ON media_uses (module_id, sector);

-- =====================================================================
-- 2. Learners, continued (tables that refer to content)
-- =====================================================================

CREATE TABLE learning_paths (
  id               uuid PRIMARY KEY,
  learner_id       uuid NOT NULL REFERENCES learners (id) ON DELETE CASCADE,
  capstone_id      text NOT NULL,
  capstone_version integer NOT NULL,
  active           boolean NOT NULL DEFAULT true,
  created_at       timestamptz NOT NULL DEFAULT now(),
  ended_at         timestamptz,
  FOREIGN KEY (capstone_id, capstone_version)
    REFERENCES capstone_versions (capstone_id, version)
);
CREATE INDEX learning_paths_learner_idx ON learning_paths (learner_id);
-- one active path per learner
CREATE UNIQUE INDEX learning_paths_one_active ON learning_paths (learner_id) WHERE active;

CREATE TABLE path_modules (
  path_id       uuid NOT NULL REFERENCES learning_paths (id) ON DELETE CASCADE,
  module_id     text NOT NULL REFERENCES modules (id),
  position      integer NOT NULL CHECK (position >= 0),
  milestone_key text,                             -- the milestone this module is needed for
  prerequisite  boolean NOT NULL DEFAULT false,   -- pulled in because another module needs it
  PRIMARY KEY (path_id, module_id),
  UNIQUE (path_id, position)
);

CREATE TABLE module_progress (
  id                uuid PRIMARY KEY,
  learner_id        uuid NOT NULL REFERENCES learners (id) ON DELETE CASCADE,
  module_id         text NOT NULL,
  version           integer NOT NULL,             -- the version being studied
  sector            text,                         -- field version in use, empty for general
  cycle             integer NOT NULL DEFAULT 1,   -- raised when the module is restarted
  started_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  last_stage        text,
  tested_out        boolean NOT NULL DEFAULT false,   -- passed the pre-check
  completed_at      timestamptz,
  completed_version integer,
  restarted_from    integer,                      -- version the learner was moved from
  state             jsonb NOT NULL DEFAULT '{}'::jsonb,  -- stages done, item tries, known lessons, own work
  UNIQUE (learner_id, module_id),
  FOREIGN KEY (module_id, version) REFERENCES module_versions (module_id, version)
);
CREATE INDEX module_progress_module_idx ON module_progress (module_id);

CREATE TABLE quiz_attempts (
  id          uuid PRIMARY KEY,
  progress_id uuid NOT NULL REFERENCES module_progress (id) ON DELETE CASCADE,
  version     integer NOT NULL,
  kind        text NOT NULL CHECK (kind IN ('quiz', 'precheck')),
  cycle       integer NOT NULL,       -- attempts in the current cycle choose the next question set
  variant     integer NOT NULL,
  score       integer NOT NULL CHECK (score >= 0),
  total       integer NOT NULL CHECK (total > 0),
  passed      boolean NOT NULL,
  items       jsonb NOT NULL,         -- {questionKey: true | false}; chosen options are not stored
  created_at  timestamptz NOT NULL DEFAULT now(),
  CHECK (score <= total)
);
CREATE INDEX quiz_attempts_progress_idx ON quiz_attempts (progress_id, created_at);

CREATE TABLE review_progress (
  learner_id   uuid NOT NULL REFERENCES learners (id) ON DELETE CASCADE,
  module_id    text NOT NULL REFERENCES modules (id),
  day          smallint NOT NULL CHECK (day IN (1, 3, 7)),
  due_at       timestamptz NOT NULL,
  reminded_at  timestamptz,
  completed_at timestamptz,
  PRIMARY KEY (learner_id, module_id, day)
);
CREATE INDEX review_progress_due_idx ON review_progress (due_at) WHERE completed_at IS NULL;

CREATE TABLE preview_progress (
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  module_id  text NOT NULL REFERENCES modules (id) ON DELETE CASCADE,
  sector     text,
  state      jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, module_id)
);

-- =====================================================================
-- 4. Project results (5 tables)
-- =====================================================================

CREATE TABLE files (
  id               uuid PRIMARY KEY,
  purpose          text NOT NULL CHECK (purpose IN ('hand_in', 'export')),
  owner_learner_id uuid REFERENCES learners (id) ON DELETE CASCADE,
  owner_user_id    uuid REFERENCES users (id) ON DELETE CASCADE,
  storage_key      text NOT NULL UNIQUE,     -- path in the private bucket
  name             text NOT NULL CHECK (length(name) <= 200),
  size             bigint NOT NULL CHECK (size >= 1),
  type             text NOT NULL,
  scan_status      text NOT NULL DEFAULT 'pending'
                   CHECK (scan_status IN ('pending', 'clean', 'infected', 'failed', 'not_needed')),
  scanned_at       timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  expires_at       timestamptz,              -- data downloads are removed after 7 days
  CONSTRAINT files_has_owner CHECK (owner_learner_id IS NOT NULL OR owner_user_id IS NOT NULL),
  CONSTRAINT files_hand_in_limit CHECK (purpose <> 'hand_in' OR size <= 10485760),
  -- only files we made ourselves may skip the scan
  CONSTRAINT files_scan_skipped_for_exports CHECK (scan_status <> 'not_needed' OR purpose = 'export')
);
CREATE INDEX files_learner_idx ON files (owner_learner_id);
CREATE INDEX files_user_idx ON files (owner_user_id);

CREATE TABLE submissions (
  id               uuid PRIMARY KEY,
  learner_id       uuid NOT NULL REFERENCES learners (id) ON DELETE CASCADE,
  capstone_id      text NOT NULL REFERENCES capstones (id),
  capstone_version integer NOT NULL,        -- version of the latest attempt
  part             text NOT NULL,           -- a milestone key, or 'final'
  status           text NOT NULL DEFAULT 'submitted'
                   CHECK (status IN ('scanning', 'submitted', 'meets', 'needs_changes', 'void')),
  learner_name     text NOT NULL,           -- as shown to reviewers on the day
  capstone_title   text NOT NULL,
  part_title       text NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (learner_id, capstone_id, part),
  FOREIGN KEY (capstone_id, capstone_version)
    REFERENCES capstone_versions (capstone_id, version)
);
CREATE INDEX submissions_status_idx ON submissions (status, updated_at);

CREATE TABLE submission_attempts (
  id               uuid PRIMARY KEY,
  submission_id    uuid NOT NULL REFERENCES submissions (id) ON DELETE CASCADE,
  number           integer NOT NULL CHECK (number >= 1),
  kind             text NOT NULL CHECK (kind IN ('text', 'link', 'file')),
  body             text CHECK (body IS NULL OR length(body) BETWEEN 20 AND 10000),
  link             text CHECK (link IS NULL OR link LIKE 'https://%'),
  file_id          uuid REFERENCES files (id) ON DELETE SET NULL,
  note             text NOT NULL DEFAULT '' CHECK (length(note) <= 500),
  capstone_version integer NOT NULL,
  voided_at        timestamptz,             -- set when the file failed its scan; the attempt is kept but does not count
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE (submission_id, number),
  CONSTRAINT attempts_one_kind CHECK (
    (kind = 'text' AND body IS NOT NULL AND link IS NULL AND file_id IS NULL) OR
    (kind = 'link' AND link IS NOT NULL AND body IS NULL AND file_id IS NULL) OR
    (kind = 'file' AND body IS NULL AND link IS NULL)
  )
);

CREATE INDEX submission_attempts_file_idx ON submission_attempts (file_id) WHERE file_id IS NOT NULL;

CREATE TABLE submission_reviews (
  id          uuid PRIMARY KEY,
  attempt_id  uuid NOT NULL UNIQUE REFERENCES submission_attempts (id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL REFERENCES users (id),
  status      text NOT NULL CHECK (status IN ('meets', 'needs_changes')),
  feedback    text NOT NULL DEFAULT '',
  rubric      jsonb NOT NULL DEFAULT '{}'::jsonb,   -- {rowKey: true | false}
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reviews_changes_need_feedback
    CHECK (status = 'meets' OR length(feedback) >= 10)
);

CREATE TABLE certificates (
  id               text PRIMARY KEY CHECK (id ~ '^cert-[a-f0-9]{20}$'),  -- the public number
  submission_id    uuid NOT NULL UNIQUE REFERENCES submissions (id) ON DELETE CASCADE,
  learner_id       uuid NOT NULL REFERENCES learners (id) ON DELETE CASCADE,
  capstone_id      text NOT NULL REFERENCES capstones (id),
  learner_name     text NOT NULL,           -- wording kept as it was on the day
  project_title    text NOT NULL,
  modules          jsonb NOT NULL,          -- [{title, minutes}]
  skills           jsonb NOT NULL,          -- [text]
  reviewed_by_name text NOT NULL,
  issued_at        timestamptz NOT NULL DEFAULT now(),
  revoked_at       timestamptz,
  revoked_by       uuid REFERENCES users (id),
  revoke_reason    text,
  UNIQUE (learner_id, capstone_id)
);

-- =====================================================================
-- 5. Activity and reports (4 tables)
-- =====================================================================

CREATE TABLE learning_events (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  learner_id  uuid NOT NULL,     -- no foreign key on purpose: events outlive a deleted account, without a name
  audience    text NOT NULL DEFAULT 'learner' CHECK (audience IN ('learner', 'demo', 'staff')),
  verb        text NOT NULL CHECK (verb IN (
                'launched', 'experienced', 'completed', 'answered', 'asked-hint', 'revealed',
                'passed', 'failed', 'tested-out', 'restarted', 'enrolled', 'submitted',
                'reviewed', 'earned', 'asked')),
  object_type text NOT NULL,
  object_id   text NOT NULL,
  module_id   text,
  version     integer,
  sector      text,
  stage       text,
  capstone_id text,
  result      jsonb               -- {success, score, max, tries}
);
CREATE INDEX learning_events_at_idx ON learning_events (at);
CREATE INDEX learning_events_module_idx ON learning_events (module_id, at) WHERE module_id IS NOT NULL;
CREATE INDEX learning_events_learner_idx ON learning_events (learner_id, at);

CREATE TABLE event_totals (
  month     date NOT NULL,          -- first day of the month
  module_id text NOT NULL DEFAULT '',
  version   integer NOT NULL DEFAULT 0,
  sector    text NOT NULL DEFAULT '',
  verb      text NOT NULL,
  events    integer NOT NULL,
  learners  integer NOT NULL,
  PRIMARY KEY (month, module_id, version, sector, verb)
);

CREATE TABLE report_cache (
  key         text PRIMARY KEY,     -- for example  insights:90d
  computed_at timestamptz NOT NULL DEFAULT now(),
  data        jsonb NOT NULL
);

CREATE TABLE audit_log (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  actor_id    uuid REFERENCES users (id) ON DELETE SET NULL,
  action      text NOT NULL,        -- staff.sign_in, role.grant, invitation.send, module.publish, ...
  entity_type text NOT NULL,
  entity_id   text NOT NULL,
  note        text
);
CREATE INDEX audit_log_at_idx ON audit_log (at DESC);
CREATE INDEX audit_log_entity_idx ON audit_log (entity_type, entity_id);

-- =====================================================================
-- 6. Background work and messages (3 tables)
-- =====================================================================

-- What people see about background work. pg-boss delivers the work from its own tables
-- in the schema "pgboss", which its library creates, so they are not in this file.
-- max_attempts and run_after are passed to pg-boss; attempts is copied back from it.
CREATE TABLE jobs (
  id           uuid PRIMARY KEY,
  kind         text NOT NULL,       -- email.send, ai.draft-module, file.scan, ...
  payload      jsonb NOT NULL DEFAULT '{}'::jsonb,
  status       text NOT NULL DEFAULT 'queued'
               CHECK (status IN ('queued', 'running', 'done', 'failed', 'cancelled')),
  attempts     smallint NOT NULL DEFAULT 0,
  max_attempts smallint NOT NULL DEFAULT 5,
  run_after    timestamptz NOT NULL DEFAULT now(),
  progress     jsonb,               -- for example {done: 3, of: 10}
  result       jsonb,
  last_error   text,
  dedupe_key   text UNIQUE,         -- the same work is never queued twice; cleared when repeatable work ends (events.md)
  created_by   uuid REFERENCES users (id) ON DELETE SET NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  started_at   timestamptz,
  finished_at  timestamptz
);
CREATE INDEX jobs_creator_idx ON jobs (created_by, created_at DESC);

CREATE TABLE notifications (
  id         uuid PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind       text NOT NULL,         -- project.result, review.due, draft.ready, ...
  data       jsonb NOT NULL DEFAULT '{}'::jsonb,
  link       text,
  created_at timestamptz NOT NULL DEFAULT now(),
  read_at    timestamptz
);
CREATE INDEX notifications_user_idx ON notifications (user_id, created_at DESC);

CREATE TABLE email_log (
  id          uuid PRIMARY KEY,
  user_id     uuid REFERENCES users (id) ON DELETE SET NULL,
  to_email    text NOT NULL,
  kind        text NOT NULL,
  status      text NOT NULL DEFAULT 'queued'
              CHECK (status IN ('queued', 'sent', 'failed', 'bounced')),
  provider_id text,
  attempts    smallint NOT NULL DEFAULT 0,
  error       text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  sent_at     timestamptz
);
CREATE INDEX email_log_created_idx ON email_log (created_at);
