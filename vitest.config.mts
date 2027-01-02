import { defineConfig } from 'vitest/config'

/* contract  talks to a running copy of the web app over HTTP (tests/contract/setup.ts). Needs `npm run build`.
   backend   the learner part of the same tests, with the backend and a temporary PostgreSQL behind the web app.
   api       runs the backend inside the test. Needs `npm run build` as well.
   db        the tables, migrations and access rules, on a temporary PostgreSQL (tests/database.ts).
   The *.test.mjs files use Node's own test runner: `npm run test:unit`. */
export default defineConfig({
  test: {
    projects: [
      { test: { name: 'contract', include: ['tests/contract/**/*.test.ts'], globalSetup: ['tests/contract/setup.ts'], testTimeout: 30_000, hookTimeout: 60_000 } },
      { test: { name: 'backend', include: ['tests/contract/{access,ask-review,learner,module,path,projects,recommendations}.test.ts'], globalSetup: ['tests/contract/backend-setup.ts'], testTimeout: 30_000, hookTimeout: 60_000 } },
      { test: { name: 'db', fileParallelism: false, include: ['packages/db/test/**/*.test.ts'], globalSetup: ['packages/db/test/setup.ts'], testTimeout: 30_000, hookTimeout: 60_000 } },
      { test: { name: 'api', include: ['apps/api/test/**/*.test.ts'] } },
    ],
  },
})
