# Nebula KnowLab Constitution

## Core Principles

### I. People approve everything a learner sees

- AI MUST only draft. Every AI-written part stays marked "not checked" until a person confirms it,
  and unchecked parts MUST block sending for review and publishing.
- Nothing reaches learners without approval by a second person. The check MUST compare accounts,
  never display names, and MUST apply to modules, field versions and goal projects alike.
- A published version MUST never be edited. A change is a new numbered version.
- The platform MUST never write lesson content for a learner at request time.

Rationale: certificates only mean something if everyone learned checked content.

### II. One core, many field versions

- Objectives, definitions, pre-check, quiz and cheat sheet are the core and MUST be the same for
  every learner of a module.
- A field version MAY change only the setting: the hook, examples, worked example and practice.
  It MUST keep the core's shape (same steps, same task kinds, same number of options, right answer
  in the same place) and MUST stop being served the moment it no longer fits.
- Progress, reviews and results MUST belong to the module, not to a field version, so a learner
  can switch field without losing anything.

Rationale: a pass has to mean the same thing for a nurse and an accountant.

### III. The backend decides

- Answer keys MUST never be sent to the browser before an answer is given.
- Marking, locks, prerequisites, limits and every permission MUST be enforced by the backend on
  every request. Hiding a button is never an access control.
- A person's role MUST be read fresh on each request, so a role change or suspension applies at
  their next click.
- Related changes MUST save together or not at all (for example accepting a project and issuing
  its certificate).

Rationale: learners and staff must be able to trust results, and a browser can be altered.

### IV. Privacy by default

- Collect the least data that the feature needs, and keep it only for the period the
  specification states.
- Names, emails and other personal details MUST never be sent to an AI model. Questions that seem
  to hold personal details MUST be refused before any model reads them.
- The text of a learner's question to Orbi MUST NOT be stored.
- Insights MUST count learners and never name them. A manager MUST only ever see learners of
  their own organisation, enforced in one shared place and covered by tests.
- Passwords are not used. Sign-in codes and session values MUST be stored only as hashes, and
  MUST never appear in logs.
- An uploaded file MUST stay private and MUST NOT be downloadable until its scan is clean.
- A person MUST be able to download their data and delete their account.

Rationale: learners describe real problems from their work; the platform must deserve that.

### V. Specification first, tested always

- Every feature starts as a specification with acceptance scenarios, then a plan, then tasks.
  Code that no specification asks for MUST NOT be written.
- A change is finished only when its acceptance scenarios pass in the running application, not
  when the code compiles.
- Behaviour that already works MUST be recorded as tests before it is moved or rewritten, and
  those tests MUST still pass afterwards.
- Rules that can block a learner (path building, locks, marking, permissions, moving data) MUST
  have automated tests.
- The specification MUST be changed first when a decision changes.

Rationale: the platform is being rebuilt underneath working screens; tests are the safety net.

### VI. Small, safe, reversible steps

- Work MUST happen on a branch and reach `main` only through a reviewed pull request. Nobody
  commits to `main` directly.
- Each pull request MUST leave the application working.
- A change to stored data MUST be repeatable, MUST be checked by comparing before and after, and
  MUST have a backup taken first.
- A release MUST be undoable by returning to the previous version.

Rationale: small steps keep mistakes cheap and learners' progress safe.

### VII. One polished, plain-spoken product

- New screens MUST use the existing design system (tokens, type, components), work in light and
  dark, on a phone, with a keyboard and a screen reader, and respect reduced motion. The target
  is WCAG 2.2 level AA.
- Words on screen MUST be plain, and MUST only promise what the product does.
- Recorded narration MUST have captions and a transcript.
- Course slides carry no logo and use one narrator voice throughout.

Rationale: it should feel like one product made by people who cared about every corner.

### VIII. Simple and affordable to run

- Add a service, a library or a table only when a requirement in the specification needs it.
- Pay for each stage only when it starts: build on a local database, and size servers from
  measurements.
- Prefer one database doing several jobs over several specialised stores, until measurements say
  otherwise.

Rationale: a small team has to be able to run, understand and afford the whole system.

## Technology and Architecture Constraints

- **Shape:** a web application (Next.js, React, TypeScript) that renders pages only; a separate
  backend API (NestJS, TypeScript); a background worker; and a shared TypeScript package holding
  the types and rules both sides use. One repository holds all four.
- **Data:** PostgreSQL is the one place records are kept, accessed through Drizzle. Files live in
  object storage, and the database keeps only their details.
- **Hosting:** open-source tools on one server, run with Coolify, behind Cloudflare, which also
  stores the files. Google is used only for Gemini and the optional Google sign-in. Hosting MUST
  stay replaceable: standard PostgreSQL, containers and S3 storage.
- **AI:** Gemini, behind a provider interface so the model can be changed without touching
  features. Every AI feature MUST work, with a sensible fallback, when no model is available.
- **Email:** a transactional email service (Resend).
- **One address:** browsers reach the backend under `/api/` on the same web address as the pages.
- **Secrets** live only in the secret store or a local, git-ignored file. They MUST never be
  committed, logged or pasted into a conversation.
- **Out of scope until the specification says otherwise:** payments, company single sign-on,
  SCORM and LTI, native mobile apps.

## Development Workflow and Quality Gates

1. **Specify, plan, tasks, build, converge**, one feature at a time, using Spec Kit.
2. **Before a pull request is opened:** type checks, lint and all automated tests pass, and the
   feature's acceptance scenarios have been run in the real application.
3. **Review:** every pull request is read by someone who did not write it, against the
   specification and this constitution.
4. **Each new feature** is checked against the features already built, so nothing built earlier
   stops working.
5. **Before real learners:** subject experts read each field version, a person listens to the
   narration, backups and a practice restore are in place, and development accounts and codes
   are gone.
6. **Commit and push only when the project owner asks.**

## Governance

- This constitution overrides other practices when they conflict. Plans and tasks are checked
  against it, and a conflict is fixed in the plan, not explained away.
- **Amending:** propose the change in a pull request that states the reason and what existing
  work it affects. The project owner approves it.
- **Versioning:** MAJOR when a principle is removed or redefined, MINOR when a principle or
  section is added or widened, PATCH for clearer wording.
- **Review:** every specification, plan and pull request states that it complies, or names the
  exception and why it is justified.
- Day-to-day guidance for coding agents is in `AGENTS.md`.

**Version**: 1.1.0 | **Ratified**: 2026-12-29 | **Last Amended**: 2026-12-30
