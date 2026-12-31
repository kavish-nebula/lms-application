# Feature Specification: Backend sign-in

**Feature Branch**: `004-backend-sign-in`

**Created**: 2026-12-29 | **Changed**: 2026-12-30, after the owner's answers below

**Status**: Built, waiting for real email, real Google and the owner's trial ([plan.md](./plan.md#what-is-built))

**Builds on**: 002. It is built before 003, and brings its own tables

**Input**: "Sign-in on the new backend with JWT, Google (OAuth) and one-time codes (OTP) sent by email, the free demo, real sessions, and an account page."

The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## Clarifications

### Session 2026-12-30

- Q: How should JWT work? → A: A JWT in a secure cookie, plus a check of the session record on every request, so signing out and suspending work at once.
- Q: Which accounts can people use through OAuth? → A: Google only.
- Q: What is built first, sign-in or the database phase? → A: Only the tables sign-in needs, then sign-in. The other tables and the course content follow in 003.
- Q: Are codes sent by real email in this phase? → A: Yes, through Resend.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in with a code (Priority: P1)

The full story, with all its scenarios, is baseline story 1, "Sign in with a code sent by email". This feature must satisfy the scenarios below.

**Why this priority**: Every other backend feature needs to know who is asking.

**Independent Test**: Sign up, sign out and sign in with a code that arrives in a real inbox.

**Acceptance Scenarios**:

1. **Given** a new email, **When** the right code is typed in time, **Then** an account exists, a name is asked for, and the person is sent to the first questions (which move to the backend in 005).
2. **Given** a code that is wrong, expired, used, replaced or from another browser, **When** it is typed, **Then** it is refused with one message that does not say which.
3. **Given** five wrong tries, **When** the right code is typed, **Then** it is refused.
4. **Given** any email address, **When** a code is requested, **Then** the answer is the same whether or not an account exists.
5. **Given** the email service does not answer within 5 seconds, **When** a code is requested, **Then** the person is told to try again or, where it is switched on, use Google, and the unsent code does not work.
6. **Given** a suspended account, **When** the right code is typed, **Then** sign-in is refused with an explanation.

---

### User Story 2 - Try the demo and keep the progress (Priority: P1)

A visitor starts without an account and later signs up.

**Why this priority**: The demo is how most people meet the platform.

**Independent Test**: Start a demo, sign up, and see that the learner number has not changed.

**Acceptance Scenarios**:

1. **Given** a demo visitor with progress, **When** they create an account, **Then** the account takes over the demo's learner record, so nothing is lost. (Lesson progress, and asking the first questions again, are tested in 005.)
2. **Given** a demo older than 7 days, **When** the visitor returns, **Then** they start fresh.

---

### User Story 3 - Use a Google account (Priority: P2)

A person signs in with Google instead of a code.

**Why this priority**: It is quicker, and works when email is slow.

**Independent Test**: Sign in with a test Google account whose email already has an account.

**Acceptance Scenarios**:

1. **Given** an account with the same email, confirmed by Google, **When** the person uses Google, **Then** they reach the same account. If Google does not run that address itself, they type an emailed code once first.
2. **Given** an email Google has not confirmed, **When** the person uses Google, **Then** it is refused with an explanation.
3. **Given** a person who joined with Google and later changed their Google email, **When** they use Google again, **Then** they reach the same account.
4. **Given** a person who presses "Cancel" at Google, **When** they come back, **Then** they see the login page with a plain message.

---

### User Story 4 - See and control my account (Priority: P2)

A person changes their name or email and signs devices out.

**Why this priority**: People must be able to correct their details and close old sessions.

**Independent Test**: Change the email and sign out another browser.

**Acceptance Scenarios**:

1. **Given** two signed-in browsers, **When** one is ended from the other, **Then** the ended one is signed out at its next click.
2. **Given** a new email address, **When** its code is confirmed, **Then** the email changes and the old address is told. A joined Google account is disconnected, because whoever has the old address may still have it. It joins again when it uses the new address. Every other device is signed out.

### User Story 5 - Stay signed in safely (Priority: P1)

A signed-in person is recognised on every request, and stops being recognised the moment access ends.

**Why this priority**: A login token that cannot be cancelled would break signing out and suspension.

**Independent Test**: Copy the cookie, sign out, and try the copy.

**Acceptance Scenarios**:

1. **Given** a copied cookie, **When** the person signs out, **Then** the copy is refused at its next request.
2. **Given** a signed-in person, **When** their account is suspended, **Then** their next request is refused.
3. **Given** a token that was changed, has expired, was signed with another key or names another algorithm, **When** it is used, **Then** it is refused.
4. **Given** another website, **When** it sends a change using the person's cookie, **Then** it is refused.

### Edge Cases

- The day's email allowance is used up: people see a plain message, Google still works, and the operator can see it in the log.
- Google does not answer: the emailed code still works.
- An account is already joined to one Google account and another one arrives with the same email: it is refused.
- Somebody types wrong codes for another person's email on purpose: the owner can still sign in, from another network or from a browser used before.
- Somebody had an email address at a company and still has a Google account with it: they cannot reach the account of the address's new owner, nor make an account there first.
- The page is loaded again while a code is on its way: the person can still type that code.
- Somebody uses many addresses of one IPv6 line: they count as one network address.
- A learner who is signed in becomes staff: they have to sign in again.
- The signing key is changed: people stay signed in while the old key is still accepted.

- The person changes email to an address that already has an account.
- Two sign-ups for the same new email at the same moment create one account.
- A copied cookie from before signing out no longer works.
- The clock differs between servers: the database decides the time.

## Requirements *(mandatory)*

### Functional Requirements

- **004-R01**: Sign-in codes MUST follow every rule in the baseline. (FR-001, FR-002, FR-003, FR-004, FR-009)
- **004-R02**: Google sign-in MUST join accounts only on an email Google confirmed and, when Google does not run that address, after an emailed code. (FR-005)
- **004-R03**: The demo MUST be a real session that lasts 7 days. (FR-006)
- **004-R04**: Every session MUST be checked in the database on each request and be endable one by one or all together. (FR-007)
- **004-R05**: After sign-in a person MUST land where the baseline says. (FR-010)
- **004-R06**: The account page MUST show and change name, email and devices. (FR-095)
- **004-R07**: A one-time command MUST create the first admin. The shared admin code MUST NOT exist on the new backend. (FR-089)
- **004-R08**: The login page MUST keep its design, with the password and admin code boxes replaced by the email and code boxes when the switch is on. With the switch off, today's password form stays until 006. (FR-110)
- **004-R09**: A command for developers' computers MUST create a test author, reviewer, second admin and learner. It MUST refuse to run in production.
- **004-R10**: A signed-in browser MUST hold a signed JWT in a cookie that page scripts cannot read. The token MUST name only the session, never the person, their email or their role.
- **004-R11**: A token alone MUST NOT give access. The session record and the person's status MUST be read on each request. (FR-007)
- **004-R12**: Codes MUST go out by real email when email is switched on. On developers' computers and in tests they are printed or captured instead. Printing codes MUST be impossible in production.
- **004-R13**: Each email MUST be recorded with its result, never with the code or the text.
- **004-R14**: Every request that changes data MUST be refused when it comes from another website.
- **004-R15**: This feature MUST create only the tables it needs, exactly as in the baseline design.

### Key Entities

Person, Session, Learner, Sign-in code. Described in the [data model](../003-database/data-modeling.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **004-S01**: Every wrong-code case has a passing test.
- **004-S02**: A new person is sent to the first questions in under one minute, not counting email delivery.
- **004-S03**: No code, token or cookie value appears in any log.
- **004-S04**: 95% of codes reach a real inbox within 30 seconds, measured over at least 20 sends. (SC-001)
- **004-S05**: Every way a token can be wrong or cancelled has a passing test.

## Assumptions

- Google sign-in needs a Google OAuth client from the project owner. The rest can be finished without it. It is free, and is used only for sign-in, not hosting.
- Real email needs a Resend account and a web address whose settings can be changed. Until then, Resend's test sender reaches only the account owner's own address.
- Resend's free plan stops at 100 emails a day. That is enough for the team and a small pilot, not for launch.
- Lessons, the first questions and the Studio are not on the new backend yet. With the switch on, people land on the account page until 005. With it off, nothing changes.
- A role opens nothing on the new backend in this feature. An emailed code is not strong enough for staff, so the second step (007) must be finished before staff work goes online.
- Downloading data and deleting an account arrive with feature 008, because they need background jobs.
- Until feature 007 the only staff role in use is admin.
