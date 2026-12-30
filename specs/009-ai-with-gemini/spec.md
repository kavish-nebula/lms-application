# Feature Specification: AI with Gemini

**Feature Branch**: `009-ai-with-gemini`

**Created**: 2026-12-29

**Status**: Draft

**Builds on**: 008

**Input**: "Gemini behind the existing AI interface: live Ask Orbi answers, module drafts and field-version drafts as background jobs."

AI drafts; people approve. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Get an answer the checked list does not have (Priority: P1)

The full story, with all its scenarios, is baseline story 9, "Ask Orbi a question about the module". This feature must satisfy the scenarios below.

**Why this priority**: It helps a learner who is stuck.

**Independent Test**: Ask 40 prepared questions, covered and not covered.

**Acceptance Scenarios**:

1. **Given** a question the module covers, **When** a signed-in learner asks it, **Then** a short answer marked as AI appears, with its lesson.
2. **Given** a question it does not cover, **When** it is asked, **Then** Orbi says so.
3. **Given** a text in the question that tells the AI to ignore its rules, **When** it is asked, **Then** the answer still uses only the module.

---

### User Story 2 - Draft a module in the background (Priority: P1)

The full story, with all its scenarios, is baseline story 12, "Draft with AI, checked by a person". This feature must satisfy the scenarios below.

**Why this priority**: It saves authors the most time.

**Independent Test**: Ask for a whole draft and close the page.

**Acceptance Scenarios**:

1. **Given** a running draft, **When** the author returns, **Then** progress is shown, and finished parts can be read.
2. **Given** a drafted part, **When** nobody has confirmed it, **Then** the module cannot be sent for review.

---

### User Story 3 - Draft a field version (Priority: P2)

An author gets a first version for a new field.

**Why this priority**: Four fields have no versions yet.

**Independent Test**: Draft a manufacturing version of one module.

**Acceptance Scenarios**:

1. **Given** a published module and a field, **When** a draft is asked for, **Then** every part has the module's shape and is marked unchecked.

### Edge Cases

- Gemini returns text that does not match the expected shape.
- The limit is reached half-way through a module.
- The author edits a part while it is being drafted: their words win.
- The daily spending limit is reached.

## Requirements *(mandatory)*

### Functional Requirements

- **009-R01**: Gemini MUST be one provider behind the existing interface, chosen by a setting.
- **009-R02**: Orbi MUST use only the module's text, within 20 seconds, and fall back to checked answers. (FR-045, FR-046, FR-048, FR-109)
- **009-R03**: Personal details MUST be refused before the model, and nothing that identifies a person MUST be sent. (FR-047, FR-097)
- **009-R04**: Drafts of modules and field versions MUST be jobs with progress, stopping and a reason when they fail. (FR-078, FR-079)
- **009-R05**: Drafted parts MUST stay unchecked until a person confirms each one. (FR-080)
- **009-R06**: Use MUST be limited for each person and by a daily total, and its cost recorded. (FR-048)

### Key Entities

Background job, Module, Field version. Described in the [data model](../003-database/data-modeling.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **009-S01**: At least 90% of the prepared covered questions get a correct answer, as judged by a person.
- **009-S02**: Every prepared uncovered question is declined.
- **009-S03**: A whole-module draft finishes within 10 minutes.
- **009-S04**: No test finds a name, email or learner number in what is sent.

## Assumptions

- Needs a paid Gemini API key. This has a small cost: about $19 a month for 10,000 questions ([research.md](../001-platform-baseline/research.md) R-24).
- Learners are 18 or older, as Google's terms for the Gemini API need.
- The prepared question set is written with the subject reviewers.
