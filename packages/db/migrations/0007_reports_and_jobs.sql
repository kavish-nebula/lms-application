-- 0007 Reports and background work: events, totals, reports, jobs and notices.
-- The design is in specs/001-platform-baseline/schema.sql and specs/003-database/rls-policy.md (part 6).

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

-- Who may see and change each row

ALTER TABLE learning_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_totals    ENABLE ROW LEVEL SECURITY;
ALTER TABLE report_cache    ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs            ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications   ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON learning_events TO knowlab_api;
CREATE POLICY learning_events_own_add ON learning_events FOR INSERT TO knowlab_api WITH CHECK (learner_id = (SELECT app.my_learner()));
CREATE POLICY learning_events_reviewer_add ON learning_events FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND verb IN ('reviewed', 'earned'));
CREATE POLICY learning_events_staff_read ON learning_events FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));

GRANT SELECT ON event_totals TO knowlab_api;
CREATE POLICY event_totals_staff_read ON event_totals FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
GRANT SELECT, INSERT, UPDATE ON report_cache TO knowlab_api;
CREATE POLICY report_cache_staff ON report_cache FOR ALL TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));

GRANT SELECT, INSERT, UPDATE (status) ON jobs TO knowlab_api;
CREATE POLICY jobs_own ON jobs FOR ALL TO knowlab_api USING (created_by = (SELECT app.my_user()));

GRANT SELECT, INSERT, UPDATE (read_at) ON notifications TO knowlab_api;
CREATE POLICY notifications_own_read ON notifications FOR SELECT TO knowlab_api USING (user_id = (SELECT app.my_user()));
CREATE POLICY notifications_own_mark ON notifications FOR UPDATE TO knowlab_api USING (user_id = (SELECT app.my_user()));
CREATE POLICY notifications_staff_add ON notifications FOR INSERT TO knowlab_api WITH CHECK ((SELECT app.has_role('author', 'reviewer')));

GRANT SELECT, INSERT, UPDATE, DELETE ON learning_events, event_totals, report_cache, jobs, notifications TO knowlab_worker;
CREATE POLICY worker_all ON learning_events FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON event_totals    FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON report_cache    FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON jobs            FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON notifications   FOR ALL TO knowlab_worker USING (true);
