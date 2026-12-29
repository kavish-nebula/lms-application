# Feature Specification: Backend sign-in

**Feature Branch**: `004-backend-sign-in`

**Created**: 2026-12-29

**Status**: Draft

**Builds on**: 003

**Input**: "Sign-in on the new backend with emailed codes, Google and the free demo, real sessions, and an account page."

Codes are printed in the terminal until feature 008 connects real email. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in with a code (Priority: P1)

The full story, with all its scenarios, is baseline story 1, "Sign in with a code sent by email". This feature must satisfy the scenarios below.

**Why this priority**: Every other backend feature needs to know who is asking.

**Independent Test**: Sign up, sign out and sign in with a code from the terminal.

**Acceptance Scenarios**:

1. **Given** a new email, **When** the right code is typed in time, **Then** an account exists, a name is asked for, and the person is sent to the first questions (which move to the backend in 005).
2. **Given** a code that is wrong, expired, used, replaced or from another browser, **When** it is typed, **Then** it is refused with one message that does not say which.
3. **Given** five wrong tries, **When** the right code is typed, **Then** it is refused.
4. **Given** any email address, **When** a code is requested, **Then** the answer is the same whether or not an account exists.

---

### User Story 2 - Try the demo and keep the progress (Priority: P1)

A visitor starts without an account and later signs up.

**Why this priority**: The demo is how most people meet the platform.

**Independent Test**: Start a demo, add prepared progress to it, then sign up. The same journey through real lessons is tested in 005.

**Acceptance Scenarios**:

1. **Given** a demo visitor with progress, **When** they create an account, **Then** their module progress is kept and the first questions are asked again.
2. **Given** a demo older than 7 days, **When** the visitor returns, **Then** they start fresh.

---

### User Story 3 - Use a Google account (Priority: P2)

A person signs in with Google instead of a code.

**Why this priority**: It is quicker, and works when email is slow.

**Independent Test**: Sign in with a test Google account whose email already has an account.

**Acceptance Scenarios**:

1. **Given** an account with the same email, confirmed by Google, **When** the person uses Google, **Then** they reach the same account.
2. **Given** an email Google has not confirmed, **When** the person uses Google, **Then** it is refused with an explanation.

---

### User Story 4 - See and control my account (Priority: P2)

A person changes their name or email and signs devices out.

**Why this priority**: People must be able to correct their details and close old sessions.

**Independent Test**: Change the email and sign out another browser.

**Acceptance Scenarios**:

1. **Given** two signed-in browsers, **When** one is ended from the other, **Then** the ended one is signed out at its next click.
2. **Given** a new email address, **When** its code is confirmed, **Then** the email changes and the old address is told.

### Edge Cases

- The person changes email to an address that already has an account.
- Two sign-ups for the same new email at the same moment create one account.
- A copied cookie from before signing out no longer works.
- The clock differs between servers: the database decides the time.

## Requirements *(mandatory)*

### Functional Requirements

- **004-R01**: Sign-in codes MUST follow every rule in the baseline. (FR-001, FR-002, FR-003, FR-004, FR-009)
- **004-R02**: Google sign-in MUST join accounts only on an email Google confirmed. (FR-005)
- **004-R03**: The demo MUST be a real session that lasts 7 days. (FR-006)
- **004-R04**: Sessions MUST be looked up on each request and be endable one by one or all together. (FR-007)
- **004-R05**: After sign-in a person MUST land where the baseline says. (FR-010)
- **004-R06**: The account page MUST show and change name, email and devices. (FR-095)
- **004-R07**: A one-time command MUST create the first admin. The shared admin code MUST NOT exist on the new backend. (FR-089)
- **004-R08**: The login page MUST keep its design, with the password and admin code boxes replaced by the email and code boxes when the switch is on. With the switch off, today's password form stays until 006. (FR-110)
- **004-R09**: A command for developers' computers MUST create a test author, reviewer, second admin and learner. It MUST refuse to run in production.

### Key Entities

Person, Session, Learner, Sign-in code. Described in the [data model](../001-platform-baseline/data-model.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **004-S01**: Every wrong-code case has a passing test.
- **004-S02**: A new person is sent to the first questions in under one minute, not counting email delivery.
- **004-S03**: No code or session value appears in any log.

## Assumptions

- Google sign-in needs a Google Cloud OAuth client from the project owner. The rest can be finished without it.
- Downloading data and deleting an account arrive with feature 008, because they need background jobs.
- Until feature 007 the only staff role in use is admin.
