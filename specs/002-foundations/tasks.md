---
description: "Task list for feature 002, Foundations"
---

# Tasks: Foundations

**Input**: Design documents from `specs/002-foundations/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), and the baseline's [openapi.yaml](../001-platform-baseline/contracts/openapi.yaml) and [target-changes.md](../001-platform-baseline/contracts/target-changes.md)

**Tests**: Included. The specification asks for them.

**Order of stories**: Story 3 comes before the move, so the tests can prove that the move changed nothing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can be done at the same time as its neighbours
- **[Story]**: the user story it serves

---

## Phase 1: Setup

- [x] T001 Create branch `002-foundations` and confirm that type checks, lint, the 43 existing tests and the build pass before any change
- [x] T002 Read the Next.js guides in `node_modules/next/dist/docs/` on workspaces, `transpilePackages`, output tracing and rewrites, and note anything that affects the plan in `specs/002-foundations/plan.md`
- [x] T003 Add Vitest at the repository root with `vitest.config.ts`, and a `test` command in `package.json` that also runs the six existing test files with Node's own test runner

## Phase 2: Foundational (needed by every story)

- [x] T004 Write a test starter in `tests/app.ts` (used by `tests/contract/setup.ts` and `e2e/setup.ts`) that starts the app on a free port with a temporary `LEARNER_STORE_DIR`, loads `deploy/content`, and stops it afterwards, or uses `CONTRACT_BASE_URL` when that is set
  - Use a production build with `STUDIO_SELF_REVIEW` unset, because a development server allows people to publish their own work
  - Start a small stand-in AI server and point `AI_PROVIDER=openai-compatible` and `AI_BASE_URL` at it, so the drafting operation can succeed
- [x] T005 Write helpers in `tests/contract/people.ts` that make a visitor, a demo visitor, a learner and two admins with generated test credentials

**Checkpoint**: one sample test runs against a temporary app.

---

## Phase 3: User Story 3 - Today's behaviour is written down as tests (P1)

**Goal**: all 48 operations covered: success, no identity, wrong role, and each error the contract lists that can be caused from outside.

**Independent Test**: `npm run test:contract` passes; changing one marking rule makes it fail.

- [x] T006 [P] [US3] Sign-in, sign-up, sign-out and session tests in `tests/contract/auth.test.ts`
- [x] T007 [P] [US3] Profile and settings tests in `tests/contract/learner.test.ts`
- [x] T008 [P] [US3] Library, goal project list and path tests in `tests/contract/path.test.ts`
- [x] T009 [P] [US3] Module tests in `tests/contract/module.test.ts`: every event kind, locks, hints, pre-check, quiz, restart on a new version, field switch, and no answer key in any response for all five modules
- [x] T010 [P] [US3] Ask Orbi and review tests in `tests/contract/ask-review.test.ts`
- [x] T011 [P] [US3] Hand-in, file, review, certificate tests in `tests/contract/projects.test.ts`
- [x] T012 [P] [US3] Studio module tests in `tests/contract/studio-modules.test.ts`: save clash, submit, comments, publish, archive, preview
- [x] T013 [P] [US3] Field version, goal project, submission list and Insights tests in `tests/contract/studio-other.test.ts`
- [x] T014 [US3] Write `tests/contract/coverage.test.ts`, which reads `openapi.yaml` and fails when a `built` operation has no test
- [x] T015 [US3] Mark each test that records behaviour due to change with its line in `target-changes.md`

**Checkpoint**: the safety net is in place. Nothing has moved yet.

---

## Phase 4: User Story 1 - The app works exactly as before, from its new place (P1)

**Goal**: the new layout with no change in behaviour.

**Independent Test**: contract tests pass, and a person walks through one module, one hand-in and the Studio with a copy of today's data.

- [x] T016 [US1] Turn the root `package.json` into a workspace root for `apps/*` and `packages/*`
- [x] T017 [US1] Move `app/`, `components/`, `lib/`, `public/`, `proxy.ts`, `next.config.ts` and `tsconfig.json` to `apps/web/` with `git mv`, in one commit with no other edits
- [x] T018 [US1] Repair paths and settings in `apps/web/package.json`, `apps/web/tsconfig.json`, `apps/web/next.config.ts` and `eslint.config.mjs`
- [x] T019 [US1] Make every start command use the existing `.data` folder at the repository root, in `package.json` and `README.md`
- [x] T019a [US1] Make `apps/web` read the existing `.env.local` (Next.js looks in the folder it starts from), without printing or copying its values into Git
- [x] T020 [US1] Create `packages/shared` and move `types.ts`, `rules.ts`, `path.ts`, `editions.ts`, `sectors.ts`, `ask.ts`, `match.ts`, `mission.ts`, `guide.ts`, `figure.ts`, `screen.ts`, `private.ts`, `learner-types.ts`, `clean.ts` and the `Chip` type from `lib/types.ts` into `packages/shared/src/` with their tests. `studio.ts` stays in `apps/web`: it is browser code
- [x] T021 [US1] Point all imports in `apps/web` at the shared package, and add a lint rule in `eslint.config.mjs` for the import rules in research R-03
- [x] T022 [P] [US1] Repair paths in `scripts/`, `deploy/` and `.claude/skills/nebula-narrated-slides/`
- [x] T023 [P] [US1] Repair `Dockerfile` and `.dockerignore`, then build the image (or, without Docker, run the same steps by hand) and start it with an empty data folder
- [x] T024 [US1] Remove `lib/course/rules.ts`, which nothing calls. `NEBULA_COURSES` and `CATALOG_TOPICS` still feed header code for a screen nobody can reach; that goes in phase 10, which reworks those screens
- [x] T025 [US1] Run the contract tests, then walk through a module, a hand-in and the Studio in a browser, on computer and phone sizes

**Checkpoint**: same app, new layout. This can be merged on its own.

---

## Phase 5: User Story 4 - An empty backend and worker start beside the app (P2)

**Goal**: three services from one command.

**Independent Test**: `npm run dev`, then open `/api/health` through the web app with the switch on.

- [x] T026 [P] [US4] Create the NestJS API in `apps/api/` with `src/main.ts`, structured logs with a request number, and one error shape equal to today's `{"error": "…"}`
- [x] T027 [P] [US4] Create the worker in `apps/worker/src/main.ts`, which starts, logs and stops cleanly
- [x] T028 [US4] Add `GET /api/health` in `apps/api/src/health/`, with a test
- [x] T029 [US4] Add the setting `BACKEND_URL` in `apps/web/next.config.ts`: when set, `/api/*` is forwarded to the backend; when empty, the app's own API answers. In production the value is read when the app is built. Use a `beforeFiles` rewrite: with the default kind, fixed addresses would still be answered by the app itself. Test one fixed address (`/api/auth`) and one with a number in it (`/api/module/{id}`)
- [x] T030 [US4] Add `npm run dev` at the root, which starts all three, and `.env.example` with every setting explained and no secrets. Add `!.env.example` to `.gitignore`, which ignores `.env*` today
- [x] T031 [US4] Generate the backend's OpenAPI description, and compare it with the contract file in `apps/api/test/contract-file.test.ts`: whatever the backend has must match the contract

---

## Phase 6: User Story 2 - Every change is checked automatically (P1)

**Goal**: a pull request shows pass or fail within 10 minutes.

**Independent Test**: one pull request with a mistake fails; one without passes.

- [x] T032 [US2] Write `.github/workflows/checks.yml` with separate jobs for types and lint, unit tests, contract tests, and builds, running at the same time
- [x] T033 [P] [US2] Add three Playwright journeys in `e2e/`: demo to the first decision in a module, sign-up through the first questions, and Studio preview
- [ ] T034 [US2] Try it with a deliberate type error, a failing test, and a good change
- [ ] T035 [US2] Ask the repository owner to require these checks and one review before merging into `main`

---

## Phase 7: Finish

- [x] T036 [P] Rewrite `README.md` for the whole platform: what it is, how to start it, where things are, how to test
- [x] T037 [P] Update the paths in `docs/CHANGES.md` section 14, `docs/RAILWAY.md` and `AGENTS.md`
- [ ] T038 Run every check, compare the result with each success criterion in [spec.md](./spec.md), and open the pull request

## Where this stands (2026-12-29)

- **T034, T035, T038** wait for the first push to GitHub: the checks can only be tried there, the repository's owner has to require them, and the pull request comes last.
- **T023:** the container's steps were run by hand and the result served the course. Docker is not on this computer, so the first real container build happens in the GitHub checks.
- **T025:** besides the tests, 720 answers for the existing learners were compared between the old and the new layout, on copies of the data. All were identical.
- **T029:** the switch was tried by hand in development, with a fixed address and one with a number in it.

## Order and dependencies

- Phase 1, then 2, then 3. Phase 3 must be finished before phase 4 starts.
- Phases 5 and 6 can start once phase 4 is merged, and can run at the same time.
- T017 stands alone in its commit so Git recognises the files as moved.

## Working at the same time

T006 to T013 touch different files and can be shared out. So can T026 and T027.

## Smallest useful delivery

Phases 1 to 4: the safety net and the new layout. Everything after that adds to it.
