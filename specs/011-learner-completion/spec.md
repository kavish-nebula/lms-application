# Feature Specification: Learner completion

**Feature Branch**: `011-learner-completion`

**Created**: 2026-12-29

**Status**: Draft

**Builds on**: 008

**Input**: "Certificates list and checking, a notices panel, honest wording, plain error and waiting pages, accessibility, and removal of leftovers."

The finishing work on what learners see. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Find and prove my certificates (Priority: P1)

A learner sees all their certificates, and an employer can check one.

**Why this priority**: A certificate is worth what others can confirm.

**Independent Test**: Open the list, then the public page in a private window.

**Acceptance Scenarios**:

1. **Given** two certificates, **When** the learner opens the list, **Then** both are there.
2. **Given** a withdrawn certificate, **When** anyone opens its page, **Then** it says it was withdrawn, and when.

---

### User Story 2 - Every promise is true (Priority: P1)

Each sentence and card does what it says.

**Why this priority**: Broken promises cost trust.

**Independent Test**: Read every onboarding and dashboard sentence against the list of requirements.

**Acceptance Scenarios**:

1. **Given** the "Short lessons" card answered yes, **When** a module opens, **Then** lessons open as recaps, with the full lesson one click away.
2. **Given** the "Expert answers" card answered yes, **When** a question is answered, **Then** the expert explanation opens by itself.
3. **Given** the sentence about rest days, **When** the learner reads it, **Then** it says what the plan really does.
4. **Given** "Start session", **When** it is pressed, **Then** it opens the next module, and the words around it say so.

---

### User Story 3 - Works for everyone (Priority: P1)

The full story, with all its scenarios, is baseline story 20, "A polished product in every corner". This feature must satisfy the scenarios below.

**Why this priority**: Some learners use a keyboard, a screen reader or an old phone.

**Independent Test**: Walk every screen by keyboard and with an automatic checker.

**Acceptance Scenarios**:

1. **Given** any screen, **When** it is checked, **Then** no serious accessibility finding is left.
2. **Given** a failure or a slow page, **When** it happens, **Then** a plain message says what to do, and nothing typed is lost.

---

### User Story 4 - See my notices (Priority: P2)

A learner opens a panel with what is new.

**Why this priority**: Email alone is easy to miss.

**Independent Test**: Get a project result and read it in the panel.

**Acceptance Scenarios**:

1. **Given** an unread notice, **When** the learner opens it, **Then** it leads to the right page and is marked read.

### Edge Cases

- A learner earns a certificate, then changes their name: the certificate keeps the name it was issued with.
- A learner has no certificates yet.
- The connection drops in the middle of a quiz.

## Requirements *(mandatory)*

### Functional Requirements

- **011-R01**: Learners MUST have a list of certificates and the public page MUST show when one was withdrawn. (FR-062, FR-063)
- **011-R02**: Each learning-style card and sentence MUST be true. (FR-014)
- **011-R03**: The library MUST gain a level filter. (FR-020)
- **011-R04**: Notices MUST be shown in the app. (FR-090)
- **011-R05**: Error, not-found and waiting pages MUST be plain and helpful. (FR-110)
- **011-R06**: Every screen MUST meet WCAG 2.2 AA in light and dark, on a phone and by keyboard. (FR-110)
- **011-R07**: Leftovers of the old course catalogue MUST be removed.

### Key Entities

Certificate, Notification. Described in the [data model](../001-platform-baseline/data-model.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **011-S01**: No serious accessibility findings on any screen.
- **011-S02**: Every onboarding and dashboard sentence is matched to a requirement.

## Assumptions

- The two cards without an effect get one, as described above. Removing them instead is the project owner's choice.
