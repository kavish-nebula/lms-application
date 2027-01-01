# Data modeling: Nebula KnowLab platform

**Status**: design, loaded into PostgreSQL 17.12 on 2026-12-30

What the platform keeps, how the records link, and the rules that protect them.

| Document | Answers |
|---|---|
| **data-modeling.md** (this one) | What do we store, and why like this? |
| [schema.md](./schema.md) | Which tables and columns exist? |
| [migration.md](./migration.md) | How are they created, changed and filled? |
| [rls-policy.md](./rls-policy.md) | Who may see or change each row? |

The whole model in one picture:

```mermaid
flowchart LR
  person["Person"] -->|"signs in with"| session["Session"]
  person -->|"may hold"| role["Staff role"]
  person -->|"may belong to"| org["Organisation"]
  person -->|"learns as"| learner["Learner"]
  learner -->|"follows"| path["Path"]
  path -->|"leads to"| project["Goal project"]
  path -->|"contains"| module["Module"]
  module -->|"has"| edition["Field versions"]
  learner -->|"makes"| progress["Progress"]
  progress -->|"in a published version of"| module
  learner -->|"hands in"| work["Hand-in"]
  work -->|"answers"| project
  work -->|"earns"| cert["Certificate"]
```

## 1. How we decide where data goes

| Kind of data | Where | Why |
|---|---|---|
| Anything searched, counted, linked or protected | Its own column | The database can enforce and index it |
| Module content and in-lesson state | JSON inside PostgreSQL | Always read whole; its shape changes often |
| Files (narration, slides, pictures, hand-ins) | Object storage | Keeps the database and its backups small |
| Published versions | Rows that are inserted once and never updated | A pass must always refer to the same content |

39 tables in six groups, in the order they are created: sign-in (8), organisations and staff security (4), content (10), learning (7), projects (5), reports and background work (5).

## 2. People and access

```mermaid
erDiagram
  users ||--o{ user_roles : holds
  users ||--o| second_steps : "confirms with"
  users ||--o{ sessions : opens
  users ||--o| memberships : "belongs through"
  organisations ||--o{ memberships : has
  organisations ||--o{ invitations : sends
  users ||--o{ invitations : "is invited by"
  users ||--o| learners : "learns as"
  learners ||--o{ sessions : "demo visits"

  users {
    uuid id PK
    text email UK
    text name
    text status "active, suspended, deleted"
    jsonb email_prefs
  }
  organisations {
    uuid id PK
    text name
    text slug UK
    text status
  }
  user_roles {
    uuid user_id PK
    text role PK "author, reviewer, admin"
    uuid granted_by FK
  }
  memberships {
    uuid organisation_id PK
    uuid user_id PK "one organisation per person"
    text role "learner, manager"
  }
  invitations {
    uuid id PK
    text email
    text kind "staff, organisation"
    text role
    text token_hash UK
    timestamptz expires_at
  }
  sessions {
    uuid id PK "named in the JWT"
    text kind "learner, staff, demo"
    uuid user_id FK
    uuid learner_id FK
    timestamptz expires_at
    timestamptz revoked_at
  }
  second_steps {
    uuid user_id PK
    text secret_encrypted
    text_array recovery_code_hashes
  }
```

Also in this group: `login_codes` (the scrambled sign-in codes, removed after a day) and `request_limits` (counters for codes sent, wrong codes, invitations and AI use).

**Rules**
- There are no passwords. A code is stored only as an HMAC made with the server secret, and the signed token (JWT) in the cookie is never stored. The token names a row in `sessions`; without a live row it opens nothing.
- Staff roles are rows in `user_roles`. Being a learner needs no row. `admin` includes every permission.
- A person belongs to at most one organisation (`memberships.user_id` is unique).
- An invitation is either for a staff role (no organisation) or for an organisation (learner or manager); the database refuses a mixture.
- Staff access needs a session of kind `staff`, which lasts 12 hours and starts when somebody with a role signs in. A person whose role was just granted stays an ordinary learner until they sign in again.
- `second_steps` and `second_step_at` are not used: the second sign-in step was dropped on 2027-01-01 (R-13). The database's own rule for roles (`app.live_session` and the check in rls-policy.md) still asks for `second_step`, so it opens no staff rows yet. Feature 006 MUST bring a migration that asks for a staff session instead, before the Studio reads from the database.
- A demo visitor is a `learners` row with no user and an expiry date, reached through a `demo` session.
- Deleting an account removes the person's roles, sessions, membership, learner, progress, hand-ins, files and certificates. The `users` row stays with status `deleted` and its email and name blanked, so approvals and reviews a staff member made still point somewhere. Learning events remain, holding only a learner number that no longer leads anywhere. Section 7 lists every place a name or email is removed from.

## 3. Learners

```mermaid
erDiagram
  learners ||--|| learner_profiles : has
  learners ||--o{ learning_paths : follows
  learning_paths ||--o{ path_modules : contains
  learners ||--o{ module_progress : makes
  module_progress ||--o{ quiz_attempts : records
  learners ||--o{ review_progress : "is due"
  users ||--o{ preview_progress : "previews as staff"
  module_versions ||--o{ module_progress : "is studied in"
  capstone_versions ||--o{ learning_paths : "is the goal of"
  modules ||--o{ path_modules : "appears in"

  learners {
    uuid id PK
    uuid user_id UK "empty for a demo visitor"
    timestamptz demo_expires_at
  }
  learner_profiles {
    uuid learner_id PK
    text display_name
    text field
    text role
    text goal_text
    jsonb topics
    smallint hours_per_week
    smallint weeks
    jsonb needs
    jsonb styles
    text chosen_sector
    jsonb preferences
    smallint onboarding_step "7 or more is finished"
  }
  learning_paths {
    uuid id PK
    uuid learner_id FK
    text capstone_id FK
    int capstone_version FK
    boolean active "one active per learner"
  }
  path_modules {
    uuid path_id PK
    text module_id PK
    int position
    text milestone_key
    boolean prerequisite
  }
  module_progress {
    uuid id PK
    uuid learner_id FK
    text module_id FK
    int version FK
    text sector
    int cycle "raised on restart"
    boolean tested_out
    timestamptz completed_at
    jsonb state
  }
  quiz_attempts {
    uuid id PK
    uuid progress_id FK
    text kind "quiz, precheck"
    int cycle
    int variant
    int score
    int total
    boolean passed
  }
  review_progress {
    uuid learner_id PK
    text module_id PK
    smallint day PK "1, 3 or 7"
    timestamptz due_at
    timestamptz reminded_at
    timestamptz completed_at
  }
```

**Rules**
- One progress row for each learner and module. A module finished once counts in every path.
- Progress points at a module version that must exist.
- `module_progress.state` holds what is only ever read with the module: stages done, tries and hints for each item, the lessons the pre-check showed as known, the scenario choice and the learner's own-work text.
- The next quiz question set is chosen from the number of attempts in the current `cycle`. Restarting a module (by the learner, or because a new version was published) raises `cycle` and empties `state`; earlier attempts stay as history.
- The three review rows are created when a module is finished. A late review moves the later `due_at` values back.
- Staff previews are kept apart in `preview_progress` and never count as learning.

## 4. Content

```mermaid
erDiagram
  modules ||--o{ module_versions : publishes
  modules ||--o{ editions : "has field versions"
  editions ||--o{ edition_versions : approves
  capstones ||--o{ capstone_versions : publishes
  modules ||--o{ media_uses : uses
  media_assets ||--o{ media_uses : "is used in"
  users ||--o{ review_comments : writes
  users ||--o{ content_history : acts

  modules {
    text id PK "mod-..."
    text title
    text status "draft, in_review, published, archived"
    int live_version FK
    jsonb draft
    text_array ai_pending
    int revision "stops overwrites"
    uuid_array contributors
    uuid submitted_by FK
    int submitted_revision
  }
  module_versions {
    text module_id PK
    int version PK
    jsonb content "never updated"
    text shape
    uuid published_by FK
  }
  editions {
    text id PK "module-sector"
    text module_id FK
    text sector
    text status "draft, in_review, live, off"
    jsonb draft
    int live_version FK
    uuid_array contributors
  }
  edition_versions {
    text edition_id PK
    int version PK
    jsonb content
    int core_version
    text core_shape
    uuid approved_by FK
  }
  capstones {
    text id PK "cap-..."
    text status
    int live_version FK
    jsonb draft
    int revision
  }
  capstone_versions {
    text capstone_id PK
    int version PK
    jsonb content
    uuid published_by FK
  }
  review_comments {
    uuid id PK
    text entity_type "module, edition, capstone"
    text entity_id
    text section
    uuid author_id FK
    timestamptz resolved_at
  }
  content_history {
    bigint id PK
    text entity_type
    text entity_id
    uuid actor_id FK
    text action
  }
  media_assets {
    uuid id PK
    text kind
    text text_hash
    text storage_key UK
    text status "pending, ready, approved, failed"
    uuid approved_by FK
  }
```

**Rules**
- A published version row is inserted once, holds exactly the draft that was sent for review, and is never changed. `live_version` only goes up. No running service has permission to update or delete the three `*_versions` tables.
- `revision` rises on every save. A save or a publish that names an older revision is refused, so two editors cannot overwrite each other, and a reviewer publishes exactly what they read (`submitted_revision`).
- Every person who changes a draft is added to its `contributors`. Nobody in `contributors`, and not `submitted_by`, may publish or approve it, compared by user number. The database refuses it too ([rls-policy.md](./rls-policy.md)): it adds each writer to the list itself, and lets nobody be taken off it. The list is emptied when a version is published. So a reviewer who wants a change asks for it instead of making it.
- A field version is served only while its `core_shape` equals the live module version's `shape`.
- Content documents keep today's shapes (`ModuleDoc`, `EditionDoc`, `CapstoneDoc` in `lib/library/types.ts`) and are rebuilt by the existing cleaners on every read, so older rows are brought up to the current shape.
- `media_uses` says where a recording or picture is used. The same sentence in two modules shares one recording.
- Uploaded media may only be a listed type (never html, svg or scripts), and is checked by its first bytes and scanned. The person who uploaded or asked for it cannot approve it, and nothing can be approved before a clean scan. A recording made by a job keeps the person who asked for it as its creator. The course's existing media is marked `imported`.
- Media is approved by a person before learners get it (`media_assets.status = 'approved'`).

## 5. Project results

```mermaid
erDiagram
  learners ||--o{ submissions : "hands in"
  submissions ||--o{ submission_attempts : has
  submission_attempts ||--o| submission_reviews : receives
  submission_attempts ||--o| files : attaches
  submissions ||--o| certificates : earns
  users ||--o{ submission_reviews : gives
  capstone_versions ||--o{ submissions : "is answered by"

  submissions {
    uuid id PK
    uuid learner_id FK
    text capstone_id FK
    text part "milestone key or final"
    text status "scanning, submitted, meets, needs_changes, void"
  }
  submission_attempts {
    uuid id PK
    uuid submission_id FK
    int number
    text kind "text, link, file"
    uuid file_id FK
    int capstone_version
  }
  submission_reviews {
    uuid id PK
    uuid attempt_id UK
    uuid reviewer_id FK
    text status
    text feedback
    jsonb rubric
  }
  files {
    uuid id PK
    text purpose "hand_in, export"
    text storage_key UK
    bigint size "hand-ins 10 MB at most"
    text scan_status "pending, clean, infected, failed, not_needed"
  }
  certificates {
    text id PK "cert-... public number"
    uuid submission_id UK
    uuid learner_id FK
    text learner_name "as issued"
    timestamptz issued_at
    timestamptz revoked_at
  }
```

**Rules**
- One submission for each learner, goal project and part. Every attempt is kept and numbered.
- An attempt whose file fails its scan is kept but marked void. The submission's status then follows its latest attempt that still counts, or becomes `void` when there is none. While a new file is being scanned, an earlier waiting attempt stays in the queue.
- Accounts only: a demo visitor cannot hand in work.
- One review for each attempt: if two reviewers decide at once, the second is refused.
- "Needs changes" requires at least 10 characters of feedback (also enforced by the database).
- A hand-in cannot be downloaded unless `scan_status = 'clean'`. Data downloads are made by the platform and need no scan (`not_needed`).
- Accepting the final project and inserting the certificate happen in one transaction.
- A certificate keeps the wording of the day it was issued and can be revoked, never edited.

## 6. Activity, reports, background work

| Table | Holds | Notes |
|---|---|---|
| `learning_events` | One row for each learning action: learner number, verb, item, result, module, version, field, stage | 15 verbs. `audience` separates learners from demo visitors and staff, so Insights counts only learners. No link to `learners`, on purpose |
| `event_totals` | Monthly totals by module, version, field and verb | What remains after events older than 24 months are deleted |
| `report_cache` | The Insights result | Recomputed at most once an hour |
| `audit_log` | Staff sign-ins, role changes, invitations, publishing, project decisions, certificate changes | Readable by admins; kept 24 months |
| `jobs` | Each piece of background work, its progress, result or error | `dedupe_key` stops the same work being queued twice. pg-boss delivers the work from its own tables, in a separate `pgboss` schema that its library creates. They hold only the job's number and are not counted in the 39 |
| `notifications` | In-app notices | One row for each person and event |
| `email_log` | Every email sent, its status and any error | No message bodies; kept 90 days |

## 7. How long data is kept

| Data | Kept for | Removed by |
|---|---|---|
| Demo learners and everything they did, including their learning events | 7 days | Nightly clean-up |
| Invitations that were used, cancelled or ran out | 90 days | Nightly clean-up |
| In-app notices | 90 days | Nightly clean-up |
| Finished background jobs | 30 days | Nightly clean-up |
| Limit counters | 1 day | Nightly clean-up |
| Sign-in codes | 1 day | Nightly clean-up |
| Ended and expired sessions | 30 days | Nightly clean-up |
| Data downloads | 7 days | Nightly clean-up |
| Email log | 90 days | Nightly clean-up |
| Learning events | 24 months, then totals only | Monthly roll-up job |
| Audit log | 24 months | Nightly clean-up |
| Deleted account | Personal details and uploads gone within 30 days | Account deletion job |
| Database backups | Daily, with recovery to any moment in the last 7 days | pgBackRest |

These periods are defaults for the project owner to confirm.

**What deleting an account touches.** The `account.delete` job must handle each of these, and a test checks them all:

| Place | Action |
|---|---|
| `users.email`, `name`, `email_prefs` | Blanked, status `deleted` |
| `learners` and everything under it, private files | Deleted |
| `user_roles`, `second_steps`, `sessions`, `memberships`, `notifications`, `login_codes` | Deleted |
| `invitations` to that email | Deleted |
| `email_log.to_email` | Blanked |
| `jobs` made for or about the person | Payload and result emptied |
| `content_history.actor_name` | Replaced by "Former staff member" |
| `audit_log.note` | Never holds names or emails, by rule |
| `certificates.reviewed_by_name` on other people's certificates | Kept. A certificate stays as issued. This is the one exception, and the privacy notice says so |
