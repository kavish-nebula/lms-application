import 'server-only'
import { ApiError } from './errors'
import { RateLimitedError } from './ai'
import { AIRequestError, AIUnavailableError } from './ai/types'

/** JSON body, refusing anything that isn't a same-origin JSON request. */
export async function jsonBody(req: Request, maxBytes = 16_000): Promise<unknown> {
  if (!(req.headers.get('content-type') ?? '').includes('application/json')) throw new ApiError('Expected JSON.', 415)
  const text = await req.text()
  if (text.length > maxBytes) throw new ApiError('Request too large.', 413)
  try {
    return JSON.parse(text)
  } catch {
    throw new ApiError('Malformed JSON.')
  }
}

export function errorResponse(e: unknown): Response {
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
