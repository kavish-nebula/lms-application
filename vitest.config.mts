import { defineConfig } from 'vitest/config'

/* The contract tests talk to a running copy of the app over HTTP (see tests/contract/setup.ts).
   The older *.test.mjs files use Node's own test runner: `npm run test:unit`. */
export default defineConfig({
  test: {
    include: ['tests/contract/**/*.test.ts'],
    globalSetup: ['tests/contract/setup.ts'],
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
})
