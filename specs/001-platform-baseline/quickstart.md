# Quickstart: run and check the finished platform on your computer

This describes the finished system. Each part starts to work when its feature is built ([roadmap.md](./roadmap.md)). To run **today's** application instead, use `npx next dev -p 3001`.

## You need

- Node.js 24 or newer, and Git
- PostgreSQL 17 on your computer, or Docker to run it

No cloud account, email account or AI key is needed.

## Start it

```bash
npm install
cp .env.example .env.local        # sensible local values, no secrets
npm run db:setup                  # creates the tables, loads the course and test people (learner, author, reviewer, admin, manager)
npm run dev                       # web on 3000, backend on 4000, worker
```

Open http://localhost:3000. Sign-in codes and all emails are printed in the terminal. They are sent only if you switch email on in `.env.local`.

| Command | Does |
|---|---|
| `npm run db:migrate` | Brings the tables up to date |
| `npm run db:import -- <folder>` | Imports modules, versions, field versions and goal projects, then compares them with the source |
| `npm run db:seed:load` | Adds 10,000 made-up learners for speed checks |
| `npm run admin:create -- <email>` | Creates the first admin, once |
| `npm test` | Types, lint, unit tests and API contract tests |
| `npm run test:e2e` | Whole journeys in a real browser |

## Check the whole journey

1. **Sign in.** Type a new email, take the code from the terminal, give a name. You land on the first questions.
2. **Questions.** Pick Healthcare and 3 hours a week. The dashboard and the suggested goal projects match.
3. **Path.** Choose a goal project. The modules are in order, with a finish date.
4. **Module.** Finish "How AI agents work" with a clinic's examples. In the browser's network view, no answer key arrives before you answer.
5. **Ask Orbi.** Try a covered question, one that is not covered, and one with an email address in it.
6. **Hand in.** Upload a file. It cannot be downloaded until its scan is done.
7. **Review.** Sign in as the test reviewer, ask for changes, then accept the second attempt. The learner gets both messages.
8. **Certificate.** Accept the final project. The certificate page opens without signing in.
9. **Studio.** As the test author, change a module and send it for review. Publishing your own work is refused. As the reviewer, publish it.
10. **Organisation.** As the test manager, invite someone. You see only your own members.
11. **Without services.** Switch AI off in `.env.local`. Modules, checked answers and hand-ins still work.

Each step is also an automated journey in `npm run test:e2e`.
