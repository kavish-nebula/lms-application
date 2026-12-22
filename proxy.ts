import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/* An early, optimistic redirect: a visitor with no session cookie is sent to
   the sign-in page before any page renders. This is a convenience, not the
   lock. The cookie's signature is checked on the server (lib/server/accounts.ts),
   and every Studio API checks for an admin account (lib/server/admin.ts). */

export function proxy(request: NextRequest) {
  if (request.cookies.has('nkl_session')) return NextResponse.next()
  // the free demo opens the learner side without an account, never the Content Studio
  if (request.cookies.has('nkl_demo') && !request.nextUrl.pathname.startsWith('/studio')) return NextResponse.next()
  const url = new URL('/login', request.url)
  const from = request.nextUrl.pathname + request.nextUrl.search
  if (from !== '/') url.searchParams.set('from', from)
  return NextResponse.redirect(url)
}

export const config = {
  // every page except the sign-in page, shared certificates, the APIs and static files
  matcher: ['/((?!api|_next|login|certificate|loader|.*\\..*).*)'],
}
