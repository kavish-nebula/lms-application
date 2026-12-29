# Research and decisions: Nebula KnowLab platform

Each entry records a technical choice, why it was made, and what was set aside. Entries marked **Owner decision** were chosen by the project owner; the rest follow from them, from the constitution, or from the earlier plans in `docs/architecture/`.

Prices are list prices seen in December 2026 in US dollars, before tax, and must be checked in Google's calculator for the chosen region before each stage starts.

## 1. Overall shape

### R-01 A separate backend service (**Owner decision, 2026-12-29**)
- **Decision:** the backend is its own service. The Next.js application renders pages only and holds no business rules and no data access.
- **Why:** a clean split between screens and rules, a backend that other clients can use later (mobile, partner systems), and independent releases.
- **Set aside:** keeping the backend inside the Next.js app (fewer moving parts, but screens and rules stay tangled and cannot be scaled or released apart).
- **Cost of the choice, accepted:** two services to run and secure, and the existing server code has to be moved. R-03 and R-17 keep that cost low.

### R-02 NestJS and TypeScript for the backend (**Owner decision, 2026-12-29**)
- **Decision:** NestJS on Node.js, in TypeScript, for the API and the worker.
- **Why:** today's server rules (about 5,000 lines: marking, path building, content checks) and their tests are TypeScript and move across with only their storage calls changed. NestJS gives modules, guards for roles, and generated API documentation.
- **Set aside:** Fastify alone (same reuse, less structure for a growing team); FastAPI in Python (every rule rewritten and re-tested, shared checks in two languages).

### R-03 One repository with five workspaces
- **Decision:** npm workspaces in the existing repository:
  `apps/web` (Next.js), `apps/api` (NestJS), `apps/worker` (NestJS background app), `packages/shared` (types and pure rules), `packages/db` (Drizzle schema, migrations, repositories).
- **Why:** one pull request can change a rule, its API and its screen together; the shared package guarantees the browser and the backend agree on types. The owner's rule is to work only in this repository.
- **Set aside:** separate repositories (version drift between front and back, two pull requests per change); keeping the Next.js app at the repository root (works, but leaves an unusual layout forever). The move into `apps/web` is one mechanical commit in feature 002.
- **Rule:** `packages/shared` has no access to the network, the database or the file system. `apps/web` never imports `packages/db`.

### R-04 One web address; the browser calls `/api/*`
- **Decision:** pages and API share one address. `/api/*` is routed to the backend, everything else to the web app.
  - On a developer's computer and in the test and pilot stages, the web app forwards `/api/*` to the backend (a Next.js rewrite).
  - At launch, a Google Cloud load balancer routes `/api/*` to the backend, `/media/*` and `/slides/*` to the media bucket through the CDN, and the rest to the web app.
- **Why:** cookies stay first-party and `SameSite=Lax`, no cross-origin rules are needed, and today's browser code (`lib/library/client.ts`) keeps calling the same addresses.
- **Set aside:** a separate `api.` address (needs cross-origin rules and cross-site cookies); routing every call through Next.js server code for ever (an extra hop and double billing at scale).

### R-05 REST and JSON, described by one contract file
- **Decision:** the API stays REST with JSON. [contracts/openapi.yaml](./contracts/openapi.yaml) is the contract. NestJS generates its own description from code, and the release checks compare it with the contract file.
- **Why:** the 48 existing operations (29 addresses) are already REST, so screens need few changes. A written contract lets front end and backend be built and tested apart.
- **Set aside:** GraphQL and tRPC (a rewrite of every screen's data calls for no gain here).

### R-06 Request checks with shared schemas
- **Decision:** request bodies are described with Zod schemas in `packages/shared` and checked by the backend. The existing hand-written cleaners (`cleanModuleDoc`, `cleanProfile`, and the rest of `lib/server/library/clean.ts`) stay as the checks for content documents.
- **Why:** one definition gives the backend its checks and the browser its types. The cleaners already encode hundreds of limits and are tested by use.
- **Set aside:** class-validator decorators (types could not be shared with the browser).

## 2. Data

### R-07 PostgreSQL with Drizzle
- **Decision:** PostgreSQL (version 17, or the newest Cloud SQL offers at set-up, with the same version locally). Drizzle for queries and SQL migrations kept in the repository. The `pg` driver with at most 5 connections for each running copy of a service.
- **Why:** decided in `docs/architecture/login-and-database-plan.md`; one store for records, sessions, limits, jobs and reports (constitution VIII).
- **Set aside:** Prisma (heavier runtime, weaker control of SQL); Redis for sessions and limits (another service to pay for and run, not needed at this size).

### R-08 Columns for what is searched, JSON for what is read whole
- **Decision:** anything searched, counted, linked or protected is a column. Module content and in-lesson state are JSON inside PostgreSQL. Files go to object storage; the database keeps only their details.
- **Why:** content shapes change often and are always read whole (largest module 122 KB, largest field version 170 KB). Measured size today: 5.3 MB of content; about 150 KB per learner with indexes, so 10,000 learners need about 1.5 GB.

### R-09 Identifiers
- **Decision:** modules, field versions and goal projects keep today's text identifiers (`mod-…`, `<module>-<field>`, `cap-…`) so links, paths and narration files keep working (FR-108). Everything new uses UUID version 7, created by the application. Certificates keep a public number `cert-` plus 20 random characters.
- **Why:** identical identifiers make the move checkable item by item; time-ordered UUIDs index well.

### R-10 Histories, totals and caches (tables added to the 31 planned)
- **Decision:** eight tables are added: `content_history`, `media_assets`, `media_uses`, `jobs`, `notifications`, `email_log`, `event_totals`, `report_cache`.
- **Why:** the code inventory found stored data and needs the 31-table plan did not cover: the per-item history shown in the Studio, narration and uploaded media that need approval, background work, in-app notices, email delivery records, the totals that remain after events are deleted at 24 months, and Insights results kept for an hour instead of recounted on each visit.

### R-11 Moving today's data
- **Decision:** a repeatable import script reads `.data` and writes modules, the 45 version files, 15 field versions and 2 goal projects with the same identifiers, then compares counts and content hashes. Accounts, learners and events are not moved. Field versions and goal projects start their version numbers at 1 from the currently approved copy, because older copies were never kept.
- **Why:** FR-108 and the owner's earlier decision that accounts and activity are test data. `.data` stays untouched as a backup. The same script can read `deploy/content`, the smaller published set (5 modules, 5 versions, 15 field versions, 1 goal project), for tests and fresh installations.

## 3. Sign-in and permissions

### R-12 Email codes and sessions run by our backend
- **Decision:** the backend creates a six-digit code with a secure random generator, stores only an HMAC of it made with a server secret, and emails it. A session is a random 32-byte value in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie; the database stores only its SHA-256 hash. Each request looks the session up and reads roles fresh.
- **Why:** decided in the login plan; Google's Identity Platform offers an emailed link, not a code. Reading roles fresh makes suspensions immediate (constitution III).
- **Set aside:** signed stateless tokens (cannot be cancelled); a hosted identity service (adds little while codes and sessions are ours).
- **Demo visitors** get a real session row with a learner and no user, lasting 7 days. The `nkl_lid` and `nkl_demo` cookies are retired, which closes today's gap where any well-formed learner number in a cookie is accepted.

### R-13 Google sign-in and the staff second step
- **Decision:** Google sign-in uses OpenID Connect (authorisation code with PKCE) and joins an account only when Google reports the email as verified. Staff confirm a time-based code from an authenticator app (RFC 6238); the secret is stored encrypted, with ten one-time recovery codes stored as hashes.
- **Why:** emailed codes alone are not accepted as strong sign-in for privileged accounts (NIST SP 800-63B).

### R-14 Roles checked in one place
- **Decision:** a global guard resolves the session; a roles guard reads the permission each route declares; an organisation-scope service is the only code allowed to query another person's learning, and every manager route goes through it. Automated tests call every route as every role.
- **Why:** FR-070, FR-088 and SC-003. Today's second-person check compares display names; it will compare account identifiers.

### R-15 Limits kept in the database
- **Decision:** counters in `request_limits` (key and time window) for codes sent, wrong codes, invitations, Ask Orbi and AI drafting.
- **Why:** today's limits live in memory, are lost on restart and are not shared between copies.

## 4. Slow work, files, email, AI

### R-16 Background jobs: a `jobs` table delivered by Cloud Tasks
- **Decision:** every piece of slow work is a row in `jobs`. In the cloud, Cloud Tasks delivers each job to the worker over HTTPS and retries it; Cloud Scheduler triggers the timed jobs (nightly clean-up, review reminders, the reviewers' daily summary). On a developer's computer the worker polls the table instead. Handlers are the same in both.
- **Why:** the worker can scale to zero, so it costs nothing when idle; the table gives people a status to look at (FR-079) and makes jobs safe to repeat.
- **Set aside:** a queue library that needs a worker running all the time; running slow work inside web requests (today's AI draft needs the author to keep the page open for up to 270 seconds).

### R-17 Moving without breaking: record today's behaviour first
- **Decision:** feature 002 records the current API's behaviour as contract tests. The backend is built to pass the same tests. Until the Studio and projects have moved (feature 006), the web app keeps using its own routes, and its own password form, by default and can be switched to the backend and the code form with one setting; when 006 is done the setting flips and the old server code is deleted.
- **Why:** constitution V and VI: each pull request leaves the app working, and "same behaviour" is proven, not assumed. Sign-in changes on purpose (R-12), so its tests are written new.

### R-18 Files
- **Decision:** two buckets. **Media** (narration, slides, pictures) is public through the CDN, with file names made from a hash of the content so they can be cached for a year. **Private** (hand-ins, data downloads) has no public access; the backend checks permission and then issues a link that works for 5 minutes. Hand-ins up to 10 MB are uploaded through the backend so type and size are checked in one place; Studio media is uploaded straight to the bucket with a signed link. On a developer's computer a folder stands in for both buckets behind the same interface.
- **Why:** FR-057 and FR-082; keeps files out of the database and its backups.

### R-19 Virus scan
- **Decision:** an uploaded file is `pending` until the worker scans it with ClamAV. `clean` files become downloadable; `infected` files are deleted and the learner is told; a failed scan is retried.
- **Why:** FR-057. A hosted scanning service was set aside because learners' files would leave the platform.

### R-20 Email
- **Decision:** Resend. Sign-in codes are sent straight from the backend (with a short time limit) so the person is not kept waiting; every other email is a job. Each send is recorded in `email_log`. On a developer's computer emails are printed to the console and never sent.
- **Why:** decided in the login plan (free for 100 a day and 3,000 a month, then $20 a month for 50,000). The platform's web address must be set up for sending before launch.

### R-21 AI: Gemini behind today's provider interface
- **Decision:** keep the `AIProvider` interface from `lib/server/ai/types.ts` and add a Gemini provider that calls Gemini through Vertex AI with the service's own Google identity (no key to store) and asks for structured output. Two model settings: a fast one for Ask Orbi and a stronger one for drafting. The Anthropic and OpenAI-compatible providers remain selectable.
- **Why:** the owner's direction is Google Cloud with Gemini; the interface means features do not change when the model does. Ask Orbi stays a direct call with a 20-second limit and falls back to checked answers; drafting becomes a job.
- **Privacy:** only module text, the author's notes and the learner's question (after the personal-details check) are sent. Never a name, email or identifier.

### R-22 Narration and slides
- **Decision:** narration keeps the course's one voice and today's scripts (`scripts/narrate.mjs`, `scripts/slides/build.mjs`), wrapped as a small voice service the worker calls. Files are named by a hash of voice and text, so unchanged sentences are never recorded again. Each recording is a `media_assets` row that a person approves before learners hear it.
- **Why:** FR-081 and the owner's rules (same narrator voice, no logo on slides).

## 5. Running it

### R-23 Google Cloud layout
- **Decision:** one project for each of test and live. Three Cloud Run services (web, API, worker) plus the voice service, Cloud SQL with a private address, two buckets, Cloud Tasks, Cloud Scheduler, Secret Manager, Cloud Logging and error reporting. Region `asia-south1` (Mumbai) unless the owner chooses another.
- **Why:** decided direction; everything scales to zero except the database.

### R-24 Pay for each stage only when it starts

| Stage | Database | Other services (estimate) | About, each month |
|---|---|---|---|
| 1. Building | Developer's computer | none | $0 |
| 2. Online testing by the team | smallest shared machine | Cloud Run on demand, storage | $15 |
| 3. Pilot, invited learners | small shared machine | plus email on the free plan | $40 |
| 4. Launch, first 1,000 learners | 1 vCPU, 3.75 GB | load balancer, CDN, email plan, AI within its limits | $150 |
| 5. Many learners | the same with a standby copy | scales with use | $250 and up |

- **Why:** from `docs/architecture/postgresql-cost-plan.md`. The machine costs money; the data hardly does. Move up a stage only when measurements say so. Stage 4 is the budget SC-012 refers to.

### R-25 Releases and checks
- **Decision:** GitHub Actions runs type checks, lint, unit tests, contract tests against a real PostgreSQL, and end-to-end tests on every pull request. Merging to `main` builds an image for each service, runs migrations, and releases to Cloud Run with the previous version kept for instant return.
- **Why:** FR-105 and SC-009.

### R-26 Tests
- **Decision:** Vitest in every workspace; the six existing test files move with their rules. API tests use Supertest against the real application and a real PostgreSQL (a service container in CI; an in-process PostgreSQL build for quick local runs). End-to-end tests use Playwright.
- **Why:** one runner for all workspaces; today's suite covers pure rules only and nothing covers routes, sign-in, roles or storage.

### R-27 Logs and watching
- **Decision:** structured JSON logs with a request number, no personal details, sent to Cloud Logging. Alerts for error rate, failed jobs, failed emails, slow pages and budget (50%, 90%, 100%).
- **Why:** FR-107.

### R-28 Security headers and browser rules
- **Decision:** a content security policy, strict transport security, the existing frame and sniffing headers, and a same-origin check on every request that changes data.
- **Why:** the inventory found no content security policy and five `DELETE` routes without the same-origin check.

## 6. Open items for the project owner

| Item | Default used | Needed by |
|---|---|---|
| The platform's web address, with access to its settings | none | feature 008 (email) and 012 (launch) |
| Resend account | console output until then | feature 008 |
| Google Cloud project and region | `asia-south1` | feature 012; a test project helps from 008 |
| First admin's email address | set at install time | feature 007 |
| Data periods (FR-096) | as listed | before real learners |
| Target of 500 learners active at once (SC-005) | 500 | feature 003's speed check |

## Sources

- `docs/architecture/login-and-database-plan.md`, `docs/architecture/postgresql-cost-plan.md`
- [NIST SP 800-63B, digital identity guidelines](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [OWASP advice on one-time codes](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- [Cloud SQL pricing](https://cloud.google.com/sql/pricing), [Resend pricing](https://resend.com/pricing)
- [GitHub Spec Kit](https://github.com/github/spec-kit)
