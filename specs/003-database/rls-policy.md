# Row-level security policy

**Status**: built in migrations `0001` to `0009` | **Tables**: [schema.md](./schema.md) | **Order**: [migration.md](./migration.md)

Row-level security (RLS) makes PostgreSQL itself decide which rows a request may see or change. The backend still checks every permission (FR-070). RLS is the second lock: if a query forgets its filter, the database returns nothing instead of someone else's data.

## 1. How it works

```mermaid
flowchart LR
  req["Request with a JWT"] --> api["Backend checks<br/>the token and the role"]
  api --> tx["Opens a transaction and<br/>names the session"]
  tx --> fn["Database looks up the session:<br/>who, which roles, still live?"]
  fn --> pol{"Policy allows<br/>this row?"}
  pol -->|"yes"| row["Row"]
  pol -->|"no"| none["As if it did not exist"]
```

1. The backend starts each transaction with `SELECT set_config('app.session_id', $1, true)`. The value ends with the transaction, so a shared connection cannot leak it to the next person.
2. The backend gives **only the session number**. The database finds the person, their roles and their organisation itself. Code cannot claim to be someone else by passing a wrong user number.
3. An ended session, an expired one or a suspended person matches nothing, so every policy answers "no".

## 2. Database users

| User | Used by | Can do |
|---|---|---|
| `knowlab_owner` | Migrations, content import, `admin:create` | Owns the tables, so RLS does not apply to it. Never used by a running service |
| `knowlab_api` | Every normal request | Only what the policies below allow |
| `knowlab_auth` | The sign-in part of the backend only | Sign-in tables, before anyone is known. The only user that can read `login_codes` and `second_steps` |
| `knowlab_worker` | Background jobs | Rows of everyone, because jobs act for many people. Cannot read codes or secrets, or change published versions |

None of the running services may be a superuser or have `BYPASSRLS`: both skip every policy.

## 3. Who may do what

"Own" means the signed-in person's rows. "Members" means people in the organisation the person manages. Admin includes author and reviewer.

| Tables | Learner or demo | Manager | Author | Reviewer | Admin |
|---|---|---|---|---|---|
| `users` | Own: read, change name and email choices | Members: read | Staff: read | Staff: read | All: read, suspend |
| `user_roles` | Own: read | | Read | Read | Give and remove |
| `organisations`, `memberships` | Own: read; leave | Own organisation: read; remove learners | | | All |
| `invitations` | | Own organisation, learners only | | | All |
| `sessions` | Own: read, end | | | | |
| `learners` | Own: read | Members: read | | | All: read |
| `learner_profiles`, `quiz_attempts`, `review_progress` | Own | **Nothing** | | | |
| `learning_paths`, `path_modules` | Own | Members: read | | | All: read |
| `module_progress` | Own | Dates only, through `member_progress` | | | Dates only |
| `modules`, `editions`, `capstones` | Lists without drafts, through views | | Write | Review | Both |
| `module_versions`, `edition_versions`, `capstone_versions` | Read | Read | Read | Add, never for their own work | Add, never for their own work |
| `review_comments`, `content_history` | | | Read, add | Read, add | Read, add |
| `media_assets`, `media_uses` | Approved only | Approved only | Read, add | Read, approve | Both |
| `preview_progress` | | | Own | Own | Own |
| `files`, `submission_attempts`, `submission_reviews` | Own | **Nothing** | | Read; review others' work | Read; review others' work |
| `submissions`, `certificates` | Own: read; hand in | Members: read | | Mark others' work, issue | The same, and withdraw |
| `learning_events` | Add own | | Read | Read | Read |
| `event_totals`, `report_cache` | | | Read | Read | Read |
| `audit_log` | | | Add | Add | Read, add |
| `jobs`, `notifications` | Own | Own | Own | Own | Own |
| `email_log` | | | | | Read |
| `login_codes`, `second_steps` | Nothing, for everyone. Only `knowlab_auth` | | | | |

Three rules are worth more than the rest, and the database now holds them too:

- **Managers never see learning details** (FR-088). They have no policy on answers, quizzes, profiles or written work.
- **Nobody publishes their own work** (FR-069). A new version is refused when its publisher is among the draft's contributors or sent it for review. A trigger keeps that list: it adds whoever changes a draft, and refuses to take anyone off it or to change who sent it.
- **Nobody marks their own hand-in.**

## 4. What RLS does not do

- It works on **rows, not columns**. Where someone may see a row but not all of it, they get a view instead: `published_modules`, `live_editions`, `published_capstones` and `member_progress`.
- Published versions include **answer keys**, because the backend needs them for marking. Removing them before anything reaches the browser stays the backend's job.
- It does not replace the backend's checks, or protect against stolen database passwords.
- Links between tables are checked by the owner, so deleting a learner still removes everything under them.

## 5. Rules for the code

- Every request runs inside a transaction that names its session first. Without it, queries return nothing.
- Checks are written as `(SELECT app.my_user())`, with the brackets and `SELECT`. PostgreSQL then asks once for each query, not once for each row. In testing this took a manager's page from 2.6 seconds to under 10 milliseconds.
- A person may add a row they cannot read back, such as an audit entry. Do not use `RETURNING` there.
- Signing out ends the session, so it is the last statement of its transaction.
- A new table without its policy fails the automatic check.

## 6. How it was tested

The six parts were run in order on an empty database filled with made-up people and work, then tried as a stranger, learner, demo visitor, manager, author, reviewer, admin and each service.

| Check | Result |
|---|---|
| Access rules tried, allowed and refused | 87 of 87 as expected |
| The same tests with RLS switched off | 53 fail, so the tests do notice |
| Tables without RLS | 0 of 39 |
| A learner's own progress, with 10,000 learners | about 1 ms more for each query |
| A manager's page of 500 members | under 10 ms |

That was the trial of the design. The tests that stay are `access.test.ts` (sign-in) and `features.test.ts` (everything else) in `packages/db/test`. They run on every pull request. With RLS switched off, 109 of the 179 in `features.test.ts` fail, so they do notice.

## 7. The policies

The SQL is in the order of the migrations. Each part follows its tables. Every table has RLS switched on, and a table without a matching policy gives nothing.

### 7.1 Sign-in

```sql
-- part 1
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
-- To change in feature 006: the second step was dropped on 2027-01-01, so a staff session is enough (data-modeling.md).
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
```

### 7.2 Organisations

```sql
-- part 2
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
```

### 7.3 Content

```sql
-- part 3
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
```

### 7.4 Learning

```sql
-- part 4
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
```

### 7.5 Projects

```sql
-- part 5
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
```

### 7.6 Reports and background work

```sql
-- part 6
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
```

### Part 7: gaps closed

Tested on 2026-12-31 by trying to break each promise as the real database user. Where a policy here has the same name as one above, **this one counts**.

| What was possible | Now |
|---|---|
| A person who writes and reviews could clear their name from a draft and publish it alone | Refused |
| A reviewer could publish words that differ from the draft | Refused |
| Clearing `live_version` and deleting a field version removed its approved versions | Refused |
| An item could be `published` or `live` without a version | Refused |
| A learner could reopen accepted work, or add attempts to it | Refused |
| A certificate could be withdrawn in another name, or given back | Refused |
| A comment could be settled in another name | Refused |
| A signed-out device could be signed in again by its owner's other session | Refused |

```sql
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
```

### Part 8: more gaps closed

Found by a security review of the parts above. Again, **the later one counts**.

| What was possible | Now |
|---|---|
| A writer could name a version before it existed, which emptied the list of writers, and then publish it | Refused |
| A draft changed during review could be passed off as the one that was sent | Refused |
| A reviewer could mark a scan as clean, call an upload imported, or swap the file | Refused |
| A reviewer could give their own hand-in to someone else, accepted | Refused |
| A reviewer could change a decided hand-in, accept one without a decision, or change the names on it | Refused |
| A learner could end the scan of their own file, and a reviewer could accept a file that was not clean | Refused |
| Learners saw the topic and level of a module's draft | They see the approved ones |

```sql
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
```
