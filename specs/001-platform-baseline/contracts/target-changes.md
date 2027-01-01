# Planned differences from today's API

Every operation marked `built` in [openapi.yaml](./openapi.yaml) must behave the same after it moves to the backend, except for the differences below. Contract tests assert today's behaviour for everything not listed here.

## For every operation

| Today | In the backend | Feature | Why |
|---|---|---|---|
| Identity comes from `nkl_session`, or an unsigned `nkl_lid`, or `nkl_demo` | One cookie, `nkl_session`, holding a JWT that names a session, looked up in the database. Demo visitors get a real 7-day session | 004 | Any well-formed learner number in `nkl_lid` is accepted today |
| The same-origin check runs only where a JSON body is read, on `DELETE /api/auth` and on the upload | It runs on every request that changes data. A request with no `Origin` header is judged by `Sec-Fetch-Site`, and refused if both are missing | 004 | Five `DELETE` operations have no check |
| A signed-in person without the role gets 401 | 401 only when nobody is signed in, 403 when the role is missing | 007 | Screens can tell the two apart |
| `POST /api/review` and `POST /api/capstone/{id}` answer 409 without an identity | 401, like every other learner operation | 005, 006 | One rule everywhere |
| A few learner operations answer without an identity (`x-access: optional`) | `GET /api/library`, `/api/capstones` and `/api/capstone/{id}` need a session: course content is for people who are in. The others still answer, with nothing in them | 005 | The database shows content only to a live session |
| Studio operations need the admin role | They need the role in the table below | 007 | FR-070 |

## Accounts and demo visitors

Today "learner" covers demo visitors everywhere. In the backend, `POST /api/capstone/{id}` needs an account (006). Everything under `/api/account`, `/api/auth/name`, `/api/notifications` and accepting an invitation needs one too.

## Studio roles

| Operations | Role |
|---|---|
| Create, save, delete, archive, restore and send for review: modules, field versions, goal projects. AI drafts, narration, media | author |
| List, open and preview any module, field version or goal project; comment | author or reviewer |
| Ask for changes, publish, approve or take down | reviewer, and never anyone who changed the draft or sent it |
| Approve pictures, recordings and slides | reviewer, and never the person who uploaded or asked for them |
| List and mark submissions | reviewer, and never the learner themself |
| Insights | author or reviewer |

An admin may do all of these, with the same own-work limits.

## For single operations

| Operation | Today | In the backend | Feature |
|---|---|---|---|
| `POST /api/auth` | Password sign-in and sign-up | Removed. Replaced by `/api/auth/code` and `/api/auth/code/verify` | 004 |
| `GET /api/auth` | May return `devAdminCode` | The field is gone. `role` becomes `roles`, and `organisation` is added | 004, 007 |
| `DELETE /api/auth` | Clears the learner's cookie only | Ends the session in the database | 004 |
| `app/login/actions.ts` | Server actions | Removed. The login page calls the API | 004 |
| `GET /api/module/{moduleId}` | Until 2027-01-01 a locked module was returned in full. Both now do the same | A locked module returns its title, summary and what to finish first | 005 |
| `POST /api/module/{moduleId}/ask`, `DELETE /api/module/{moduleId}` | Until 2027-01-01 they skipped the lock. Both now do the same | Enforce the lock | 005 |
| `POST /api/module/{moduleId}/event` | Until 2027-01-01 code tasks accepted the browser's own pass or fail without a note. Both now do the same | The same, and the result is recorded as "reported by the browser" (`byBrowser`). It never decides whether a module is complete on its own; the quiz does | 005 |
| `GET /api/module/{moduleId}`, `GET /api/path`, `GET /api/studio/submissions/{id}` | Save data while reading | Repairs and rebuilds stay, inside one transaction, and are safe to repeat | 005, 006 |
| `POST /api/capstone/{id}` | Type is judged by the file's ending. The file can be downloaded at once | The first bytes must match the type too, and the file waits for its scan | 006, 008 |
| `GET /api/submission/{id}/file/{n}` | Sends the file | 409 until the scan is clean. Then sends the file through a 5-minute link | 008 |
| `PUT /api/studio/modules/{id}`, `PUT /api/studio/capstones/{id}` | Overwrite check only when `base` is sent | `revision` is required | 006 |
| `PUT /api/studio/modules/{id}/editions/{sector}` | No overwrite check | `revision` is required | 006 |
| `GET`, `POST /api/studio/modules/{id}/editions/{sector}` | The version's own content is never returned, and there is no review step | Returns `doc`, `revision` and `aiPending`. Gains `submit`, `request-changes`, `comment`, `resolve` and `ai-checked` | 010 |
| `POST /api/studio/capstones/{id}/action` | Publishes at once, with no second person | Gains `submit`, `request-changes` and comments. Publishing needs a second person | 010 |
| `POST /api/studio/modules/{id}/action` (publish) and field version approval | The second-person check compares accounts and refuses when the account is not known (since 2027-01-01; names before that), and `STUDIO_SELF_REVIEW` can switch it off | No switch in production | 006 |
| `POST /api/studio/modules/{id}/ai` | Waits up to 270 seconds and returns the draft | Returns a job number at once; `GET /api/studio/jobs/{jobId}` shows progress | 009 |
| `GET /api/studio/insights` | Recounts 90 days each time, including demo visitors and staff | Kept for up to an hour, learners only | 006 |
| `GET /api/certificate/{id}` | Public | Public, and says when a certificate was withdrawn | 011 |
| `GET /api/library` | Filtering happens in the browser | Unchanged. The page gains a level filter | 011 |
