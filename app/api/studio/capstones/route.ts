import { requireAdmin } from '@/lib/server/admin'
import { createCapstone, listCapstones, publishedModuleIds, summaryOf } from '@/lib/server/library/capstones'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** Every capstone, newest change first. */
export async function GET() {
  try {
    await requireAdmin()
    const [all, published] = await Promise.all([listCapstones(), publishedModuleIds()])
    const capstones = all.map((c) => summaryOf(c, published)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    return Response.json({ capstones }, { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireAdmin()
    const body = ((await jsonBody(req)) ?? {}) as { title?: unknown }
    const rec = await createCapstone(admin.name, body.title)
    return Response.json({ id: rec.id }, { status: 201, headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
