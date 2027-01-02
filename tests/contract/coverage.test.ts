import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'
import { operations } from './contract'

/* Refusals are tried on every operation by access.test.ts. This makes sure each one also has a test of its own
   for what it does when it works. */
test('every operation of today’s API has its own test', () => {
  const dir = path.dirname(fileURLToPath(import.meta.url))
  // helper variables that stand for an address, for example `const one = '/api/studio/capstones/{id}'`
  const text = readdirSync(dir)
    .filter((f) => f.endsWith('.ts') && !['coverage.test.ts', 'access.test.ts'].includes(f))
    .map((f) => {
      let s = readFileSync(path.join(dir, f), 'utf8')
      for (const [, name, address] of s.matchAll(/const (\w+) = ('\/api\/[^']+')/g)) s = s.replace(new RegExp(`(call\\('\\w+', )${name}\\b`, 'g'), `$1${address}`)
      return s
    })
    .join('\n')
  const missing = operations.filter((o) => o.op['x-status'] === 'built' && !text.includes(`'${o.method}', '${o.route}'`)).map((o) => `${o.method} ${o.route}`)
  expect(missing).toEqual([])
})
