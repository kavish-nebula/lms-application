-- 0005 Learning: profiles, paths, progress, quizzes, spaced reviews and staff previews.
-- The design is in specs/001-platform-baseline/schema.sql and specs/003-database/rls-policy.md (part 4).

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

-- Who may see and change each row

ALTER TABLE learner_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths   ENABLE ROW LEVEL SECURITY;
ALTER TABLE path_modules     ENABLE ROW LEVEL SECURITY;
ALTER TABLE module_progress  ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_progress  ENABLE ROW LEVEL SECURITY;
ALTER TABLE preview_progress ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON learner_profiles, learning_paths, review_progress TO knowlab_api;
GRANT SELECT, INSERT, UPDATE, DELETE ON path_modules, module_progress, preview_progress TO knowlab_api;
GRANT SELECT, INSERT ON quiz_attempts TO knowlab_api;            -- an attempt is never changed

CREATE POLICY learner_profiles_own ON learner_profiles FOR ALL TO knowlab_api USING (learner_id = (SELECT app.my_learner()));
CREATE POLICY learning_paths_own   ON learning_paths   FOR ALL TO knowlab_api USING (learner_id = (SELECT app.my_learner()));
CREATE POLICY module_progress_own  ON module_progress  FOR ALL TO knowlab_api USING (learner_id = (SELECT app.my_learner()));
CREATE POLICY review_progress_own  ON review_progress  FOR ALL TO knowlab_api USING (learner_id = (SELECT app.my_learner()));
CREATE POLICY path_modules_own ON path_modules FOR ALL TO knowlab_api
  USING (EXISTS (SELECT 1 FROM learning_paths p WHERE p.id = path_id AND p.learner_id = (SELECT app.my_learner())));
CREATE POLICY quiz_attempts_own ON quiz_attempts FOR ALL TO knowlab_api
  USING (EXISTS (SELECT 1 FROM module_progress p WHERE p.id = progress_id AND p.learner_id = (SELECT app.my_learner())));
CREATE POLICY preview_progress_own ON preview_progress FOR ALL TO knowlab_api
  USING (user_id = (SELECT app.my_user()) AND (SELECT app.has_role('author', 'reviewer')));

-- Managers: the path, and when modules were started and finished. Nothing else
CREATE POLICY learning_paths_manager_read ON learning_paths FOR SELECT TO knowlab_api
  USING (learner_id IN (SELECT app.followed_learners()));
CREATE POLICY path_modules_manager_read ON path_modules FOR SELECT TO knowlab_api
  USING (EXISTS (SELECT 1 FROM learning_paths p WHERE p.id = path_id AND p.learner_id IN (SELECT app.followed_learners())));
CREATE VIEW member_progress WITH (security_barrier) AS
  SELECT learner_id, module_id, started_at, completed_at FROM module_progress
  WHERE learner_id IN (SELECT app.followed_learners());
GRANT SELECT ON member_progress TO knowlab_api;

-- Signing up after a demo asks the first questions again
GRANT SELECT, INSERT, UPDATE ON learner_profiles TO knowlab_auth;
CREATE POLICY auth_all ON learner_profiles FOR ALL TO knowlab_auth USING (true);

GRANT SELECT, UPDATE, DELETE ON learner_profiles, learning_paths, path_modules, module_progress, quiz_attempts, review_progress, preview_progress TO knowlab_worker;
CREATE POLICY worker_all ON learner_profiles FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON learning_paths   FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON path_modules     FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON module_progress  FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON quiz_attempts    FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON review_progress  FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON preview_progress FOR ALL TO knowlab_worker USING (true);
