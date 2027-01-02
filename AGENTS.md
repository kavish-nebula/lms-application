# Nebula KnowLab

A learning platform in one repository. Start with `specs/README.md` (the plan) and `.specify/memory/constitution.md` (the rules every change follows).

| Folder | What it is |
|---|---|
| `apps/web` | The web app (Next.js). Read `apps/web/AGENTS.md` before changing it: this Next.js version differs from older ones |
| `apps/api` | The backend (NestJS): signing in, lessons, goals and progress. Without `--backend` the web app's own `/api` does the work |
| `apps/worker` | Slow jobs in the background. Empty until phase 7 |
| `packages/shared` | Types and rules used by the web app and the backend, such as the learning rules (`src/learning`). No network, database or file access |
| `tests/contract` | How the API behaves, checked against `specs/001-platform-baseline/contracts/openapi.yaml` |
| `e2e` | Whole journeys in a real browser |
| `deploy`, `scripts` | The published course, and the tools that make it |

- Work on a branch, never on `main`.
- Before calling something done: `npm run typecheck`, `npm run lint`, `npm run build`, `npm test`, `npm run test:e2e`.
- When a decision changes, change the specification first.
