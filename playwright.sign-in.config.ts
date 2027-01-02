import { defineConfig } from '@playwright/test'
import journeys from './playwright.config'

/* Signing in on the new backend, in a real browser: web app, backend and a temporary PostgreSQL together.
   Needs `npm run build -w @knowlab/api` first. Apart from the other journeys, because the switch to the new backend is
   read when the web app starts. */
export default defineConfig({ ...journeys, testDir: 'e2e/sign-in', testIgnore: [], globalSetup: './e2e/sign-in/setup.ts', workers: 2, timeout: 60_000, expect: { timeout: 10_000 } })
