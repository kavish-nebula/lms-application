# Implementation Plan: Backend learning

**Branch**: `005-backend-learning`, made from `data_base_design` and the newest lessons (`email-code-sign-in`) | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

With the new sign-in on (`BACKEND_URL` set), lessons, first answers, goals and progress come from PostgreSQL through the backend. Without it, the web app works on files as before.

```mermaid
flowchart LR
  page["Pages"] --> web["Web app"]
  web -->|"lessons, answers,<br/>progress, reviews"| api["Backend"]
  web -->|"goal and hand-ins"| mix["Adds the hand-ins<br/>to the backend's answer"]
  mix --> api
  mix --> files[("Files: hand-ins,<br/>certificates, Studio")]
  api --> rules["Learning rules<br/>packages/shared"]
  web2["Web app without<br/>the new sign-in"] --> rules
  api --> db[("PostgreSQL")]
```

## Decisions

| Decision | Why |
|---|---|
| The rules move to `packages/shared/src/learning`, and are handed their storage. The web app gives them files, the backend gives them the database | One copy of the rules while both ways in exist, so they cannot drift apart. Feature 012 removes the files |
| One transaction for each request | Progress and its event are saved together, or not at all (005-R07) |
| A lock for each learner while saving, not for each row | On the first visit there is no row to lock yet |
| The Studio stays on files. What it publishes reaches learners with `npm run db:import` | Decided by the project owner on 2027-01-01. The Studio moves in feature 006 |
| Hand-ins, their review and certificates stay on files | They belong to feature 006. The web app adds them to what the backend says about the goal project |
| Progress in files is copied once, for learners the database knows | Decided by the project owner on 2027-01-01. Until then FR-108 said that learners are not brought across |
| Option numbers are made from a key that comes from `CODE_SECRET` | No new setting. The copy translates the one saved option number |

## What is kept where

| Today's record | Table |
|---|---|
| First answers, settings, chosen field | `learner_profiles`. No hours means: nothing answered yet |
| Goal project and its modules | `learning_paths` (one active), `path_modules` |
| A module: version, stage, finished | `module_progress`; what is only read with it is in `state` |
| Quiz and pre-check tries | `quiz_attempts`. A restart raises `cycle`; older tries stay as history |
| Reviews | `review_progress`, three rows when a module is finished |
| Events | `learning_events` |

## Parts

| Part | Done when |
|---|---|
| 1. Rules in one place | Every recorded test of the web app still passes |
| 2. Content and learners from the database | Tests on a temporary database: what is saved comes back the same; two saves at once both count |
| 3. Addresses in the backend | The recorded learner tests pass against the backend, apart from the planned differences |
| 4. `npm run db:copy-progress` | Running it twice changes nothing; learners who already have progress are left alone |
| 5. The web app uses the backend | The journeys in a real browser pass with both sign-ins |

## Known limits until feature 006

- The Studio's Insights page counts only what is in files. New learner events are saved in the database, and are not lost.
- Live AI answers from Orbi work only without the new sign-in until feature 009. The checked answers work in both.
