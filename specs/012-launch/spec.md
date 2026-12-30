# Feature Specification: Launch

**Feature Branch**: `012-launch`

**Created**: 2026-12-29 | **Changed**: 2026-12-30, from Google Cloud to one server with open-source tools

**Status**: Draft

**Builds on**: 010 and 011

**Input**: "The platform on its own low-cost server at its own address, with backups, monitoring, safe releases and a tested way back."

First a test copy, then a pilot, then the public launch. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Release safely (Priority: P1)

The full story, with all its scenarios, is baseline story 19, "Keep the service healthy and release safely". This feature must satisfy the scenarios below.

**Why this priority**: Learners must never be left with a broken app.

**Independent Test**: Release a small change, then go back.

**Acceptance Scenarios**:

1. **Given** a merged change, **When** the release runs, **Then** it reaches the test copy by itself and the live copy after a person approves.
2. **Given** a bad release, **When** the operator goes back, **Then** learners are on the previous version within 10 minutes.

---

### User Story 2 - Never lose data (Priority: P1)

The operator can restore any moment of the last 7 days.

**Why this priority**: Progress and certificates cannot be made again.

**Independent Test**: Restore yesterday into a separate copy.

**Acceptance Scenarios**:

1. **Given** a chosen moment, **When** a restore runs, **Then** a separate working copy holds that data.
2. **Given** the server is lost, **When** the operator builds a new one from the scripts and backups, **Then** learners are back within 4 hours, missing at most the last 5 minutes.
3. **Given** a backup file taken from its bucket, **When** someone opens it without the key, **Then** nothing can be read.

---

### User Story 3 - Know when something is wrong (Priority: P1)

The operator is told before learners complain.

**Why this priority**: Nobody watches a screen all day.

**Independent Test**: Cause an error on the test copy.

**Acceptance Scenarios**:

1. **Given** errors, failed jobs or failed emails above the limit, **When** it happens, **Then** the operator gets an alert within 5 minutes.
2. **Given** AI and email spending at 50%, 90% and 100% of the budget, **When** it is reached, **Then** an alert is sent.
3. **Given** the whole server is down, **When** the outside check notices, **Then** the operator is told, although nothing on the server can send it.

---

### User Story 4 - Open at one address (Priority: P1)

People reach everything at the platform's own address.

**Why this priority**: It is what learners and organisations will use.

**Independent Test**: Walk the whole journey on the live address.

**Acceptance Scenarios**:

1. **Given** the live address, **When** it is checked from outside, **Then** only the web address answers; the database, worker and private files do not.
2. **Given** 500 active learners in a load test, **When** they use everyday pages, **Then** the pages still open in under 2 seconds.

### Edge Cases

- A database change fails during a release.
- The server or its data centre fails.
- The disk fills up, with logs or old images.
- A release or a narration job uses up the memory the live app needs.
- Traffic rises suddenly.
- The Railway link is still in use somewhere.

## Requirements *(mandatory)*

### Functional Requirements

- **012-R01**: Set-up MUST be scripts kept with the code, so a copy can be built again.
- **012-R02**: Releases MUST run all checks first and be reversible. (FR-105)
- **012-R03**: Backups MUST be daily, with recovery to any moment in 7 days, and a practice restore done before launch. (FR-106)
- **012-R04**: Errors MUST be visible and alerted, without personal details. (FR-107)
- **012-R05**: The platform MUST send a content security policy and strict transport security.
- **012-R06**: Secrets MUST live only in Coolify's settings, locked, and in the owner's password manager. The backup key MUST be in both. GitHub MUST hold only the keys that start a release.
- **012-R07**: Content MUST be imported and compared on the live copy. (FR-108)
- **012-R08**: The Railway copy MUST be closed only after the owner agrees.
- **012-R09**: The platform MUST be able to be rebuilt on a new server from the scripts, stored images and backups. (FR-106)
- **012-R10**: The server MUST accept web traffic only from the platform's own Cloudflare account. Coolify and Grafana MUST open only for signed-in team members and the release step.
- **012-R11**: Every container MUST have a memory limit, and the test copy MUST NOT be able to slow the live one.
- **012-R12**: The server's system and tools MUST get security updates every month, and urgent ones within days.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **012-S01**: A practice restore, a practice return to the previous version and a practice rebuild on a new server all succeed.
- **012-S02**: A security check finds nothing serious open.
- **012-S03**: Monthly cost in the pilot stays within the plan.

## Assumptions

- The project owner provides the server, the Cloudflare account, the web address and the budget.
- One 16 GB server is enough for 500 active learners. The load test checks this before the pilot opens.
- The people tasks in the roadmap's "Before real learners" list are done before the public launch.
