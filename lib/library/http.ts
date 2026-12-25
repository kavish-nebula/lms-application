/* A small fetch helper for the JSON APIs: every error carries the server's own message. */

export class HttpError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message)
  }
}

export async function api<T>(url: string, init?: Omit<RequestInit, 'body'> & { body?: unknown }): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, {
      cache: 'no-store',
      ...init,
      headers: { 'content-type': 'application/json', ...(init?.headers ?? {}) },
      body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    })
  } catch {
    throw new HttpError('We could not reach the server. Check your connection and try again.', 0)
  }
  const body = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new HttpError(body.error || `Request failed (${res.status})`, res.status)
  return body
}

/** Send a form (used for hand-ins, which can carry a file). */
export async function postForm<T>(url: string, form: FormData): Promise<T> {
  let res: Response
  try {
    res = await fetch(url, { method: 'POST', body: form, cache: 'no-store' })
  } catch {
    throw new HttpError('We could not reach the server. Check your connection and try again.', 0)
  }
  const body = (await res.json().catch(() => ({}))) as T & { error?: string }
  if (!res.ok) throw new HttpError(body.error || `Request failed (${res.status})`, res.status)
  return body
}

const RTF = typeof Intl !== 'undefined' ? new Intl.RelativeTimeFormat('en', { numeric: 'auto' }) : null

/** "3 hours ago", "yesterday", or a date once it is more than a month old. */
export function ago(iso: string | null | undefined): string {
  if (!iso) return ''
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const s = Math.round((then - Date.now()) / 1000)
  const a = Math.abs(s)
  if (!RTF) return new Date(iso).toLocaleDateString()
  if (a < 45) return 'just now'
  if (a < 3600) return RTF.format(Math.round(s / 60), 'minute')
  if (a < 86400) return RTF.format(Math.round(s / 3600), 'hour')
  if (a < 30 * 86400) return RTF.format(Math.round(s / 86400), 'day')
  return day(iso)
}

export const day = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '')
