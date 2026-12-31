# Phase 2 coding guide: Database

**Goal:** PostgreSQL with all content imported and proven identical.

**Needs first:** Phases 1 and 3. Phase 3 (sign-in) is built first.

**Branch:** `003-database`

## Read before coding

- [spec.md](./spec.md): what must be true at the end, and [plan.md](./plan.md): what is built
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](./data-modeling.md), [tables](./schema.md), [migrations](./migration.md), [row-level security](./rls-policy.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. Add the other 31 tables to `packages/db`, which phase 3 created
2. Generate the migration, then check the result table for table against `schema.sql`
3. Write one repository for each group of tables, with revision checks and transactions
4. Write `db:import` and its comparison report
5. Add test people and `db:seed:load`, then time the main queries

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`lib/server/store.ts` and `lib/server/library/files.ts` are replaced by repositories in `packages/db`. `deploy/load-content.mjs` is the model for the import.

**Tables used:** All 39 tables in `schema.sql`.

## Watch out for

- Links from `modules.live_version` are checked at the end of the transaction: insert the version and set it live together.
- Every table needs its access rules in the same migration ([rls-policy.md](./rls-policy.md)).
- No running service may be able to update or delete the three `*_versions` tables.
- Store the original content, never the cleaned copy: an older cleaner removes parts it does not know.
- Lists must read columns, never whole documents.

## Prove it works

- Import twice: same result
- Every module, version, field version and goal project, no differences
- Two saves at once: one is refused, nothing is lost
- Main queries under 50 ms with 10,000 learners
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

PostgreSQL 17 or Docker installed on this computer.
