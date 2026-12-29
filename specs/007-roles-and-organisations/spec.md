# Feature Specification: Roles and organisations

**Feature Branch**: `007-roles-and-organisations`

**Created**: 2026-12-29

**Status**: Draft

**Builds on**: 006

**Input**: "Author, reviewer, admin and manager roles, invitations, a People page, a second sign-in step for staff, organisations with a manager's view, and an audit log."

Invitation links are printed in the terminal until feature 008. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Invite staff and control what they can do (Priority: P1)

The full story, with all its scenarios, is baseline story 8, "Invite staff and set roles". This feature must satisfy the scenarios below.

**Why this priority**: Every staff member is a full admin today.

**Independent Test**: Invite a reviewer, use the role, then suspend it.

**Acceptance Scenarios**:

1. **Given** each role, **When** every operation is tried, **Then** only what the roles table allows succeeds.
2. **Given** a suspended person, **When** they click anything, **Then** they are signed out.
3. **Given** the last admin, **When** they remove their own role, **Then** it is refused.

---

### User Story 2 - Protect staff sign-in (Priority: P1)

Staff confirm a code from an authenticator app.

**Why this priority**: Staff can publish content and see learners' work.

**Independent Test**: Set up an app, sign in with it, then use a recovery code.

**Acceptance Scenarios**:

1. **Given** a staff member without a second step, **When** they sign in, **Then** they must set one up before the Studio opens.
2. **Given** a recovery code, **When** it is used twice, **Then** the second use is refused.

---

### User Story 3 - Bring in an organisation (Priority: P1)

The full story, with all its scenarios, is baseline story 13, "Bring an organisation onto the platform". This feature must satisfy the scenarios below.

**Why this priority**: Organisations are half of the audience.

**Independent Test**: Create two organisations and compare what each manager sees.

**Acceptance Scenarios**:

1. **Given** manager A, **When** they ask for a member of organisation B in any way, **Then** the answer is "not found".
2. **Given** a member, **When** they are removed, **Then** the manager no longer sees them and the learner keeps everything.
3. **Given** a member who wants to leave, **When** they leave from their account page, **Then** it happens at once and they can join another organisation.
4. **Given** a manager, **When** they try to appoint a manager, **Then** it is refused; an admin can do it.

---

### User Story 4 - See who did what (Priority: P2)

An admin reads the audit log.

**Why this priority**: Sensitive actions must be traceable.

**Independent Test**: Change a role and find the entry.

**Acceptance Scenarios**:

1. **Given** a role change, invitation, publication or project decision, **When** an admin opens the log, **Then** it shows who, what and when.

### Edge Cases

- A person holds a staff role and is also a manager.
- An invitation is opened while signed in with another email.
- A person already in one organisation is invited to another.
- An organisation is suspended: its members keep learning, and its manager's view closes.
- A staff member loses their authenticator and all recovery codes: another admin resets the second step, and it is logged.

## Requirements *(mandatory)*

### Functional Requirements

- **007-R01**: Permissions MUST follow the baseline table and be checked on every request. (FR-070, FR-086)
- **007-R02**: Invitations MUST work once, for 7 days, only for the invited email. (FR-085)
- **007-R03**: Staff MUST pass a second step before any staff operation works, even with a role granted a moment ago, and staff sessions MUST last 12 hours. (FR-007, FR-008)
- **007-R04**: Admins MUST be able to create organisations and name managers; managers MUST be able to invite and remove their learners. (FR-087)
- **007-R05**: A manager's view MUST show only their members and only the baseline's figures, through one shared check. Exported tables are safe to open in a spreadsheet. (FR-088, FR-094)
- **007-R06**: Sensitive staff actions MUST be in the audit log. (FR-102)
- **007-R07**: An admin MUST be able to reset another staff member's second step. (FR-008)

### Key Entities

Person, Organisation, Invitation, Audit entry. Described in the [data model](../001-platform-baseline/data-model.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **007-S01**: A test calls every operation as every role and as a manager of another organisation, with no unexpected success.
- **007-S02**: An admin invites a colleague in under one minute.

## Assumptions

- A person belongs to one organisation at a time.
- Only admins create organisations.
