-- 0008 Close gaps: rules the design promised, which a mistake in the backend could still have got around. Found by a test on 2026-12-31.
-- The design is in specs/001-platform-baseline/schema.sql and specs/003-database/rls-policy.md (part 7).

-- Published means there is a version to read
ALTER TABLE modules   ADD CONSTRAINT modules_published_has_version   CHECK (status <> 'published' OR live_version IS NOT NULL);
ALTER TABLE editions  ADD CONSTRAINT editions_live_has_version       CHECK (status <> 'live' OR live_version IS NOT NULL);
ALTER TABLE capstones ADD CONSTRAINT capstones_published_has_version CHECK (status <> 'published' OR live_version IS NOT NULL);

-- Deleting a field version must not take its approved versions with it
ALTER TABLE edition_versions DROP CONSTRAINT edition_versions_edition_id_fkey;
ALTER TABLE edition_versions ADD CONSTRAINT edition_versions_edition_id_fkey FOREIGN KEY (edition_id) REFERENCES editions (id) ON DELETE RESTRICT;

-- Who wrote a draft and who sent it decide who may publish it, so a request cannot rewrite them.
-- The owner is left alone: the import adds content that people approved before.
CREATE FUNCTION app.protect_draft() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  me uuid := app.my_user();
  changed boolean := true;
BEGIN
  IF current_user NOT IN ('knowlab_api', 'knowlab_worker') THEN RETURN NEW; END IF;

  IF TG_OP = 'UPDATE' THEN
    changed := NEW.draft IS DISTINCT FROM OLD.draft;
    IF changed AND NEW.revision <= OLD.revision THEN
      RAISE EXCEPTION 'A changed draft needs a new revision.' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF NEW.live_version IS DISTINCT FROM OLD.live_version AND (NEW.live_version > coalesce(OLD.live_version, 0)) IS NOT TRUE THEN
      RAISE EXCEPTION 'The live version only goes up.' USING ERRCODE = 'insufficient_privilege';
    END IF;
    -- only a new version, which a second person added, empties the list
    IF NOT NEW.contributors @> OLD.contributors AND NEW.live_version IS NOT DISTINCT FROM OLD.live_version THEN
      RAISE EXCEPTION 'Nobody is taken off the list of writers before the draft is published.' USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;

  IF NEW.status = 'in_review' THEN
    IF TG_OP = 'INSERT' OR OLD.status <> 'in_review' THEN
      IF NEW.submitted_by IS DISTINCT FROM me OR me IS NULL THEN
        RAISE EXCEPTION 'A draft is sent for review in one''s own name.' USING ERRCODE = 'insufficient_privilege';
      END IF;
    ELSIF NEW.submitted_by IS DISTINCT FROM OLD.submitted_by THEN
      RAISE EXCEPTION 'Who sent a draft for review does not change.' USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;

  IF changed AND me IS NOT NULL AND NOT me = ANY (NEW.contributors) THEN
    NEW.contributors := NEW.contributors || me;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_draft BEFORE INSERT OR UPDATE ON modules   FOR EACH ROW EXECUTE FUNCTION app.protect_draft();
CREATE TRIGGER protect_draft BEFORE INSERT OR UPDATE ON editions  FOR EACH ROW EXECUTE FUNCTION app.protect_draft();
CREATE TRIGGER protect_draft BEFORE INSERT OR UPDATE ON capstones FOR EACH ROW EXECUTE FUNCTION app.protect_draft();

-- A version holds exactly the draft that was read
DROP POLICY module_versions_second_person ON module_versions;
CREATE POLICY module_versions_second_person ON module_versions FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND published_by = (SELECT app.my_user()) AND EXISTS (
    SELECT 1 FROM modules d WHERE d.id = module_id AND d.status = 'in_review' AND d.submitted_revision = d.revision AND d.draft = content
      AND d.submitted_by IS DISTINCT FROM published_by AND NOT published_by = ANY (d.contributors)));
DROP POLICY edition_versions_second_person ON edition_versions;
CREATE POLICY edition_versions_second_person ON edition_versions FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND approved_by = (SELECT app.my_user()) AND EXISTS (
    SELECT 1 FROM editions d WHERE d.id = edition_id AND d.status = 'in_review' AND d.submitted_revision = d.revision AND d.draft = content
      AND d.submitted_by IS DISTINCT FROM approved_by AND NOT approved_by = ANY (d.contributors)));
DROP POLICY capstone_versions_second_person ON capstone_versions;
CREATE POLICY capstone_versions_second_person ON capstone_versions FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND published_by = (SELECT app.my_user()) AND EXISTS (
    SELECT 1 FROM capstones d WHERE d.id = capstone_id AND d.status = 'in_review' AND d.submitted_revision = d.revision AND d.draft = content
      AND d.submitted_by IS DISTINCT FROM published_by AND NOT published_by = ANY (d.contributors)));

-- A comment is settled in one's own name
DROP POLICY review_comments_resolve ON review_comments;
CREATE POLICY review_comments_resolve ON review_comments FOR UPDATE TO knowlab_api
  USING ((SELECT app.has_role('author', 'reviewer')))
  WITH CHECK ((SELECT app.has_role('author', 'reviewer')) AND (resolved_by IS NULL OR resolved_by = (SELECT app.my_user())));

-- A device that was signed out stays signed out
DROP POLICY sessions_own ON sessions;
CREATE POLICY sessions_own_read ON sessions FOR SELECT TO knowlab_api
  USING (user_id = (SELECT app.my_user()) OR (user_id IS NULL AND learner_id = (SELECT app.my_learner())));
CREATE POLICY sessions_own_change ON sessions FOR UPDATE TO knowlab_api
  USING (revoked_at IS NULL AND (user_id = (SELECT app.my_user()) OR (user_id IS NULL AND learner_id = (SELECT app.my_learner()))))
  WITH CHECK (user_id = (SELECT app.my_user()) OR (user_id IS NULL AND learner_id = (SELECT app.my_learner())));

-- Accepted work is closed, and an attempt belongs to the project version of its hand-in
DROP POLICY submissions_own_change ON submissions;
CREATE POLICY submissions_own_change ON submissions FOR UPDATE TO knowlab_api
  USING (learner_id = (SELECT app.my_learner()) AND status <> 'meets')
  WITH CHECK (learner_id = (SELECT app.my_learner()) AND status IN ('scanning', 'submitted'));
DROP POLICY attempts_own ON submission_attempts;
CREATE POLICY attempts_own ON submission_attempts FOR ALL TO knowlab_api
  USING (EXISTS (SELECT 1 FROM submissions s WHERE s.id = submission_id AND s.learner_id = (SELECT app.my_learner())))
  -- the file must be their own too: a link between tables does not check whose it is
  WITH CHECK (voided_at IS NULL
    AND EXISTS (SELECT 1 FROM submissions s WHERE s.id = submission_id AND s.learner_id = (SELECT app.my_learner())
      AND s.status <> 'meets' AND s.capstone_version = submission_attempts.capstone_version)
    AND (file_id IS NULL OR EXISTS (SELECT 1 FROM files f WHERE f.id = file_id AND f.owner_learner_id = (SELECT app.my_learner()))));

-- A certificate is withdrawn in one's own name, and not given back
DROP POLICY certificates_admin_withdraw ON certificates;
CREATE POLICY certificates_admin_withdraw ON certificates FOR UPDATE TO knowlab_api
  USING ((SELECT app.has_role('admin')))
  WITH CHECK ((SELECT app.has_role('admin')) AND revoked_at IS NOT NULL AND revoked_by = (SELECT app.my_user()));
