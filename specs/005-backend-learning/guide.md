# Phase 4 coding guide: Backend learning

**Goal:** A learner can do everything up to finishing a module on the new backend.

**Needs first:** Phases 2 and 3.

**Branch:** `005-backend-learning`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../003-database/data-modeling.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. Profile and settings
2. Library, goal project list and path
3. Module player: open, answer, pre-check, quiz, restart, field switch
4. Spaced review
5. Ask Orbi's checked answers
6. Run the recorded tests against the backend and settle every difference

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`lib/server/library/player.ts`, `paths.ts`, `review.ts`, `recommend.ts` and `ask.ts` move into `packages/shared/src/learning/`. Change the storage calls, keep the rules. The backend and the web app each hand them their own storage ([plan.md](./plan.md)).

**Tables used:** `learner_profiles`, `learning_paths`, `path_modules`, `module_progress`, `quiz_attempts`, `review_progress`, `learning_events`.

## Watch out for

- `player.ts` is the largest and riskiest file. Move it whole first, then tidy it.
- Lock the progress row while saving, so two answers at once both count.
- The next quiz set comes from attempts in the current `cycle`, not from all attempts.
- Scenario choices use option numbers made from the server secret and learner number: keep the same recipe.
- A locked module now returns no lesson content. That is a planned change.

## Prove it works

- Recorded learner tests pass, apart from the planned differences
- No answer key in any response, for all five modules in all versions
- Same path and dates as today's app for the same answers
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

Nothing.
