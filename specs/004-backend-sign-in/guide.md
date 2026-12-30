# Phase 3 coding guide: Backend sign-in

**Goal:** Sign in with an emailed code, Google or the demo, on JWT sessions that can be ended at once.

**Needs first:** Phase 1. This phase is built before phase 2.

**Branch:** `004-backend-sign-in`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [plan.md](./plan.md): the design, the steps in detail and the checks
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../003-database/data-modeling.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. PostgreSQL and the eight sign-in tables, in `packages/db`
2. JWT, session guard, same-origin check and limits in `apps/api/src/core/`
3. Codes: request, verify, limits, and sending through Resend
4. Demo sessions, and keeping the demo's learner record at sign-up
5. Google sign-in
6. Account operations: name, email, devices
7. `admin:create`, and test people for developers' computers
8. The new login form and the account page, shown when the switch is on
9. Security pass and real-email test

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`lib/server/accounts.ts`, `learner.ts`, `admin.ts` and `app/login/actions.ts` are the behaviour to replace. `lib/landing.ts` and the demo take-over rule (`askAgain`) carry over.

**Tables used:** `users`, `login_codes`, `sessions`, `learners`, `user_roles`, `request_limits`, `email_log`, `audit_log`.

**API operations:**

| Operation | Who | Does |
|---|---|---|
| `GET /api/auth` | anyone | Say who is signed in |
| `DELETE /api/auth` | anyone | Sign out of this browser |
| `POST /api/auth/code` | anyone | Send a six-digit sign-in code to an email address |
| `POST /api/auth/code/verify` | anyone | Check the code and sign in |
| `POST /api/auth/name` | account | Give a new account its name |
| `GET /api/auth/google` | anyone | Go to Google to sign in |
| `GET /api/auth/google/callback` | anyone | Come back from Google and sign in |
| `POST /api/auth/demo` | anyone | Start the free demo |
| `POST /api/auth/sign-out-everywhere` | account | End every session of this person |
| `GET /api/account` | account | Show my account |
| `PATCH /api/account` | account | Change my name or which emails I get |
| `POST /api/account/email` | account | Ask to change my email address |
| `POST /api/account/email/verify` | account | Confirm the new email address |
| `GET /api/account/sessions` | account | List the devices I am signed in on |
| `DELETE /api/account/sessions/{sessionId}` | account | Sign one device out |

## Watch out for

- Answer the same, and take about the same time, whether or not an email has an account.
- Store codes only as hashes, never store a token, and never log either.
- Never trust a token without its session record.
- Keep the password form until phase 5: it is still used when the switch is off.
- Let the database create the account once when two sign-ups race.

## Prove it works

- Every wrong-code case
- A copied cookie stops working after signing out
- Demo progress survives sign-up
- No code or cookie value in any log
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

PostgreSQL 17 or Docker on this computer. A Resend account and a web address whose settings you can change, for real email. A Google sign-in client, for the Google part only.
