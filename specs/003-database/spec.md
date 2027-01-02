# Feature Specification: Database

**Feature Branch**: `003-database`

**Created**: 2026-12-29

**Status**: In progress. User Stories 1 and 2 are built; see [plan.md](./plan.md)

**Builds on**: 002 and 004, which is built first and brings the eight sign-in tables

**Input**: "PostgreSQL with every table, a repeatable set-up, today's content imported and proven identical, and a speed check."

Learners still use the current storage until features 005 and 006 move them over. This feature builds the store and proves it. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Build the database with one command (Priority: P1)

A developer gets a working database from nothing.

**Why this priority**: Every backend feature needs it.

**Independent Test**: Run the set-up twice on an empty database.

**Acceptance Scenarios**:

1. **Given** an empty database, or one with only the sign-in tables, **When** the set-up runs, **Then** all 39 tables exist and match the design, and existing accounts are untouched.
2. **Given** a database already set up, **When** it runs again, **Then** nothing changes and nothing fails.

---

### User Story 2 - Bring today's course across, unchanged (Priority: P1)

The operator imports all modules, versions, field versions and goal projects.

**Why this priority**: Learners must meet exactly the content people approved.

**Independent Test**: Import from today's data and read the comparison report.

**Acceptance Scenarios**:

1. **Given** today's content, **When** the import runs, **Then** every module, version, field version and goal project is present with the same identifiers and identical content (on 2026-12-31: 10 modules, 55 versions, 15 field versions and 2 goal projects).
2. **Given** an import that stops half-way, **When** it is run again, **Then** the result is complete, with no duplicates.
3. **Given** one changed character in the source, **When** the comparison runs, **Then** it names the item that differs.

---

### User Story 3 - Know that it is fast enough (Priority: P2)

The project owner sees measurements before choosing a paid database size.

**Why this priority**: The size decides the monthly cost.

**Independent Test**: Load 10,000 made-up learners and time the main questions.

**Acceptance Scenarios**:

1. **Given** 10,000 learners and 3 million events, **When** the main pages' queries run, **Then** each takes under 50 milliseconds.
2. **Given** the measurements, **When** they are reported, **Then** they recommend a database size for launch.

### Edge Cases

- A content file is damaged: the import stops, names it and writes nothing.
- Two copies of the import run at once: the second waits or stops.
- A published version already exists with different content: the import refuses to overwrite it.
- The content has grown since the last import: new versions are added beside the old ones.
- The files are older than the database, or people have changed the item on the platform: the import refuses and names it.
- This copy of the app is older than the content and does not know some parts of it: they are stored whole, and the report names them.

## Requirements *(mandatory)*

### Functional Requirements

- **003-R01**: The tables MUST match the design in the baseline schema, and a check MUST report any difference.
- **003-R02**: Changes to tables MUST be repeatable scripts kept with the code.
- **003-R03**: The import MUST keep identifiers, compare counts and content afterwards, and change nothing in the source. (FR-108)
- **003-R04**: The course import MUST NOT bring accounts, learners, hand-ins or events. Learners' progress has a command of its own (005-R08). (FR-108)
- **003-R05**: Published versions MUST be impossible to change or delete with the backend's own database access. (FR-068)
- **003-R06**: Saving code MUST go through repositories with tests for two saves at the same moment. (FR-066)
- **003-R07**: Lists and counts MUST NOT load whole content documents.
- **003-R08**: Every table MUST have row-level security, and tests MUST try each rule as each kind of person. (FR-088, SC-003)

### Key Entities

All records in the baseline data model. Described in the [data model](./data-modeling.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **003-S01**: The import report shows no differences.
- **003-S02**: All main queries take under 50 milliseconds with 10,000 learners.
- **003-S03**: Two saves at the same moment never lose a change, shown by a test.

## Assumptions

- PostgreSQL 17 runs on each developer's computer or in Docker.
- The baseline schema is the starting point. Improvements found while building are made there first.
