import { FormError, adminCode, currentSession, endSession, inDemo, signInAccount, signUp } from '@/lib/server/accounts'
import { assertSameOrigin, errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** Who is signed in. The sign-in page also learns whether this is a developer machine (so it can show the admin code). */
export async function GET() {
  try {
    const s = await currentSession()
    return Response.json({ user: s ? { name: s.name, email: s.email, role: s.role } : null, demo: !s && (await inDemo()), devAdminCode: adminCode().dev ? adminCode().code : null }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Sign out. */
export async function DELETE(req: Request) {
  try {
    assertSameOrigin(req)
    await endSession()
    return Response.json({ ok: true }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Sign in or create an account with JSON (the sign-in page uses a form action; scripts and tests use this). */
export async function POST(req: Request) {
  try {
    const body = ((await jsonBody(req)) ?? {}) as Record<string, unknown>
    const s = body.mode === 'signup' ? await signUp({ name: body.name, email: body.email, password: body.password, code: body.code }) : await signInAccount({ email: body.email, password: body.password })
    return Response.json({ user: { name: s.name, email: s.email, role: s.role } }, { headers: noStore })
  } catch (e) {
    if (e instanceof FormError) return Response.json({ error: e.message || Object.values(e.fields)[0] || 'Check the form.', fields: e.fields }, { status: 400, headers: noStore })
    return errorResponse(e)
  }
}
