/** Where to go after signing in. Only ever a page of this site (a strict check: browsers read "/\\" as "//"), and never the Studio for a learner. */
export function landing(from: unknown, role: string): string {
  const f = typeof from === 'string' && /^\/(?!\/)[\w\-./?=&%[\]]*$/.test(from) ? from : ''
  if (role === 'admin') return f || '/studio'
  return f && !f.startsWith('/studio') ? f : '/'
}
