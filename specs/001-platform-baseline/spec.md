# Feature Specification: Nebula KnowLab, the complete platform

**Feature Branch**: `spec/platform`

**Created**: 2026-12-29

**Status**: Draft

**Input**: User description: "Create a plan to complete this entire LMS platform for the entire backend system along with the front-end system and the entire workflow of the application itself. Write the spec for this entire application to be built along with the architectural diagrams, system diagrams, documentation, database schema design and data modelling design."

## About this document

This is the baseline specification for the whole product. It says **what** the finished platform does and **why**, for every person who uses it. How it is built is in [plan.md](./plan.md), [architecture.md](./architecture.md), [data-modeling.md](../003-database/data-modeling.md) and [contracts/](./contracts/). The order of building is in [roadmap.md](./roadmap.md), and each step there has its own specification (`specs/002-…` to `specs/012-…`).

Each user story carries a **Today** line: *Built* (works in the current application and must keep working), *Partly built*, or *New*.

**The product in one paragraph.** Nebula KnowLab teaches working people through small modules that people have written and checked. A learner answers a few questions, chooses a goal project, and gets a personal path of modules that leads to it. Every module teaches the same core ideas to everyone, set in examples from the learner's own field. A person reviews the learner's project work, and a certificate is issued when the final project is accepted. Staff write, review and publish all content in the Content Studio. Organisations can invite their people and follow their progress.

**People**

| Person | Who they are |
|---|---|
| Demo visitor | Tries the platform without an account for 7 days |
| Learner | Has an account and learns |
| Manager | Invites learners to their organisation and sees their progress |
| Author | Writes modules, field versions and goal projects |
| Reviewer | Approves content and marks learners' project work |
| Admin | Manages people, roles and organisations |
| Operator | Releases new versions and keeps the service healthy |

One person can hold several of these roles.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign in with a code sent by email (Priority: P1)

A person types their email address and receives a six-digit code. Typing the code signs them in, or creates their account if they are new. There is no password. They can use a Google account instead, or try a free demo without an account.

**Why this priority**: Nothing else can be trusted until the platform knows who someone is. Today's password login has no email check and no reset.

**Today**: Partly built. Login page, demo and two roles exist, with passwords.

**Independent Test**: Sign up with a new email, sign out, sign in again, and confirm that an old or wrong code is refused.

**Acceptance Scenarios**:

1. **Given** a new email address, **When** the person requests a code and types it correctly within 10 minutes, **Then** an account is created, they are asked for their name, and they land on the first questions.
2. **Given** an existing learner, **When** they sign in with a correct code, **Then** they land on the page they asked for, or their dashboard.
3. **Given** a code was sent, **When** the person types a wrong code five times, **Then** that code stops working and they must request a new one.
4. **Given** a code was requested in one browser, **When** it is typed in a different browser, **Then** it is refused.
5. **Given** any email address, registered or not, **When** a code is requested, **Then** the page shows the same message, so nobody can learn who has an account.
6. **Given** a signed-in person, **When** they choose "Sign out everywhere", **Then** every device they were signed in on is signed out, including a copied session.
7. **Given** a demo visitor with progress, **When** they create an account, **Then** their learning progress is kept and they are asked the first questions again.
8. **Given** a person whose Google account has the same confirmed email, **When** they use Google sign-in, **Then** they reach the same account.

---

### User Story 2 - Answer the first questions and get a personal dashboard (Priority: P1)

A new learner meets Orbi, gives a name, picks a field and role, describes a problem they face, sets hours a week and a target, and answers seven short questions about what they need. The dashboard that follows is set up from those answers and recommends modules, each with its reasons.

**Why this priority**: These answers decide which examples, goal projects, schedule and settings the learner gets.

**Today**: Built. Since 2026-12-29 seven questions about what the learner needs replace the learning-style cards. Two sentences in other steps still promise things that do not happen.

**Independent Test**: Complete the questions as a nurse with 3 hours a week and confirm the dashboard, suggested goal projects and module examples reflect healthcare and that pace.

**Acceptance Scenarios**:

1. **Given** a new learner, **When** they finish or skip the questions, **Then** they reach the dashboard and are not asked again on their next visit.
2. **Given** a learner who typed a field that is not listed, **When** it matches a known field, **Then** that field's examples are used; otherwise the general version is used.
3. **Given** a learner answered the seven questions, **When** they reach the dashboard, **Then** up to three modules they can take are recommended, best first, each with the answers it rests on; nothing about writing software is recommended to somebody who avoids technical tools.
4. **Given** every sentence and card in the questions, **When** a learner reads it, **Then** what it promises is what the platform does.
5. **Given** a learner changes an answer later, **When** they save, **Then** their path, suggestions and settings follow the new answer without losing progress.

---

### User Story 3 - Choose a goal project and follow a path (Priority: P1)

The learner sees published goal projects ranked by fit, chooses one, and gets an ordered path of modules spread over weeks, with the project's milestones between them.

**Why this priority**: The path is how a learner knows what to do next and why.

**Today**: Built.

**Independent Test**: Choose a goal project and confirm the modules appear in the right order with a finish date that matches the weekly hours.

**Acceptance Scenarios**:

1. **Given** published goal projects, **When** the learner opens "My path" with no goal, **Then** projects are listed best fit first for their field and problem.
2. **Given** a chosen project, **When** the path is built, **Then** every module a milestone needs is included, modules that must come first are placed before them, and the plan by week uses the learner's hours.
3. **Given** a learner changes their goal, **When** the new path is built, **Then** finished modules and earlier hand-ins are kept.
4. **Given** the project or one of its modules has changed since the path was built, **When** the learner opens the path, **Then** it is rebuilt and progress is kept.
5. **Given** a learner with no goal, **When** they browse the library, **Then** they can still open and finish any published module that is not locked.

---

### User Story 4 - Take a module (Priority: P1)

The learner works through a problem, narrated concept lessons, a worked example, guided practice and a quiz. Examples come from their field. The platform checks every answer and gives feedback.

**Why this priority**: This is the learning itself.

**Today**: Built for the five AI modules in general, healthcare, finance and IT versions.

**Independent Test**: Finish one module from pre-check to quiz in the healthcare version and confirm it is marked complete and its reviews are planned.

**Acceptance Scenarios**:

1. **Given** a module whose required modules are not finished, **When** the learner opens it, **Then** it stays locked and names what to finish first.
2. **Given** a learner in healthcare and an approved healthcare version, **When** they open the module, **Then** stories and practice come from healthcare while objectives, pre-check and quiz are the same as everyone's.
3. **Given** the optional pre-check, **When** the learner passes it, **Then** the module counts as known; when they get some right, lessons they know become short recaps.
4. **Given** any question, **When** the learner answers, **Then** the result and feedback come from the platform, and the correct answer was not available in the browser beforehand.
5. **Given** a wrong answer, **When** the learner tries again, **Then** a hint is offered after one try and the answer can be shown after two.
6. **Given** every stage finished and the quiz passed at the module's pass mark, **When** the learner finishes, **Then** the module is complete, and stays complete when a new version is published.
7. **Given** a learner part-way through, **When** a new version is published, **Then** they restart that module with a notice.
8. **Given** a learner switches the field their examples come from, **When** they return to any module, **Then** the new field applies everywhere and no progress is lost.
9. **Given** a learner closes the browser mid-module, **When** they return on another device, **Then** they continue where they stopped.

---

### User Story 5 - Hand in project work and earn a certificate (Priority: P1)

As modules are finished, milestones of the goal project open. The learner hands in a write-up, a link or a file. A reviewer accepts it or asks for changes. When the final project is accepted, a certificate is issued.

**Why this priority**: The project is the proof that the learning can be used, and the certificate is what the learner takes away.

**Today**: Partly built. No virus scan, no emails, no page listing a learner's certificates.

**Independent Test**: Finish the modules for a milestone, hand in a file, have a reviewer ask for changes, hand in again, get it accepted, and reach the certificate after the final project.

**Acceptance Scenarios**:

1. **Given** a milestone whose modules are finished or tested out, **When** the learner opens the project, **Then** that milestone accepts a hand-in and later ones stay locked.
2. **Given** a file of an allowed type up to 10 MB, **When** it is handed in, **Then** it is stored privately and nobody can download it until it has been scanned and found clean.
3. **Given** a hand-in waiting for review, **When** a reviewer asks for changes with feedback, **Then** the learner is told, sees the feedback, and can hand in again; every attempt is kept.
4. **Given** every module finished and every milestone accepted, **When** the final project is accepted against every row of the marking guide, **Then** a certificate is issued in the same step.
5. **Given** a certificate, **When** anyone opens its link, **Then** they see the learner's name, project, modules, skills, date and reviewer, and can confirm it is genuine.
6. **Given** a learner, **When** they open "My certificates", **Then** every certificate they have earned is listed.

---

### User Story 6 - Write a module and have a second person publish it (Priority: P1)

An author creates or edits a module in the Studio, previews it as a learner, and sends it for review. A different person reads it, comments, and publishes it. Publishing saves a numbered version that can never be edited.

**Why this priority**: All content reaches learners this way, and the second-person rule is the platform's quality promise.

**Today**: Built, but every staff member is an admin, the second-person check compares names, and some parts of a module can only be edited as files.

**Independent Test**: As an author, create a module and send it for review; as the same author, confirm publishing is refused; as a reviewer, publish it and confirm learners see it.

**Acceptance Scenarios**:

1. **Given** a draft with problems, **When** the author sends it for review, **Then** the problems are listed and it stays a draft.
2. **Given** a module in review, **When** the person who sent it tries to publish it, **Then** it is refused, on every environment, whatever their other roles.
3. **Given** open comments, **When** a reviewer tries to publish, **Then** it is refused until every comment is resolved.
4. **Given** a reviewer publishes, **When** it is saved, **Then** it becomes the next numbered version, the earlier versions are unchanged, and history records who did it.
5. **Given** two people editing the same draft, **When** the second saves, **Then** they are told someone else changed it, and nothing is overwritten.
6. **Given** any part of a module a learner can see (including in-tool tasks, animated scenes, Ask Orbi answers, recaps and the own-work task), **When** an author opens the editor, **Then** they can edit it there.
7. **Given** a module used by a live goal project, **When** someone tries to archive it, **Then** it is refused with the reason.

---

### User Story 7 - Review learners' project work (Priority: P1)

A reviewer opens the queue of hand-ins, reads the work beside the task and earlier attempts, and decides "meets the bar" or "needs changes" with written feedback.

**Why this priority**: Learners are blocked until someone reviews their work.

**Today**: Built. No assignment, no notification to reviewers, and the learner is not told the result.

**Independent Test**: Hand in work as a learner, then as a reviewer accept one milestone and ask for changes on another, and confirm the learner sees both outcomes.

**Acceptance Scenarios**:

1. **Given** hand-ins waiting, **When** a reviewer opens the queue, **Then** the longest-waiting work is first.
2. **Given** a final project, **When** the reviewer marks any row of the marking guide as not met, **Then** the decision can only be "needs changes", and feedback of at least 10 characters is required.
3. **Given** a reviewer who is also the learner, **When** they open their own hand-in, **Then** they cannot review it.
4. **Given** a decision is saved, **When** the learner next opens the platform, **Then** they see the result, and an email has been sent to them.

---

### User Story 8 - Invite staff and set roles (Priority: P1)

An admin invites a person by email as an author, reviewer or admin. The person accepts by signing in with that email. Admins can change roles or suspend someone. Staff confirm a second step with an authenticator app.

**Why this priority**: It replaces the shared admin code, which can leak and does not say who used it, and it makes the author and reviewer roles real.

**Today**: New.

**Independent Test**: Invite a reviewer, accept the invitation, confirm the reviewer can mark work but cannot manage people, then suspend them and confirm their next click is refused.

**Acceptance Scenarios**:

1. **Given** an admin sends an invitation, **When** the person opens it within 7 days and signs in with the invited email, **Then** they get the role and the grant is recorded with who gave it.
2. **Given** an invitation that was used or is older than 7 days, **When** it is opened, **Then** it is refused and the person is told to ask for a new one.
3. **Given** each role, **When** that person tries each staff action, **Then** only the actions in the roles table (FR-070) succeed.
4. **Given** a staff member is suspended or loses a role, **When** they next click anything, **Then** the change applies.
5. **Given** a staff member signs in, **When** their email code is correct, **Then** they must also enter a code from their authenticator app, or a one-time recovery code.
6. **Given** a new installation, **When** the operator runs the one-time command, **Then** the first admin is created and no shared code exists anywhere.

---

### User Story 9 - Ask Orbi a question about the module (Priority: P2)

Inside a module, the learner types a question. Orbi answers from the module's own checked content, says which lesson to look at, and says so when the module does not cover it.

**Why this priority**: It removes the moment where a learner is stuck with nobody to ask, without risking unchecked answers.

**Today**: Partly built. Checked answers work. Live AI answers exist in code but have never run.

**Independent Test**: Ask a question the module covers, one it does not, and one containing an email address, and confirm the three different outcomes.

**Acceptance Scenarios**:

1. **Given** a question matching a checked answer, **When** it is asked, **Then** that answer is given.
2. **Given** a signed-in learner and a question with no checked answer, **When** the AI can answer from the module's text, **Then** a short answer is shown, marked as AI, with its lesson.
3. **Given** the AI is slow, unavailable or says the module does not cover it, **When** the learner waits, **Then** they get the closest checked answer or a plain "not covered" with three suggested questions.
4. **Given** a question that seems to hold personal details, **When** it is sent, **Then** it is refused before any AI reads it.
5. **Given** any question, **When** it has been answered, **Then** only the fact that a question was asked is recorded, never its words.

---

### User Story 10 - Review what was learned, with reminders (Priority: P2)

One, three and seven days after finishing a module, the learner gets a short unscored review of its practice questions, and an email reminder when one is due.

**Why this priority**: Spaced review is the strongest, cheapest help for memory the platform has.

**Today**: Built, except the reminder.

**Independent Test**: Finish a module, move the clock forward a day, and confirm the review is due, a reminder was sent once, and doing it plans the next.

**Acceptance Scenarios**:

1. **Given** a finished module, **When** one day has passed, **Then** a review of four questions (six if the learner asked for more practice) is due.
2. **Given** a due review, **When** the day begins, **Then** one reminder email is sent, unless the learner has turned reminders off.
3. **Given** a review done late, **When** it is completed, **Then** the next review moves back by the same delay.
4. **Given** a learner turned spaced review off, **When** modules are finished, **Then** no reviews or reminders are created.

---

### User Story 11 - Add a version of a module for a field (Priority: P2)

An author opens a published module and writes a version for a field such as healthcare, by hand or from an AI draft, beside the general version. A different person approves it. Learners in that field then see it.

**Why this priority**: Field versions are what make the platform personal, and today they can only be written as files by a developer.

**Today**: Partly built. Reading, approving and serving work for healthcare, finance and IT. Writing in the Studio and AI drafts do not exist.

**Independent Test**: Draft a manufacturing version of one module in the Studio, have a second person approve it, and confirm a learner in manufacturing sees it while the quiz is unchanged.

**Acceptance Scenarios**:

1. **Given** a published module, **When** an author writes a field version in the Studio, **Then** only the hook, examples, worked example and practice can change.
2. **Given** a draft whose shape differs from the module's, **When** approval is attempted, **Then** it is refused and the differences are listed.
3. **Given** the writer of a version, **When** they try to approve it, **Then** it is refused.
4. **Given** the module later changes shape, **When** a learner in that field opens it, **Then** they get the general version, and the Studio shows the field version needs updating.
5. **Given** each approval, **When** it is saved, **Then** the approved copy is kept as a numbered version.

---

### User Story 12 - Draft with AI, checked by a person (Priority: P2)

An author asks for an AI draft of one part of a module, or all of it, from their notes. The work happens in the background. Each drafted part is marked "not checked" until a person confirms it.

**Why this priority**: It cuts authoring time sharply, while principle I keeps quality in human hands.

**Today**: Partly built. The drafting code and screens exist but have never run with a model, and the author must keep the page open.

**Independent Test**: Request a whole-module draft, close the page, return to find every part drafted and marked unchecked, and confirm sending for review is refused until each is confirmed.

**Acceptance Scenarios**:

1. **Given** an author requests a draft, **When** they leave the page, **Then** the draft continues and they are told when it is ready.
2. **Given** a drafted part, **When** the author has not confirmed it, **Then** sending for review and publishing are refused.
3. **Given** no AI model is available, **When** a draft is requested, **Then** the author gets a plain message and nothing is lost.
4. **Given** an author's notes, **When** they are sent to the model, **Then** no learner data and no personal details are included.
5. **Given** a staff member, **When** they exceed the drafting limit, **Then** they are told when they can try again.

---

### User Story 13 - Bring an organisation onto the platform (Priority: P2)

An admin creates an organisation and names its first manager. The manager invites their people by email and sees how each of them is progressing.

**Why this priority**: Organisations are half of the intended audience, and none of this exists.

**Today**: New.

**Independent Test**: Create two organisations, invite learners to each, and confirm each manager sees only their own people.

**Acceptance Scenarios**:

1. **Given** a manager invites an email address, **When** that person signs in with it, **Then** they become a learner in that organisation.
2. **Given** a manager opens their organisation's page, **When** it loads, **Then** they see each member's path, modules finished, project status and certificates, and never their answers, questions or written work.
3. **Given** a manager of organisation A, **When** they request anything about a learner of organisation B, **Then** it is refused.
4. **Given** a learner leaves or is removed from an organisation, **When** they sign in, **Then** their progress and certificates are still theirs, and the manager no longer sees them.
5. **Given** a manager, **When** they export their organisation's progress, **Then** they receive a file of the same figures they can see.

---

### User Story 14 - Manage my own account (Priority: P2)

A person can change their name and email, see which devices are signed in, choose which emails they get, download their data, and delete their account.

**Why this priority**: People must be able to correct, take and remove their own data.

**Today**: New.

**Independent Test**: Change the email (confirming with a code at the new address), sign out one device, download the data, and delete the account.

**Acceptance Scenarios**:

1. **Given** a new email address, **When** the person confirms a code sent to it, **Then** the email changes and the old address is told.
2. **Given** the list of signed-in devices, **When** the person ends one, **Then** that device is signed out at its next click.
3. **Given** a request to download data, **When** it is ready, **Then** the person receives their profile, progress, hand-ins and certificates in a file.
4. **Given** a person deletes their account, **When** 30 days have passed, **Then** their personal details and uploads are gone, and what remains for statistics cannot be linked to them.

---

### User Story 15 - Be told when something needs me (Priority: P2)

People get an email, and see a notice in the app, when something they are waiting for happens or something is waiting for them.

**Why this priority**: Without it, learners keep checking for results and reviewers do not know work is waiting.

**Today**: New.

**Independent Test**: Trigger each event in FR-090 and confirm one email and one in-app notice reach the right person.

**Acceptance Scenarios**:

1. **Given** a hand-in is reviewed, **When** the decision is saved, **Then** the learner gets an email and an in-app notice with the result.
2. **Given** new work is waiting, **When** a hand-in or a module review arrives, **Then** reviewers see it in the Studio and receive at most one summary email a day.
3. **Given** a person turned a kind of email off, **When** that event happens, **Then** no email is sent, and the in-app notice still appears.
4. **Given** an email fails to deliver, **When** the failure is reported, **Then** it is recorded and retried, and repeated failures are visible to the operator.

---

### User Story 16 - Write a goal project and have it reviewed (Priority: P2)

An author builds a goal project: brief, milestones, the modules each milestone needs, deliverables and a marking guide. A second person approves it before it is published.

**Why this priority**: Goal projects shape every path, and today any admin can publish one alone and earlier versions are lost.

**Today**: Partly built. Editor and publishing exist, without review or kept versions.

**Independent Test**: Create a goal project, confirm its author cannot publish it, have a reviewer publish it, edit it, and confirm the earlier version is still kept.

**Acceptance Scenarios**:

1. **Given** a draft goal project, **When** its author tries to publish it, **Then** it is refused.
2. **Given** a published project is edited and published again, **When** a learner who chose the earlier version opens their path, **Then** the path is rebuilt on the new version and their accepted milestones are kept.
3. **Given** a milestone names a module that is not published, **When** the project is sent for review, **Then** the problem is listed.

---

### User Story 17 - Learn from results (Priority: P2)

Staff open Insights to see how each module performs: who starts, who finishes, where learners stop, and which questions most people miss, per field version.

**Why this priority**: It tells authors what to fix.

**Today**: Built. Demo visitors and staff are counted as learners, and every visit recounts 90 days.

**Independent Test**: Generate known activity and confirm the figures match, with no learner named.

**Acceptance Scenarios**:

1. **Given** learning activity, **When** staff open Insights, **Then** they see counts for the last 90 days and no name, email or identifier of any learner.
2. **Given** activity by demo visitors and previews by staff, **When** Insights is shown, **Then** it is not counted as learner activity.
3. **Given** a question that under 60% of at least three learners got right first time, **When** Insights is shown, **Then** it is listed as a question to look at.

---

### User Story 18 - Make narration and slides from the Studio (Priority: P3)

An author asks for narration and narrated slides for a module. They are made in the background in the course's one narrator voice. The author listens, fixes words where needed, and approves.

**Why this priority**: Today only a developer with special tools can make them, which blocks every new module.

**Today**: New in the Studio. Scripts on one computer make them now.

**Independent Test**: Request narration for one lesson, listen to it in the Studio, change one sentence, and confirm only that sentence is recorded again.

**Acceptance Scenarios**:

1. **Given** a module with lesson text, **When** narration is requested, **Then** the author can keep working and is told when it is ready.
2. **Given** one sentence changes, **When** narration is requested again, **Then** only the changed parts are recorded again.
3. **Given** narration that nobody has approved, **When** a learner opens the lesson, **Then** they get the text version with captions, never unchecked audio.
4. **Given** any narrated lesson, **When** a learner opens it, **Then** captions and a transcript are available.

---

### User Story 19 - Keep the service healthy and release safely (Priority: P3)

An operator releases a new version only after automatic tests pass, can go back to the previous version quickly, sees errors as they happen, and can restore data from a backup.

**Why this priority**: Real learners' progress and certificates must not be lost or left behind a broken release.

**Today**: New. Releases are made by hand to a trial host.

**Independent Test**: Open a pull request with a failing test and confirm it cannot be released; release a good one, then return to the previous version; restore yesterday's data into a test copy.

**Acceptance Scenarios**:

1. **Given** a change with a failing test, **When** it is proposed, **Then** it cannot be merged or released.
2. **Given** a release that raises errors, **When** the operator returns to the previous version, **Then** learners are back on it within 10 minutes and no data is lost.
3. **Given** the data of any moment in the last 7 days, **When** a restore is run, **Then** a working copy with that data is available.
4. **Given** existing content (modules, versions, field versions, goal projects), **When** it is moved to the new platform, **Then** every item is present and identical, checked automatically.

---

### User Story 20 - A polished product in every corner (Priority: P3)

Every screen works on a phone, in light and dark, with a keyboard and a screen reader. Errors and waiting are explained in plain words. Nothing on screen is left over from earlier versions.

**Why this priority**: The platform should feel like one finished product.

**Today**: Partly built. No error or waiting pages, some leftover code and wording.

**Independent Test**: Walk every screen on a phone and with a keyboard only, cause an error and a slow page, and confirm each is handled.

**Acceptance Scenarios**:

1. **Given** something fails, **When** the person sees the result, **Then** a plain message says what happened and what to do next, and their work is not lost.
2. **Given** any screen, **When** it is used with a keyboard and a screen reader, **Then** every action can be reached and understood.
3. **Given** the library, **When** a learner searches or filters by topic, level or status, **Then** matching modules are shown.

### Edge Cases

- The email service is slow or down: people already signed in are unaffected; new sign-ins see a plain message, and Google sign-in still works.
- A sign-in code lands in spam or arrives after 10 minutes: the person can request a new one, at most one a minute and five an hour.
- Two reviewers decide on the same hand-in at the same moment: the first decision stands and the second is told.
- A learner hands in again while a reviewer is reading the earlier attempt: the reviewer's decision is refused with a notice, and they read the new attempt.
- A module is archived while learners are part-way through: they can finish it; nobody new can start it.
- A field version stops fitting while a learner is mid-module: they continue in the general version with their progress.
- A manager is also a learner in the same organisation: they see their own progress like any learner.
- A person is invited to an organisation while they already belong to another: the invitation is refused with an explanation (see Assumptions).
- An uploaded file fails its scan: the learner is told, the file is deleted, and the attempt is kept in the history but does not count.
- A background job (AI draft, narration, email) fails: it is retried, then marked failed with a reason the person can see; nothing is half-saved.
- A demo visitor's 7 days end: their data is deleted; a later sign-up starts fresh.
- The same person requests codes for many addresses, or many people request codes for one address: limits apply to both.
- An account is deleted while it has work waiting for review: the hand-ins are removed and leave the queue.
- The last admin tries to remove their own admin role: it is refused.

## Requirements *(mandatory)*

### Functional Requirements

**Sign-in and sessions**

- **FR-001**: People MUST sign in with a six-digit code sent to their email address. The code works once, for 10 minutes, only in the browser that asked for it. A new code cancels the one before in the same browser, never one that somebody else asked for.
- **FR-002**: The platform MUST NOT use or store passwords.
- **FR-003**: Signing up and signing in MUST be the same steps, and the page MUST show the same message for every email address.
- **FR-004**: Five wrong codes MUST cancel the code. For one email in an hour, ten wrong codes MUST pause emailed codes, and at most one code a minute and five an hour are sent. A browser that has signed in with that email before is counted by itself, so nobody else can use up its tries. All other browsers are counted for each network, and together may not pass 30 wrong codes and 15 sent codes an hour. There is a further limit for each network address.
- **FR-005**: People MUST be able to sign in with a Google account, which joins the existing account when Google confirms the same email. When Google does not run the address itself (it is not a Gmail address, nor one of the Google company account that is signing in), a code sent to that address MUST be typed once before the Google account is joined or a new account is made.
- **FR-006**: A visitor MUST be able to try a demo without an account. Demo data MUST be deleted after 7 days. Creating an account MUST keep the demo's learning progress.
- **FR-007**: Sessions MUST last 30 days for learners and 12 hours for staff. Signing out MUST end the session everywhere it was copied. "Sign out everywhere" MUST end all of a person's sessions.
- **FR-008**: Staff MUST also confirm a code from an authenticator app, with one-time recovery codes.
- **FR-009**: Sign-in codes and session values MUST be stored only in scrambled form and MUST never be written to logs.
- **FR-010**: After sign-in, a person MUST land on the page they asked for, or on the first questions if those are not finished, or on the Studio if they are staff and asked for nothing else.

**First questions and personal settings**

- **FR-011**: A learner MUST be able to give a name, field, role, a problem, hours a week, a target length and answers to seven questions (experience with AI, what they want from it, what goes wrong, comfort with technical tools, the AI tool they can use, the information they work with, and what success looks like), to skip, and to change any answer later.
- **FR-012**: Answers MUST be saved as the learner goes and restored on any device.
- **FR-013**: A typed field MUST be matched to a known field where possible, otherwise the general version applies.
- **FR-014**: Each of the seven questions MUST change something the learner sees: what is recommended and why, how a module opens, or which tool the practice offers. Every sentence in the questions MUST describe something the platform does.
- **FR-015**: A learner MUST be able to change player settings (pre-check offer, try first, cheat sheet, spaced review, captions, transcript) at any time.

**Library, path and schedule**

- **FR-020**: The library MUST list every published module with the learner's status (not started, in progress, finished, already known, locked), with search and filters by topic, level and status.
- **FR-021**: Published goal projects MUST be ranked for each learner by field and by words shared with their problem.
- **FR-021a**: The dashboard MUST recommend up to three modules by fixed, tested rules over the learner's answers and what authors write about each module. Every recommendation MUST give a true reason. Finished, known and locked modules are left out, and the platform MUST say so when nothing, or no project, fits.
- **FR-022**: Choosing a goal project MUST build an ordered path: the modules each milestone needs, with modules that must come first placed before them, spread over weeks by the learner's hours.
- **FR-023**: A path MUST be rebuilt when the project or its modules change, and when the learner changes goal or hours, always keeping progress and hand-ins.
- **FR-024**: "Start session" on the dashboard MUST open the next module of the learner's path, or the path page when there is no goal.

**Modules**

- **FR-030**: A module MUST have the stages problem hook, concept lessons, worked example, guided practice and quiz, with an optional scenario lab, pre-check, cheat sheet and audio overview.
- **FR-031**: A module MUST stay locked until the modules it requires are finished or tested out.
- **FR-032**: The platform MUST serve the approved version for the learner's field when one fits, otherwise the general version, and MUST let the learner switch field at any time.
- **FR-033**: Every answer MUST be checked by the platform. Correct answers MUST NOT reach the browser before the learner answers.
- **FR-034**: A hint MUST be offered after one wrong try and the answer after two.
- **FR-035**: The pre-check MUST be offered once. Passing it marks the module as known; lessons whose questions were answered correctly become recaps.
- **FR-036**: The quiz MUST require every question answered, use the module's pass mark (80% unless the author sets 50–100%), allow retakes with a different set of questions, and keep a pass.
- **FR-037**: A module MUST be complete when every stage is done and the quiz is passed.
- **FR-038**: When a new version is published, learners part-way through MUST restart that module with a notice; finished modules MUST stay finished.
- **FR-039**: Progress MUST be saved after every action and available on any device.
- **FR-040**: Tasks done in a real AI tool MUST keep the learner's pasted replies in their own browser only.
- **FR-041**: The learner MUST be able to write and save an own-work task, with a warning against client or patient details; emails and long numbers MUST be refused.
- **FR-042**: Narrated lessons MUST offer captions and a transcript.

**Ask Orbi**

- **FR-045**: Orbi MUST answer first from answers people have checked, then, for signed-in learners, from an AI model limited to the module's text, and MUST say so when the module does not cover the question.
- **FR-046**: AI answers MUST be marked as AI and name the lesson to look at.
- **FR-047**: Questions that seem to hold personal details MUST be refused before any model reads them. The words of a question MUST NOT be stored.
- **FR-048**: AI use MUST be limited for each learner, and Orbi MUST still answer from checked answers when no model is available.

**Spaced review**

- **FR-050**: Reviews MUST open 1, 3 and 7 days after a module is finished, be unscored, and use the module's practice questions, never its quiz.
- **FR-051**: A late review MUST move the next one back. A learner MUST be able to turn reviews off.

**Goal projects, hand-ins and certificates**

- **FR-055**: A milestone MUST open when its modules are finished or tested out. The final project MUST open when every module is finished and every milestone accepted.
- **FR-056**: A learner MUST be able to hand in a write-up (20–10,000 characters), a secure link, or one file of an allowed type up to 10 MB, with an optional note.
- **FR-057**: Files MUST be stored privately, checked for type and size, scanned, and downloadable only by their owner and reviewers, and only once the scan is clean.
- **FR-058**: Every attempt and every review MUST be kept. At most 10 attempts may wait between reviews.
- **FR-059**: A reviewer MUST decide "meets" or "needs changes"; "needs changes" requires feedback. The final project MUST meet every row of the marking guide to be accepted.
- **FR-060**: Nobody may review their own work. Handing in work needs an account; a demo visitor is invited to create one and keeps their progress.
- **FR-061**: Accepting the final project MUST issue the certificate in the same step.
- **FR-062**: A certificate MUST keep its wording as issued, have a public page that anyone can use to confirm it is genuine, and be revocable by an admin.
- **FR-063**: A learner MUST be able to see all their certificates in one place.

**Content Studio**

- **FR-065**: Authors MUST be able to create, copy, edit, preview, archive and restore modules, with every learner-visible part editable in the Studio.
- **FR-066**: Edits MUST save automatically and MUST never overwrite another person's change.
- **FR-067**: A module MUST move draft → in review → published, with comments by section. Sending for review requires no problems and no unchecked AI parts. Publishing requires every comment resolved and the exact draft the reviewer read.
- **FR-068**: Publishing MUST create a numbered version that is never edited, for modules, field versions and goal projects alike.
- **FR-069**: Nobody who changed the current draft of an item, however slightly, and not the person who submitted it, may approve or publish it. This MUST be checked by account, on every environment, with no setting that turns it off in production.
- **FR-070**: Permissions MUST follow this table.

| Action | Learner | Manager | Author | Reviewer | Admin |
|---|---|---|---|---|---|
| Learn and hand in projects | Yes | Yes | Yes | Yes | Yes |
| See their organisation's progress, invite and remove its learners | | Yes | | | Yes |
| Write modules, field versions and goal projects | | | Yes | | Yes |
| Request AI drafts and narration | | | Yes | | Yes |
| Comment on, approve and publish content | | | | Yes | Yes |
| Mark learners' projects | | | | Yes | Yes |
| See Insights | | | Yes | Yes | Yes |
| Manage people, roles, organisations; revoke certificates; read the audit log | | | | | Yes |

- **FR-071**: Authors MUST be able to write field versions in the Studio beside the general version; only the hook, examples, worked example and practice may differ, and the shape must match (principle II).
- **FR-072**: A field version that no longer fits its module MUST stop being served and be flagged in the Studio.
- **FR-073**: Authors MUST be able to build goal projects with milestones, needed modules, deliverables and a marking guide, and these MUST go through review like modules.
- **FR-074**: Staff MUST be able to preview any draft as a learner without it counting as learning.
- **FR-075**: A module in use by a live goal project MUST NOT be archivable. Only never-published items may be deleted.

**AI drafting and narration**

- **FR-078**: Authors MUST be able to request an AI draft of one part or a whole module, and of a field version, from their notes.
- **FR-079**: Drafting and narration MUST run in the background, survive the author leaving the page, show progress, and report failure with a reason.
- **FR-080**: Every AI-drafted part MUST be marked unchecked until a person confirms it.
- **FR-081**: Narration and narrated slides MUST be produced in one narrator voice, with no logo on slides, re-recording only what changed, and MUST be approved by a person before learners hear them.
- **FR-082**: Authors MUST be able to upload pictures, audio and video for a module in the Studio. Only listed file types are accepted, each file is checked and scanned, and a second person approves it.

**People, roles and organisations**

- **FR-085**: Admins MUST be able to invite staff by email with a role, change roles, and suspend or restore a person. Invitations work once, for 7 days.
- **FR-086**: Role changes and suspensions MUST apply at the person's next request.
- **FR-087**: Admins MUST be able to create organisations, name and remove managers, and do for any organisation what its managers can. Managers MUST be able to invite and remove learners of their own organisation, and cannot appoint managers. A member MUST be able to leave their organisation at any time.
- **FR-088**: A manager MUST see, for their own organisation only, each member's path, modules finished, project status and certificates, and MUST NOT see answers, questions, quiz details or written work. This rule MUST be enforced in one shared place.
- **FR-089**: The first admin MUST be created by a one-time operator command. No shared code may grant a role.

**Notifications**

- **FR-090**: The platform MUST send an email only for: sign-in code, invitation, email changed, account deleted. It MUST send an email and show an in-app notice for: project result, review due, draft or narration ready, content sent back with comments, work waiting for review (daily summary for reviewers), certificate issued.
- **FR-091**: People MUST be able to turn each optional kind of email off. Sign-in codes and security notices cannot be turned off.
- **FR-092**: Failed emails MUST be recorded and retried.

**Account and privacy**

- **FR-094**: Names MUST hold only letters, numbers, spaces and . ' - so they are safe everywhere they are shown or exported. Exported tables MUST NOT contain text a spreadsheet would run.
- **FR-095**: A person MUST be able to change their name and email (confirmed by a code at the new address), see and end their signed-in devices, download their data, and delete their account.
- **FR-096**: Data MUST be kept for these periods: demo data 7 days; sign-in codes 1 day; ended sessions 30 days; data downloads 7 days; email records, notices and closed invitations 90 days; finished background jobs 30 days; limit counters 1 day; learning events 24 months, then only totals; audit log 24 months; a deleted account's personal details and uploads removed within 30 days.
- **FR-097**: Personal details MUST never be sent to an AI model.

**Insights and records**

- **FR-100**: Every learning action MUST be recorded as an event: who (by learner number only), did what, to which item, with what result, when.
- **FR-101**: Insights MUST show, for the last 90 days, without naming anyone: learners, active learners, modules started and finished, quiz pass rate, average tries, where learners stop, questions to look at, hand-ins and certificates, and results per field version. Demo visitors and staff previews MUST be excluded. A staff member's own real learning counts like anyone's.
- **FR-102**: Sign-ins by staff, role changes, invitations, publishing, project decisions and certificate changes MUST be recorded in an audit log that admins can read.

**Operation**

- **FR-105**: Every change MUST pass automatic checks before release, and a release MUST be reversible.
- **FR-106**: Data MUST be backed up daily with recovery to any moment in the last 7 days.
- **FR-107**: Errors MUST be recorded where the operator can see them, without personal details.
- **FR-108**: Existing modules, versions, field versions and goal projects MUST be moved with the same identifiers and identical content. Test accounts and test activity MUST NOT be moved.
- **FR-109**: The platform MUST keep working, with limits, when the AI model or the email service is unavailable.
- **FR-110**: Every screen MUST work on a phone, in light and dark, by keyboard and with a screen reader, and MUST show a plain message for errors and for waiting.

### Key Entities

- **Person (user)**: someone with an account: email, name, status. Holds staff roles and organisation memberships.
- **Organisation**: a company or institution whose people learn together. Has members (learners and managers).
- **Invitation**: an offer of a staff role or an organisation membership to an email address.
- **Session**: one signed-in device of a person, or one demo visit.
- **Learner**: the learning identity of a person or a demo visitor: profile answers, settings, chosen field.
- **Module**: a unit of learning with a core (objectives, pre-check, quiz) and stages. Has a draft, a status, comments, history and numbered published versions.
- **Field version**: the parts of a module rewritten for one field, tied to the module's shape, with numbered approved versions.
- **Goal project**: a project with milestones, the modules each needs, deliverables and a marking guide, with numbered published versions.
- **Path**: one learner's chosen goal project and ordered modules by week.
- **Module progress**: one learner's state in one module: version, stages done, answers' results, quiz attempts, own work.
- **Review schedule**: which spaced reviews of a module a learner has done.
- **Hand-in**: a learner's work for one part of a goal project, with every attempt, file and review.
- **Certificate**: the record that a learner's final project was accepted, with its wording as issued.
- **Learning event**: one recorded learning action, used for Insights.
- **Notification**: something a person was told, by email or in the app.
- **Background job**: a piece of slow work (email, AI draft, narration, scan, clean-up) and its outcome.
- **Audit entry**: a record of a sensitive staff action.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new person goes from typing their email to their dashboard in under 3 minutes, and 95% of sign-in codes arrive within 30 seconds.
- **SC-002**: 100% of content a learner can see was approved by a person other than its writer, provable from the records.
- **SC-003**: In testing, no request by any role returns data or performs an action outside the roles table, including a manager asking about another organisation (every address tried with every role).
- **SC-004**: A learner's progress is never lost: after any action, closing the browser and returning on another device shows the same state.
- **SC-005**: Pages people use every day open in under 2 seconds on a mid-range phone on a 4G connection, with 500 learners active at once.
- **SC-006**: Every module, version, field version and goal project that exists today is present and identical after the move, checked automatically.
- **SC-007**: Learners are told the result of a hand-in within 1 minute of the reviewer's decision.
- **SC-008**: An author can take a new module from notes to "sent for review" without help from a developer, including AI drafts, pictures, field versions and narration.
- **SC-009**: A bad release is undone in under 10 minutes, and a restore from backup has been practised successfully before launch.
- **SC-010**: Every screen passes an accessibility check at WCAG 2.2 level AA with no serious findings.
- **SC-011**: With the AI model or the email service switched off, learners can still take modules, ask Orbi (checked answers) and hand in work.
- **SC-012**: Running the platform for the first 1,000 learners costs no more than the stage budget set in [research.md](./research.md).

## Assumptions

- Learners are mostly working adults using a phone or laptop with an ordinary internet connection, first in India. The language of the platform is English.
- Access is free or arranged outside the platform. There are no payments, plans or seats.
- Out of scope: company single sign-on, SCORM and LTI, native mobile apps, peer review, live classes, discussion forums, and writing new course content.
- Anyone can sign up. Only admins create organisations.
- A learner belongs to at most one organisation at a time. Their progress and certificates are their own and stay with them when they leave.
- Managers see named progress of their own members (FR-088) and nothing more detailed.
- Reviewers are subject-matter experts chosen by the admin. Any reviewer may take any waiting hand-in; there is no assignment.
- Certificates show: learner's name, goal project, modules with their length, skills, date, reviewer's name and a certificate number, and have a public checking page.
- Existing accounts, learners and activity are test data and are not moved.
- The five AI modules, their fifteen field versions and one goal project are the launch content. Field versions need a read by a subject expert, and narration needs a listen, before real learners (constitution, quality gate 5).
- The platform has its own web address that can send email.

**For the project owner to confirm.** Building can start with these defaults:

1. Anyone who changed a draft, even slightly, cannot publish it (FR-069).
2. Only admins appoint managers (FR-087).
3. A member can leave their organisation without anyone's agreement (FR-087).
4. A demo visitor cannot hand in project work (FR-060).
5. The data periods in FR-096.
6. One organisation per learner, and what managers may see (FR-088).
7. The target of 500 learners active at once (SC-005).
8. Learners are 18 or older. Google's terms for the Gemini API need this.
9. If the server is lost, the platform is back within 4 hours, missing at most the last 5 minutes (FR-106).
10. Hand-ins and media are kept in Asia-Pacific where possible, which is not promised and may not be India (FR-057).
