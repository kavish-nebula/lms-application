import { startApp } from '../tests/app'

/** One copy of the app for all journeys (see tests/app.ts). */
export default async function setup() {
  const app = await startApp()
  // browsers accept the app's secure cookies on localhost without HTTPS, but not on a bare address
  process.env.E2E_BASE_URL = app.baseUrl.replace('127.0.0.1', 'localhost')
  process.env.E2E_ADMIN_CODE = app.adminCode
  return app.stop
}
