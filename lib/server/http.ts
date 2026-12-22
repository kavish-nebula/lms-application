import 'server-only'
import { unstable_rethrow } from 'next/navigation'
import { ApiError } from './errors'
import { RateLimitedError } from './ai'
import { AIRequestError, AIUnavailableError } from './ai/types'

/** JSON body, refusing anything that isn't a same-origin JSON request. */
export async function jsonBody(req: Request, maxBytes = 16_000): Promise<unknown> {
  if (!(req.headers.get('content-type') ?? '').trim().toLowerCase().startsWith('application/json')) throw new ApiError('Expected JSON.', 415)
  assertSameOrigin(req)
  if (Number(req.headers.get('content-length') ?? 0) > maxBytes) throw new ApiError('Request too large.', 413)
  // read with a running count, so an oversized body is cut off instead of being held in memory
  const chunks: Uint8Array[] = []
  let size = 0
  const reader = req.body?.getReader()
  while (reader) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > maxBytes) {
      await reader.cancel().catch(() => {})
      throw new ApiError('Request too large.', 413)
    }
    chunks.push(value)
  }
  const text = Buffer.concat(chunks).toString('utf8')
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError('Malformed JSON.')
  }
}

/** A request that changes something must come from our own pages, not from another site driving the visitor's browser. */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get('origin')
  if (!origin) return
  let host = ''
  try {
    host = new URL(origin).host
  } catch {
    /* malformed: refused below */
  }
  const ours = [req.headers.get('host'), req.headers.get('x-forwarded-host')].filter(Boolean)
  if (!host || !ours.includes(host)) throw new ApiError('That request did not come from this site.', 403)
}

export function errorResponse(e: unknown): Response {
  // Next's own control-flow errors (a build-time prerender stopping at cookies(), a redirect) are not ours to answer
  unstable_rethrow(e)
  if (e instanceof ApiError) return Response.json({ error: e.message }, { status: e.status })
  if (e instanceof RateLimitedError) return Response.json({ error: e.message }, { status: 429 })
  if (e instanceof AIUnavailableError) return Response.json({ error: e.message }, { status: 503 })
  if (e instanceof AIRequestError) {
    console.warn('[ai]', e.message)
    return Response.json({ error: e.message }, { status: 502 })
  }
  console.error('[api]', e)
  // in development, say what broke; in production, never leak internals
  const detail = process.env.NODE_ENV !== 'production' ? (e as Error)?.message : undefined
  return Response.json({ error: 'Something went wrong on our side.', detail }, { status: 500 })
}

export const noStore = { 'cache-control': 'no-store' }
