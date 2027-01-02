# Database schema

**Status**: built in migrations `0001` to `0009` | **Exact SQL**: [schema.sql](../001-platform-baseline/schema.sql)

Every table and column of the platform. Why it looks like this is in [data-modeling.md](./data-modeling.md), who may see each row is in [rls-policy.md](./rls-policy.md), and how it is created is in [migration.md](./migration.md).

The tables below were read from the test database, not typed by hand. If this file and `schema.sql` ever differ, `schema.sql` is right.

## Conventions

- Names are lower case with underscores. Tables are plural.
- New records use `uuid` version 7, made by the application. Course content keeps its text identifiers (`mod-…`, `cap-…`).
- Times are `timestamptz`, in UTC.
- Lists of allowed values are CHECK rules, so adding one is a small migration.
- `jsonb` holds documents that are always read whole.
- "Required" means the column cannot be empty.

## Overview

| Group | Migration | Tables |
|---|---|---|
| Sign-in | `0001` | [users](#users), [login_codes](#login_codes), [user_roles](#user_roles), [request_limits](#request_limits), [learners](#learners), [sessions](#sessions), [audit_log](#audit_log), [email_log](#email_log) |
| Organisations and staff security | `0003` | [organisations](#organisations), [memberships](#memberships), [invitations](#invitations), [second_steps](#second_steps) |
| Content | `0004` | [modules](#modules), [module_versions](#module_versions), [editions](#editions), [edition_versions](#edition_versions), [capstones](#capstones), [capstone_versions](#capstone_versions), [review_comments](#review_comments), [content_history](#content_history), [media_assets](#media_assets), [media_uses](#media_uses) |
| Learning | `0005` | [learner_profiles](#learner_profiles), [learning_paths](#learning_paths), [path_modules](#path_modules), [module_progress](#module_progress), [quiz_attempts](#quiz_attempts), [review_progress](#review_progress), [preview_progress](#preview_progress) |
| Projects | `0006` | [files](#files), [submissions](#submissions), [submission_attempts](#submission_attempts), [submission_reviews](#submission_reviews), [certificates](#certificates) |
| Reports and background work | `0007` | [learning_events](#learning_events), [event_totals](#event_totals), [report_cache](#report_cache), [jobs](#jobs), [notifications](#notifications) |

## Sign-in

### users

One person with an account.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `email` | text |  |  |  |
| `name` | text | Yes | `''` |  |
| `status` | text | Yes | `'active'` | One of `active`, `suspended`, `deleted` |
| `email_prefs` | jsonb | Yes | `'{}'` | Optional email kinds switched off |
| `created_at` | timestamptz | Yes | `now()` |  |
| `last_sign_in_at` | timestamptz |  |  |  |
| `deleted_at` | timestamptz |  |  |  |

- Check `users_email_check`: `(email = lower(email)) AND ((length(email) >= 3) AND (length(email) <= 254))`
- Check `users_email_unless_deleted`: `(status = 'deleted') OR (email IS NOT NULL)`
- Check `users_name_check`: `length(name) <= 40`
- Index `users_email_key`: unique, `(email)`

### login_codes

Emailed one-time codes, scrambled. Removed after a day.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `email` | text | Yes |  |  |
| `purpose` | text | Yes | `'sign_in'` | One of `sign_in`, `change_email` |
| `user_id` | uuid |  |  | → [users](#users), deleted with it. Set for change_email |
| `code_hash` | text | Yes |  | HMAC of the code with the server secret |
| `browser_hash` | text | Yes |  | The code only works in the browser that asked |
| `wrong_tries` | smallint | Yes | `0` |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `expires_at` | timestamptz | Yes |  |  |
| `used_at` | timestamptz |  |  |  |
| `cancelled_at` | timestamptz |  |  |  |

- Check `login_codes_email_check`: `email = lower(email)`
- Check `login_codes_wrong_tries_check`: `(wrong_tries >= 0) AND (wrong_tries <= 5)`
- Index `login_codes_email_idx`: `(email, created_at DESC)`
- Index `login_codes_expiry_idx`: `(expires_at)`

### user_roles

Staff roles. A learner needs no row.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `user_id` | uuid | Yes |  | **Key**. → [users](#users), deleted with it |
| `role` | text | Yes |  | **Key**. One of `author`, `reviewer`, `admin` |
| `granted_by` | uuid |  |  | → [users](#users) |
| `granted_at` | timestamptz | Yes | `now()` |  |

- Key: `role`, `user_id`

### request_limits

Counters that slow down repeated tries.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `key` | text | Yes |  | **Key**. For example  code-send:email:<hash> |
| `window_start` | timestamptz | Yes |  | **Key** |
| `count` | integer | Yes | `0` |  |

- Key: `key`, `window_start`
- Check `request_limits_count_check`: `count >= 0`

### learners

Someone who learns: an account, or a demo visitor.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `user_id` | uuid |  |  | → [users](#users), deleted with it. Unique. Empty for a demo visitor |
| `demo_expires_at` | timestamptz |  |  | Set only for a demo visitor |
| `created_at` | timestamptz | Yes | `now()` |  |

- Check `learners_account_or_demo`: `(user_id IS NULL) = (demo_expires_at IS NOT NULL)`
- Index `learners_demo_expiry_idx`: `(demo_expires_at) WHERE (demo_expires_at IS NOT NULL)`

### sessions

One signed-in device, or one demo visit.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key**. Named in the signed token (JWT); the token itself is never stored |
| `kind` | text | Yes |  | One of `learner`, `staff`, `demo` |
| `user_id` | uuid |  |  | → [users](#users), deleted with it |
| `learner_id` | uuid |  |  | → [learners](#learners), deleted with it |
| `second_step_at` | timestamptz |  |  | Not used since 2027-01-01. When the authenticator code was confirmed |
| `device` | text | Yes | `''` |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `last_seen_at` | timestamptz | Yes | `now()` |  |
| `expires_at` | timestamptz | Yes |  | Learner 30 days, staff 12 hours, demo 7 days |
| `revoked_at` | timestamptz |  |  |  |

- Check `sessions_demo_has_no_user`: `(kind <> 'demo') OR (user_id IS NULL)`
- Check `sessions_device_check`: `length(device) <= 200`
- Check `sessions_someone`: `(user_id IS NOT NULL) OR (learner_id IS NOT NULL)`
- Index `sessions_expiry_idx`: `(expires_at)`
- Index `sessions_learner_idx`: `(learner_id) WHERE (learner_id IS NOT NULL)`
- Index `sessions_user_idx`: `(user_id) WHERE (user_id IS NOT NULL)`

### audit_log

What staff did. Never changed.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | bigint | Yes | automatic number | **Key** |
| `at` | timestamptz | Yes | `now()` |  |
| `actor_id` | uuid |  |  | → [users](#users), emptied when it is deleted |
| `action` | text | Yes |  | Staff.sign_in, role.grant, invitation.send, module.publish, ... |
| `entity_type` | text | Yes |  |  |
| `entity_id` | text | Yes |  |  |
| `note` | text |  |  |  |

- Index `audit_log_at_idx`: `(at DESC)`
- Index `audit_log_entity_idx`: `(entity_type, entity_id)`

### email_log

Every email sent and its result, without its text.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `user_id` | uuid |  |  | → [users](#users), emptied when it is deleted |
| `to_email` | text | Yes |  |  |
| `kind` | text | Yes |  |  |
| `status` | text | Yes | `'queued'` | One of `queued`, `sent`, `failed`, `bounced` |
| `provider_id` | text |  |  |  |
| `attempts` | smallint | Yes | `0` |  |
| `error` | text |  |  |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `sent_at` | timestamptz |  |  |  |

- Index `email_log_created_idx`: `(created_at)`

## Organisations and staff security

### organisations

A company or institution.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `name` | text | Yes |  |  |
| `slug` | text | Yes |  | Unique |
| `status` | text | Yes | `'active'` | One of `active`, `suspended` |
| `created_by` | uuid |  |  | → [users](#users) |
| `created_at` | timestamptz | Yes | `now()` |  |
| `updated_at` | timestamptz | Yes | `now()` |  |

- Check `organisations_name_check`: `(length(name) >= 2) AND (length(name) <= 120)`
- Check `organisations_slug_check`: `slug ~ '^[a-z0-9][a-z0-9-]{1,47}$'`

### memberships

Who belongs to which organisation, and who manages it.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `organisation_id` | uuid | Yes |  | **Key**. → [organisations](#organisations), deleted with it |
| `user_id` | uuid | Yes |  | **Key**. → [users](#users), deleted with it. Unique |
| `role` | text | Yes |  | One of `learner`, `manager` |
| `invited_by` | uuid |  |  | → [users](#users) |
| `joined_at` | timestamptz | Yes | `now()` |  |

- Key: `organisation_id`, `user_id`

### invitations

Offers of a staff role or a membership. Work once, for 7 days.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `email` | text | Yes |  |  |
| `kind` | text | Yes |  | One of `staff`, `organisation` |
| `organisation_id` | uuid |  |  | → [organisations](#organisations), deleted with it |
| `role` | text | Yes |  |  |
| `token_hash` | text | Yes |  | Unique |
| `invited_by` | uuid | Yes |  | → [users](#users) |
| `created_at` | timestamptz | Yes | `now()` |  |
| `expires_at` | timestamptz | Yes |  | Created_at + 7 days |
| `accepted_at` | timestamptz |  |  |  |
| `accepted_by` | uuid |  |  | → [users](#users) |
| `revoked_at` | timestamptz |  |  |  |

- Check `invitations_email_check`: `email = lower(email)`
- Check `invitations_kind_matches_role`: `((kind = 'staff') AND (organisation_id IS NULL) AND (role = ANY (ARRAY['author', 'reviewer', 'admin']))) OR ((kind = 'organisation') AND (organisation_id IS NOT NULL) AND (role = ANY (ARRAY['learner', 'manager'])))`
- Index `invitations_email_idx`: `(email)`
- Index `invitations_org_idx`: `(organisation_id) WHERE (organisation_id IS NOT NULL)`

### second_steps

Not used: the second sign-in step was dropped on 2027-01-01. Made for the authenticator secret of a staff member, encrypted.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `user_id` | uuid | Yes |  | **Key**. → [users](#users), deleted with it |
| `secret_encrypted` | text | Yes |  |  |
| `recovery_code_hashes` | text[] | Yes | `'{}'` |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `confirmed_at` | timestamptz |  |  |  |

## Content

### modules

A module and the draft being edited.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | text | Yes |  | **Key** |
| `title` | text | Yes | `''` |  |
| `topic` | text | Yes | `''` |  |
| `level` | text | Yes | `''` |  |
| `minutes` | integer | Yes | `0` |  |
| `status` | text | Yes | `'draft'` | One of `draft`, `in_review`, `published`, `archived` |
| `live_version` | integer |  |  | FK added after module_versions |
| `draft` | jsonb | Yes |  | The module document being edited |
| `ai_pending` | text[] | Yes | `'{}'` | Sections drafted by AI and not yet checked |
| `revision` | integer | Yes | `1` | Raised on every save; stops overwrites |
| `submitted_by` | uuid |  |  | → [users](#users) |
| `submitted_at` | timestamptz |  |  |  |
| `submitted_note` | text |  |  |  |
| `contributors` | uuid[] | Yes | `'{}'` | Everyone who changed this draft; none of them may publish it |
| `submitted_revision` | integer |  |  | The revision the reviewer is reading |
| `created_by` | uuid |  |  | → [users](#users) |
| `created_at` | timestamptz | Yes | `now()` |  |
| `updated_at` | timestamptz | Yes | `now()` |  |
| `published_at` | timestamptz |  |  |  |
| `archived_at` | timestamptz |  |  |  |

- Check `modules_id_check`: `id ~ '^[a-z0-9][a-z0-9-]{1,47}$'`
- Check `modules_minutes_check`: `minutes >= 0`
- Check `modules_published_has_version`: `status <> 'published' OR live_version IS NOT NULL`
- `id, live_version` → [module_versions](#module_versions) (`module_id, version`), checked at the end of the transaction
- Index `modules_status_idx`: `(status)`

### module_versions

Published modules. Never changed.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `module_id` | text | Yes |  | **Key**. → [modules](#modules) |
| `version` | integer | Yes |  | **Key** |
| `content` | jsonb | Yes |  | Frozen copy; never updated |
| `shape` | text | Yes |  | Fingerprint that field versions must match |
| `title` | text | Yes |  |  |
| `minutes` | integer | Yes | `0` |  |
| `published_by` | uuid |  |  | → [users](#users) |
| `published_at` | timestamptz | Yes | `now()` |  |

- Key: `module_id`, `version`
- Check `module_versions_version_check`: `version >= 1`

### editions

A field version of a module, for example healthcare.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | text | Yes |  | **Key**. <module id>-<sector> |
| `module_id` | text | Yes |  | → [modules](#modules), deleted with it |
| `sector` | text | Yes |  | One of `health`, `finance`, `it`, `mfg`, `mkt`, `edu`, `pub` |
| `status` | text | Yes | `'draft'` | One of `draft`, `in_review`, `live`, `off` |
| `draft` | jsonb | Yes |  |  |
| `ai_pending` | text[] | Yes | `'{}'` |  |
| `live_version` | integer |  |  |  |
| `revision` | integer | Yes | `1` |  |
| `contributors` | uuid[] | Yes | `'{}'` | Everyone who changed this draft; none of them may approve it |
| `submitted_by` | uuid |  |  | → [users](#users) |
| `submitted_at` | timestamptz |  |  |  |
| `submitted_revision` | integer |  |  |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `updated_at` | timestamptz | Yes | `now()` |  |

- Check `editions_live_has_version`: `status <> 'live' OR live_version IS NOT NULL`
- `id, live_version` → [edition_versions](#edition_versions) (`edition_id, version`), checked at the end of the transaction
- Unique together: `module_id`, `sector`

### edition_versions

Approved field versions. Never changed.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `edition_id` | text | Yes |  | **Key**. → [editions](#editions). An edition with approved versions cannot be deleted |
| `version` | integer | Yes |  | **Key** |
| `content` | jsonb | Yes |  |  |
| `core_version` | integer | Yes |  | The module version it was approved against |
| `core_shape` | text | Yes |  | Served only while this equals the live module's shape |
| `approved_by` | uuid |  |  | → [users](#users) |
| `approved_at` | timestamptz | Yes | `now()` |  |

- Key: `edition_id`, `version`
- Check `edition_versions_version_check`: `version >= 1`

### capstones

A goal project and the draft being edited.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | text | Yes |  | **Key** |
| `title` | text | Yes | `''` |  |
| `status` | text | Yes | `'draft'` | One of `draft`, `in_review`, `published`, `archived` |
| `live_version` | integer |  |  |  |
| `draft` | jsonb | Yes |  |  |
| `revision` | integer | Yes | `1` |  |
| `contributors` | uuid[] | Yes | `'{}'` |  |
| `submitted_by` | uuid |  |  | → [users](#users) |
| `submitted_at` | timestamptz |  |  |  |
| `submitted_revision` | integer |  |  |  |
| `created_by` | uuid |  |  | → [users](#users) |
| `created_at` | timestamptz | Yes | `now()` |  |
| `updated_at` | timestamptz | Yes | `now()` |  |
| `published_at` | timestamptz |  |  |  |
| `archived_at` | timestamptz |  |  |  |

- Check `capstones_id_check`: `id ~ '^[a-z0-9][a-z0-9-]{1,47}$'`
- Check `capstones_published_has_version`: `status <> 'published' OR live_version IS NOT NULL`
- `id, live_version` → [capstone_versions](#capstone_versions) (`capstone_id, version`), checked at the end of the transaction

### capstone_versions

Published goal projects. Never changed.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `capstone_id` | text | Yes |  | **Key**. → [capstones](#capstones) |
| `version` | integer | Yes |  | **Key** |
| `content` | jsonb | Yes |  |  |
| `title` | text | Yes |  |  |
| `published_by` | uuid |  |  | → [users](#users) |
| `published_at` | timestamptz | Yes | `now()` |  |

- Key: `capstone_id`, `version`
- Check `capstone_versions_version_check`: `version >= 1`

### review_comments

Reviewers' comments on a draft.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `entity_type` | text | Yes |  | One of `module`, `edition`, `capstone` |
| `entity_id` | text | Yes |  |  |
| `section` | text | Yes |  |  |
| `author_id` | uuid | Yes |  | → [users](#users) |
| `body` | text | Yes |  |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `resolved_at` | timestamptz |  |  |  |
| `resolved_by` | uuid |  |  | → [users](#users) |

- Check `review_comments_body_check`: `(length(body) >= 1) AND (length(body) <= 2000)`
- Index `review_comments_entity_idx`: `(entity_type, entity_id)`

### content_history

What happened to each item, for the Studio.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | bigint | Yes | automatic number | **Key** |
| `entity_type` | text | Yes |  | One of `module`, `edition`, `capstone` |
| `entity_id` | text | Yes |  |  |
| `at` | timestamptz | Yes | `now()` |  |
| `actor_id` | uuid |  |  | → [users](#users), emptied when it is deleted |
| `actor_name` | text | Yes | `''` | As shown on the day |
| `action` | text | Yes |  | Created, saved, submitted, published, archived, ... |
| `note` | text |  |  |  |

- Index `content_history_entity_idx`: `(entity_type, entity_id, at DESC)`

### media_assets

Recordings, slides, pictures and video. The files are in storage.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `kind` | text | Yes |  | One of `narration`, `overview`, `slides`, `picture`, `video`, `captions`, `file` |
| `text_hash` | text |  |  | Narration: hash of voice and words, so nothing is recorded twice |
| `storage_key` | text | Yes |  | Unique. Path in the media bucket, named by content hash |
| `content_hash` | text | Yes |  |  |
| `bytes` | bigint | Yes |  |  |
| `mime` | text | Yes |  | One of `image/png`, `image/jpeg`, `image/webp`, `audio/mpeg`, `audio/mp4`, `video/mp4`, `text/vtt`, `text/csv`, `text/plain`, `text/markdown`, `application/json`, `text/html` |
| `status` | text | Yes | `'pending'` | One of `pending`, `ready`, `approved`, `failed` |
| `origin` | text | Yes |  | One of `upload`, `made`, `imported`. Imported: already in the course before the move |
| `scan_status` | text | Yes | `'pending'` | One of `pending`, `clean`, `infected`, `failed`, `not_needed` |
| `created_by` | uuid |  |  | → [users](#users) |
| `approved_by` | uuid |  |  | → [users](#users) |
| `created_at` | timestamptz | Yes | `now()` |  |
| `approved_at` | timestamptz |  |  |  |

- Check `media_assets_bytes_check`: `bytes >= 0`
- Check `media_html_only_for_slides`: `(mime <> 'text/html') OR (kind = 'slides')`
- Check `media_scanned`: `(status <> 'approved') OR (scan_status = 'clean') OR ((scan_status = 'not_needed') AND (origin <> 'upload'))`
- Check `media_second_person`: `(status <> 'approved') OR (origin = 'imported') OR ((created_by IS NOT NULL) AND (approved_by IS NOT NULL) AND (approved_at IS NOT NULL) AND (approved_by <> created_by))`

### media_uses

Where each recording or picture is used.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `asset_id` | uuid | Yes |  | **Key**. → [media_assets](#media_assets), deleted with it |
| `module_id` | text | Yes |  | **Key**. → [modules](#modules), deleted with it |
| `sector` | text | Yes | `'general'` | **Key** |
| `place` | text | Yes |  | **Key**. Where in the module, for example concept.<lesson>.<step> |

- Key: `asset_id`, `module_id`, `place`, `sector`
- Index `media_uses_module_idx`: `(module_id, sector)`

## Learning

### learner_profiles

The first answers and player settings.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `learner_id` | uuid | Yes |  | **Key**. → [learners](#learners), deleted with it |
| `display_name` | text | Yes | `''` |  |
| `field` | text | Yes | `''` |  |
| `field_other` | text | Yes | `''` |  |
| `role` | text | Yes | `''` |  |
| `role_other` | text | Yes | `''` |  |
| `goal_text` | text | Yes | `''` |  |
| `topics` | jsonb | Yes | `'[]'` | [{label, topic}] |
| `hours_per_week` | smallint |  |  |  |
| `weeks` | smallint |  |  |  |
| `needs` | jsonb | Yes | `'{}'` | The seven questions: {questionId: [optionId]} |
| `styles` | jsonb | Yes | `'{}'` | Old learning-style cards: {cardId: 1 \| 0 \| null} |
| `chosen_sector` | text |  |  | The field the learner switched to |
| `preferences` | jsonb | Yes | `'{}'` | Player settings |
| `onboarding_step` | smallint | Yes | `'-1'` | 7 or more means finished |
| `onboarding_flags` | jsonb | Yes | `'{}'` | Small UI markers |
| `updated_at` | timestamptz | Yes | `now()` |  |

- Check `learner_profiles_display_name_check`: `length(display_name) <= 40`
- Check `learner_profiles_goal_text_check`: `length(goal_text) <= 300`
- Check `learner_profiles_hours_per_week_check`: `(hours_per_week >= 1) AND (hours_per_week <= 40)`
- Check `learner_profiles_weeks_check`: `(weeks >= 4) AND (weeks <= 52)`

### learning_paths

The goal project a learner follows.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `learner_id` | uuid | Yes |  | → [learners](#learners), deleted with it |
| `capstone_id` | text | Yes |  |  |
| `capstone_version` | integer | Yes |  |  |
| `active` | boolean | Yes | `true` |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `ended_at` | timestamptz |  |  |  |

- `capstone_id, capstone_version` → [capstone_versions](#capstone_versions) (`capstone_id, version`)
- Index `learning_paths_learner_idx`: `(learner_id)`
- Index `learning_paths_one_active`: unique, `(learner_id) WHERE active`

### path_modules

The modules of a path, in order.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `path_id` | uuid | Yes |  | **Key**. → [learning_paths](#learning_paths), deleted with it |
| `module_id` | text | Yes |  | **Key**. → [modules](#modules) |
| `position` | integer | Yes |  |  |
| `milestone_key` | text |  |  | The milestone this module is needed for |
| `prerequisite` | boolean | Yes | `false` | Pulled in because another module needs it |

- Key: `module_id`, `path_id`
- Check `path_modules_position_check`: `"position" >= 0`
- Unique together: `path_id`, `"position"`

### module_progress

One learner's state in one module.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `learner_id` | uuid | Yes |  | → [learners](#learners), deleted with it |
| `module_id` | text | Yes |  |  |
| `version` | integer | Yes |  | The version being studied |
| `sector` | text |  |  | Field version in use, empty for general |
| `cycle` | integer | Yes | `1` | Raised when the module is restarted |
| `started_at` | timestamptz | Yes | `now()` |  |
| `updated_at` | timestamptz | Yes | `now()` |  |
| `last_stage` | text |  |  |  |
| `tested_out` | boolean | Yes | `false` | Passed the pre-check |
| `completed_at` | timestamptz |  |  |  |
| `completed_version` | integer |  |  |  |
| `restarted_from` | integer |  |  | Version the learner was moved from |
| `state` | jsonb | Yes | `'{}'` | Stages done, item tries, known lessons, own work |

- `module_id, version` → [module_versions](#module_versions) (`module_id, version`)
- Unique together: `learner_id`, `module_id`
- Index `module_progress_module_idx`: `(module_id)`

### quiz_attempts

Each quiz and pre-check result.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `progress_id` | uuid | Yes |  | → [module_progress](#module_progress), deleted with it |
| `version` | integer | Yes |  |  |
| `kind` | text | Yes |  | One of `quiz`, `precheck` |
| `cycle` | integer | Yes |  | Attempts in the current cycle choose the next question set |
| `variant` | integer | Yes |  |  |
| `score` | integer | Yes |  |  |
| `total` | integer | Yes |  |  |
| `passed` | boolean | Yes |  |  |
| `items` | jsonb | Yes |  | {questionKey: true \| false}; chosen options are not stored |
| `created_at` | timestamptz | Yes | `now()` |  |

- Check `quiz_attempts_check`: `score <= total`
- Check `quiz_attempts_score_check`: `score >= 0`
- Check `quiz_attempts_total_check`: `total > 0`
- Index `quiz_attempts_progress_idx`: `(progress_id, created_at)`

### review_progress

The reviews due 1, 3 and 7 days after a module.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `learner_id` | uuid | Yes |  | **Key**. → [learners](#learners), deleted with it |
| `module_id` | text | Yes |  | **Key**. → [modules](#modules) |
| `day` | smallint | Yes |  | **Key**. One of  |
| `due_at` | timestamptz | Yes |  |  |
| `reminded_at` | timestamptz |  |  |  |
| `completed_at` | timestamptz |  |  |  |

- Key: `day`, `learner_id`, `module_id`
- Index `review_progress_due_idx`: `(due_at) WHERE (completed_at IS NULL)`

### preview_progress

Staff trying a draft. Never counts as learning.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `user_id` | uuid | Yes |  | **Key**. → [users](#users), deleted with it |
| `module_id` | text | Yes |  | **Key**. → [modules](#modules), deleted with it |
| `sector` | text |  |  |  |
| `state` | jsonb | Yes | `'{}'` |  |
| `updated_at` | timestamptz | Yes | `now()` |  |

- Key: `module_id`, `user_id`

## Projects

### files

Hand-in files and data downloads. The files are in private storage.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `purpose` | text | Yes |  | One of `hand_in`, `export` |
| `owner_learner_id` | uuid |  |  | → [learners](#learners), deleted with it |
| `owner_user_id` | uuid |  |  | → [users](#users), deleted with it |
| `storage_key` | text | Yes |  | Unique. Path in the private bucket |
| `name` | text | Yes |  |  |
| `size` | bigint | Yes |  |  |
| `type` | text | Yes |  |  |
| `scan_status` | text | Yes | `'pending'` | One of `pending`, `clean`, `infected`, `failed`, `not_needed` |
| `scanned_at` | timestamptz |  |  |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `expires_at` | timestamptz |  |  | Data downloads are removed after 7 days |

- Check `files_hand_in_limit`: `(purpose <> 'hand_in') OR (size <= 10485760)`
- Check `files_has_owner`: `(owner_learner_id IS NOT NULL) OR (owner_user_id IS NOT NULL)`
- Check `files_name_check`: `length(name) <= 200`
- Check `files_scan_skipped_for_exports`: `(scan_status <> 'not_needed') OR (purpose = 'export')`
- Check `files_size_check`: `size >= 1`
- Index `files_learner_idx`: `(owner_learner_id)`
- Index `files_user_idx`: `(owner_user_id)`

### submissions

One hand-in for each learner, project and part.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `learner_id` | uuid | Yes |  | → [learners](#learners), deleted with it |
| `capstone_id` | text | Yes |  | → [capstones](#capstones) |
| `capstone_version` | integer | Yes |  | Version of the latest attempt |
| `part` | text | Yes |  | A milestone key, or 'final' |
| `status` | text | Yes | `'submitted'` | One of `scanning`, `submitted`, `meets`, `needs_changes`, `void` |
| `learner_name` | text | Yes |  | As shown to reviewers on the day |
| `capstone_title` | text | Yes |  |  |
| `part_title` | text | Yes |  |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `updated_at` | timestamptz | Yes | `now()` |  |

- `capstone_id, capstone_version` → [capstone_versions](#capstone_versions) (`capstone_id, version`)
- Unique together: `learner_id`, `capstone_id`, `part`
- Index `submissions_status_idx`: `(status, updated_at)`

### submission_attempts

Every try, kept and numbered.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `submission_id` | uuid | Yes |  | → [submissions](#submissions), deleted with it |
| `number` | integer | Yes |  |  |
| `kind` | text | Yes |  | One of `text`, `link`, `file` |
| `body` | text |  |  |  |
| `link` | text |  |  |  |
| `file_id` | uuid |  |  | → [files](#files), emptied when it is deleted |
| `note` | text | Yes | `''` |  |
| `capstone_version` | integer | Yes |  |  |
| `voided_at` | timestamptz |  |  | Set when the file failed its scan; the attempt is kept but does not count |
| `created_at` | timestamptz | Yes | `now()` |  |

- Check `attempts_one_kind`: `((kind = 'text') AND (body IS NOT NULL) AND (link IS NULL) AND (file_id IS NULL)) OR ((kind = 'link') AND (link IS NOT NULL) AND (body IS NULL) AND (file_id IS NULL)) OR ((kind = 'file') AND (body IS NULL) AND (link IS NULL))`
- Check `submission_attempts_body_check`: `(body IS NULL) OR ((length(body) >= 20) AND (length(body) <= 10000))`
- Check `submission_attempts_link_check`: `(link IS NULL) OR (link ~~ 'https://%')`
- Check `submission_attempts_note_check`: `length(note) <= 500`
- Check `submission_attempts_number_check`: `number >= 1`
- Unique together: `submission_id`, `number`
- Index `submission_attempts_file_idx`: `(file_id) WHERE (file_id IS NOT NULL)`

### submission_reviews

The decision on one attempt.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `attempt_id` | uuid | Yes |  | → [submission_attempts](#submission_attempts), deleted with it. Unique |
| `reviewer_id` | uuid | Yes |  | → [users](#users) |
| `status` | text | Yes |  | One of `meets`, `needs_changes` |
| `feedback` | text | Yes | `''` |  |
| `rubric` | jsonb | Yes | `'{}'` | {rowKey: true \| false} |
| `created_at` | timestamptz | Yes | `now()` |  |

- Check `reviews_changes_need_feedback`: `(status = 'meets') OR (length(feedback) >= 10)`

### certificates

Certificates, worded as on the day of issue.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | text | Yes |  | **Key**. The public number |
| `submission_id` | uuid | Yes |  | → [submissions](#submissions), deleted with it. Unique |
| `learner_id` | uuid | Yes |  | → [learners](#learners), deleted with it |
| `capstone_id` | text | Yes |  | → [capstones](#capstones) |
| `learner_name` | text | Yes |  | Wording kept as it was on the day |
| `project_title` | text | Yes |  |  |
| `modules` | jsonb | Yes |  | [{title, minutes}] |
| `skills` | jsonb | Yes |  | [text] |
| `reviewed_by_name` | text | Yes |  |  |
| `issued_at` | timestamptz | Yes | `now()` |  |
| `revoked_at` | timestamptz |  |  |  |
| `revoked_by` | uuid |  |  | → [users](#users) |
| `revoke_reason` | text |  |  |  |

- Check `certificates_id_check`: `id ~ '^cert-[a-f0-9]{20}$'`
- Unique together: `learner_id`, `capstone_id`

## Reports and background work

### learning_events

Every learning action, by learner number only.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | bigint | Yes | automatic number | **Key** |
| `at` | timestamptz | Yes | `now()` |  |
| `learner_id` | uuid | Yes |  | No foreign key on purpose: events outlive a deleted account, without a name |
| `audience` | text | Yes | `'learner'` | One of `learner`, `demo`, `staff` |
| `verb` | text | Yes |  | One of `launched`, `experienced`, `completed`, `answered`, `asked-hint`, `revealed`, `passed`, `failed`, `tested-out`, `restarted`, `enrolled`, `submitted`, `reviewed`, `earned`, `asked` |
| `object_type` | text | Yes |  |  |
| `object_id` | text | Yes |  |  |
| `module_id` | text |  |  |  |
| `version` | integer |  |  |  |
| `sector` | text |  |  |  |
| `stage` | text |  |  |  |
| `capstone_id` | text |  |  |  |
| `result` | jsonb |  |  | {success, score, max, tries} |

- Index `learning_events_at_idx`: `(at)`
- Index `learning_events_learner_idx`: `(learner_id, at)`
- Index `learning_events_module_idx`: `(module_id, at) WHERE (module_id IS NOT NULL)`

### event_totals

Monthly totals that stay after events are deleted.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `month` | date | Yes |  | **Key**. First day of the month |
| `module_id` | text | Yes | `''` | **Key** |
| `version` | integer | Yes | `0` | **Key** |
| `sector` | text | Yes | `''` | **Key** |
| `verb` | text | Yes |  | **Key** |
| `events` | integer | Yes |  |  |
| `learners` | integer | Yes |  |  |

- Key: `module_id`, `month`, `sector`, `verb`, `version`

### report_cache

The Insights result, kept for an hour.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `key` | text | Yes |  | **Key**. For example  insights:90d |
| `computed_at` | timestamptz | Yes | `now()` |  |
| `data` | jsonb | Yes |  |  |

### jobs

Background work, as people see it.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `kind` | text | Yes |  | Email.send, ai.draft-module, file.scan, ... |
| `payload` | jsonb | Yes | `'{}'` |  |
| `status` | text | Yes | `'queued'` | One of `queued`, `running`, `done`, `failed`, `cancelled` |
| `attempts` | smallint | Yes | `0` |  |
| `max_attempts` | smallint | Yes | `5` |  |
| `run_after` | timestamptz | Yes | `now()` |  |
| `progress` | jsonb |  |  | For example {done: 3, of: 10} |
| `result` | jsonb |  |  |  |
| `last_error` | text |  |  |  |
| `dedupe_key` | text |  |  | Unique. The same work is never queued twice; cleared when repeatable work ends (events.md) |
| `created_by` | uuid |  |  | → [users](#users), emptied when it is deleted |
| `created_at` | timestamptz | Yes | `now()` |  |
| `started_at` | timestamptz |  |  |  |
| `finished_at` | timestamptz |  |  |  |

- Index `jobs_creator_idx`: `(created_by, created_at DESC)`

### notifications

Notices inside the app.

| Column | Type | Required | Default | Notes |
|---|---|---|---|---|
| `id` | uuid | Yes |  | **Key** |
| `user_id` | uuid | Yes |  | → [users](#users), deleted with it |
| `kind` | text | Yes |  | Project.result, review.due, draft.ready, ... |
| `data` | jsonb | Yes | `'{}'` |  |
| `link` | text |  |  |  |
| `created_at` | timestamptz | Yes | `now()` |  |
| `read_at` | timestamptz |  |  |  |

- Index `notifications_user_idx`: `(user_id, created_at DESC)`

## Views

They show part of a row to people who may not see all of it. Their SQL is in [rls-policy.md](./rls-policy.md).

| View | Shows | Leaves out |
|---|---|---|
| `published_modules` | Modules with a published version | Drafts, reviewers' notes |
| `live_editions` | Field versions in use | Drafts |
| `published_capstones` | Published goal projects | Drafts |
| `member_progress` | When members started and finished modules | Answers, tries and written work |

pg-boss, which delivers background jobs, keeps its own tables in a separate `pgboss` schema. Its library creates them, so they are not listed here.
