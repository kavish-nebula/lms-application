import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { inject } from 'vitest'
import { importContent } from '../../packages/db/src/import.ts'
import { MODULE } from './course'
import type { Person } from './people'

/* Things staff do in the Studio, shared by several test files. Each test works on its own copy of a module, so
   the tests can run at the same time without disturbing each other or the published course. */

export const act = (p: Person, id: string, body: object) => p.call('POST', '/api/studio/modules/{id}/action', { params: { id }, body })
export const read = async (p: Person, id: string) => (await p.call('GET', '/api/studio/modules/{id}', { params: { id } })).body

/** Changes a stored record behind the app's back, to what an earlier version or the old sign-in left there. */
export function rewrite(file: string, change: (rec: any) => void) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const f = path.join(inject('dataDir'), 'library', file)
  const rec = JSON.parse(readFileSync(f, 'utf8'))
  change(rec)
  writeFileSync(f, JSON.stringify(rec))
}

async function must<T>(r: Promise<{ status: number; body: T }>): Promise<T> {
  const { status, body } = await r
  if (status >= 300) throw new Error(`Refused with ${status}: ${JSON.stringify(body).slice(0, 300)}`)
  return body
}

/** A copy of a course module, as a draft. */
export const copyOf = async (p: Person, id = MODULE.agents): Promise<string> => (await must(act(p, id, { type: 'duplicate' }))).id

/** Changes a draft, the way the editor does. */
export async function edit(p: Person, id: string, change: (draft: any) => void) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { module } = await read(p, id)
  change(module.draft)
  return must(p.call('PUT', '/api/studio/modules/{id}', { params: { id }, body: { draft: module.draft, base: module.updatedAt } }))
}

export async function publish(author: Person, reviewer: Person, id: string) {
  await must(act(author, id, { type: 'submit' }))
  const { module } = await read(reviewer, id)
  const done = await must(act(reviewer, id, { type: 'publish', base: module.updatedAt }))
  // learners read the database, and what the Studio publishes gets there with this (npm run db:import)
  const backend = inject('backend')
  if (backend) await importContent(backend.owner, inject('dataDir'))
  return done
}

/** A published module of our own: a new one, or the next version of `id`. */
export async function newModule(author: Person, reviewer: Person, { id = '', title = '', prerequisites = [] as string[] } = {}): Promise<string> {
  const mine = id || (await copyOf(author))
  await edit(author, mine, (d) => {
    d.title = title || `Test module ${mine}`
    d.labels.prerequisites = prerequisites
  })
  await publish(author, reviewer, mine)
  return mine
}
