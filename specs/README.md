# Implementation plan: Nebula KnowLab

The project is built in 11 phases. Each phase has its own folder with two main files: `spec.md` (what must be true at the end) and `guide.md` (how to code it). The whole product is described in [001-platform-baseline](./001-platform-baseline/spec.md).

## The phases

| Phase | Name | Result | Needs first | Needed from the owner |
|---|---|---|---|---|
| 1 | [Foundations](./002-foundations/guide.md) | The same app in a new layout, with a safety net of tests. | Nothing. | Permission to require the checks on GitHub. |
| 2 | [Database](./003-database/guide.md) | PostgreSQL with all content imported and proven identical. | Phases 1 and 3. | Nothing new. |
| 3 | [Backend sign-in](./004-backend-sign-in/guide.md) | Sign in with an emailed code, Google or the demo, on JWT sessions that can be ended at once. | Phase 1. **Built before phase 2.** | PostgreSQL 17 or Docker, a Resend account, a web address for email, and a Google sign-in client. |
| 4 | [Backend learning](./005-backend-learning/guide.md) | A learner can do everything up to finishing a module on the new backend. | Phase 2. | Nothing. |
| 5 | [Backend Studio and projects](./006-backend-studio-and-projects/guide.md) | The new backend does everything, and the old server code is deleted. | Phase 4. | A look at the whole app before the old code is deleted. |
| 6 | [Roles and organisations](./007-roles-and-organisations/guide.md) | Real staff roles, and organisations whose managers see only their own people. | Phase 5. | The email address of the first admin. |
| 7 | [Files, email and background jobs](./008-files-email-and-jobs/guide.md) | Safe files, real messages, and work that carries on in the background. | Phase 6. | Nothing new for email. |
| 8 | [AI with Gemini](./009-ai-with-gemini/guide.md) | Live Orbi answers and drafts made in the background, always checked by a person. | Phase 7. | A paid Gemini API key, and a spending limit. |
| 9 | [Studio completion](./010-studio-completion/guide.md) | Staff can make a complete module without a developer. | Phase 8. | Someone to try the Studio, and to listen to recordings. |
| 10 | [Learner completion](./011-learner-completion/guide.md) | A finished, honest and accessible experience for learners. | Phase 7. It can run beside phases 8 and 9. | A read of the new wording. |
| 11 | [Launch](./012-launch/guide.md) | The platform live at its own address, safe to update and restore. | Phases 9 and 10. | A server in India, a Cloudflare account, the web address, a password manager, a budget, and the people tasks in the roadmap. |

Folder numbers are one higher than phase numbers, because folder 001 holds the specification of the whole product.

## How every phase runs

1. **Plan.** Turn the guide into a detailed plan and task list (`/speckit-plan`, `/speckit-tasks`). Phase 1 already has them.
2. **Build.** Work through the tasks on the phase's own branch, writing tests along the way.
3. **Check.** Run all tests, then every scenario in the running app.
4. **Show.** The owner tries it and says yes or asks for changes.
5. **Merge.** A reviewed pull request, then the next phase.

Commits, pushes and anything that costs money wait for the owner's word.

## Stopping points

- **After phase 5:** the new backend has fully replaced the old one.
- **After phase 7:** ready for an invited pilot on a test address.
- **After phase 11:** public launch.

Phase 10 can run beside phases 8 and 9. Phase 3 is built before phase 2. All the others follow one another.
