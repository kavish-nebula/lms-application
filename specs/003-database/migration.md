# Database migrations

**Status**: all nine migrations are written. They give exactly the tables in [schema.sql](../001-platform-baseline/schema.sql). `npm run test:db` checks this. The import in section 6 is built too.

A migration is a small SQL file that takes the database from one version to the next. This document covers setting up an empty database, changing it safely later, and moving today's course content in.

## 1. The migrations, in order

| File | Creates | Built in |
|---|---|---|
| `0001_sign_in` | 8 tables: users, codes, roles, limits, learners, sessions, audit and email logs | [004](../004-backend-sign-in/plan.md), first |
| `0002_no_google` | Removes `users.google_id`, which only signing in with Google used | [004](../004-backend-sign-in/plan.md) |
| `0003_organisations` | 4 tables: organisations, memberships, invitations, second steps | 003 |
| `0004_content` | 10 tables: modules, field versions, goal projects, their versions, comments, history, media | 003 |
| `0005_learning` | 7 tables: profiles, paths, progress, quizzes, reviews, previews | 003 |
| `0006_projects` | 5 tables: files, hand-ins, attempts, decisions, certificates | 003 |
| `0007_reports_and_jobs` | 5 tables: events, totals, reports, jobs, notices | 003 |
| `0008_close_gaps` | No tables: stricter rules for publishing, hand-ins, certificates, comments and signed-out devices | 003 |
| `0009_close_more_gaps` | No tables: stricter rules for going live, approving media, scanning and marking hand-ins, and the approved topic and level in the module list | 003 |

```mermaid
flowchart LR
  m1["0001<br/>Sign-in"] --> m2["0002<br/>No Google"]
  m2 --> m3["0003<br/>Organisations"]
  m3 --> m4["0004<br/>Content"]
  m4 --> m5["0005<br/>Learning"]
  m5 --> m6["0006<br/>Projects"]
  m6 --> m7["0007<br/>Reports, jobs"]
  m7 --> m8["0008<br/>Close gaps"]
  m8 --> m9["0009<br/>Close more gaps"]
  m9 --> content["Import the<br/>course content"]
```

Each file holds its tables, its indexes **and** its access rules, from the matching part of [rls-policy.md](./rls-policy.md). So no table ever exists without its protection.

Two links make a circle: a module names its live version, and a version names its module. The tables are created first and the link is added after, checked at the end of each transaction.

## 2. Set up a new database

Done once on each computer or server, by the person who holds the PostgreSQL administrator password.

One command does it all:

```powershell
npm run db:setup
```

It asks for the administrator password in the terminal, without showing or saving it, and then:

1. makes the four database users, each with its own long random password
2. makes the empty database `knowlab`, owned by `knowlab_owner`
3. saves the settings in `.env.local`, which Git ignores
4. makes the tables

| Setting | User | Used by |
|---|---|---|
| `DATABASE_OWNER_URL` | `knowlab_owner` | Migrations and import only. A running service never keeps it |
| `DATABASE_URL` | `knowlab_api` | Every normal request |
| `DATABASE_AUTH_URL` | `knowlab_auth` | Sign-in |
| `DATABASE_WORKER_URL` | `knowlab_worker` | Background jobs |

Running it again changes nothing. If the four users exist but `.env.local` does not name them, it asks before giving them new passwords.

Later migrations: `npm run db:migrate`. Setting up the online server is part of feature 012.

## 3. How migrations run

- Files live in `packages/db/migrations/`, numbered, and are kept in Git.
- They are plain SQL, copied from `schema.sql` and `rls-policy.md`. The TypeScript description in `packages/db/src/schema.ts` is for queries.
- A table in the database lists what has run, so running again changes nothing.
- Each file runs in one transaction: it works completely or changes nothing.
- Only one migration runs at a time. A second one waits.
- A file that was changed after it ran is refused.
- `npm run test:db` compares the result with `schema.sql` and with the TypeScript description, and fails if any table has no row-level security. It runs on every pull request.

**Rules**
- Never edit a file that has already run anywhere but your own computer. Write a new one.
- Never change tables by hand online.
- Change `schema.sql` and the four documents first, then the code.

## 4. Changing the database safely later

Going back to the previous version of the app does not undo database changes. So every migration must also work with the version **before** it.

| Change | How |
|---|---|
| Add a table | Add it with its access rules in the same file |
| Add a column | Empty allowed, or with a default |
| Make a column required | Fill it first, then add the rule as `NOT VALID`, then `VALIDATE` it |
| Rename or change a type | Add the new column, write to both, copy the old rows, read from the new one, and remove the old one a release later |
| Remove a column or table | Stop using it, release, then remove it in the next release |
| Add an index on a large table | `CREATE INDEX CONCURRENTLY`, alone in its own file, because it cannot run in a transaction |
| Add an allowed value | Replace the CHECK rule |

Before each online migration: a fresh backup, a trial on a copy, and a `lock_timeout` of a few seconds, so a waiting migration cannot hold up everyone else.

## 5. If something goes wrong

| Situation | Do |
|---|---|
| A migration fails | Nothing was changed. Correct the file and run it again |
| It worked, but the new app version is bad | Go back to the previous version. The database stays: it works with both |
| It worked, but the change itself was wrong | Write a new migration that corrects it |
| Data was lost or damaged | Restore to the moment before it, into a separate copy, then compare ([research.md](../001-platform-baseline/research.md) R-29) |

There are no automatic "down" files. After real use they would delete people's data.

## 6. Moving today's course content

```powershell
npm run db:import -- <folder>
npm run db:import -- <folder> --check
```

The first brings the course in; the second only compares. The folder is `.data/library` for everything, or `deploy/content` for the smaller published set. It runs as `knowlab_owner`. It is the only thing that writes published versions without a second person, because people already approved this content.

1. Read and check every file. If one is damaged or missing, name it and stop, before the database is opened.
2. In one transaction, write modules and their versions, field versions, goal projects and history.
3. Still in that transaction, read everything back, compare it with the files, and print a report. One difference means nothing is kept.

| Moved | Count on 2026-12-31 |
|---|---|
| Modules | 10 |
| Published module versions | 55 |
| Field versions | 15 |
| Goal projects | 2 |

**Rules**
- **The original is stored, not the cleaned copy.** The cleaner that every read goes through drops what it does not know. When this was built, the cleaner on this branch was older than the newest modules and would have removed the words of their new pre-check questions. The cleaner is used only to compute the shape and titles, and to name such items in the report.
- Running it again changes nothing. New versions are added beside the old ones.
- It refuses to overwrite a published version, to go back to older content, and to undo what people changed on the platform.
- The files keep only the approved copy of a field version, without a number. The first is version 1, and a newer approved copy gets the next number.
- Files hold names, not accounts. So comments become history entries, and a module that waited for a review becomes a draft again.
- The source is never changed.

**Media files** (narration and slides) move with feature 008, when there is a store for them. A row now would point to a file that is not there. Until then the web app serves them as today.

**Not moved:** accounts, learners, hand-ins, certificates and events. They are test data, except what follows.

### Progress of people who are on the new platform already

Decided by the project owner on 2027-01-01 (005-R08). With the sign-in of feature 004, lessons and progress were still saved in files for a while. This brings them across, once:

```powershell
npm run db:copy-progress -- <data folder> --check
npm run db:copy-progress -- <data folder>
```

- Make a backup, and import the course first: progress in a version the database does not have is named and left out.
- It copies first answers, settings, goal project, progress, reviews and events, in one transaction, and compares them afterwards.
- It copies for learners whose number the database knows, and for an old account with the same email as one on the new platform that has no record of its own.
- A learner who has anything in the database already is left alone, so running it again changes nothing. The files are never changed.

## 7. Where each piece of today's data goes

Today's data is JSON files under `.data` (types in `lib/library/types.ts`, `lib/server/store.ts`, `lib/server/accounts.ts`).

| Today (file and field) | New home | Notes |
|---|---|---|
| `library/accounts/acc-*.json`: `email`, `name`, `createdAt` | `users.email`, `users.name`, `users.created_at` | Accounts are test data and are not moved |
| account `role` | `user_roles` | `learner` needs no row |
| account `salt`, `hash` | dropped | No passwords |
| account `session` counter, `nkl_session` cookie | `sessions` | A row for each device |
| account `learnerId` | `learners.user_id` | |
| `learners/<uuid>.json` `createdAt`, `updatedAt` | `learners.created_at`, `learner_profiles.updated_at` | |
| `profile.name` | `learner_profiles.display_name` | Demo visitors have no user row |
| `profile.field`, `fieldOther`, `role`, `roleOther`, `goalText` | same-named columns | |
| `profile.chips` | `learner_profiles.topics` | |
| `profile.hours`, `weeks` | `hours_per_week`, `weeks` | |
| `profile.needs` | `learner_profiles.needs` | The seven questions |
| `profile.styles` | `learner_profiles.styles` | Old learning-style cards: no longer asked, still respected |
| `profile.max` | `learner_profiles.onboarding_step` | |
| `profile.rhythmDone` (and `styleIdx`, `deckDone`, `tutSeen` in older records, dropped) | `learner_profiles.onboarding_flags` | |
| `profile.enrolled`, record `courses` | dropped | Always empty; leftovers of the old course catalogue |
| `prefs` | `learner_profiles.preferences` | |
| `sector` | `learner_profiles.chosen_sector` | |
| `previews`, `previewSector` | `preview_progress` | Keyed by user, not learner |
| `path.capstoneId`, `capstoneVersion`, `createdAt` | `learning_paths` | |
| `path.moduleIds`, `milestoneOf`, `prerequisites` | `path_modules.position`, `milestone_key`, `prerequisite` | |
| `modules[id].version`, `startedAt`, `updatedAt`, `lastStage`, `completedAt`, `completedVersion`, `restartedFrom` | same-named `module_progress` columns | |
| `modules[id].precheck` | `quiz_attempts` with `kind = 'precheck'`; a pass also sets `tested_out` | |
| `modules[id].progress` (`done`, `videos`, `workedRevealed`, `items`, `scenarioChoice`), `known`, `own` | `module_progress.state` | |
| `modules[id].progress.quiz[]` | `quiz_attempts` with `kind = 'quiz'` | `cycle` replaces "count since the last restart" |
| `reviews[id].done`, `lastAt` | `review_progress.completed_at` for each day | `due_at` and `reminded_at` are new |
| `submissions`, `certificates` (lists of ids on the learner) | dropped | Found by `learner_id` |
| `library/modules/mod-*.json`: `id`, `status`, `live`, `draft`, `aiPending`, `createdAt`, `updatedAt`, `publishedAt` | `modules` | `updatedAt` as a lock becomes `revision` |
| module `draft.title`, `labels.topic`, `labels.level`, `labels.minutes` | also copied to `modules.title`, `topic`, `level`, `minutes` | So lists do not load whole documents |
| module `comments[]` | `content_history` with action `commented` | `review_comments` needs an account, and the files only have a name |
| module `history[]` | `content_history` | Moved with the name as `actor_name`, no `actor_id` |
| `library/versions/<module>/<n>.json`: `version`, `publishedAt`, `publishedBy`, `doc` | `module_versions` | All files move; `shape` is computed on import |
| `library/editions/<module>-<sector>.json`: `id`, `moduleId`, `sector`, `status`, `doc`, `writtenBy`, timestamps | `editions` | `writtenBy` is a name, so it goes to `content_history` |
| edition `live.doc`, `live.core`, `live.shape`, `live.at`, `live.by` | `edition_versions` version 1 | Earlier approved copies were never kept |
| edition `history[]` | `content_history` | |
| `library/capstones/cap-*.json`: `id`, `status`, `draft`, timestamps | `capstones` | |
| capstone `live.version`, `live.doc`, `live.at`, `live.by` | `capstone_versions` | Only the latest exists; it keeps its number |
| capstone `history[]` | `content_history` | |
| `library/submissions/sub-*.json`: `learnerId`, `capstoneId`, `capstoneVersion`, `part`, `status`, `learnerName`, `capstoneTitle`, `partTitle` | `submissions`, same-named columns | Not moved (test data) |
| submission `attempts[]` | `submission_attempts`, file details in `files` | `scan_status` is new |
| submission `reviews[]` | `submission_reviews` | `by` becomes `reviewer_id`, tied to one attempt |
| `library/certificates/cert-*.json`: `learnerName`, `capstoneTitle`, `issuedAt`, `modules`, `skills`, `reviewedBy` | `certificates`: `learner_name`, `project_title`, `issued_at`, `modules`, `skills`, `reviewed_by_name` | Gains `learner_id`, `submission_id`, revocation |
| `library/events/yyyy-mm-dd.jsonl`: `timestamp`, `actor`, `verb`, `object`, `result`, `context.*` | `learning_events` | Not moved. `context.edition` becomes `sector`; `stage` and `capstone_id` are kept |
| `library/uploads/<submission>/` | private bucket, `files.storage_key` | |
| `library/secret` | a secret in the secret store | Signs codes and per-learner option numbers |
| `ai-cache/` | dropped | Never used |
| Sign-in tries, AI limits (in memory) | `request_limits` | |
| Published-version and merged-field-version caches (in memory) | stay in memory | Safe: versions never change |
| `public/media/**` (745 files, 172 MB), `public/slides/**` (89 files, 7 MB) | media bucket, with a `media_assets` row each and `media_uses` for where they are used | Addresses `/media/...` and `/slides/...` stay the same |
