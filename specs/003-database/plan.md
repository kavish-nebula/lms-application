# Implementation Plan: Database

**Branch**: `003-database`, built on `data_base_design` | **Date**: 2026-12-31 | **Spec**: [spec.md](./spec.md)

**Status**: parts 1 and 2 are built and tested. Parts 3 and 4 are not started.

## Summary

Sign-in brought 8 tables. This feature adds the other 31, then moves the course content into them. Learners keep using today's storage until features 005 and 006 switch them over, so nothing they see changes here.

| Part | Work | Done when | State |
|---|---|---|---|
| 1. Tables | Five migrations with 31 tables, their links, limits and access rules, and their description in `packages/db/src/schema.ts` | The result equals `schema.sql`, and every access rule is tried as each kind of person | **Built** |
| 2. Course content | `npm run db:import` with a comparison report | Importing twice gives the same result, with no differences | **Built** |
| 3. Reading and saving | One repository for each group of tables, with revision checks | Two saves at once: one is refused, nothing is lost | Content for learners, and learners: with feature 005, where a second save waits and both count. Drafts and hand-ins: with feature 006 |
| 4. Speed | Made-up data for 10,000 learners | Main queries take under 50 ms | |

## Part 1: the 31 tables

| Migration | Tables | Used by feature |
|---|---|---|
| `0003_organisations` | `organisations`, `memberships`, `invitations`, `second_steps` | 007 |
| `0004_content` | `modules`, `module_versions`, `editions`, `edition_versions`, `capstones`, `capstone_versions`, `review_comments`, `content_history`, `media_assets`, `media_uses` | 005, 007 |
| `0005_learning` | `learner_profiles`, `learning_paths`, `path_modules`, `module_progress`, `quiz_attempts`, `review_progress`, `preview_progress` | 005, 006 |
| `0006_projects` | `files`, `submissions`, `submission_attempts`, `submission_reviews`, `certificates` | 006 |
| `0007_reports_and_jobs` | `learning_events`, `event_totals`, `report_cache`, `jobs`, `notifications` | 006 and later |
| `0008_close_gaps` | None: stricter rules, listed in [rls-policy.md](./rls-policy.md) part 7 | All |
| `0009_close_more_gaps` | None: stricter rules, part 8 of the same file | All |

**Decisions**
- The SQL is copied from the design by a script, not typed again. A test compares the two.
- The five files only add. Accounts and sessions that are there stay as they are, and a test checks it.
- One rule was added to the design while building: a learner can attach only their own file to a hand-in. A link between tables does not check whose file it is.
- The allowed values in the code are compared with those in the database, so they cannot drift apart.

## Part 2: the course content

`packages/db/src/course.ts` reads and checks the files, `import.ts` writes and compares. The rules are in [migration.md](./migration.md#6-moving-todays-course-content).

Tried on 2026-12-31 with the whole library, on a temporary database: 10 modules, 55 versions, 15 field versions and 2 goal projects, no differences, in about a second. The source files were the same before and after.

## Full test on 2026-12-31

`packages/db/test/tables.test.ts` fills all 39 tables and tries every column, required value, link, unique rule and limit. It takes the list from the database, so a new rule without a test fails. A second round tried to break the access rules, and found the gaps that `0008_close_gaps` closes.

## See the tables

They are in the database **`knowlab`**, not in `postgres`, which PostgreSQL makes for itself and which stays empty.

In pgAdmin: right-click **Databases**, choose **Refresh**, then open `knowlab` > Schemas > public > Tables. The list of migrations that have run is in Schemas > migrations > Tables > `done`.

## Checks

`npm run test:db` runs on a temporary PostgreSQL, never on the one you use, and on every pull request.
