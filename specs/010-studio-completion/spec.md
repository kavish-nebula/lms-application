# Feature Specification: Studio completion

**Feature Branch**: `010-studio-completion`

**Created**: 2026-12-29

**Status**: Draft

**Builds on**: 009

**Input**: "Every learner-visible part editable in the Studio, a field-version editor, second-person review of goal projects, and narration and slides made from the Studio."

After this, a new module needs no developer. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Edit everything in one place (Priority: P1)

Parts that exist only as files today get forms.

**Why this priority**: Authors depend on a developer today.

**Independent Test**: Rebuild one existing module by hand in the Studio and compare.

**Acceptance Scenarios**:

1. **Given** scenes, in-tool tasks, Orbi's answers, the own-work task, questions from another field, recaps, second check questions, **When** an author opens the editor, **Then** each can be added, changed and previewed.

---

### User Story 2 - Write a field version beside the original (Priority: P1)

The full story, with all its scenarios, is baseline story 11, "Add a version of a module for a field". This feature must satisfy the scenarios below.

**Why this priority**: It is what makes modules personal.

**Independent Test**: Write one version, approve it as another person, open it as a learner.

**Acceptance Scenarios**:

1. **Given** the general version on one side, **When** the author writes the other, **Then** parts that must stay the same cannot be edited.
2. **Given** a shape that differs, **When** approval is tried, **Then** the differences are listed beside the parts.

---

### User Story 3 - Review goal projects (Priority: P1)

The full story, with all its scenarios, is baseline story 16, "Write a goal project and have it reviewed". This feature must satisfy the scenarios below.

**Why this priority**: One person can publish a project alone today.

**Independent Test**: Send one for review and publish it as another person.

**Acceptance Scenarios**:

1. **Given** the author of a project, **When** they publish it, **Then** it is refused.

---

### User Story 4 - Make narration and slides (Priority: P2)

The full story, with all its scenarios, is baseline story 18, "Make narration and slides from the Studio". This feature must satisfy the scenarios below.

**Why this priority**: Only one computer can make them today.

**Independent Test**: Change one sentence and make the narration again.

**Acceptance Scenarios**:

1. **Given** one changed sentence, **When** narration is made, **Then** only that sentence is recorded.
2. **Given** recordings nobody approved, **When** a learner opens the lesson, **Then** they get the text.

### Edge Cases

- A lesson is edited while its narration is being made.
- A field version has more sentences than the general one.
- A picture is missing its description.
- Two authors edit the general and the field version at once.

## Requirements *(mandatory)*

### Functional Requirements

- **010-R01**: Every learner-visible part MUST have a form and a preview. (FR-065)
- **010-R02**: Field versions MUST be editable beside the general version, with the core locked, and go through review with comments like modules. (FR-071)
- **010-R03**: Goal projects MUST go through review with a second person. (FR-069, FR-073)
- **010-R04**: Narration and slides MUST use the one narrator voice, no logo, re-record only what changed, and wait for approval. (FR-081)
- **010-R05**: Every narrated lesson MUST have captions and a transcript. (FR-042)
- **010-R06**: The Studio's words MUST match what happens. (FR-014, FR-110)

### Key Entities

Module, Field version, Goal project, Media. Described in the [data model](../001-platform-baseline/data-model.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **010-S01**: A person who has never seen the code takes a module from notes to "sent for review", with one field version and narration.
- **010-S02**: A module rebuilt in the Studio equals the original.

## Assumptions

- The voice kit used today can run in a container. The feature's plan checks this first.
- Slides use the existing scene kit. Designing new kinds of scene stays a developer's work.
