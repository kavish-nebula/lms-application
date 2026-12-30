-- 0001 Sign-in: the eight tables that signing in needs, and who may see each row.
-- The design is in specs/001-platform-baseline/schema.sql and specs/003-database/rls-policy.md.
-- Needs the database users knowlab_owner, _api, _auth and _worker: `npm run db:setup` creates them.

CREATE TABLE users (
  id              uuid PRIMARY KEY,
  email           text CHECK (email = lower(email) AND length(email) BETWEEN 3 AND 254),
  google_id       text UNIQUE,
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

CREATE TABLE user_roles (
  user_id    uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role       text NOT NULL CHECK (role IN ('author', 'reviewer', 'admin')),
  granted_by uuid REFERENCES users (id),
  granted_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

CREATE TABLE request_limits (
  key          text NOT NULL,          -- for example  code-send:email:<hash>
  window_start timestamptz NOT NULL,
  count        integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  PRIMARY KEY (key, window_start)
);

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

-- ───────── Who may see and change which rows ─────────

REVOKE ALL ON SCHEMA public FROM PUBLIC;
CREATE SCHEMA app;
GRANT USAGE ON SCHEMA public, app TO knowlab_api, knowlab_auth, knowlab_worker;
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

-- The live session this transaction speaks for. No row: nobody.
-- SECURITY DEFINER: reads the tables as their owner, so policies can use it without looping.
CREATE FUNCTION app.live_session()
RETURNS TABLE (session_id uuid, user_id uuid, learner_id uuid, kind text, second_step boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT s.id, s.user_id, s.learner_id, s.kind, s.second_step_at IS NOT NULL
  FROM public.sessions s
  LEFT JOIN public.users u ON u.id = s.user_id
  LEFT JOIN public.learners l ON l.id = s.learner_id
  WHERE s.id = nullif(current_setting('app.session_id', true), '')::uuid
    AND s.revoked_at IS NULL AND s.expires_at > now()
    AND (s.user_id IS NULL OR u.status = 'active')
    AND (l.demo_expires_at IS NULL OR l.demo_expires_at > now())
$$;

CREATE FUNCTION app.signed_in() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS
$$ SELECT EXISTS (SELECT 1 FROM app.live_session()) $$;

CREATE FUNCTION app.my_user() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS
$$ SELECT user_id FROM app.live_session() $$;

CREATE FUNCTION app.my_learner() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce(s.learner_id, l.id)
  FROM app.live_session() s LEFT JOIN public.learners l ON l.user_id = s.user_id
$$;

-- A role counts only in a staff session whose second step is done. Admin includes every role.
CREATE FUNCTION app.has_role(VARIADIC wanted text[]) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT EXISTS (
    SELECT 1 FROM app.live_session() s JOIN public.user_roles r ON r.user_id = s.user_id
    WHERE s.kind = 'staff' AND s.second_step AND (r.role = 'admin' OR r.role = ANY (wanted)))
$$;

GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA app TO knowlab_api, knowlab_auth, knowlab_worker;

ALTER TABLE users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE login_codes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_roles     ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE learners       ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log      ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_log      ENABLE ROW LEVEL SECURITY;

GRANT SELECT, UPDATE (name, email_prefs, status) ON users TO knowlab_api;
CREATE POLICY users_own_read     ON users FOR SELECT TO knowlab_api USING (id = (SELECT app.my_user()));
CREATE POLICY users_admin_read   ON users FOR SELECT TO knowlab_api USING ((SELECT app.has_role('admin')));
CREATE POLICY users_staff_read   ON users FOR SELECT TO knowlab_api
  USING ((SELECT app.has_role('author', 'reviewer')) AND id IN (SELECT user_id FROM user_roles));
CREATE POLICY users_own_change   ON users FOR UPDATE TO knowlab_api
  USING (id = (SELECT app.my_user())) WITH CHECK (id = (SELECT app.my_user()) AND status = 'active');
CREATE POLICY users_admin_change ON users FOR UPDATE TO knowlab_api
  USING ((SELECT app.has_role('admin'))) WITH CHECK ((SELECT app.has_role('admin')));

GRANT SELECT, INSERT, DELETE ON user_roles TO knowlab_api;
CREATE POLICY user_roles_own_read   ON user_roles FOR SELECT TO knowlab_api USING (user_id = (SELECT app.my_user()));
CREATE POLICY user_roles_staff_read ON user_roles FOR SELECT TO knowlab_api USING ((SELECT app.has_role('author', 'reviewer')));
CREATE POLICY user_roles_admin_give ON user_roles FOR INSERT TO knowlab_api
  WITH CHECK ((SELECT app.has_role('admin')) AND granted_by = (SELECT app.my_user()));
CREATE POLICY user_roles_admin_remove ON user_roles FOR DELETE TO knowlab_api USING ((SELECT app.has_role('admin')));

GRANT SELECT ON learners TO knowlab_api;
CREATE POLICY learners_own_read   ON learners FOR SELECT TO knowlab_api USING (id = (SELECT app.my_learner()));
CREATE POLICY learners_admin_read ON learners FOR SELECT TO knowlab_api USING ((SELECT app.has_role('admin')));

GRANT SELECT, UPDATE (last_seen_at, revoked_at) ON sessions TO knowlab_api;
CREATE POLICY sessions_own ON sessions FOR ALL TO knowlab_api
  USING (user_id = (SELECT app.my_user()) OR (user_id IS NULL AND learner_id = (SELECT app.my_learner())));

GRANT SELECT, INSERT, UPDATE ON request_limits TO knowlab_api;   -- counters only, nothing personal
CREATE POLICY request_limits_count ON request_limits FOR ALL TO knowlab_api USING (true);

GRANT SELECT, INSERT ON audit_log TO knowlab_api;                -- never changed or deleted by a request
CREATE POLICY audit_log_admin_read ON audit_log FOR SELECT TO knowlab_api USING ((SELECT app.has_role('admin')));
CREATE POLICY audit_log_add ON audit_log FOR INSERT TO knowlab_api
  WITH CHECK (actor_id = (SELECT app.my_user()));

GRANT SELECT ON email_log TO knowlab_api;
CREATE POLICY email_log_admin_read ON email_log FOR SELECT TO knowlab_api USING ((SELECT app.has_role('admin')));

-- Sign-in happens before anyone is known, so this user sees all rows of a few tables
GRANT SELECT, INSERT, UPDATE ON users, login_codes, sessions, learners, request_limits, email_log TO knowlab_auth;
GRANT SELECT, INSERT ON user_roles TO knowlab_auth;
GRANT INSERT ON audit_log TO knowlab_auth;
CREATE POLICY auth_all ON users          FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_all ON login_codes    FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_all ON sessions       FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_all ON learners       FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_all ON request_limits FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_all ON email_log      FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_all ON user_roles     FOR ALL TO knowlab_auth USING (true);
CREATE POLICY auth_add ON audit_log      FOR INSERT TO knowlab_auth WITH CHECK (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON users, user_roles, learners, sessions, request_limits, email_log, audit_log TO knowlab_worker;
GRANT SELECT (id, email, user_id, created_at, expires_at), DELETE ON login_codes TO knowlab_worker;
CREATE POLICY worker_all ON users          FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON user_roles     FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON learners       FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON sessions       FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON request_limits FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON email_log      FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON audit_log      FOR ALL TO knowlab_worker USING (true);
CREATE POLICY worker_all ON login_codes    FOR ALL TO knowlab_worker USING (true);
