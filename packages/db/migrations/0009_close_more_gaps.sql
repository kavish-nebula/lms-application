-- 0009 Close more gaps: found by a security review of 0004, 0006 and 0008 on 2026-12-31.
-- The design is in specs/003-database/rls-policy.md (part 8).

-- As in 0008, and: a version must be there, by someone who did not write the draft, before the draft is marked as published.
-- Links are only checked at the end of a transaction, so naming a version before adding it emptied the list of writers too early.
CREATE OR REPLACE FUNCTION app.protect_draft() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  me uuid := app.my_user();
  changed boolean := true;
  published boolean := false;
  proper boolean;
BEGIN
  IF current_user NOT IN ('knowlab_api', 'knowlab_worker') THEN RETURN NEW; END IF;

  IF TG_OP = 'UPDATE' THEN
    changed := NEW.draft IS DISTINCT FROM OLD.draft;
    published := NEW.live_version IS DISTINCT FROM OLD.live_version;
    IF changed AND NEW.revision <= OLD.revision THEN
      RAISE EXCEPTION 'A changed draft needs a new revision.' USING ERRCODE = 'insufficient_privilege';
    END IF;
    IF published THEN
      IF (NEW.live_version > coalesce(OLD.live_version, 0)) IS NOT TRUE THEN
        RAISE EXCEPTION 'The live version only goes up.' USING ERRCODE = 'insufficient_privilege';
      END IF;
      CASE TG_TABLE_NAME
        WHEN 'modules' THEN
          SELECT v.content = OLD.draft AND v.published_by IS DISTINCT FROM OLD.submitted_by AND NOT v.published_by = ANY (OLD.contributors) INTO proper
          FROM public.module_versions v WHERE v.module_id = OLD.id AND v.version = NEW.live_version;
        WHEN 'editions' THEN
          SELECT v.content = OLD.draft AND v.approved_by IS DISTINCT FROM OLD.submitted_by AND NOT v.approved_by = ANY (OLD.contributors) INTO proper
          FROM public.edition_versions v WHERE v.edition_id = OLD.id AND v.version = NEW.live_version;
        ELSE
          SELECT v.content = OLD.draft AND v.published_by IS DISTINCT FROM OLD.submitted_by AND NOT v.published_by = ANY (OLD.contributors) INTO proper
          FROM public.capstone_versions v WHERE v.capstone_id = OLD.id AND v.version = NEW.live_version;
      END CASE;
      IF changed OR NEW.status = 'in_review' OR proper IS NOT TRUE THEN
        RAISE EXCEPTION 'Only a version that a second person added from this draft can go live.' USING ERRCODE = 'insufficient_privilege';
      END IF;
    ELSIF NOT NEW.contributors @> OLD.contributors THEN
      RAISE EXCEPTION 'Nobody is taken off the list of writers before the draft is published.' USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;

  IF NEW.status = 'in_review' THEN
    IF TG_OP = 'INSERT' OR OLD.status <> 'in_review' THEN
      IF NEW.submitted_by IS DISTINCT FROM me OR me IS NULL THEN
        RAISE EXCEPTION 'A draft is sent for review in one''s own name.' USING ERRCODE = 'insufficient_privilege';
      END IF;
    ELSIF NEW.submitted_by IS DISTINCT FROM OLD.submitted_by OR NEW.submitted_revision IS DISTINCT FROM OLD.submitted_revision THEN
      RAISE EXCEPTION 'Who sent a draft for review, and which revision, does not change. Send it again instead.' USING ERRCODE = 'insufficient_privilege';
    END IF;
  END IF;

  IF changed AND me IS NOT NULL AND NOT me = ANY (NEW.contributors) THEN
    NEW.contributors := NEW.contributors || me;
  END IF;
  RETURN NEW;
END $$;

-- A reviewer approves media, and changes nothing else about it: the scan's result and the file belong to the worker
REVOKE UPDATE ON media_assets FROM knowlab_api;
GRANT UPDATE (status, approved_by, approved_at) ON media_assets TO knowlab_api;
DROP POLICY media_assets_approve ON media_assets;
CREATE POLICY media_assets_approve ON media_assets FOR UPDATE TO knowlab_api
  USING ((SELECT app.has_role('reviewer')) AND created_by IS DISTINCT FROM (SELECT app.my_user()))
  WITH CHECK ((SELECT app.has_role('reviewer')) AND created_by IS DISTINCT FROM (SELECT app.my_user())
    AND (status <> 'approved' OR approved_by = (SELECT app.my_user())));

-- Whose hand-in it is, and for which part, never changes. Two policies together allowed a reviewer to give theirs to someone else
REVOKE UPDATE ON submissions FROM knowlab_api;
GRANT UPDATE (status, capstone_version, learner_name, capstone_title, part_title, updated_at) ON submissions TO knowlab_api;
DROP POLICY submissions_reviewer_mark ON submissions;
CREATE POLICY submissions_reviewer_mark ON submissions FOR UPDATE TO knowlab_api
  USING ((SELECT app.has_role('reviewer')) AND learner_id IS DISTINCT FROM (SELECT app.my_learner()) AND status = 'submitted')
  WITH CHECK ((SELECT app.has_role('reviewer')) AND learner_id IS DISTINCT FROM (SELECT app.my_learner()) AND status IN ('meets', 'needs_changes'));

-- A hand-in gets the result of the decision on its latest attempt, and a reviewer changes nothing else about it.
-- Only the worker ends a scan. A trigger, because learners and reviewers use the same database user, and a policy cannot see the old row
CREATE FUNCTION app.protect_hand_in() RETURNS trigger
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE
  decided text;
BEGIN
  IF current_user <> 'knowlab_api' THEN RETURN NEW; END IF;

  IF OLD.learner_id = app.my_learner() THEN
    IF OLD.status = 'scanning' AND NEW.status <> 'scanning' THEN
      RAISE EXCEPTION 'Only the scan itself ends the scanning.' USING ERRCODE = 'insufficient_privilege';
    END IF;
    RETURN NEW;
  END IF;

  IF (NEW.capstone_version, NEW.learner_name, NEW.capstone_title, NEW.part_title)
    IS DISTINCT FROM (OLD.capstone_version, OLD.learner_name, OLD.capstone_title, OLD.part_title) THEN
    RAISE EXCEPTION 'A reviewer changes only the result of a hand-in.' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT r.status INTO decided
  FROM public.submission_attempts a LEFT JOIN public.submission_reviews r ON r.attempt_id = a.id
  WHERE a.submission_id = OLD.id AND a.voided_at IS NULL ORDER BY a.number DESC LIMIT 1;
  IF NEW.status IS DISTINCT FROM decided THEN
    RAISE EXCEPTION 'A hand-in gets the result of the decision on its latest attempt.' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER protect_hand_in BEFORE UPDATE ON submissions FOR EACH ROW EXECUTE FUNCTION app.protect_hand_in();

-- A file is decided on only after a clean scan
DROP POLICY reviews_second_person ON submission_reviews;
CREATE POLICY reviews_second_person ON submission_reviews FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('reviewer')) AND reviewer_id = (SELECT app.my_user()) AND EXISTS (
    SELECT 1 FROM submission_attempts a JOIN submissions s ON s.id = a.submission_id
    WHERE a.id = attempt_id AND a.voided_at IS NULL AND s.learner_id IS DISTINCT FROM (SELECT app.my_learner())
      AND (a.kind <> 'file' OR EXISTS (SELECT 1 FROM files f WHERE f.id = a.file_id AND f.scan_status = 'clean'))));

-- The topic and level learners see are the approved ones, like the title. The columns of modules hold the draft's
CREATE OR REPLACE VIEW published_modules WITH (security_barrier) AS
  SELECT m.id, v.title, coalesce(v.content -> 'labels' ->> 'topic', '') AS topic, coalesce(v.content -> 'labels' ->> 'level', '') AS level,
    v.minutes, m.status, m.live_version, v.shape, v.published_at
  FROM modules m JOIN module_versions v ON v.module_id = m.id AND v.version = m.live_version
  WHERE (SELECT app.signed_in());
