import type { NestExpressApplication } from '@nestjs/platform-express'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { contract, disagreement } from '../../../tests/contract/contract.ts'

// the built files: NestJS needs what the TypeScript compiler writes about its classes
const { createApp, describeApi } = (await import('../dist/app.js' as string)) as typeof import('../src/app.ts')

let app: NestExpressApplication
let base = ''
beforeAll(async () => {
  app = await createApp()
  app.useLogger(false)
  await app.listen(0, '127.0.0.1')
  base = await app.getUrl()
})
afterAll(() => app.close())

describe('the backend and the contract', () => {
  test('everything the backend offers is in the contract, under the same name', () => {
    const ours = Object.entries(describeApi(app).paths).flatMap(([route, byMethod]) => Object.entries(byMethod as Record<string, { operationId?: string }>).map(([method, op]) => ({ at: `${method.toUpperCase()} ${route}`, name: op.operationId, agreed: contract.paths[route]?.[method]?.operationId })))
    expect(ours.length).toBeGreaterThan(0)
    for (const o of ours) expect(o, o.at).toMatchObject({ name: o.agreed ?? 'not in the contract' })
  })
})

describe('GET /api/health', () => {
  test('answers as agreed, with a request number', async () => {
    const res = await fetch(`${base}/api/health`)
    const body = (await res.json()) as { status: string; version: string }
    expect(body.status).toBe('ok')
    expect(disagreement('GET', '/api/health', res.status, body)).toBeNull()
    expect(res.headers.get('x-request-id')).toMatch(/^[\w-]{36}$/)
    expect(res.headers.get('x-powered-by')).toBeNull()
  })
  test('keeps a request number it is given, unless it looks wrong', async () => {
    const id = async (given: string) => (await fetch(`${base}/api/health`, { headers: { 'x-request-id': given } })).headers.get('x-request-id')
    expect(await id('abc-12345678')).toBe('abc-12345678')
    expect(await id('{"fake":"log line"}')).toMatch(/^[\w-]{36}$/)
  })
})

test('an unknown address gives a plain sentence', async () => {
  const res = await fetch(`${base}/api/nothing-here`)
  expect([res.status, await res.json()]).toEqual([404, { error: 'There is nothing at this address.' }])
})
