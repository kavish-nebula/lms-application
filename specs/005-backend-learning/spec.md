# Feature Specification: Backend learning

**Feature Branch**: `005-backend-learning`

**Created**: 2026-12-29

**Status**: Built on 2027-01-01. See [plan.md](./plan.md)

**Builds on**: 004

**Input**: "Profile, library, path, module player, Ask Orbi's checked answers and spaced review on the new backend."

The screens stay the same. The rules move with their tests. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Answer the first questions and see a path (Priority: P1)

The full stories, with all their scenarios, are baseline stories 2, "Answer the first questions and get a personal dashboard", and 3, "Choose a goal project and follow a path". This feature must satisfy the scenarios below.

**Why this priority**: It is the start of all learning.

**Independent Test**: Complete the questions, choose a goal project, close the browser and return on another.

**Acceptance Scenarios**:

1. **Given** a new learner, **When** they finish the questions and choose a project, **Then** the path, order and dates equal what today's app gives for the same answers.
2. **Given** another device, **When** the learner signs in, **Then** answers and path are the same.
3. **Given** a visitor who finished a lesson in the demo, **When** they sign up, **Then** the lesson is still finished and the first questions open.

---

### User Story 2 - Take a whole module (Priority: P1)

The full story, with all its scenarios, is baseline story 4, "Take a module". This feature must satisfy the scenarios below.

**Why this priority**: It is the core of the product.

**Independent Test**: Finish one module in each of the four versions.

**Acceptance Scenarios**:

1. **Given** the recorded tests, **When** they run against the backend, **Then** all pass, apart from the planned differences.
2. **Given** a locked module, **When** it is requested directly, **Then** no lesson content is returned.
3. **Given** two answers sent at the same moment, **When** both are saved, **Then** neither is lost.
4. **Given** a new version is published, **When** a learner part-way through returns, **Then** the module restarts with a notice, and earlier attempts are kept as history.

---

### User Story 3 - Ask Orbi and do reviews (Priority: P2)

Checked answers and spaced reviews work on the backend.

**Why this priority**: They complete the learning loop.

**Independent Test**: Ask a covered question; move the clock forward a day and do a review.

**Acceptance Scenarios**:

1. **Given** a question with a checked answer, **When** it is asked, **Then** that answer is given, and only the fact that a question was asked is saved.
2. **Given** a finished module, **When** one day passes, **Then** a review is due.

### Edge Cases

- A learner has two tabs open on the same module.
- A field version is taken down in the middle of a lesson.
- A module in the path is archived.
- A learner changes field half-way through a module.

## Requirements *(mandatory)*

### Functional Requirements

- **005-R01**: Profile answers and settings MUST be saved and restored on any device. (FR-011, FR-012, FR-013, FR-015)
- **005-R02**: Library, ranking, path and schedule MUST give the same results as today's rules. (FR-020, FR-021, FR-022, FR-023, FR-024)
- **005-R03**: Module rules MUST move unchanged, apart from the planned differences. (FR-030, FR-031, FR-032, FR-033, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039)
- **005-R04**: Pasted replies MUST stay in the browser, and own-work text with personal details MUST be refused. (FR-040, FR-041)
- **005-R05**: Orbi MUST answer from checked answers, and record no question text. (FR-045, FR-047)
- **005-R06**: Reviews MUST follow the 1, 3 and 7 day rule. (FR-050, FR-051)
- **005-R07**: Each action MUST save progress and its learning event together. (FR-100)
- **005-R08**: Progress saved in files MUST be copied once for every learner the database knows, without touching the files or anything a learner has in the database already. (FR-108)

### Key Entities

Learner, Path, Module progress, Review schedule, Learning event. Described in the [data model](../003-database/data-modeling.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **005-S01**: All recorded learner tests pass against the backend.
- **005-S02**: Answering a question shows its result in under half a second on a normal connection.
- **005-S03**: No operation returns an answer key early, shown by a test on every module.

## Assumptions

- Hand-ins, their review, certificates, the Studio and its Insights page stay on files until feature 006. Modules published in the Studio reach learners with `npm run db:import`.
- Live AI answers come in feature 009.
- Reminder emails come in feature 008.
