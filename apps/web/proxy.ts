import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { askWho, backendUrl, SESSION_COOKIE } from '@/lib/server/backend'

/* An early, optimistic redirect: a visitor with no session cookie is sent to
   the sign-in page before any page renders. This is a convenience, not the
   lock. The cookie's signature is checked on the server (lib/server/accounts.ts),
   and every Studio API checks for an admin account (lib/server/admin.ts). */

export async function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value
  if (backendUrl()) {
    // a session that was ended on another device is out here too; when the backend does not answer, the page says so itself
    const who = await askWho(token).catch(() => null)
    // the Studio opens for admins; anybody else who is signed in goes to their account
    if (who && (who.demo || who.user?.name) && who.user?.role !== 'admin' && request.nextUrl.pathname.startsWith('/studio')) return NextResponse.redirect(new URL('/account', request.url))
    if (!who || who.demo || who.user?.name) return NextResponse.next()
  } else if (token) return NextResponse.next()
  // the free demo opens the learner side without an account, never the Content Studio
  if (!backendUrl() && request.cookies.has('nkl_demo') && !request.nextUrl.pathname.startsWith('/studio')) return NextResponse.next()
  const url = new URL('/login', request.url)
  const from = request.nextUrl.pathname + request.nextUrl.search
  if (from !== '/') url.searchParams.set('from', from)
  return NextResponse.redirect(url)
}

export const config = {
  // every page except the sign-in page, shared certificates, the APIs and static files
  matcher: ['/((?!api|_next|login|certificate|loader|.*\\..*).*)'],
}
