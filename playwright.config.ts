import { defineConfig, devices } from '@playwright/test'

/* Whole journeys in a real browser, on a computer and a phone. Needs `npm run build` first.
   Uses the Chrome that is already installed, so there is no browser to download. */
export default defineConfig({
  testDir: 'e2e',
  // signing in on the new backend has its own set-up: playwright.sign-in.config.ts
  testIgnore: 'sign-in/**',
  globalSetup: './e2e/setup.ts',
  fullyParallel: true,
  workers: 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  outputDir: 'test-results',
  use: { channel: 'chrome', screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [
    { name: 'computer', use: { viewport: { width: 1366, height: 820 } } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
})
