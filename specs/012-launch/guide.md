# Phase 11 coding guide: Launch

**Goal:** The platform live at its own address, safe to update and restore.

**Needs first:** Phases 9 and 10.

**Branch:** `012-launch`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../003-database/data-modeling.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below, above all R-23 to R-29

## Build in this order

1. Server from scripts in `infra/`: firewall, Coolify, database image with pgBackRest, buckets, secrets. Try pgBackRest with R2 first
2. Test copy, inside its own limits
3. Releases from GitHub: the test copy by itself, the live copy when a person starts it
4. Backups, alerts, the outside uptime check, budget warnings and security headers
5. Practise a restore, a return to the previous version, and a rebuild on a new server
6. Load test with 500 active learners, before the pilot opens
7. Pilot, then public launch, then close the Railway copy

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`Dockerfile` and `deploy/` are replaced by one image for each service and scripts in `infra/`.

**Tables used:** All.

## Watch out for

- Costs begin here. Create nothing paid before the owner agrees. The cheapest server price means paying 24 months at the start.
- Ports opened by Docker can get past the server's own firewall. Close them in the provider's firewall, and check from outside.
- Behind Cloudflare every request seems to come from Cloudflare. Read the visitor's address from `CF-Connecting-IP`, or the limits count everyone as one person.
- Coolify's own database backups cannot return to a chosen moment. Use pgBackRest.
- Keep the backup key and secrets away from the server too, or losing it loses the backups.
- Going back in Coolify needs the old image: keep the last 10, and clear older ones before the disk fills.
- Database changes must work with the previous version too, or going back will fail.
- The database, worker and private files must not answer from the internet.

## Prove it works

- Restore, return and rebuild all practised, with the time each took
- Everyday pages under 2 seconds with 500 active
- A security check with nothing serious open
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

A server in India, a Cloudflare account that holds the web address, a password manager, a budget, and the people tasks in the roadmap.
