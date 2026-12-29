# Feature Specification: Foundations

**Feature Branch**: `002-foundations`

**Created**: 2026-12-29

**Status**: Draft

**Builds on**: today's application

**Input**: "One repository layout for web, backend, worker and shared rules, with automatic checks and tests that record how today's API behaves."

Nothing changes for learners or staff. This feature makes the later moves safe. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The app works exactly as before, from its new place (Priority: P1)

The project owner opens the application after the files have moved and finds every page, account and piece of progress as it was.

**Why this priority**: Everything else is built on this layout.

**Independent Test**: Run the app from the new layout with a copy of today's data and walk through one module, one hand-in and the Studio.

**Acceptance Scenarios**:

1. **Given** the new layout and a copy of today's data, **When** the app is started, **Then** every page that worked before works, with the same accounts and progress.
2. **Given** the hosting files, **When** an image is built, **Then** it starts and serves the course as today's does.

---

### User Story 2 - Every change is checked automatically (Priority: P1)

A developer proposes a change and sees within minutes whether it breaks anything.

**Why this priority**: Mistakes are caught before they reach anyone.

**Independent Test**: Open one pull request with a deliberate mistake and one without.

**Acceptance Scenarios**:

1. **Given** a pull request with a type error, a lint error or a failing test, **When** the checks run, **Then** they fail and say where.
2. **Given** a good pull request, **When** the checks run, **Then** they pass within 10 minutes.

---

### User Story 3 - Today's behaviour is written down as tests (Priority: P1)

A developer moving a rule to the backend can prove it still behaves the same.

**Why this priority**: Sign-in, marking, permissions and hand-ins have no automated tests today.

**Independent Test**: Run the recorded tests against today's app; change one rule on purpose and see a test fail.

**Acceptance Scenarios**:

1. **Given** today's app, **When** the recorded tests run, **Then** all 48 operations are covered for success, for no identity and for the wrong role, and all pass.
2. **Given** the same tests, **When** they are pointed at another address, **Then** they run there without being changed.

---

### User Story 4 - An empty backend and worker start beside the app (Priority: P2)

A developer starts everything with one command, and the web app can reach the backend.

**Why this priority**: Later features only add to services that already run.

**Independent Test**: Start everything and open the backend's health address through the web app.

**Acceptance Scenarios**:

1. **Given** a clean checkout, **When** one command is run, **Then** web, backend and worker start.
2. **Given** the switch set to the new backend, **When** the health address is opened through the web app's own address, **Then** the backend answers.

### Edge Cases

- The move must keep file history, so `git log --follow` still works.
- Today's data folder stays where it is, untouched and out of Git.
- The Railway copy must still be deployable from the new layout.

## Requirements *(mandatory)*

### Functional Requirements

- **002-R01**: The repository MUST hold web, backend, worker and shared rules as separate workspaces with the import rules in research R-03. The database workspace joins in feature 003.
- **002-R02**: The shared rules MUST be used by the web app from the shared workspace, with no second copy.
- **002-R03**: Recorded tests MUST cover every operation marked `built` in the API contract and MUST be able to run against any address. (FR-105)
- **002-R04**: Every pull request MUST run type checks, lint, unit tests, recorded tests and a build. (FR-105)
- **002-R05**: One setting MUST choose whether the web app uses its own API or the new backend. The default is its own.
- **002-R06**: The backend's own description of its API MUST be compared with the contract file automatically.
- **002-R07**: Leftover code that nothing uses MAY be removed only where the inventory showed no caller.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **002-S01**: All 48 operations have recorded tests that pass against today's app.
- **002-S02**: A clean checkout runs with two commands.
- **002-S03**: The 43 tests that exist today still pass.
- **002-S04**: Checks finish in under 10 minutes.

## Assumptions

- GitHub Actions is available for the repository.
- No visible change is part of this feature.
