# Implementation Plan: Nebula KnowLab, the complete platform

**Branch**: `spec/platform` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-platform-baseline/spec.md`

## Summary

Turn the working one-computer prototype into a hosted platform for individuals and organisations. Today's screens stay. The API moves out of the Next.js app into a NestJS backend with a background worker, data moves from JSON files to PostgreSQL, sign-in changes to emailed codes, and the missing parts (roles, organisations, emails, file scanning, Gemini, a complete Studio) are added. Today's marking, path and content rules are moved, not rewritten, and tests recorded from today's behaviour prove that nothing changed by accident.

This plan covers the whole platform. It is delivered as eleven features, 002 to 012, in the order of [roadmap.md](./roadmap.md). Each has its own specification, and gets its own plan and tasks when it starts.

## Technical Context

**Language/Version**: TypeScript 5 on Node.js 26 (24 or newer)

**Primary Dependencies**: Next.js 16.5 and React 19.3 (web); NestJS (API and worker); Drizzle and `pg` (database); pg-boss (job queue); Zod (request checks); `@google/genai` (Gemini); Resend (email); ClamAV (file scanning)

**Storage**: PostgreSQL 17 on the server; Cloudflare R2 for media, private files and backups

**Testing**: Vitest (unit), Supertest with a real PostgreSQL (API contract), Playwright (whole journeys)

**Target Platform**: Containers on one Linux server in India, run with Coolify, behind Cloudflare; current browsers on phone and desktop

**Project Type**: Web application with a separate backend and worker, in one repository

**Performance Goals**: everyday pages open in under 2 seconds on a mid-range phone on 4G; main database queries under 50 ms with 10,000 learners; sign-in codes delivered within 30 seconds for 95%

**Constraints**: answer keys never reach the browser early; no personal details to the AI; works without the AI or email service; WCAG 2.2 AA; about $70 a month for the first 1,000 learners

**Scale/Scope**: 10,000 learners, 500 active at once; 108 API operations (48 exist today); 39 tables; about 30 screens

## Constitution Check

*Checked before research and again after the design.*

| Principle | How the design meets it | Result |
|---|---|---|
| I. People approve everything | `ai_pending` blocks review and publishing; everyone who changed a draft is barred from publishing it, by account; version rows cannot be updated; media needs approval | Pass |
| II. One core, many field versions | A field version is served only while its shape matches; progress belongs to the module | Pass |
| III. The backend decides | Web app has no rules or data access; roles read on every request; related changes in one transaction | Pass |
| IV. Privacy by default | Hashed codes and sessions; one shared organisation check; private bucket with scan; retention jobs; download and delete | Pass |
| V. Specification first, tested always | Contract tests recorded before code moves (002) | Pass |
| VI. Small, reversible steps | Eleven features, each leaving the app working; repeatable import with comparison | Pass |
| VII. One polished product | Existing screens and design system kept; wording fixed in 011 | Pass |
| VIII. Simple and affordable | PostgreSQL also does limits, the job queue and reports; one server with open-source tools | Pass, with the two exceptions below |

## Project Structure

### Documentation (this feature)

```text
specs/001-platform-baseline/
├── spec.md              # What the platform does, for whom
├── plan.md              # This file
├── research.md          # Technical decisions and alternatives
├── architecture.md      # Diagrams: context, parts, server, flows, statuses
├── schema.sql           # The tables. Explained in specs/003-database: data-modeling, schema, migration, rls-policy
├── quickstart.md        # Running and checking the finished system
├── roadmap.md           # Build order
├── contracts/
│   ├── openapi.yaml       # Every API operation
│   ├── target-changes.md  # Planned differences from today's API
│   └── events.md          # Learning events, jobs, messages
└── checklists/
    ├── requirements.md    # Quality check of the specification
    └── coverage.md        # Today's workflows and the stories that cover them
```

There is no `tasks.md` here: tasks belong to the features that build the platform.

### Source Code (repository root)

```text
apps/
├── web/                 # Next.js: app/, components/, browser-side lib/, public/
├── api/                 # NestJS: src/<module>/, test/contract/
└── worker/              # NestJS: src/jobs/<kind>/
packages/
├── shared/              # Types, content checks, marking, path builder, request schemas
└── db/                  # Drizzle schema, migrations/, repositories/, import command
services/
└── voice/               # Narration and slides (feature 010)
infra/                   # Server set-up scripts (feature 012)
e2e/                     # Playwright journeys
specs/                   # Specifications
```

**Structure Decision**: npm workspaces in the existing repository. The move into `apps/web` is the first change of feature 002. Where each of today's files goes is in [architecture.md](./architecture.md#3-inside-the-repository).

## Complexity Tracking

| Exception | Why it is needed | Simpler option set aside because |
|---|---|---|
| A separate backend service | The project owner chose it on 2026-12-29 | Keeping the API inside Next.js is simpler to run, but does not give the split between screens and backend the owner wants |
| A worker and a voice service beside the API | Drafts, scans and recordings take minutes and need tools the API should not carry | Doing slow work inside a request makes people wait and loses work when a page closes |
