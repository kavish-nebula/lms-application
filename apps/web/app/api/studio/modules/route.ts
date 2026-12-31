import { requireAdmin } from '@/lib/server/admin'
import { createModule, listModules, summaryOf } from '@/lib/server/library/modules'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** Every module in the library, newest change first. */
export async function GET() {
  try {
    await requireAdmin()
    const modules = (await listModules()).map(summaryOf).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return Response.json({ modules }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Start a new module: the full skeleton, nothing written. */
export async function POST(req: Request) {
  try {
    const admin = await requireAdmin()
    const body = ((await jsonBody(req)) ?? {}) as { title?: unknown; level?: unknown }
    const rec = await createModule(admin.name, body.title, body.level)
    return Response.json({ id: rec.id }, { status: 201, headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
