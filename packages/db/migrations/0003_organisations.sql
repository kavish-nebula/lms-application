-- 0003 Organisations: organisations, who belongs to them, invitations and the second step for staff.
-- The design is in specs/001-platform-baseline/schema.sql and specs/003-database/rls-policy.md (part 2).

CREATE TABLE organisations (
  id         uuid PRIMARY KEY,
  name       text NOT NULL CHECK (length(name) BETWEEN 2 AND 120),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{1,47}$'),
  status     text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_by uuid REFERENCES users (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE second_steps (
  user_id              uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  secret_encrypted     text NOT NULL,
  recovery_code_hashes text[] NOT NULL DEFAULT '{}',
  created_at           timestamptz NOT NULL DEFAULT now(),
  confirmed_at         timestamptz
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

-- Who may see and change each row

-- The organisation the person manages, while it is active. Null: none.
CREATE FUNCTION app.managed_organisation() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT m.organisation_id FROM public.memberships m JOIN public.organisations o ON o.id = m.organisation_id
  WHERE m.user_id = (SELECT app.my_user()) AND m.role = 'manager' AND o.status = 'active'
$$;

CREATE FUNCTION app.my_organisation() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS
$$ SELECT organisation_id FROM public.memberships WHERE user_id = (SELECT app.my_user()) $$;

CREATE FUNCTION app.member_users() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS
$$ SELECT user_id FROM public.memberships WHERE organisation_id = (SELECT app.managed_organisation()) $$;

-- Learners a manager may follow. For an admin: every learner in any organisation.
CREATE FUNCTION app.followed_learners() RETURNS SETOF uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT l.id FROM public.learners l JOIN public.memberships m ON m.user_id = l.user_id
  WHERE m.organisation_id = (SELECT app.managed_organisation()) OR (SELECT app.has_role('admin'))
$$;

GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA app TO knowlab_api, knowlab_auth, knowlab_worker;

ALTER TABLE organisations ENABLE ROW LEVEL SECURITY;
ALTER TABLE memberships   ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations   ENABLE ROW LEVEL SECURITY;
ALTER TABLE second_steps  ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_manager_read    ON users    FOR SELECT TO knowlab_api USING (id IN (SELECT app.member_users()));
CREATE POLICY learners_manager_read ON learners FOR SELECT TO knowlab_api USING (id IN (SELECT app.followed_learners()));

GRANT SELECT, INSERT, UPDATE ON organisations TO knowlab_api;
CREATE POLICY organisations_member_read ON organisations FOR SELECT TO knowlab_api USING (id = (SELECT app.my_organisation()));
CREATE POLICY organisations_admin ON organisations FOR ALL TO knowlab_api USING ((SELECT app.has_role('admin')));

GRANT SELECT, INSERT, UPDATE, DELETE ON memberships TO knowlab_api;
CREATE POLICY memberships_own_read ON memberships FOR SELECT TO knowlab_api USING (user_id = (SELECT app.my_user()));
CREATE POLICY memberships_leave    ON memberships FOR DELETE TO knowlab_api USING (user_id = (SELECT app.my_user()));
CREATE POLICY memberships_manager_read ON memberships FOR SELECT TO knowlab_api
  USING (organisation_id = (SELECT app.managed_organisation()));
CREATE POLICY memberships_manager_remove ON memberships FOR DELETE TO knowlab_api
  USING (organisation_id = (SELECT app.managed_organisation()) AND role = 'learner');
CREATE POLICY memberships_admin ON memberships FOR ALL TO knowlab_api USING ((SELECT app.has_role('admin')));

GRANT SELECT, INSERT, UPDATE ON invitations TO knowlab_api;
CREATE POLICY invitations_manager_read ON invitations FOR SELECT TO knowlab_api
  USING (organisation_id = (SELECT app.managed_organisation()));
CREATE POLICY invitations_manager_send ON invitations FOR INSERT TO knowlab_api
  WITH CHECK (organisation_id = (SELECT app.managed_organisation()) AND role = 'learner' AND invited_by = (SELECT app.my_user()));
CREATE POLICY invitations_manager_change ON invitations FOR UPDATE TO knowlab_api
  USING (organisation_id = (SELECT app.managed_organisation()) AND role = 'learner');
CREATE POLICY invitations_admin ON invitations FOR ALL TO knowlab_api USING ((SELECT app.has_role('admin')));

-- Accepting an invitation and the second step belong to sign-in
GRANT SELECT ON organisations TO knowlab_auth;
GRANT SELECT, INSERT ON memberships TO knowlab_auth;
GRANT SELECT, UPDATE ON invitations TO knowlab_auth;
GRANT SELECT, INSERT, UPDATE, DELETE ON second_steps TO knowlab_auth;
CREATE POLICY auth_read ON organisations FOR SELECT TO knowlab_auth USING (true);
CREATE POLICY auth_all  ON memberships   FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_all  ON invitations   FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_all  ON second_steps  FOR ALL TO knowlab_auth USING (true);

GRANT SELECT ON organisations TO knowlab_worker;
GRANT SELECT, INSERT, UPDATE, DELETE ON memberships, invitations TO knowlab_worker;
GRANT SELECT (user_id), DELETE ON second_steps TO knowlab_worker;
CREATE POLICY worker_read ON organisations FOR SELECT TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON memberships   FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON invitations   FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all  ON second_steps  FOR ALL TO knowlab_worker USING (true);
