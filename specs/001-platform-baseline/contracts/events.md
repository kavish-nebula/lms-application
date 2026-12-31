# Events, background jobs and messages

## 1. Learning events

One row in `learning_events` for each learning action, written in the same transaction as the change it describes. `learner_id` is a number, never a name. `audience` is `learner`, `demo` or `staff`; Insights counts only `learner`. Studio previews write no events.

| Verb | Written when | Object | Result |
|---|---|---|---|
| `launched` | A module is opened for the first time in a cycle | module | |
| `experienced` | A lesson or step is finished | item | |
| `answered` | A question or task is answered | item | success, tries |
| `asked-hint` | A hint is opened | item | tries |
| `revealed` | The answer is shown | item | tries |
| `completed` | A stage or a module is finished | stage or module | |
| `passed`, `failed` | A quiz is marked | quiz | score, max |
| `tested-out` | The pre-check is passed | module | score, max |
| `restarted` | A module starts again | module | |
| `enrolled` | A goal project is chosen | goal project | |
| `submitted` | Work is handed in | project part | |
| `reviewed` | A decision is saved. The learner is the one recorded, not the reviewer | project part | success |
| `earned` | A certificate is issued | certificate | |
| `asked` | Orbi is asked. The question itself is never recorded | module | success: whether it was answered |

## 2. Background jobs

Every job is a row in `jobs`, saved together with its entry in the pg-boss queue, which delivers it to the worker ([research.md](../research.md) R-16). pg-boss counts the tries, spaces them and starts the timed jobs; the `jobs` row shows people what is happening. "Never queued twice for" is its `dedupe_key`. For work that may be asked for again (marked "while one is running"), the key is cleared when the job ends. A handler must be safe to run twice. Tries are spaced further apart each time; after the last one the job is `failed`, its reason is kept, and the operator is alerted.

| Kind | Started by | Does | Tries | Never queued twice for | Feature |
|---|---|---|---|---|---|
| `email.send` | Any notification with an email | Sends one email through Resend and records it in `email_log` | 5 | the same event and person | 008 |
| `file.scan` | A hand-in with a file | Scans, then marks the file clean, or deletes it, marks the attempt void and tells the learner | 5 | the file | 008 |
| `account.export` | A data download request | Writes the person's data to the private bucket, then emails a link | 3 | the person and day | 008 |
| `account.delete` | An account deletion | Does everything in the deletion table of [data-modeling.md](../../003-database/data-modeling.md) section 7 | 5 | the person | 008 |
| `review.remind` | Every hour | Finds reviews due today with no reminder and queues one email each | 3 | the hour | 008 |
| `reviewers.summary` | Every morning | One email to each reviewer when work is waiting | 3 | the day | 008 |
| `cleanup.nightly` | Every night | Deletes what is past its period in [data-modeling.md](../../003-database/data-modeling.md) section 7 | 3 | the day | 008 |
| `events.rollup` | Every month | Adds events older than 24 months to `event_totals`, then deletes them | 3 | the month | 008 |
| `ai.draft-module` | An author | Drafts the chosen parts one by one and marks each unchecked | 2 for each part | the module, while one is running | 009 |
| `ai.draft-edition` | An author | Drafts a field version in the module's shape | 2 for each part | the field version, while one is running | 009 |
| `narration.make` | An author | Records only sentences with new words | 3 | the module and field, while one is running | 010 |
| `slides.build` | Finished narration | Builds the slides timed to the voice | 3 | the lesson and its recordings | 010 |

## 3. Messages to people

"Can turn off" refers to the email. The in-app notice always appears.

| Event | To | Email | In the app | Can turn off |
|---|---|---|---|---|
| Sign-in code | The person | Yes, sent at once | No | No |
| Email address changed | The old address | Yes | No | No |
| Account deleted | The person | Yes | No | No |
| Invitation to staff or an organisation | The invited address | Yes | No | No |
| Data download ready | The person | Yes | Yes | No |
| Project part accepted, or changes requested | The learner | Yes | Yes | Yes |
| Certificate issued | The learner | Yes | Yes | Yes |
| File removed by the scan | The learner | Yes | Yes | No |
| Review due | The learner | Yes, once for each review | Yes | Yes |
| Work waiting for review | Reviewers | One summary a day | Yes | Yes |
| Content waiting for review | Reviewers | In the same daily summary | Yes | Yes |
| Content sent back with comments | Its author | Yes | Yes | Yes |
| Content published | Its author | No | Yes | |
| AI draft or narration ready, or failed | The person who asked | Yes, if it took over 2 minutes | Yes | Yes |

Emails are plain and short, say why the person got them, and never contain a learner's answers, written work or feedback text. A sign-in code email shows the code, how long it lasts and "never share it", with no link.
