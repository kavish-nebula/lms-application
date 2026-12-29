import { defineConfig } from 'vitest/config'

/* contract  talks to a running copy of the web app over HTTP (tests/contract/setup.ts). Needs `npm run build`.
   api       runs the backend inside the test. Needs `npm run build` as well.
   The *.test.mjs files use Node's own test runner: `npm run test:unit`. */
export default defineConfig({
  test: {
    projects: [
      { test: { name: 'contract', include: ['tests/contract/**/*.test.ts'], globalSetup: ['tests/contract/setup.ts'], testTimeout: 30_000, hookTimeout: 60_000 } },
      { test: { name: 'api', include: ['apps/api/test/**/*.test.ts'] } },
    ],
  },
})
