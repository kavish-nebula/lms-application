# Architecture: Nebula KnowLab platform

Diagrams of the finished system, from the outside in. The reasons behind each choice are in [research.md](./research.md). GitHub draws these diagrams when the file is opened there.

**Contents**
1. [Who uses the system](#1-who-uses-the-system)
2. [The parts and how they talk](#2-the-parts-and-how-they-talk)
3. [Inside the repository](#3-inside-the-repository)
4. [Inside the backend](#4-inside-the-backend)
5. [What happens to every request](#5-what-happens-to-every-request)
6. [On the server](#6-on-the-server)
7. [On a developer's computer](#7-on-a-developers-computer)
8. [Flows](#8-flows)
9. [Statuses](#9-statuses)
10. [From today to the target](#10-from-today-to-the-target)

## 1. Who uses the system

```mermaid
flowchart LR
  learner["Learner or demo visitor"]
  manager["Organisation manager"]
  staff["Author, reviewer, admin"]
  operator["Operator"]

  platform(["Nebula KnowLab"])

  google["Google sign-in"]
  mail["Email service: Resend"]
  ai["AI model: Gemini"]

  learner -->|"learns, hands in work"| platform
  manager -->|"invites people, follows progress"| platform
  staff -->|"writes, reviews, publishes, marks"| platform
  operator -->|"releases, watches, restores"| platform

  platform -->|"confirms who someone is"| google
  platform -->|"codes, invitations, results, reminders"| mail
  platform -->|"module text and a question, or author's notes"| ai
```

Nothing that identifies a person is sent to the AI model.

## 2. The parts and how they talk

```mermaid
flowchart LR
  browser["Browser"]
  route{"One web<br/>address"}

  web["Web app<br/>Next.js, pages only"]
  api["Backend API<br/>NestJS"]
  worker["Worker<br/>NestJS, slow jobs"]
  voice["Voice service<br/>narration, slides"]

  db[("PostgreSQL<br/>all records")]
  private[("Private bucket<br/>hand-ins, downloads")]
  media[("Media bucket<br/>narration, slides, pictures")]
  outside["Outside services<br/>Gemini, Resend, Google sign-in"]

  browser --> route
  route -->|"pages"| web
  route -->|"/api/*"| api
  route -->|"/media/*, /slides/*"| media
  api --> db
  api --> private
  api --> outside
  api -->|"adds jobs<br/>(pg-boss, in PostgreSQL)"| worker
  worker --> db
  worker --> private
  worker --> outside
  worker --> voice
  voice --> media
```

| Part | Does | Never does |
|---|---|---|
| Web app | Draws every page, forwards `/api/*` in development | Holds rules, reads the database, keeps secrets other than its own settings |
| Backend API | Sign-in, permissions, marking, paths, content, projects, Studio, Insights | Slow work inside a request |
| Worker | Emails, AI drafts, virus scans, reminders, clean-up, narration jobs | Answers browsers |
| Voice service | Turns approved text into narration and narrated slides | Stores records |
| PostgreSQL | Is the one place records are kept | Stores files |
| Buckets | Store files | Decide who may read private files |

## 3. Inside the repository

```mermaid
flowchart TB
  subgraph repo["lms-application, one repository"]
    web["apps/web<br/>Next.js pages and components"]
    api["apps/api<br/>NestJS API"]
    worker["apps/worker<br/>NestJS background app"]
    shared["packages/shared<br/>types, content checks, marking,<br/>path builder, request schemas"]
    dbp["packages/db<br/>Drizzle schema, migrations,<br/>repositories"]
    specs["specs/<br/>this specification"]
  end

  web --> shared
  api --> shared
  api --> dbp
  worker --> shared
  worker --> dbp
  dbp --> shared
```

Rules: `packages/shared` touches no network, database or file system. `apps/web` never imports `packages/db`.

Where today's code goes:

| Today | Goes to |
|---|---|
| `app/` pages, `components/`, `lib/store.ts`, `lib/actions.ts`, `lib/profile-sync.ts`, `lib/orbi.ts`, `lib/theme.ts`, `lib/library/client.ts`, `use-draft.ts`, `use-load.ts`, `audio.ts`, `studio.ts` | `apps/web` |
| `lib/library/types.ts`, `rules.ts`, `path.ts`, `editions.ts`, `sectors.ts`, `ask.ts`, `match.ts`, `mission.ts`, `guide.ts`, `figure.ts`, `screen.ts`, `private.ts`, `lib/learner-types.ts`, and `Chip` from `lib/types.ts` | `packages/shared` |
| `lib/server/library/clean.ts` (content checks) | `packages/shared` |
| `lib/server/library/player.ts`, `paths.ts`, `review.ts`, `modules.ts`, `editions.ts`, `capstones.ts`, `submissions.ts`, `insights.ts`, `ask.ts`, `log.ts` | `apps/api` services |
| `lib/server/library/drafts.ts`, `lib/server/ai/` | `apps/api` (AI module) and `apps/worker` (draft jobs) |
| `lib/server/store.ts`, `lib/server/library/files.ts` | replaced by `packages/db` repositories and the file store |
| `lib/server/accounts.ts`, `admin.ts`, `learner.ts`, `app/login/actions.ts`, `app/api/**` | replaced by the backend's sign-in, guards and controllers |
| `deploy/load-content.mjs`, `scripts/export-content.mjs` | `packages/db` import command |
| `scripts/narrate.mjs`, `scripts/slides/` | the voice service |

## 4. Inside the backend

```mermaid
flowchart LR
  subgraph access["Who you are"]
    a1["Auth: codes, Google, sessions,<br/>second step, demo"]
    a2["Account: name, email, devices,<br/>download, delete"]
    a3["People: roles, invitations"]
    a4["Organisations: members, manager view"]
  end
  subgraph learning["Learning"]
    l1["Learner: profile, settings"]
    l2["Library and paths"]
    l3["Module player: marking, progress"]
    l4["Spaced review"]
    l5["Ask Orbi"]
    l6["Projects: hand-ins, certificates"]
  end
  subgraph staff["Content Studio"]
    s1["Studio: modules, field versions,<br/>goal projects, comments"]
    s2["Marking hand-ins"]
    s3["Insights"]
  end

  guard["Guards<br/>session, role, same origin"]
  core["Shared services<br/>limits, organisation scope, learning events,<br/>audit log, jobs, notifications,<br/>file store, mailer, AI provider"]
  repo["packages/db<br/>repositories"]

  guard --> access
  guard --> learning
  guard --> staff
  access --> core
  learning --> core
  staff --> core
  core --> repo
```

The worker loads the same shared services and adds one handler for each kind of job: `email.send`, `ai.draft-module`, `ai.draft-edition`, `file.scan`, `narration.make`, `slides.build`, `review.remind`, `reviewers.summary`, `account.export`, `account.delete`, `cleanup.nightly`, `events.rollup`.

## 5. What happens to every request

```mermaid
flowchart LR
  req["Request to /api/*"] --> origin{"Changes data?<br/>Same-origin check"}
  origin -->|"fails"| e403["403"]
  origin --> sess{"Token signed by us,<br/>session not ended?"}
  sess -->|"no, route needs one"| e401["401"]
  sess --> status{"Person active?"}
  status -->|"suspended"| e401
  status --> role{"Has the role<br/>this route needs?"}
  role -->|"no"| e403
  role -->|"staff route"| step{"Staff session with<br/>second step done?"}
  step -->|"no"| e403
  step --> scope
  role --> scope{"Asking about another<br/>person's learning?"}
  scope -->|"not their organisation"| e404["404"]
  scope --> valid{"Body passes<br/>its schema?"}
  valid -->|"no"| e400["400 with the field"]
  valid --> work["Rules run inside<br/>one database transaction"]
  work --> out["Response, learning event,<br/>audit entry, jobs"]
```

Roles are read from the database on every request, so a role change or suspension applies at the next click. A role alone does not open the Studio: the person must pass the second step, which replaces their session with a new 12-hour staff session.

## 6. On the server

```mermaid
flowchart LR
  user["Browsers"] --> cdn

  subgraph cf["Cloudflare"]
    cdn["CDN<br/>HTTPS, caching, protection"]
    media[("Media bucket")]
    private[("Private bucket")]
    backups[("Backups bucket")]
  end

  subgraph server["One server in India, run with Coolify"]
    proxy["Traefik"]
    web["web"]
    api["api"]
    worker["worker"]
    clam["ClamAV"]
    voice["voice<br/>Kokoro"]
    db[("PostgreSQL<br/>records and job queue")]
    pgb["pgBackRest"]
    logs["Loki and Grafana<br/>logs, alerts"]
  end

  ext["Gemini API<br/>Resend, Google sign-in"]
  gh["GitHub Actions<br/>tests, builds, releases"]
  up["Uptime check<br/>outside the server"]

  cdn -->|"/media/*, /slides/*"| media
  cdn -->|"everything else"| proxy
  proxy --> web
  proxy -->|"/api/*"| api
  api --> db
  worker --> db
  api --> private
  worker --> private
  worker --> clam
  worker --> voice
  voice --> media
  api --> ext
  worker --> ext
  db --> pgb
  pgb -->|"encrypted"| backups
  gh --> server
  up -.-> cdn
  api -.-> logs
  worker -.-> logs
```

- The server accepts web traffic only from our own Cloudflare account. The database, worker, ClamAV and voice service do not answer from the internet. Coolify and Grafana open only for signed-in team members and GitHub's release step ([research.md](./research.md) R-23).
- The test copy runs on the same server with its own containers, database and buckets, inside fixed limits.
- Backups are encrypted before they leave the server, and their bucket has its own key.
- If the server is lost, scripts in `infra/` build a new one and the backups are restored to it ([research.md](./research.md) R-29).

## 7. On a developer's computer

```mermaid
flowchart LR
  b["Browser<br/>localhost:3000"] --> w["apps/web<br/>next dev"]
  w -->|"forwards /api/*"| a["apps/api<br/>localhost:4000"]
  a --> p[("PostgreSQL<br/>local")]
  k["apps/worker<br/>takes jobs from pg-boss"] --> p
  a --> f[("Folder .storage/<br/>stands in for the buckets")]
  k --> f
  a -.->|"codes and emails are printed,<br/>never sent"| c["Console"]
  k -.-> c
```

No cloud account, email account or AI key is needed to build and test everything except live AI answers and real email delivery.

## 8. Flows

### 8.1 Sign in with an emailed code

```mermaid
sequenceDiagram
  actor P as Person
  participant W as Web app
  participant A as Backend API
  participant D as PostgreSQL
  participant M as Resend

  P->>W: Types email
  W->>A: POST /api/auth/code
  A->>D: Check limits for this email and address
  A->>D: Cancel this browser's earlier code, save the new code's hash
  A->>M: Send the six-digit code
  A-->>W: Same answer for every email
  P->>W: Types the code
  W->>A: POST /api/auth/code/verify
  A->>D: Compare hash, browser, age, tries
  alt Wrong code
    A->>D: Count the wrong try
    A-->>W: Try again, or request a new code after five
  else Correct
    A->>D: Mark the code used, find or create the person
    opt New person
      A-->>W: Ask for a name
    end
    opt Staff
      A-->>W: Ask for the authenticator code
      W->>A: POST /api/auth/second-step
    end
    A->>D: Save the session (staff get a new 12-hour session)
    A-->>W: Signed token in a secure cookie, and where to go next
  end
```

### 8.2 Take a module

```mermaid
sequenceDiagram
  actor L as Learner
  participant W as Web app
  participant A as Backend API
  participant D as PostgreSQL
  participant C as CDN and media bucket

  L->>W: Opens a module
  W->>A: GET /api/module/{moduleId}
  A->>D: Session, prerequisites, live version, field version, progress
  alt A required module is not finished
    A-->>W: Locked, with what to finish first
  else Open
    A-->>W: Module for their field, without answer keys, plus progress
    W->>C: Narration and slides
    loop Each answer or step
      L->>W: Answers
      W->>A: POST /api/module/{moduleId}/event
      A->>D: Mark it, save progress and a learning event, in one transaction
      A-->>W: Right or wrong, feedback, hint or answer when allowed
    end
    L->>W: Submits the quiz
    W->>A: POST /api/module/{moduleId}/event (quiz)
    A->>D: Save the attempt
    alt Passed and every stage done
      A->>D: Mark complete, schedule reviews for day 1, 3 and 7
      A-->>W: Complete, with the wrap-up
    else Not passed
      A-->>W: What to review, next set of questions
    end
  end
```

### 8.3 Hand in work, review, certificate

```mermaid
sequenceDiagram
  actor L as Learner
  actor R as Reviewer
  participant A as Backend API
  participant D as PostgreSQL
  participant S as Private bucket
  participant K as Worker
  participant M as Resend

  L->>A: POST /api/capstone/{id} with a file
  A->>D: Is this part open for this learner?
  A->>S: Store the file
  A->>D: Save the attempt, file marked pending, add a scan job
  A-->>L: Waiting for review
  K->>S: Read the file and scan it
  alt Infected
    K->>S: Delete the file
    K->>D: Mark infected, mark the attempt void, notify the learner
  else Clean
    K->>D: Mark clean, notify reviewers in the daily summary
  end
  R->>A: GET /api/studio/submissions/{id}
  A->>D: Reviewer role, not their own work
  A-->>R: The work, the task, earlier attempts
  R->>A: POST decision and feedback
  alt Final project and every row met
    A->>D: Save the review and issue the certificate, one transaction
  else Milestone, or changes needed
    A->>D: Save the review
  end
  A->>D: Audit entry, notification, email job
  K->>M: Email the learner the result
```

### 8.4 Write, review and publish a module

```mermaid
sequenceDiagram
  actor Au as Author
  actor Rv as Reviewer
  participant A as Backend API
  participant D as PostgreSQL

  Au->>A: PUT /api/studio/modules/{id} (autosave, with the revision number)
  A->>D: Save only if the revision still matches
  Au->>A: POST action: send for review
  A->>D: Run publish checks, no unchecked AI parts
  alt Problems
    A-->>Au: List of problems, stays a draft
  else Clear
    A->>D: Status in review, remember who sent it and which revision
  end
  Rv->>A: Comments by section
  Rv->>A: POST action: publish
  A->>D: Reviewer role, not a writer or the sender, all comments resolved, same revision
  A->>D: Insert version N, set it live, history and audit, one transaction
  A-->>Rv: Published as version N
  Note over A,D: Learners part-way through restart at their next visit. Finished stays finished.
```

### 8.5 Draft with AI in the background

```mermaid
sequenceDiagram
  actor Au as Author
  participant A as Backend API
  participant D as PostgreSQL
  participant Q as pg-boss queue
  participant K as Worker
  participant G as Gemini

  Au->>A: POST /api/studio/modules/{id}/ai (parts, notes)
  A->>D: Check the author's limit
  A->>Q: Save the job and its queue entry together
  A-->>Au: Job number
  Q->>K: Run the job
  loop Each part
    K->>G: Notes, writing rules and the answer shape
    G-->>K: Draft
    K->>D: Clean and save the part, mark it unchecked, update progress
  end
  K->>D: Job done, notification
  Au->>A: GET /api/studio/jobs/{id}
  A-->>Au: Progress and result
  Note over Au,D: Each part stays unchecked until the author confirms it. Unchecked parts block review and publishing.
```

### 8.6 Ask Orbi

```mermaid
sequenceDiagram
  actor L as Learner
  participant A as Backend API
  participant D as PostgreSQL
  participant G as Gemini

  L->>A: POST /api/module/{moduleId}/ask
  A->>A: Looks for personal details
  alt Found
    A-->>L: Refused, ask again without them
  else None
    A->>D: Module text and checked answers
    alt Matches a checked answer
      A-->>L: The checked answer
    else Signed in and within the limit
      A->>G: Module text and the question only
      alt Covered
        G-->>A: Short answer and its lesson
        A-->>L: Answer, marked as AI
      else Not covered, slow or failed
        A-->>L: Closest checked answer, or not covered with three suggestions
      end
    end
    A->>D: Record that a question was asked, never its words
  end
```

## 9. Statuses

### 9.1 Module and goal project

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> InReview: sent for review, checks pass
  InReview --> Draft: changes requested
  InReview --> Published: published by a second person
  Published --> Draft: edited as a new draft
  Published --> Archived: archived, not in use by a live project
  Archived --> Published: restored
  Draft --> [*]: deleted, only if never published
```

### 9.2 Field version

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> InReview: sent for review
  InReview --> Draft: changes requested
  InReview --> Live: approved by a second person, shape matches
  Live --> Draft: edited
  Live --> Off: taken down
  Off --> Live: approved again
  Live --> NeedsUpdate: the module changed shape
  NeedsUpdate --> Draft: edited
  note right of NeedsUpdate
    Learners get the general version
  end note
```

### 9.3 Hand-in

```mermaid
stateDiagram-v2
  [*] --> Scanning: file handed in
  [*] --> Waiting: write-up or link handed in
  Scanning --> Waiting: scan clean
  Scanning --> Void: scan found a problem
  Waiting --> NeedsChanges: reviewer asks for changes
  NeedsChanges --> Waiting: handed in again
  Waiting --> Accepted: meets the bar
  Accepted --> [*]
  Void --> Scanning: handed in again
```

### 9.4 Background job

```mermaid
stateDiagram-v2
  [*] --> Queued
  Queued --> Running
  Running --> Done
  Running --> Queued: failed, will retry
  Running --> Failed: no tries left
  Queued --> Cancelled
  Done --> [*]
  Failed --> [*]
  Cancelled --> [*]
```

## 10. From today to the target

```mermaid
flowchart LR
  subgraph now["Today"]
    n1["One Next.js app<br/>pages and API together"] --> n2[("JSON files in .data")]
    n1 --> n3["Password login<br/>learner or admin"]
  end

  subgraph step1["After features 002 to 004"]
    s1["Same app, moved to apps/web<br/>behaviour recorded as tests"]
    s2[("PostgreSQL with new sign-in<br/>and the content imported")]
  end

  subgraph step2["After features 005 and 006"]
    t1["Web app, pages only"] --> t2["Backend API"]
    t2 --> t3[("PostgreSQL")]
  end

  subgraph step3["After features 007 to 012"]
    u1["Roles, organisations, files, email,<br/>jobs, Gemini, full Studio,<br/>live on its own server"]
  end

  now --> step1 --> step2 --> step3
```

The order and the result of each feature are in [roadmap.md](./roadmap.md).
