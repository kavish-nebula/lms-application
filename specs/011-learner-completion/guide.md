# Phase 10 coding guide: Learner completion

**Goal:** A finished, honest and accessible experience for learners.

**Needs first:** Phase 7. It can run beside phases 8 and 9.

**Branch:** `011-learner-completion`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../001-platform-baseline/data-model.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. My certificates, and the public page with withdrawal
2. Notices panel
3. Make the two learning-style cards work, and correct the sentences that promise too much
4. Level filter, and error and waiting pages
5. Accessibility pass on every screen
6. Remove leftovers of the old course catalogue

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`components/learner/`, `components/screens/` and `lib/data.ts`.

**Tables used:** `certificates`, `notifications`.

**New API operations:**

| Operation | Who | Does |
|---|---|---|
| `GET /api/certificates` | account | List my certificates |
| `POST /api/studio/certificates/{certificateId}/revoke` | admin | Withdraw a certificate |

## Watch out for

- Keep the design: fix what is wrong, do not redesign.
- Check light, dark, phone, keyboard and reduced motion each time.
- A certificate keeps the name it was issued with.

## Prove it works

- No serious accessibility findings
- Every onboarding and dashboard sentence matched to a requirement
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

A read of the new wording.
