# Phase 5 coding guide: Backend Studio and projects

**Goal:** The new backend does everything, and the old server code is deleted.

**Needs first:** Phase 4.

**Branch:** `006-backend-studio-and-projects`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../001-platform-baseline/data-model.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. Modules: save, comment, send, publish, archive, preview
2. Field versions and goal projects
3. Hand-ins, decisions and certificates
4. Insights with the hourly result
5. Run all recorded tests on the backend, then turn the switch on by default
6. Delete the old API, password sign-in and JSON storage, in their own pull request

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`lib/server/library/modules.ts`, `editions.ts`, `capstones.ts`, `submissions.ts`, `insights.ts` and `drafts.ts` move into `apps/api/src/`.

**Tables used:** `modules`, `module_versions`, `editions`, `edition_versions`, `capstones`, `capstone_versions`, `review_comments`, `content_history`, `preview_progress`, `submissions`, `submission_attempts`, `submission_reviews`, `files`, `certificates`, `report_cache`, `audit_log`.

## Watch out for

- Add everyone who saves a draft to `contributors`, and refuse them when publishing.
- Accepting a final project and issuing the certificate is one transaction.
- Insights counts learners only: no demo visitors, no previews.
- Do not delete the old code in the same pull request that flips the switch. Going back must stay easy.
- The Railway copy stays on the old version.

## Prove it works

- All 48 recorded operations pass on the backend, apart from the planned differences
- A writer cannot publish, even with an admin role
- All 45 of today's workflows pass as journeys
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

A look at the whole app before the old code is deleted.
