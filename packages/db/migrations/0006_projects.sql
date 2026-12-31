-- 0006 Projects: files, hand-ins, attempts, decisions and certificates.
-- The design is in specs/001-platform-baseline/schema.sql and specs/003-database/rls-policy.md (part 5).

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

-- Who may see and change each row

ALTER TABLE files               ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions         ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE submission_reviews  ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates        ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON files, submission_attempts, submission_reviews TO knowlab_api;
GRANT SELECT, INSERT, UPDATE ON submissions TO knowlab_api;
GRANT SELECT, INSERT, UPDATE (revoked_at, revoked_by, revoke_reason) ON certificates TO knowlab_api;

CREATE POLICY files_own_read ON files FOR SELECT TO knowlab_api
  USING (owner_learner_id = (SELECT app.my_learner()) OR owner_user_id = (SELECT app.my_user()));
CREATE POLICY files_reviewer_read ON files FOR SELECT TO knowlab_api USING (purpose = 'hand_in' AND (SELECT app.has_role('reviewer')));
CREATE POLICY files_hand_in ON files FOR INSERT TO knowlab_api
  WITH CHECK (purpose = 'hand_in' AND scan_status = 'pending' AND owner_learner_id = (SELECT app.my_learner()) AND (SELECT app.my_user()) IS NOT NULL);

-- Handing in needs an account; a learner can never set their own result
CREATE POLICY submissions_own_read ON submissions FOR SELECT TO knowlab_api USING (learner_id = (SELECT app.my_learner()));
CREATE POLICY submissions_own_add  ON submissions FOR INSERT TO knowlab_api
  WITH CHECK (learner_id = (SELECT app.my_learner()) AND (SELECT app.my_user()) IS NOT NULL AND status IN ('scanning', 'submitted'));
CREATE POLICY submissions_own_change ON submissions FOR UPDATE TO knowlab_api
  USING (learner_id = (SELECT app.my_learner())) WITH CHECK (learner_id = (SELECT app.my_learner()) AND status IN ('scanning', 'submitted'));
CREATE POLICY submissions_manager_read  ON submissions FOR SELECT TO knowlab_api USING (learner_id IN (SELECT app.followed_learners()));
CREATE POLICY submissions_reviewer_read ON submissions FOR SELECT TO knowlab_api USING ((SELECT app.has_role('reviewer')));
CREATE POLICY submissions_reviewer_mark ON submissions FOR UPDATE TO knowlab_api
  USING ((SELECT app.has_role('reviewer')) AND learner_id IS DISTINCT FROM (SELECT app.my_learner()));

CREATE POLICY attempts_own ON submission_attempts FOR ALL TO knowlab_api
  USING (EXISTS (SELECT 1 FROM submissions s WHERE s.id = submission_id AND s.learner_id = (SELECT app.my_learner())))
  -- the file must be their own too: a link between tables does not check whose it is
  WITH CHECK (EXISTS (SELECT 1 FROM submissions s WHERE s.id = submission_id AND s.learner_id = (SELECT app.my_learner()))
    AND (file_id IS NULL OR EXISTS (SELECT 1 FROM files f WHERE f.id = file_id AND f.owner_learner_id = (SELECT app.my_learner()))));
CREATE POLICY attempts_reviewer_read ON submission_attempts FOR SELECT TO knowlab_api USING ((SELECT app.has_role('reviewer')));

CREATE POLICY reviews_own_read ON submission_reviews FOR SELECT TO knowlab_api
  USING (EXISTS (SELECT 1 FROM submission_attempts a JOIN submissions s ON s.id = a.submission_id
                 WHERE a.id = attempt_id AND s.learner_id = (SELECT app.my_learner())));
CREATE POLICY reviews_reviewer_read ON submission_reviews FOR SELECT TO knowlab_api USING ((SELECT app.has_role('reviewer')));
CREATE POLICY reviews_second_person ON submission_reviews FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND reviewer_id = (SELECT app.my_user()) AND EXISTS (
    SELECT 1 FROM submission_attempts a JOIN submissions s ON s.id = a.submission_id
    WHERE a.id = attempt_id AND a.voided_at IS NULL AND s.learner_id IS DISTINCT FROM (SELECT app.my_learner())));

CREATE POLICY certificates_own_read      ON certificates FOR SELECT TO knowlab_api USING (learner_id = (SELECT app.my_learner()));
CREATE POLICY certificates_manager_read  ON certificates FOR SELECT TO knowlab_api USING (learner_id IN (SELECT app.followed_learners()));
CREATE POLICY certificates_reviewer_read ON certificates FOR SELECT TO knowlab_api USING ((SELECT app.has_role('reviewer')));
CREATE POLICY certificates_issue ON certificates FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND learner_id IS DISTINCT FROM (SELECT app.my_learner()) AND EXISTS (
    SELECT 1 FROM submissions s WHERE s.id = submission_id AND s.learner_id = certificates.learner_id
      AND s.capstone_id = certificates.capstone_id AND s.part = 'final' AND s.status = 'meets'));
CREATE POLICY certificates_admin_withdraw ON certificates FOR UPDATE TO knowlab_api USING ((SELECT app.has_role('admin')));

-- The public checking page has no session: one certificate, by its full number
CREATE FUNCTION app.public_certificate(number text)
RETURNS TABLE (id text, learner_name text, project_title text, modules jsonb, skills jsonb, reviewed_by_name text, issued_at timestamptz, revoked_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT c.id, c.learner_name, c.project_title, c.modules, c.skills, c.reviewed_by_name, c.issued_at, c.revoked_at
  FROM public.certificates c WHERE c.id = number
$$;
GRANT EXECUTE ON FUNCTION app.public_certificate(text) TO knowlab_api;

GRANT SELECT, INSERT, UPDATE, DELETE ON files TO knowlab_worker;
GRANT SELECT, UPDATE ON submissions, submission_attempts TO knowlab_worker;
GRANT SELECT ON submission_reviews, certificates TO knowlab_worker;
CREATE POLICY worker_all  ON files               FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON submissions         FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON submission_attempts FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_read ON submission_reviews  FOR SELECT TO knowlab_worker USING (true);
CREATE POLICY worker_read ON certificates        FOR SELECT TO knowlab_worker USING (true);
