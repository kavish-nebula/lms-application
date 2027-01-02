# Nebula KnowLab

A learning platform made of small modules. A learner answers a few questions, chooses a goal project and gets a personal path of modules that leads to it. Every module teaches the same core ideas, set in examples from the learner's own field. People write and check all content in the Content Studio, and a person reviews every project.

The platform is being moved to its own backend and database in eleven phases. The plan is in [specs/README.md](specs/README.md).

## Start it

You need Node.js 24 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. On a new computer the library is empty; `docs/CHANGES.md`, section 13, says how to load the course.

`npm run dev` starts three parts: the web app (3000), the new backend (4000) and the background worker. Without `--backend` the web app answers everything itself. For another port: `npm run dev -- --port 3001`.

Settings are optional. Copy `.env.example` to `.env.local` to change them.

### Try signing in and learning on the new backend

Needs PostgreSQL 17 on this computer. Once:

```
npm run db:setup
npm run db:import -- deploy/content
```

The first asks for your PostgreSQL administrator password, makes the database and saves the settings in `.env.local`. The second brings in the published course. Then:

```
npm run dev -- --backend
```

Open http://localhost:3000 and sign in with any email address: the code shows in the terminal. A new person starts with the first questions. Lessons, answers, goals and progress are in the database. Hand-ins and the Content Studio, which opens for admins, still use `.data`; the first start fills an empty one with the published course. What you publish in the Studio reaches learners with `npm run db:import -- .data`. Without `--backend` everything works as before.

Progress from before, when it was still in files, comes across once with `npm run db:copy-progress -- .data`. Add `--check` to see what it would copy.

`npm run db:test-people` makes a test learner, author, reviewer and admin. `npm run admin:create -- name@company.com` makes the first real admin: they sign in on the same page as everyone, with the emailed code, and the Content Studio opens. Real email is switched on in `.env.local`; see `.env.example`.

## Where things are

| Folder | What it is |
|---|---|
| `apps/web` | The web app: learner pages and Content Studio (Next.js) |
| `apps/api` | The new backend (NestJS). Signs people in, and keeps lessons, goals and progress; the rest follows |
| `apps/worker` | Slow jobs in the background. Empty until phase 7 |
| `packages/shared` | Types and rules that the web app and the backend both use, such as the learning rules |
| `packages/db` | The PostgreSQL database: tables, migrations and access rules |
| `tests/contract` | How the API behaves, checked against the API contract |
| `e2e` | Whole journeys in a real browser |
| `deploy` | The published course, and what a host runs |
| `scripts` | Tools that make the course: content, narration, slides |
| `specs` | What the platform must do, and how it is built |
| `docs` | History and guides, such as hosting on Railway |

Accounts and progress are saved in `.data`, which Git ignores.

## Check it

```bash
npm run typecheck
npm run lint
npm run build        # needed before the tests below
npm test             # rules, API behaviour and the new backend
npm run test:e2e     # whole journeys; uses your installed Chrome
npm run test:e2e:sign-in   # signing in and learning on the new backend, in a browser
```

The tests start their own copy of the app with an empty temporary data folder and their own temporary PostgreSQL, so your accounts, progress and database are never touched. GitHub runs the same checks on every pull request.
