/** Asks the new backend, and gives its answer or a sentence to show. Never throws. */
export async function backend<T = unknown>(method: string, path: string, body?: unknown): Promise<{ ok: true; data: T } | { ok: false; status: number; error: string }> {
  try {
    const res = await fetch(path, { method, cache: 'no-store', ...(body === undefined ? {} : { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) })
    const data = await res.json()
    return res.ok ? { ok: true, data } : { ok: false, status: res.status, error: typeof data?.error === 'string' ? data.error : 'That did not work. Try again in a moment.' }
  } catch {
    return { ok: false, status: 0, error: 'We could not reach the platform. Check your connection and try again.' }
  }
}

/** What was typed or pasted as a code, as at most six digits. */
export const codeDigits = (s: string) => s.replace(/\D/g, '').slice(0, 6)
