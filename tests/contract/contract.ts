import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Ajv2020, type ValidateFunction } from 'ajv/dist/2020.js'
import { parse } from 'yaml'

/** The API contract every answer is checked against. */
const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../specs/001-platform-baseline/contracts/openapi.yaml')

export type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export interface Operation {
  operationId: string
  'x-status': 'built' | 'new'
  'x-access': string
  responses: Record<string, { $ref?: string; content?: Record<string, { schema?: unknown }> }>
}

export const contract = parse(readFileSync(file, 'utf8')) as { paths: Record<string, Record<string, Operation>> }

export const operations = Object.entries(contract.paths).flatMap(([route, byMethod]) =>
  Object.entries(byMethod)
    .filter(([m]) => ['get', 'post', 'put', 'patch', 'delete'].includes(m))
    .map(([m, op]) => ({ method: m.toUpperCase() as Method, route, op })),
)

const ajv = new Ajv2020({ strict: false, validateFormats: false, allErrors: true })
ajv.addSchema({ $id: 'api', ...contract })
const compiled = new Map<string, ValidateFunction>()
const point = (...parts: string[]) => parts.map((p) => encodeURIComponent(p.replace(/~/g, '~0').replace(/\//g, '~1'))).join('/')

/** What is wrong with this answer according to the contract, or null. */
export function disagreement(method: Method, route: string, status: number, body: unknown): string | null {
  const op = contract.paths[route]?.[method.toLowerCase()]
  if (!op) return `${method} ${route} is not in the contract`
  const response = op.responses[String(status)]
  if (!response) return `${method} ${route} answered ${status}, which the contract does not list`
  const at = response.$ref ? response.$ref.slice(2) : point('paths', route, method.toLowerCase(), 'responses', String(status))
  const holds = response.$ref ? true : !!response.content?.['application/json']?.schema
  if (!holds) return null
  const ref = `api#/${at}/${point('content', 'application/json', 'schema')}`
  let check = compiled.get(ref)
  if (!check) compiled.set(ref, (check = ajv.compile({ $ref: ref })))
  return check(body) ? null : `${method} ${route} ${status} does not match the contract: ${ajv.errorsText(check.errors?.slice(0, 5))}`
}
