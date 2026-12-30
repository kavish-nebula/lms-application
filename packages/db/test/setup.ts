import type { TestProject } from 'vitest/node'
import { startDatabase } from '../../../tests/database.ts'

declare module 'vitest' {
  export interface ProvidedContext {
    database: { admin: string; env: Record<string, string>; server: string }
  }
}

/** One PostgreSQL for all database tests, with the migrations applied. */
export default async function setup(project: TestProject) {
  const db = await startDatabase()
  project.provide('database', { admin: db.admin, env: db.env, server: db.other('postgres') })
  return db.stop
}
