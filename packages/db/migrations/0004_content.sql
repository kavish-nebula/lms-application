-- 0004 Content: modules, field versions and goal projects, their published versions, review and media.
-- The design is in specs/001-platform-baseline/schema.sql and specs/003-database/rls-policy.md (part 3).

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
  archived_at    timestamptz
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
  UNIQUE (module_id, sector)
);

CREATE TABLE edition_versions (
  edition_id   text NOT NULL REFERENCES editions (id) ON DELETE CASCADE,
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
  archived_at    timestamptz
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

-- Who may see and change each row

ALTER TABLE modules           ENABLE ROW LEVEL SECURITY;
ALTER TABLE module_versions   ENABLE ROW LEVEL SECURITY;
ALTER TABLE editions          ENABLE ROW LEVEL SECURITY;
ALTER TABLE edition_versions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE capstones         ENABLE ROW LEVEL SECURITY;
ALTER TABLE capstone_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_comments   ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_history   ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_assets      ENABLE ROW LEVEL SECURITY;
ALTER TABLE media_uses        ENABLE ROW LEVEL SECURITY;

-- Drafts: staff only. Authors write, reviewers move an item through review
GRANT SELECT, INSERT, UPDATE, DELETE ON modules, editions, capstones TO knowlab_api;
CREATE POLICY modules_staff_read   ON modules FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY modules_author_add   ON modules FOR INSERT TO knowlab_api WITH CHECK ((SELECT app.has_role('author')) AND live_version IS NULL);
CREATE POLICY modules_staff_change ON modules FOR UPDATE TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY modules_author_drop  ON modules FOR DELETE TO knowlab_api USING ((SELECT app.has_role('author')) AND live_version IS NULL);
CREATE POLICY editions_staff_read   ON editions FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY editions_author_add   ON editions FOR INSERT TO knowlab_api WITH CHECK ((SELECT app.has_role('author')) AND live_version IS NULL);
CREATE POLICY editions_staff_change ON editions FOR UPDATE TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY editions_author_drop  ON editions FOR DELETE TO knowlab_api USING ((SELECT app.has_role('author')) AND live_version IS NULL);
CREATE POLICY capstones_staff_read   ON capstones FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY capstones_author_add   ON capstones FOR INSERT TO knowlab_api WITH CHECK ((SELECT app.has_role('author')) AND live_version IS NULL);
CREATE POLICY capstones_staff_change ON capstones FOR UPDATE TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY capstones_author_drop  ON capstones FOR DELETE TO knowlab_api USING ((SELECT app.has_role('author')) AND live_version IS NULL);

-- Versions: added once, by a second person, from exactly the draft they read. No UPDATE or DELETE for anyone
GRANT SELECT, INSERT ON module_versions, edition_versions, capstone_versions TO knowlab_api;
CREATE POLICY module_versions_read   ON module_versions   FOR SELECT TO knowlab_api USING ((SELECT app.signed_in()));
CREATE POLICY edition_versions_read  ON edition_versions  FOR SELECT TO knowlab_api USING ((SELECT app.signed_in()));
CREATE POLICY capstone_versions_read ON capstone_versions FOR SELECT TO knowlab_api USING ((SELECT app.signed_in()));
CREATE POLICY module_versions_second_person ON module_versions FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND published_by = (SELECT app.my_user()) AND EXISTS (
    SELECT 1 FROM modules d WHERE d.id = module_id AND d.status = 'in_review' AND d.submitted_revision = d.revision
      AND d.submitted_by IS DISTINCT FROM published_by AND NOT published_by = ANY (d.contributors)));
CREATE POLICY edition_versions_second_person ON edition_versions FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND approved_by = (SELECT app.my_user()) AND EXISTS (
    SELECT 1 FROM editions d WHERE d.id = edition_id AND d.status = 'in_review' AND d.submitted_revision = d.revision
      AND d.submitted_by IS DISTINCT FROM approved_by AND NOT approved_by = ANY (d.contributors)));
CREATE POLICY capstone_versions_second_person ON capstone_versions FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND published_by = (SELECT app.my_user()) AND EXISTS (
    SELECT 1 FROM capstones d WHERE d.id = capstone_id AND d.status = 'in_review' AND d.submitted_revision = d.revision
      AND d.submitted_by IS DISTINCT FROM published_by AND NOT published_by = ANY (d.contributors)));

-- What learners may list: no drafts, no reviewer notes. These views run as the owner and check the session themselves
CREATE VIEW published_modules WITH (security_barrier) AS
  SELECT m.id, v.title, m.topic, m.level, v.minutes, m.status, m.live_version, v.shape, v.published_at
  FROM modules m JOIN module_versions v ON v.module_id = m.id AND v.version = m.live_version
  WHERE (SELECT app.signed_in());
CREATE VIEW live_editions WITH (security_barrier) AS
  SELECT e.id, e.module_id, e.sector, e.live_version, v.core_shape
  FROM editions e JOIN edition_versions v ON v.edition_id = e.id AND v.version = e.live_version
  WHERE e.status <> 'off' AND (SELECT app.signed_in());
CREATE VIEW published_capstones WITH (security_barrier) AS
  SELECT c.id, v.title, c.status, c.live_version, v.published_at
  FROM capstones c JOIN capstone_versions v ON v.capstone_id = c.id AND v.version = c.live_version
  WHERE (SELECT app.signed_in());
GRANT SELECT ON published_modules, live_editions, published_capstones TO knowlab_api;

GRANT SELECT, INSERT, UPDATE (resolved_at, resolved_by) ON review_comments TO knowlab_api;
CREATE POLICY review_comments_read ON review_comments FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY review_comments_add  ON review_comments FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('author', 'reviewer')) AND author_id = (SELECT app.my_user()));
CREATE POLICY review_comments_resolve ON review_comments FOR UPDATE TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));

GRANT SELECT, INSERT ON content_history TO knowlab_api;
CREATE POLICY content_history_read ON content_history FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY content_history_add  ON content_history FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('author', 'reviewer')) AND actor_id = (SELECT app.my_user()));

GRANT SELECT, INSERT, UPDATE ON media_assets TO knowlab_api;
CREATE POLICY media_assets_approved_read ON media_assets FOR SELECT TO knowlab_api USING (status = 'approved' AND (SELECT app.signed_in()));
CREATE POLICY media_assets_staff_read ON media_assets FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY media_assets_add ON media_assets FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('author')) AND created_by = (SELECT app.my_user()) AND origin = 'upload' AND status = 'pending' AND scan_status = 'pending');
CREATE POLICY media_assets_approve ON media_assets FOR UPDATE TO knowlab_api
  USING ((SELECT app.has_role('reviewer')) AND created_by IS DISTINCT FROM (SELECT app.my_user()))
  WITH CHECK (status <> 'approved' OR approved_by = (SELECT app.my_user()));

GRANT SELECT, INSERT, DELETE ON media_uses TO knowlab_api;
CREATE POLICY media_uses_read   ON media_uses FOR SELECT TO knowlab_api USING ((SELECT app.signed_in()));
CREATE POLICY media_uses_add    ON media_uses FOR INSERT TO knowlab_api WITH CHECK ((SELECT app.has_role('author')));
CREATE POLICY media_uses_remove ON media_uses FOR DELETE TO knowlab_api USING ((SELECT app.has_role('author')));

-- The worker writes AI drafts and media, and only reads versions
GRANT SELECT, UPDATE ON modules, editions, capstones TO knowlab_worker;
GRANT SELECT ON module_versions, edition_versions, capstone_versions, review_comments TO knowlab_worker;
GRANT SELECT, INSERT, UPDATE ON content_history, media_assets TO knowlab_worker;
GRANT SELECT, INSERT, DELETE ON media_uses TO knowlab_worker;
CREATE POLICY worker_all  ON modules           FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON editions          FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON capstones         FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_read ON module_versions   FOR SELECT TO knowlab_worker USING (true);
CREATE POLICY worker_read ON edition_versions  FOR SELECT TO knowlab_worker USING (true);
CREATE POLICY worker_read ON capstone_versions FOR SELECT TO knowlab_worker USING (true);
CREATE POLICY worker_read ON review_comments   FOR SELECT TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON content_history   FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON media_assets      FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON media_uses        FOR ALL TO knowlab_worker USING (true);
