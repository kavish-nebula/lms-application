# Feature Specification: Files, email and background jobs

**Feature Branch**: `008-files-email-and-jobs`

**Created**: 2026-12-29

**Status**: Draft

**Builds on**: 007

**Input**: "Cloud file storage, virus scanning, a worker for slow jobs, all emails and reminders, data download and account deletion."

Everything also runs on a developer's computer with a folder for files and printed emails. The whole product is specified in [001-platform-baseline](../001-platform-baseline/spec.md); numbers such as FR-001 below refer to it.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Be told what happened (Priority: P1)

The full story, with all its scenarios, is baseline story 15, "Be told when something needs me". This feature must satisfy the scenarios below.

**Why this priority**: People should not have to keep checking.

**Independent Test**: Review a hand-in and read the email.

**Acceptance Scenarios**:

1. **Given** a review decision, **When** it is saved, **Then** the learner has an in-app notice at once and an email within one minute.
2. **Given** an optional email switched off, **When** its event happens, **Then** only the in-app notice appears.
3. **Given** the email service is down, **When** an email is due, **Then** it is sent when the service returns, once.

---

### User Story 2 - Open only safe files (Priority: P1)

A hand-in is scanned before anyone can download it.

**Why this priority**: Reviewers open files from people they do not know.

**Independent Test**: Hand in a clean file and the standard harmless test virus file.

**Acceptance Scenarios**:

1. **Given** a clean file, **When** the scan ends, **Then** reviewers can download it.
2. **Given** a file that fails the scan, **When** the scan ends, **Then** it is deleted, the learner is told and the attempt does not count.
3. **Given** a download link, **When** it is opened after 5 minutes, **Then** it no longer works.

---

### User Story 3 - Be reminded to review (Priority: P2)

The full story, with all its scenarios, is baseline story 10, "Review what was learned, with reminders". This feature must satisfy the scenarios below.

**Why this priority**: Reviews only help if they happen on time.

**Independent Test**: Finish a module and move the clock.

**Acceptance Scenarios**:

1. **Given** a review due today, **When** the hour comes, **Then** one reminder is sent, never two.

---

### User Story 4 - Take or delete my data (Priority: P2)

The full story, with all its scenarios, is baseline story 14, "Manage my own account". This feature must satisfy the scenarios below.

**Why this priority**: It is people's right.

**Independent Test**: Download the data, then delete the account.

**Acceptance Scenarios**:

1. **Given** a download request, **When** the job ends, **Then** the file holds the profile, progress, hand-ins and certificates.
2. **Given** a deleted account, **When** the job ends, **Then** no name, email or upload of that person is left, except in backups until those expire.

### Edge Cases

- A job runs twice.
- The worker stops in the middle of a job.
- An email address bounces repeatedly.
- A learner deletes their account while their file is being scanned.
- A demo expires while its visitor is active.

## Requirements *(mandatory)*

### Functional Requirements

- **008-R01**: Slow work MUST be jobs that survive a restart, are retried and are safe to run twice. (FR-079)
- **008-R02**: Every message in the baseline's table MUST be sent, recorded, retried and, where allowed, able to be switched off. (FR-090, FR-091, FR-092)
- **008-R03**: Private files MUST be scanned and reachable only through short-lived links after a permission check. (FR-057)
- **008-R04**: Authors MUST be able to upload pictures, audio and video. (FR-082)
- **008-R05**: Reminders MUST be sent once for each due review. (FR-051, FR-090)
- **008-R06**: People MUST be able to download their data and delete their account. (FR-095)
- **008-R07**: Data past its period MUST be removed every night. (FR-006, FR-096)
- **008-R08**: Course audio and slides MUST keep their addresses.

### Key Entities

Notification, Background job, File, Email record. Described in the [data model](../003-database/data-modeling.md).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **008-S01**: 95% of project-result emails are handed to the email service within one minute.
- **008-S02**: No file is downloadable before a clean scan, shown by a test.
- **008-S03**: Running every job twice changes nothing the second time, shown by tests.

## Assumptions

- Uses the web address and Resend account set up in 004 for real sending. It can be built and tested without them.
- Online, files are in Cloudflare R2 and jobs are delivered by pg-boss ([research.md](../001-platform-baseline/research.md) R-16 and R-18).
