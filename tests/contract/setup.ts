import type { TestProject } from 'vitest/node'
import { startApp } from '../app'

/* CONTRACT_BASE_URL runs the same tests against another address, such as the new backend (with
   CONTRACT_ADMIN_CODE for the staff ones). Tests that have to change the stored files are then skipped. */

declare module 'vitest' {
  export interface ProvidedContext {
    baseUrl: string
    adminCode: string
    dataDir: string
  }
}

export default async function setup(project: TestProject) {
  const elsewhere = process.env.CONTRACT_BASE_URL
  const running = elsewhere ? { baseUrl: elsewhere.replace(/\/$/, ''), adminCode: process.env.CONTRACT_ADMIN_CODE ?? '', dataDir: '', stop: undefined } : await startApp()
  project.provide('baseUrl', running.baseUrl)
  project.provide('adminCode', running.adminCode)
  project.provide('dataDir', running.dataDir)
  return running.stop
}
