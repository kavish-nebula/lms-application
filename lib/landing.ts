/**
 * Where to go after signing in. Only ever a page of this site (a strict check: browsers read "/\\" as "//"), and never the
 * Studio for a learner. A learner who has not answered the first questions starts with them, whatever page they came for.
 */
export function landing(from: unknown, role: string, ready = true): string {
  const f = typeof from === 'string' && /^\/(?!\/)[\w\-./?=&%[\]]*$/.test(from) ? from : ''
  if (role === 'admin') return f || '/studio'
  return ready && f && !f.startsWith('/studio') ? f : '/'
}
