# Phase 1 coding guide: Foundations

**Goal:** The same app in a new layout, with a safety net of tests.

**Needs first:** Nothing. Work starts from `dinesh-changes`.

**Branch:** `002-foundations`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../001-platform-baseline/data-model.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below
- [plan.md](./plan.md) and [tasks.md](./tasks.md): the detailed steps

## Build in this order

1. Record today's API behaviour as tests, before anything moves
2. Move the app to `apps/web` in one commit with no other edits
3. Move the pure rules to `packages/shared`
4. Start an empty API and worker beside the app
5. Run all checks on every pull request

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

Everything under `app/`, `components/`, `lib/`, `public/` goes to `apps/web`; pure rules go to `packages/shared`.

**New API operations:**

| Operation | Who | Does |
|---|---|---|
| `GET /api/health` | anyone | Say whether the backend is up |

## Watch out for

- Read the Next.js guides in `node_modules/next/dist/docs/` first: this version differs from older ones.
- The app looks for `.data` and `.env.local` in the folder it starts from. After the move, point it at the existing ones, or learners seem to vanish.
- Forward `/api/*` with a `beforeFiles` rewrite, or fixed addresses stay in the old app.

## Prove it works

- All 48 recorded operations pass before and after the move
- A person walks through one module, one hand-in and the Studio
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

Permission to require the checks on GitHub.
