# Roadmap: building the platform

Eleven features, built one at a time. Each starts from its own specification, gets a plan and tasks, is built on its own branch, and ends in a pull request with something a person can try. The app keeps working after every one.

```mermaid
flowchart LR
  f2["002 Foundations"] --> f4["004 Backend sign-in"]
  f4 --> f3["003 Database"]
  f3 --> f5["005 Backend learning"]
  f5 --> f6["006 Backend Studio<br/>and projects"]
  f6 --> f7["007 Roles and<br/>organisations"]
  f6 --> f8["008 Files, email<br/>and jobs"]
  f7 --> f8
  f8 --> f9["009 AI with Gemini"]
  f8 --> f11["011 Learner<br/>completion"]
  f9 --> f10["010 Studio<br/>completion"]
  f10 --> f12["012 Launch"]
  f11 --> f12
```

| # | Feature | You can try, at the end | Stories | Size | Cost while building |
|---|---|---|---|---|---|
| [002](../002-foundations/spec.md) | Foundations | The same app from the new layout, with automatic checks on every pull request | 19 | M | $0 |
| [003](../003-database/spec.md) | Database | All course content in PostgreSQL, proven identical | 19 | M | $0 |
| [004](../004-backend-sign-in/spec.md) | Backend sign-in | Signing in with a code or the demo, and your account page, with the switch on, then the lessons as they are today. They move in 005 | 1, 14 | L | $0 |
| [005](../005-backend-learning/spec.md) | Backend learning | A whole module on the new backend | 2, 3, 4, 9, 10 | L | $0 |
| [006](../006-backend-studio-and-projects/spec.md) | Backend Studio and projects | The complete app on the new backend; old server code gone | 5, 6, 7, 11, 16, 17 | L | $0 |
| [007](../007-roles-and-organisations/spec.md) | Roles and organisations | Inviting a reviewer; a manager following their people | 8, 13 | L | $0 |
| [008](../008-files-email-and-jobs/spec.md) | Files, email and background jobs | A real email with a project result; scanned hand-ins | 5, 10, 14, 15 | L | $9 to $15 a month if a test copy is put online |
| [009](../009-ai-with-gemini/spec.md) | AI with Gemini | A live Ask Orbi answer; a module drafted while you do something else | 9, 11, 12 | M | AI use, a few dollars |
| [010](../010-studio-completion/spec.md) | Studio completion | A new module with field versions and narration, with no developer | 6, 11, 16, 18 | L | as 009 |
| [011](../011-learner-completion/spec.md) | Learner completion | Your certificates, notices, and a polished phone and keyboard experience | 2, 5, 15, 20 | M | none added |
| [012](../012-launch/spec.md) | Launch | The platform at its own address, on its own server | 19 | L | $15 to $35 a month for a pilot, about $70 at launch |

Sizes compare the features with each other: M is medium, L is large. They are not dates. A date estimate belongs in each feature's plan, once it is known who builds it.

004 is built before 003 (owner decision, 2026-12-30). It creates the eight tables sign-in needs; 003 adds the other 31 and the course content. The numbers stay as they are.

004 sends sign-in codes and "email changed" messages by real email. Invitation links from 007 are printed in the terminal until 008 connects every other message.

## Milestones

| After | Meaning |
|---|---|
| 006 | The new backend has fully replaced the old one. Nothing is lost if work pauses here |
| 008 | Ready for an invited pilot on a test address |
| 012 | Public launch |

## Before real learners (people, not code)

- [ ] A healthcare professional, a finance professional and an IT professional read their field versions
- [ ] Someone listens to all narration and audio overviews
- [ ] Someone responsible for privacy confirms the data periods, and a privacy notice and terms are written
- [ ] The platform's web address and email sending are set up
- [ ] A restore from backup, and a rebuild on a new server, have been practised
- [ ] The backup key and secrets are also kept away from the server, in the owner's password manager

## Running today's site meanwhile

The Railway trial copy stays as it is until 012 replaces it. It does not change while 002 to 011 are built, unless the project owner asks for an update. The trial ends 30 days after 2026-12-28 or when its credit is used.
