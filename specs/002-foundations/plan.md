# Implementation Plan: Foundations

**Branch**: `002-foundations` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-foundations/spec.md`

## Summary

Move the application into `apps/web` without changing how it behaves, pull the pure rules into `packages/shared`, record today's API behaviour as tests, start an empty NestJS API and worker, and run all checks on every pull request. The reasons are in the baseline [research.md](../001-platform-baseline/research.md): R-03, R-05, R-17, R-25, R-26.

## Technical Context

**Language/Version**: TypeScript 5, Node.js 26

**Primary Dependencies**: existing Next.js 16.5 and React 19.3; NestJS; Vitest; Supertest; Playwright

**Storage**: today's JSON files, unchanged

**Testing**: Vitest for rules; recorded contract tests over HTTP against a running app with a temporary data folder

**Target Platform**: developer computers (Windows, macOS, Linux) and GitHub Actions

**Project Type**: web application with backend and worker

**Performance Goals**: all checks in under 10 minutes

**Constraints**: no visible change; Git history of moved files kept; today's Railway deployment still buildable

**Scale/Scope**: about 11,000 lines of `lib/`, 47 component files, 48 API operations

## Constitution Check

| Principle | Result |
|---|---|
| V. Tested always | Pass. This feature creates the safety net |
| VI. Small, reversible steps | Pass. The move is one commit with no other edits; the switch to the backend is off by default |
| VIII. Simple | Pass. The voice service and `infra/` folders are not created until their features |
| I, II, III, IV, VII | Not affected. No behaviour changes |

## Project Structure

### Documentation (this feature)

```text
specs/002-foundations/
├── spec.md
├── plan.md
└── tasks.md
```

### Source Code (repository root)

```text
apps/web/            # everything the Next.js app uses today: app/, components/, lib/, public/, proxy.ts, next.config.ts
apps/api/            # src/main.ts, src/app.module.ts, src/health/
apps/worker/         # src/main.ts
packages/shared/     # src/: types, rules, path, editions, sectors, ask, match, mission, guide, figure, screen, private, clean
tests/contract/      # recorded behaviour of all 48 operations
e2e/                 # first journeys
.github/workflows/   # checks.yml
package.json         # workspaces and the shared commands
```

**Structure Decision**: as in the baseline plan. `packages/db` arrives with feature 003.

## Points to watch

1. **Next.js version.** `AGENTS.md` says this version differs from what people and AI tools remember. Read `node_modules/next/dist/docs/` for workspaces, `transpilePackages`, output tracing and rewrites before changing the configuration.
2. **The data folder.** It defaults to `.data` in the folder the app starts from, which becomes `apps/web`. The start command must set `LEARNER_STORE_DIR` to the existing folder, or learners would seem to have vanished.
3. **Paths in scripts.** `deploy/`, `scripts/`, `Dockerfile` and the test files use paths from the repository root. `scripts/slides/build.mjs` writes to `public/slides` and `lib/library/slides.json`.
4. **`clean.ts` is marked server-only.** It moves to the shared package without that marker. It holds content checks, not secrets. Make sure the web app does not send it to the browser.
5. **Recorded tests never use real data.** They start the app with an empty temporary folder, load `deploy/content`, and make their own test people.
6. **What today's app does wrong is recorded too,** and marked with the matching line in [target-changes.md](../001-platform-baseline/contracts/target-changes.md), so the test is changed on purpose when the feature that fixes it is built.

## Complexity Tracking

No exceptions.
