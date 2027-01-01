# Research and decisions: Nebula KnowLab platform

Each entry records a technical choice, why it was made, and what was set aside. Entries marked **Owner decision** were chosen by the project owner; the rest follow from them, from the constitution, or from the earlier plans in `docs/architecture/`.

Prices are list prices seen in December 2026 in US dollars, before tax, and must be checked on each provider's own page before each stage starts.

**Changed on 2026-12-30:** the owner moved the platform from Google Cloud to one server with open-source tools, keeping Google only for Gemini. R-04, R-07, R-16, R-18, R-21, R-23, R-24, R-25 and R-27 were rewritten, and R-29 is new.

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
  `apps/web` (Next.js), `apps/api` (NestJS), `apps/worker` (NestJS background app), `packages/shared` (types and pure rules), `packages/db` (tables, migrations, connections).
- **Why:** one pull request can change a rule, its API and its screen together; the shared package guarantees the browser and the backend agree on types. The owner's rule is to work only in this repository.
- **Set aside:** separate repositories (version drift between front and back, two pull requests per change); keeping the Next.js app at the repository root (works, but leaves an unusual layout forever). The move into `apps/web` is one mechanical commit in feature 002.
- **Rule:** `packages/shared` has no access to the network, the database or the file system. `apps/web` never imports `packages/db`.

### R-04 One web address; the browser calls `/api/*`
- **Decision:** pages and API share one address. `/api/*` is routed to the backend, everything else to the web app.
  - On a developer's computer, the web app forwards `/api/*` to the backend (a Next.js rewrite).
  - Online, Cloudflare answers at the platform's address. It sends `/media/*` and `/slides/*` to the media bucket and everything else to the server, where Traefik sends `/api/*` to the backend and the rest to the web app.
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
- **Decision:** PostgreSQL 17, the same version online and locally. Drizzle for queries; migrations are plain SQL files kept in the repository, run by a small program of our own that runs each file in one transaction and one at a time. The `pg` driver with at most 5 connections for each running copy of a service.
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
- **Decision:** the backend creates a six-digit code with a secure random generator, stores only an HMAC of it made with a server secret, and emails it. A signed-in browser holds a JWT in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie. The token names only the session. Each request checks the signature, then looks the session up and reads status and roles fresh (**Owner decision, 2026-12-30**).
- **Why:** decided in the login plan; Google's Identity Platform offers an emailed link, not a code. Reading roles fresh makes suspensions immediate (constitution III).
- **Set aside:** a JWT without a session record (cannot be cancelled); a short JWT with a refresh token (a suspended person keeps access until it runs out); a random cookie value without JWT (equally safe and simpler, and what OWASP prefers for ordinary web apps; the owner chose JWT); a hosted identity service (adds little while codes and sessions are ours).
- **Demo visitors** get a real session row with a learner and no user, lasting 7 days. The `nkl_lid` and `nkl_demo` cookies are retired, which closes today's gap where any well-formed learner number in a cookie is accepted.

### R-13 No second step for staff
- **Decision:** staff sign in with the emailed code, like everyone (owner decision, 2027-01-01).
- **Why:** the platform is a web app and nobody should need an app on their phone to run it.
- **What it means:** whoever can read an admin's inbox can open the Studio. Staff should protect their mailbox with its own two-step sign-in. Staff sessions last 12 hours, and a role that is taken away stops working at the next click.
- **Set aside:** a code from an authenticator app with recovery codes. It was built for admins and taken out again before it went live. NIST SP 800-63B does not accept emailed codes as strong sign-in for privileged accounts, so look at this again before outside organisations join. Signing in with a Google account. It was built and taken out again on 2026-12-31 (owner decision): the emailed code and the demo are enough.

### R-14 Roles checked in one place
- **Decision:** a global guard resolves the session; a roles guard reads the permission each route declares; an organisation-scope service is the only code allowed to query another person's learning, and every manager route goes through it. Automated tests call every route as every role.
- **Why:** FR-070, FR-088 and SC-003. Today's second-person check compares display names; it will compare account identifiers.

### R-15 Limits kept in the database
- **Decision:** counters in `request_limits` (key and time window) for codes sent, wrong codes, invitations, Ask Orbi and AI drafting.
- **Why:** today's limits live in memory, are lost on restart and are not shared between copies.

## 4. Slow work, files, email, AI

### R-16 Background jobs: a `jobs` table, delivered by pg-boss
- **Decision:** every piece of slow work is a row in `jobs`. That row is what people see: status, progress, result, and the reason when it fails. pg-boss, an open-source queue that lives inside our PostgreSQL, delivers the work to the worker and starts the timed jobs (nightly clean-up, review reminders, the reviewers' daily summary). It works the same way online and on a developer's computer.
  - The `jobs` row and its queue entry are saved in the same transaction as the change that causes them. The queue entry holds only the job's number, so personal details stay in one place.
  - Every job sends a heartbeat, so work is picked up again within minutes if the worker stops.
  - Heavy jobs (scans, narration, slides) run one at a time, because the server is shared.
- **Why:** nothing more to pay for or run. Retries, timed jobs and recovery after a crash are ready-made, and a change that is undone takes its job with it. The `jobs` table gives people a status to look at (FR-079).
- **Set aside:** Cloud Tasks and Cloud Scheduler (they need Google Cloud, and sit outside the database transaction); a queue on Redis (a second data store); our own code that polls `jobs` (we would write and test retries, timing and crash recovery ourselves); running slow work inside web requests (today's AI draft needs the author to keep the page open for up to 270 seconds).

### R-17 Moving without breaking: record today's behaviour first
- **Decision:** feature 002 records the current API's behaviour as contract tests. The backend is built to pass the same tests. Until the Studio and projects have moved (feature 006), the web app keeps using its own routes, and its own password form, by default and can be switched to the backend and the code form with one setting; when 006 is done the setting flips and the old server code is deleted.
- **Why:** constitution V and VI: each pull request leaves the app working, and "same behaviour" is proven, not assumed. Sign-in changes on purpose (R-12), so its tests are written new.

### R-18 Files
- **Decision:** Cloudflare R2, with three buckets. On a developer's computer a folder stands in for them behind the same interface.
  - **Media** (narration, slides, pictures) is public at `/media/*` and `/slides/*` through Cloudflare's CDN, with file names made from a hash of the content so they can be cached for a year. Slides need their own cache rule, because Cloudflare does not cache pages by default.
  - **Private** (hand-ins, data downloads) has no public access. The backend checks permission and then issues a link that works for 5 minutes. These links use R2's own address, so the content security policy must allow it.
  - **Backups** holds the database backups (R-29). It has its own key, so the backend and worker cannot read or delete them.
  - Hand-ins up to 10 MB are uploaded through the backend so type and size are checked in one place; Studio media is uploaded straight to the bucket with a signed link.
- **Why:** FR-057 and FR-082; keeps files out of the database and its backups. R2 charges nothing for downloads and the first 10 GB are free; today's media is about 0.2 GB. It speaks the common S3 language, so another store can take its place by changing settings.
- **Set aside:** Cloud Storage with Google's CDN (downloads cost money, and it needs Google Cloud); files on our own server (they would be lost with it). If we ever need our own store, Garage is a maintained open-source choice. MinIO is not: it was archived in 2026.
- **Know:** R2 can be asked to keep files in Asia-Pacific, but does not promise it and has no choice for India. The person responsible for privacy must agree to this before real learners.

### R-19 Virus scan
- **Decision:** an uploaded file is `pending` until the worker scans it with ClamAV. `clean` files become downloadable; `infected` files are deleted and the learner is told; a failed scan is retried.
- **Why:** FR-057. A hosted scanning service was set aside because learners' files would leave the platform.

### R-20 Email
- **Decision:** Resend. Sign-in codes are sent straight from the backend (with a short time limit) so the person is not kept waiting; every other email is a job. Each send is recorded in `email_log`. On a developer's computer emails are printed to the console unless sending is switched on. Codes and the "email changed" message are sent from feature 004, the rest from 008.
- **Why:** decided in the login plan (free for 100 a day and 3,000 a month, then $20 a month for 50,000). The platform's web address must be set up for sending in feature 004.

### R-21 AI: Gemini behind today's provider interface
- **Decision:** keep the `AIProvider` interface from `lib/server/ai/types.ts` and add a Gemini provider that calls the Gemini API with a key from the secret store and asks for structured output. Two model settings: a fast one for Ask Orbi and a stronger one for drafting. The Anthropic and OpenAI-compatible providers remain selectable.
- **Why:** the owner keeps Google for what matters most, and that is Gemini; the interface means features do not change when the model does. Ask Orbi stays a direct call with a 20-second limit and falls back to checked answers; drafting becomes a job.
- **Privacy:** only module text, the author's notes and the learner's question (after the personal-details check) are sent. Never a name, email or identifier. Only the paid plan may be used: on the free plan Google may use what is sent to improve its products.
- **Spending:** our own daily total (009-R06) is the real limit. Google's monthly cap for a project is set as well, as a second guard; Google calls it experimental, and it can be passed for a short time.
- **Know:** Google's terms do not allow apps that people under 18 are likely to use.
- **Set aside:** Gemini through Vertex AI (needs the Google Cloud set-up we are avoiding, and can be added behind the same interface); an open model on our own server (needs far more memory, or a graphics card).

### R-22 Narration and slides
- **Decision:** narration keeps the course's one voice and today's scripts (`scripts/narrate.mjs`, `scripts/slides/build.mjs`), wrapped as a small voice service the worker calls. Files are named by a hash of voice and text, so unchanged sentences are never recorded again. Each recording is a `media_assets` row that a person approves before learners hear it.
- **Why:** FR-081 and the owner's rules (same narrator voice, no logo on slides).

## 5. Running it

### R-23 One server, run with Coolify (**Owner decision, 2026-12-30**)
- **Decision:** the owner asked for open-source or low-cost tools instead of Google Cloud, with Google kept only for what matters most. One Linux server in India runs everything in containers: web app, API, worker, PostgreSQL, ClamAV, the voice service, and Grafana with Loki. Coolify (open source) installs, starts and updates them and keeps their settings. Its Traefik proxy passes each request to the right one. Cloudflare sits in front for HTTPS, caching and protection. Scripts in `infra/` can build the server again from nothing.
- **What is open:** web traffic is accepted only from our own Cloudflare account, through a Cloudflare Tunnel or Cloudflare's certificate check (feature 012 chooses). Its address list alone is not proof. The database, worker, ClamAV and voice service do not answer from the internet. Coolify and Grafana sit behind Cloudflare Access (free for up to 50 people): team members sign in, and GitHub's release step uses its own key. Ports are closed in the provider's firewall, because ports opened by Docker can get past the server's own.
- **Test copy:** on the same server, with its own containers, database and buckets, fixed limits on memory and processor, and a switch to turn it off.
- **Memory to start with, on 16 GB:** ClamAV 4 GB, PostgreSQL 4 GB, Coolify 2 GB, and 6 GB shared by the rest. Feature 012 measures this. If narration does not fit beside the live app, it is made on a person's computer, as today.
- **Why:** about half the monthly cost of the Google Cloud plan. Standard PostgreSQL, containers and S3 storage mean the platform can move to another host, Google Cloud included, without changing features.
- **Cost of the choice:** system updates and repairs are ours. One server is one point of failure: if it stops, the platform is down until it is fixed or rebuilt (R-29).
- **Set aside:** Google Cloud (Cloud Run, Cloud SQL, a load balancer and the rest: less upkeep, about twice the price); a second server for the test copy ($9 to $15 a month more, worth it once an organisation depends on the platform); Kubernetes (too much for one small team).

### R-24 Pay for each stage only when it starts

| Stage | Server | Other services | About, each month |
|---|---|---|---|
| 1. Building | Developer's computer | none | $0 |
| 2. Online testing by the team | 8 GB, 2 processors | files and email on free plans | $9 to $15 |
| 3. Pilot, invited learners | 16 GB, 4 processors | the same, plus a little AI | $15 to $35 |
| 4. Launch, first 1,000 learners | the same 16 GB server | email plan $20, AI about $19 | $70 |
| 5. Many learners | a second server, so the database has its own | email and AI grow with use | $110 and up |

- **Where the numbers come from:** Hostinger's 8 GB server is $8.79 a month, then $14.99 on renewal; its 16 GB server is $12.99, then $28.99. Both are paid 24 months at a time ($311.76 at the start for the 16 GB one). DigitalOcean's 16 GB server is $96, paid by the month. The table uses Hostinger, with the higher renewal price for stages 4 and 5.
- **AI at launch:** 10,000 Ask Orbi questions a month, each about 3,800 tokens in and 300 out, on the fast model at $0.30 and $2.50 a million. The stronger Flash models double in price on 1 January 2027, so check prices again when feature 009 starts.
- **Email:** the free plan stops at 100 a day, which sign-in codes for 1,000 learners will pass.
- **Why:** move up a stage only when measurements say so: processor above 60% at busy times, memory above 80%, or slow queries for a week. Stage 4 is the budget SC-012 refers to. This replaces the Google Cloud estimate of $15, $40, $150 and $250.

### R-25 Releases and checks
- **Decision:** GitHub Actions runs type checks, lint, unit tests, contract tests against a real PostgreSQL, and end-to-end tests on every pull request. Merging to `main` builds an image for each service, named by its commit, and stores it in GitHub's container registry. The test copy is then released by itself; a person starts the live release. Each release runs migrations first, then Coolify swaps each container once the new one passes its health check.
- **Going back:** the operator picks the previous image in Coolify. This does not undo database changes, so every migration must also work with the version before it.
- **Why:** FR-105 and SC-009. Building on GitHub keeps that work off the live server.

### R-26 Tests
- **Decision:** Vitest in every workspace; the six existing test files move with their rules. API tests use Supertest against the real application and a real PostgreSQL (a service container in CI; an in-process PostgreSQL build for quick local runs). End-to-end tests use Playwright.
- **Why:** one runner for all workspaces; today's suite covers pure rules only and nothing covers routes, sign-in, roles or storage.

### R-27 Logs and watching
- **Decision:** structured JSON logs with a request number and no personal details, collected by Loki on the server, kept for 30 days and read in Grafana. Grafana sends alerts for error rate, failed jobs, failed emails, failed backups, slow pages, and memory, processor and disk running high. A free uptime check outside the server raises the alarm when the whole server is down, because nothing on it could.
- **Spending:** the server's price is fixed, so the alerts at 50%, 90% and 100% of the budget watch AI and email use.
- **Why:** FR-107. Both tools are open source and free to run ourselves.
- **Set aside:** Cloud Logging (needs Google Cloud); a hosted error service (another place for data to go).

### R-28 Security headers and browser rules
- **Decision:** a content security policy, strict transport security, the existing frame and sniffing headers, and a same-origin check on every request that changes data.
- **Why:** the inventory found no content security policy and five `DELETE` routes without the same-origin check.

### R-29 Backups, and losing the server
- **Decision:** pgBackRest (open source) makes a full backup every week and a smaller one every day, and sends each change within 5 minutes. Copies are kept long enough to recover to any moment in the last 7 days (FR-106). Backups are encrypted before they leave the server and go to the backups bucket.
- **Set-up:** pgBackRest must run beside PostgreSQL, so the database uses our own image: the official one with pgBackRest added. pgBackRest works with S3 storage and R2 offers it, but neither names the other in its guide, so feature 012 tries the pair first.
- **Keys:** the backup key and a copy of every secret are also kept in the owner's password manager. Without that key the backups cannot be opened.
- **If the server is lost:** build a new one with the scripts, restore, and point Cloudflare at it. Target: back within 4 hours, missing at most the last 5 minutes. Practised before launch.
- **Set aside:** Coolify's own database backups. They are copies made at set times and cannot return to a chosen moment.

### R-30 Row-level security in PostgreSQL (**Owner decision, 2026-12-30**)
- **Decision:** every table has row-level security. The backend names the session at the start of each transaction, and the database works out the person and their roles from it. Four database users: owner (migrations), API, sign-in and worker. The rules are in [rls-policy.md](../003-database/rls-policy.md).
- **Why:** a second lock behind the backend's own checks, for the rules that matter most: managers see only their members (FR-088), and nobody publishes or marks their own work (FR-069).
- **Cost:** every query runs in a transaction, there are four passwords instead of one, and each query takes about 1 ms longer.
- **Set aside:** giving the database a user number to trust (a mistake in the code could name the wrong person); one database user for everything (any request could read sign-in codes).

## 6. Open items for the project owner

| Item | Default used | Needed by |
|---|---|---|
| The platform's web address, with access to its settings | none | feature 004 (email) and 012 (launch) |
| Resend account | codes printed in the terminal until then | feature 004 |
| Paid Gemini API key, with a monthly cap | AI off until then | feature 009 |
| Server provider, and whether to pay 24 months at the start | Hostinger, India. Confirm at checkout that India is offered | feature 012; a small test server helps from 008 |
| Cloudflare account that holds the web address | a local folder until then | feature 012; helps from 008 |
| A password manager for the backup key and secrets | none | feature 012 |
| Files kept in Asia-Pacific, not promised in India (R-18) | accepted | before real learners |
| Learners are 18 or older (R-21) | yes | feature 009 |
| Back within 4 hours if the server is lost (R-29) | 4 hours | feature 012 |
| First admin's email address | set at install time | feature 007 |
| Data periods (FR-096) | as listed | before real learners |
| Target of 500 learners active at once (SC-005) | 500 | feature 003's speed check |

## Sources

- `docs/architecture/login-and-database-plan.md`, `docs/architecture/postgresql-cost-plan.md`
- [NIST SP 800-63B, digital identity guidelines](https://pages.nist.gov/800-63-4/sp800-63b.html)
- [OWASP advice on one-time codes](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html)
- Prices: [Hostinger](https://www.hostinger.com/vps-hosting), [DigitalOcean](https://www.digitalocean.com/pricing/droplets), [Cloudflare R2](https://developers.cloudflare.com/r2/pricing/), [Gemini API](https://aistudio.google.com/docs/pricing), [Resend](https://resend.com/pricing)
- Gemini API: [terms](https://aistudio.google.com/docs/terms), [spending caps](https://aistudio.google.com/docs/billing)
- Cloudflare: [sending paths to R2](https://developers.cloudflare.com/rules/cloud-connector/), [short-lived links](https://developers.cloudflare.com/r2/api/s3/presigned-urls/), [where files are kept](https://developers.cloudflare.com/r2/reference/data-location/), [what is cached](https://developers.cloudflare.com/cache/concepts/default-cache-behavior/), [keys for automatic systems](https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/service-tokens/), [visitor addresses](https://developers.cloudflare.com/fundamentals/reference/http-headers/)
- Coolify: [releases from GitHub](https://coolify.io/docs/applications/ci-cd/github/actions), [going back](https://coolify.io/docs/applications/deployments/rollbacks), [firewall](https://coolify.io/docs/knowledge-base/server/firewall), [its own backups](https://coolify.io/docs/databases/backups)
- pg-boss: [transactions](https://pgboss.io/api/adapters), [jobs](https://pgboss.io/api/jobs), [timed jobs](https://pgboss.io/api/scheduling)
- [pgBackRest guide](https://pgbackrest.org/user-guide.html), [ClamAV memory](https://docs.clamav.net/manual/Installing/Docker.html), [GitHub container registry billing](https://docs.github.com/en/billing/concepts/product-billing/github-packages)
- [GitHub Spec Kit](https://github.com/github/spec-kit)
