# Phase 7 coding guide: Files, email and background jobs

**Goal:** Safe files, real messages, and work that carries on in the background.

**Needs first:** Phase 6.

**Branch:** `008-files-email-and-jobs`

## Read before coding

- [spec.md](./spec.md): what must be true at the end
- [Project principles](../../.specify/memory/constitution.md) and [planned differences](../001-platform-baseline/contracts/target-changes.md)
- [Architecture](../001-platform-baseline/architecture.md), [data model](../003-database/data-modeling.md) and [technical decisions](../001-platform-baseline/research.md) for the parts below

## Build in this order

1. Job runner in `apps/worker` on pg-boss: retry, progress, repeat-safe
2. Extend the mailer from phase 3 to every other email, sent as jobs. Sign-in codes stay direct
3. Notices and every message in `contracts/events.md`
4. File store with a local folder and a Cloudflare R2 version
5. Virus scan and short-lived download links
6. Studio media upload and approval
7. Reminders, daily summary, nightly clean-up
8. Data download and account deletion

Each step is small enough to test on its own, and leaves the app working.

## Code that moves or changes

Narration and slides in `public/media` and `public/slides` move to the media store at the same addresses.

**Tables used:** `jobs`, `notifications`, `email_log`, `files`, `media_assets`, `media_uses`, `event_totals`.

**New API operations:**

| Operation | Who | Does |
|---|---|---|
| `DELETE /api/account` | account | Delete my account |
| `POST /api/account/export` | account | Ask for a copy of my data |
| `GET /api/account/export/{fileId}` | account | Download the copy of my data |
| `GET /api/notifications` | account | List my notices |
| `POST /api/notifications/read` | account | Mark notices as read |
| `GET /api/studio/jobs/{jobId}` | staff | Show how a background job is going |
| `DELETE /api/studio/jobs/{jobId}` | staff | Cancel a job that has not started |
| `GET /api/studio/jobs` | admin | List recent and failed jobs |
| `POST /api/studio/media` | author | Get a link to upload a picture, audio or video |
| `POST /api/studio/media/{assetId}/finish` | author | Say the upload is finished |
| `POST /api/studio/media/{assetId}/approve` | reviewer | Approve a picture, recording, slides or video after checking it |

## Watch out for

- Write the `jobs` row and its pg-boss entry in the same transaction as the change that causes them. Put only the job's number in the pg-boss entry.
- Give every job a heartbeat, and run scans and other heavy jobs one at a time.
- Download links use R2's own address, not ours. Allow it in the content security policy.
- Every handler must be safe to run twice.
- Clear `dedupe_key` when repeatable work ends.
- Follow the deletion table in `data-modeling.md` section 7 line by line.
- Emails never contain answers, written work or feedback.

## Prove it works

- Each job run twice changes nothing the second time
- A harmless test virus file is caught and never downloadable
- After deleting an account, a search finds no name, email or upload
- A due review sends one reminder
- Type checks, lint and every earlier test still pass

## Finished when

- Every scenario and success criterion in [spec.md](./spec.md) has been checked in the running app
- The earlier phases still work
- The project owner has tried it
- The pull request has been reviewed

## Needed from the project owner

Nothing new for email: phase 3 set up the web address and Resend. A Cloudflare account and a small test server only if a test copy is put online.
