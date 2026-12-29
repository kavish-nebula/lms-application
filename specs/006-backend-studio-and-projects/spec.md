# Feature Specification: Backend Studio and projects

**Feature Branch**: `006-backend-studio-and-projects`

**Created**: 2026-12-29

**Status**: Draft

**Builds on**: 005

**Input**: "Modules, field versions, goal projects, hand-ins, certificates and Insights on the new backend, then the switch over and the removal of the old server code."

When this is finished, the web app only draws pages. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Write, review and publish on the backend (Priority: P1)

The full story, with all its scenarios, is baseline story 6, "Write a module and have a second person publish it". This feature must satisfy the scenarios below.

**Why this priority**: All content passes through the Studio.

**Independent Test**: Create, review and publish a module with two of the test staff accounts from 004.

**Acceptance Scenarios**:

1. **Given** the person who sent a module for review, **When** they try to publish it, **Then** it is refused, and so is anyone else who changed the draft, whatever their names.
2. **Given** an older revision, **When** it is saved or published, **Then** it is refused and nothing is overwritten.
3. **Given** a published module, **When** it is published again, **Then** version N+1 exists and version N is unchanged.

---

### User Story 2 - Hand in, review and earn a certificate (Priority: P1)

The full stories, with all their scenarios, are baseline stories 5, "Hand in project work and earn a certificate", and 7, "Review learners' project work". This feature must satisfy the scenarios below.

**Why this priority**: It is how learning is proven.

**Independent Test**: Take one learner from milestone to certificate.

**Acceptance Scenarios**:

1. **Given** every milestone accepted and every row met, **When** the final project is accepted, **Then** the certificate exists in the same step.
2. **Given** two reviewers decide at once, **When** both save, **Then** one decision stands and the other person is told.

---

### User Story 3 - Switch over (Priority: P1)

The web app uses the backend for everything, and the old server code is deleted.

**Why this priority**: Two systems side by side cost effort and invite mistakes.

**Independent Test**: Run all journeys with the old code removed.

**Acceptance Scenarios**:

1. **Given** all recorded tests pass on the backend, **When** the switch is made the default, **Then** every journey passes.
2. **Given** the old server code, **When** it is deleted, **Then** the web app has no rules, no data access and no secrets of its own.

---

### User Story 4 - See Insights quickly (Priority: P2)

The full story, with all its scenarios, is baseline story 17, "Learn from results". This feature must satisfy the scenarios below.

**Why this priority**: Today every visit recounts 90 days.

**Independent Test**: Open Insights twice.

**Acceptance Scenarios**:

1. **Given** known activity, **When** Insights is opened, **Then** the figures match, without demo visitors or staff previews.
2. **Given** a second visit within the hour, **When** it opens, **Then** the saved result is shown with its time.

### Edge Cases

- A goal project is published while a learner is handing work in.
- A module's required modules form a loop.
- The last published version of a module in a live project is archived.
- A reviewer opens work that the learner replaces a moment later.

## Requirements *(mandatory)*

### Functional Requirements

- **006-R01**: Modules MUST move through draft, review and published with the baseline's rules. (FR-065, FR-066, FR-067, FR-068, FR-069)
- **006-R02**: Field versions MUST be approved, versioned and stopped when they no longer fit. (FR-072)
- **006-R03**: Goal projects MUST keep every published version. (FR-068)
- **006-R04**: Hand-ins, reviews and certificates MUST follow the baseline. (FR-055, FR-056, FR-058, FR-059, FR-060, FR-061, FR-062)
- **006-R05**: Previews MUST never count as learning. Items in use MUST NOT be archived or deleted. (FR-074, FR-075)
- **006-R06**: Insights MUST exclude demo visitors and staff previews, and be kept for up to an hour. (FR-101)
- **006-R07**: Publishing and project decisions MUST be written to the audit log. (FR-102)
- **006-R08**: The old server code, password sign-in and JSON storage MUST be removed. (FR-002)

### Key Entities

Module, Field version, Goal project, Hand-in, Certificate, Audit entry. Described in the [data model](../001-platform-baseline/data-model.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **006-S01**: All recorded Studio and project tests pass against the backend.
- **006-S02**: The web app contains no server rules or data access.
- **006-S03**: Every one of today's workflows in the coverage list passes as a journey.

## Assumptions

- Uploaded files are stored in the local folder behind the file-store interface and can be downloaded as today. Scanning starts in feature 008.
- The Railway copy stays on the old version. The new code no longer runs there without a database.
