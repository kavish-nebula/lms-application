# Implementation Plan: Backend sign-in

**Branch**: `004-backend-sign-in` | **Date**: 2026-12-30 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/004-backend-sign-in/spec.md`

**Status**: built on 2026-12-30, except what needs the owner's accounts. See [What is built](#what-is-built).

## Summary

Three ways in: a one-time code by email (OTP), Google (OAuth), and the free demo. All three end the same way: the backend saves a session in PostgreSQL and gives the browser a signed JWT that names it. Every later request checks both, so signing out or suspending someone works at their next click.

```mermaid
flowchart LR
  otp["Emailed code"] --> person["Find or create<br/>the person"]
  google["Google"] --> person
  demo["Free demo"] --> learner["New demo learner"]
  person --> session[("Session record<br/>PostgreSQL")]
  learner --> session
  session --> jwt["JWT in a<br/>secure cookie"]
  jwt --> guard{"Every request:<br/>signature right,<br/>session live,<br/>person active?"}
  guard -->|"yes"| ok["Allowed"]
  guard -->|"no"| no["401"]
```

## Technical Context

**Language/Version**: TypeScript 5, Node.js 26

**Primary Dependencies**: NestJS 12 (already there). New: `drizzle-orm` and `pg` (database), `jose` (JWT and Google's tokens, no dependencies of its own), `zod` (request checks). Resend is called over HTTPS, without its library

**Storage**: PostgreSQL 17, eight tables

**Testing**: Vitest against a real PostgreSQL; Playwright for the login page; a stand-in for Google and for Resend

**Target Platform**: developers' computers and GitHub Actions. Going online is feature 012

**Project Type**: web application with backend

**Performance Goals**: the session check adds under 5 ms; 95% of codes arrive within 30 seconds

**Constraints**: the app works as today with the switch off; no code, token or email address in the logs

**Scale/Scope**: 15 API operations, 8 tables, 2 screens

## Constitution Check

| Principle | Result |
|---|---|
| III. The backend decides | Pass. Status and roles are read from the database on every request, never from the token |
| IV. Privacy by default | Pass. No passwords; codes stored as hashes; tokens never stored; no personal details in the token |
| V. Tested always | Pass. Tests come first in each step |
| VI. Small, reversible steps | Pass. One pull request for each step; the old login stays until 006 |
| VII. One polished product | Pass. The login page keeps its design |
| VIII. Simple | Pass. One token library; no extra service except email, which the platform needs anyway |
| I, II | Not affected |

## Design

### The token (JWT)

| Item | Choice |
|---|---|
| Holds | `sid` (session number), `iss`, `aud`, `iat`, `exp`. No name, email or role |
| Signed with | HS256 and a random key of 32 bytes. Only that algorithm is accepted |
| Kept in | Cookie `nkl_session`: `HttpOnly`, `SameSite=Lax`, `Path=/`, and `Secure` in production. Never in browser storage |
| Lasts | As long as its session: learner 30 days, demo 7 days |
| Changing the key | A key number (`kid`) in the token. The old key is still accepted until its tokens have run out |

A stolen database gives no way in without the key, and a stolen key gives no way in without a live session number.

### The emailed code (OTP)

1. The person types an email. The backend checks the limits, cancels any earlier code of the same browser, and saves a new code as an HMAC.
2. A second cookie, `nkl_code`, ties the code to this browser for 10 minutes.
3. The email is sent straight away, with a 5-second limit. If it fails, the code is cancelled and the answer is 503. The code's own number is sent to Resend as an idempotency key, so one retry cannot send two emails.
4. The code is checked and marked used in one locked step, so two tries at the same moment cannot both win.
5. The person is found or created, a demo's learner record is taken over, and the session starts, all in one transaction.

| Limit | Value |
|---|---|
| Life of a code | 10 minutes, one use |
| Wrong tries | 5 cancel the code; 10 in an hour pause codes for that email |
| Codes for one email | 1 a minute, 5 an hour |
| Who shares these two | A browser that signed in with the email before: only itself (cookie `nkl_device`, 180 days, opens nothing). Everyone else: each network, and at most 30 wrong tries and 15 codes an hour together |
| Codes from one network address | 20 an hour (new default, to confirm in testing) |

### Google (OAuth)

1. The backend sends the browser to Google with one-time `state` and `nonce` values and PKCE, asking only for `openid email profile`.
2. The one-time values wait in a signed 10-minute cookie.
3. On return, the backend swaps Google's code for an ID token and checks its signature, `iss`, `aud`, `exp` and `nonce`.
4. It looks for the Google number (`sub`) first. If there is none, it joins or creates the account by email, only when `email_verified` is true and Google runs the address itself: it ends in `@gmail.com`, or its domain is the company account in `hd`.
5. For any other address the Google number waits in a signed 10-minute cookie (`nkl_join`), and the sign-in page asks for an emailed code. When the code is right, the two are joined. Google knows who had such an address once, not who has it now.
6. Google's own tokens are thrown away. We need them only once.

Google's number is the key because Google says an email can change.

### Eight tables

`users`, `login_codes`, `sessions`, `learners`, `user_roles`, `request_limits`, `email_log`, `audit_log`, as in [schema.sql](../001-platform-baseline/schema.sql). `sessions` loses its `token_hash` column, because the token is signed and names the session itself. They arrive in migration `0001_sign_in`, with their access rules ([rls-policy.md](../003-database/rls-policy.md)). After the guard has checked the JWT, each request's transaction names its session, and the database applies the same "live session, active person" rule again.

### Settings

| Setting | Holds |
|---|---|
| `DATABASE_URL`, `DATABASE_AUTH_URL`, `DATABASE_OWNER_URL` | PostgreSQL for normal requests, for sign-in, and for migrations ([migration.md](../003-database/migration.md)) |
| `JWT_SECRET`, `JWT_SECRET_OLD` | Signing key, and the one before it |
| `CODE_SECRET` | Key for scrambling codes |
| `MAIL_MODE` | `terminal` (default) or `resend`. Production refuses to start with `terminal` |
| `RESEND_API_KEY`, `MAIL_FROM` | Sending email |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google. Empty hides the button |
| `PUBLIC_URL` | The platform's address, for Google's way back and the same-origin check |

The owner puts secret values in `.env.local`. They are never shared in a conversation or committed.

## Project Structure

### Documentation (this feature)

```text
specs/004-backend-sign-in/
├── spec.md
├── plan.md
├── guide.md
└── tasks.md        # made next, with /speckit-tasks
```

### Source Code (repository root)

```text
packages/db/                 # new: tables, migrations/, connections, and the commands db:setup, db:migrate,
                             #      db:test-people and admin:create
apps/api/src/
├── core/                    # settings, token, session guard, same-origin check, limits, database
├── mail/                    # mailer: terminal and Resend; the messages
├── auth/                    # codes, Google, demo, sign out
└── account/                 # name, email, devices
apps/api/test/               # every rule, over HTTP, with stand-ins for Resend and Google
e2e/sign-in/                 # whole journeys in a browser
tests/database.ts            # a temporary PostgreSQL for tests
apps/web/components/login/   # code form beside today's password form
apps/web/app/account/        # new account page
```

**Structure Decision**: as in the baseline plan. `packages/db` starts here with eight tables; 003 adds the rest.

## Build steps

Each step is small enough to be one pull request, with its own tests.

| Step | Build | Finished when |
|---|---|---|
| 1. Database | `packages/db`, eight tables with row-level security, migration, PostgreSQL in the GitHub checks | Running the set-up twice changes nothing, the tables match the design, and the access tests pass |
| 2. Session core | Settings, JWT, guard, same-origin check, limits, `GET` and `DELETE /api/auth` | Every wrong, expired or cancelled token is refused |
| 3. Emailed codes | Request, verify, new account and name, mailer | Every wrong-code case is tested, and a real code arrives |
| 4. Demo | 7-day demo, taken over at sign-up | The learner number is the same before and after |
| 5. Google | Start, return, join or create | Tested against a stand-in, then with a real account |
| 6. Account | Name, email change, devices, sign out everywhere | An ended device is out at its next click |
| 7. Commands | `admin:create`, test people | The second run refuses; test people are refused in production |
| 8. Screens | Login form and account page, behind `BACKEND_URL` | Works on a phone, by keyboard, in light and dark; the old form works with the switch off |
| 9. Final check | Security pass, 20 real emails timed, every scenario run | Every success criterion in the spec is met |

Steps 4 and 5 can swap. If the Google client is late, steps 6 to 8 go on without it.

## Points to watch

1. **Same cookie name, two formats.** Today's login also uses `nkl_session`. Each side must treat the other's cookie as "not signed in", never as an error. Changing the switch means signing in again.
2. **The visitor's address.** Online, `/api` goes straight from the server's proxy to the backend. `TRUST_PROXY` must then name that proxy and Cloudflare (feature 012), or everyone counts as one person. On a developer's computer requests pass through the web app, which does not add the address, so there everyone does count as one.
3. **Nothing personal in logs.** Today's request log leaves out what comes after "?". Keep that for Google's return address, which carries a code.
4. **Race at sign-up.** Two first sign-ins for one email must end in one account. The unique email in the database decides.
5. **Email allowance.** Resend's free plan sends 100 a day. Someone asking for many codes could use it up, so the address limit matters.
6. **Being locked out by someone else.** Somebody who knows an email can use up the tries of their own network, not those of its owner. With three or more networks they can still hold up *new* browsers of that person for as long as they keep going. Browsers used before, and Google, still work. More tries for everyone would make codes easier to guess.
7. **Clean-up.** Old codes, sessions and demos are refused from the moment they expire, but are deleted only when the nightly job arrives in 008.
8. **Next.js version.** Read `node_modules/next/dist/docs/` before changing pages, as `AGENTS.md` says.

## What is built

| Part | State |
|---|---|
| Steps 1 to 4, 6, 7 and 8 | Built and tested |
| Step 5, Google | Built, tested against a stand-in. Not yet tried with a real Google account |
| Step 3, real email | Built, tested against a stand-in. Not yet tried with a real Resend account |
| Step 9 | 20 timed emails (004-S04) and the owner's own trial are open |

- To try it: `npm run db:setup` once, then `npm run dev -- --backend`. Codes show in the terminal.
- With the switch on, every page leads to `/account` (`apps/web/proxy.ts`). Remove that rule when 005 brings the lessons.
- The session check takes about 4 ms with 20,000 people.
- Staff get 12-hour sessions, but a role opens nothing until the second step (007).

## Needed from the project owner

| Needed | For step | Without it |
|---|---|---|
| Phase 1 merged | 1 | The work starts from the `foundations` branch |
| PostgreSQL 17 on this computer (installed 2026-12-30), with the four database users created | 1 | Nothing can start |
| Resend account, and a web address with its email records added | 3 | Codes are printed in the terminal. The records can take up to 72 hours to work |
| Google OAuth client | 5 | The Google button stays hidden |
| First admin's email address | 7 | Only a test admin exists |

## Sources

[OWASP on JWT](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_Cheat_Sheet.html), [jose](https://github.com/panva/jose), [Google sign-in](https://developers.google.com/identity/openid-connect/openid-connect), [Resend domains](https://resend.com/docs/knowledge-base/what-if-my-domain-is-not-verifying), [Resend idempotency keys](https://resend.com/docs/dashboard/emails/idempotency-keys), [NIST on emailed codes](https://pages.nist.gov/800-63-4/sp800-63b.html). Read on 2026-12-30.

## Complexity Tracking

| Choice | Why | Simpler way set aside |
|---|---|---|
| JWT as well as a session record | Owner decision, 2026-12-30 | A random cookie value with the same record: equally safe, one part fewer |
