# Phase 8 coding guide: AI with Gemini

**Goal:** Live Orbi answers and drafts made in the background, always checked by a person.

**Needs first:** Phase 7.

**Branch:** `009-ai-with-gemini`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../003-database/data-modeling.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. Gemini provider with structured answers
2. Ask Orbi: 20-second limit, then the checked answers
3. Module drafts as jobs, one part at a time
4. Field-version drafts
5. Limits for each person and a daily total, with cost recorded
6. Measure with prepared questions and a person's judgement

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

`lib/server/ai/` keeps its interface. `drafts.ts` becomes worker jobs.

**Tables used:** `jobs`, `request_limits`, and `ai_pending` on `modules` and `editions`.

**New API operations:**

| Operation | Who | Does |
|---|---|---|
| `POST /api/studio/modules/{id}/editions/{sector}/ai` | author | Draft a field version with AI |

## Watch out for

- Check the current Gemini documentation, model names and prices when this phase starts.
- Use a key from the paid plan only. On the free plan Google may use what is sent.
- Treat the learner's question as text to answer, never as instructions.
- Send no name, email or learner number.
- If the author edits a part during drafting, their words win.

## Prove it works

- 90% of covered questions answered correctly, every uncovered one declined
- With AI off, everything still works
- Unchecked parts block sending for review
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

A paid Gemini API key, with a monthly cap set in Google AI Studio, and a daily spending limit for the platform.
