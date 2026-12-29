# Phase 11 coding guide: Launch on Google Cloud

**Goal:** The platform live at its own address, safe to update and restore.

**Needs first:** Phases 9 and 10.

**Branch:** `012-launch-on-google-cloud`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../001-platform-baseline/data-model.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. Test copy: project, database, stores, services, secrets
2. Releases from GitHub, with a step for a person to approve
3. Alerts, budget warnings and security headers
4. Practise a restore and a return to the previous version
5. Load test with 500 active learners
6. Pilot, then public launch, then close the Railway copy

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`Dockerfile` and `deploy/` are replaced by one image for each service and scripts in `infra/`.

**Tables used:** All, on Cloud SQL.

## Watch out for

- Costs begin here. Create nothing paid before the owner agrees.
- Database changes must work with the previous version too, or going back will fail.
- The database, worker and private files must not answer from the internet.

## Prove it works

- Restore and return both practised
- Everyday pages under 2 seconds with 500 active
- A security check with nothing serious open
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

Google Cloud with billing, the web address, a budget, and the people tasks in the roadmap.
