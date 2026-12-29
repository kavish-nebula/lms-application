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

`npm run dev` starts three parts: the web app (3000), the new backend (4000) and the background worker. For now the web app still answers everything itself. For another port: `npm run dev -- --port 3001`.

Settings are optional. Copy `.env.example` to `.env.local` to change them.

## Where things are

| Folder | What it is |
|---|---|
| `apps/web` | The web app: learner pages and Content Studio (Next.js) |
| `apps/api` | The new backend (NestJS). Empty until phase 3 |
| `apps/worker` | Slow jobs in the background. Empty until phase 7 |
| `packages/shared` | Types and rules that the web app and the backend both use |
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
```

The tests start their own copy of the app with an empty temporary data folder, so your accounts and progress are never touched. GitHub runs the same checks on every pull request.
