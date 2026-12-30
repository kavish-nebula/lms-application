# Phase 9 coding guide: Studio completion

**Goal:** Staff can make a complete module without a developer.

**Needs first:** Phase 8.

**Branch:** `010-studio-completion`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../003-database/data-modeling.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. Forms for scenes, in-tool tasks, Orbi's answers, own-work, recaps and second check questions
2. Field-version editor beside the general version
3. Review with comments for field versions and goal projects
4. Voice service in a container: try this early
5. Narration and slides from the Studio, with approval

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`components/studio/` gains forms. `scripts/narrate.mjs` and `scripts/slides/` become `services/voice`.

**Tables used:** `editions`, `edition_versions`, `capstones`, `review_comments`, `media_assets`, `media_uses`.

**New API operations:**

| Operation | Who | Does |
|---|---|---|
| `POST /api/studio/modules/{id}/narration` | author | Make narration and slides for a module |
| `GET /api/studio/modules/{id}/narration` | author | List a module's recordings and slides |

## Watch out for

- Reuse the existing form parts in `components/studio/fields.tsx`.
- The locked core must be enforced by the backend, not only greyed out.
- Same narrator voice, no logo on slides.
- Record only sentences whose words changed.
- The voice service shares the server with learners: one recording job at a time, inside a memory limit.

## Prove it works

- Rebuild one existing module by hand and compare it with the original
- Someone who has not seen the code makes a module from notes to "sent for review"
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

Someone to try the Studio, and to listen to recordings.
