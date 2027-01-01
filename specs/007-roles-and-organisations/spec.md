# Feature Specification: Roles and organisations

**Feature Branch**: `007-roles-and-organisations`

**Created**: 2026-12-29

**Status**: Story 2 is built for admins, ahead of the rest (2027-01-01). Everything else is a draft

**Builds on**: 006

**Input**: "Author, reviewer, admin and manager roles, invitations, a People page, a second sign-in step for staff, organisations with a manager's view, and an audit log."

Invitation links are printed in the terminal until feature 008. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## Clarifications

### Session 2027-01-01

- Q: How do admins sign in, now that the shared admin code is gone? → A: On the same login page as everyone, with the emailed code, and the Content Studio opens. No authenticator app or other second step: the emailed code is enough (owner decision). The page shows no link or hint about the Studio.
- Until the roles table is built (007-R01), only the **admin** role opens the Studio, because the Studio cannot yet tell an author from an admin. Authors and reviewers sign in as learners until then.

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

### User Story 2 - Sign in as an admin (Priority: P1)

An admin signs in with the emailed code, like everyone, and the Studio opens.

**Why this priority**: Staff can publish content and see learners' work.

**Independent Test**: Sign in as an admin, an author and a learner, and compare what opens.

**Acceptance Scenarios**:

1. **Given** an admin, **When** they type the emailed code, **Then** the Studio opens, or the Studio page they asked for.
2. **Given** an author, a reviewer, a learner or a demo visitor, **When** they open the Studio or ask its API, **Then** nothing opens.
3. **Given** anyone on the login page, **When** they read it, **Then** nothing mentions the Studio or an admin.
4. **Given** somebody who becomes an admin while signed in, **When** they open the Studio, **Then** it stays closed until they sign in again.
5. **Given** an admin whose role is taken away, **When** they click anything in the Studio, **Then** it is refused.
6. **Given** an admin who sent a module for review and then changed their own name, **When** they publish it, **Then** it is refused as before: accounts are compared, not names.
7. **Given** a module or field version where it is not certain which account sent or wrote it (older work, or work from the old sign-in), **When** anyone approves it, **Then** it is refused until it is sent or saved again. Words of a field version that were approved before may be put back.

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

## Requirements *(mandatory)*

### Functional Requirements

- **007-R01**: Permissions MUST follow the baseline table and be checked on every request. (FR-070, FR-086)
- **007-R02**: Invitations MUST work once, for 7 days, only for the invited email. (FR-085)
- **007-R03**: Staff operations MUST work only in a staff session, which starts at sign-in and lasts 12 hours, even with a role granted a moment ago. (FR-007)
- **007-R04**: Admins MUST be able to create organisations and name managers; managers MUST be able to invite and remove their learners. (FR-087)
- **007-R05**: A manager's view MUST show only their members and only the baseline's figures, through one shared check. Exported tables are safe to open in a spreadsheet. (FR-088, FR-094)
- **007-R06**: Sensitive staff actions MUST be in the audit log. (FR-102)
- **007-R07**: Removed on 2027-01-01 with the second sign-in step.

### Key Entities

Person, Organisation, Invitation, Audit entry. Described in the [data model](../003-database/data-modeling.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **007-S01**: A test calls every operation as every role and as a manager of another organisation, with no unexpected success.
- **007-S02**: An admin invites a colleague in under one minute.

## Assumptions

- A person belongs to one organisation at a time.
- Only admins create organisations.
