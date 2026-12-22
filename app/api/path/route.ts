import { learnerId } from '@/lib/server/learner'
import { choosePath, leavePath, pathFor } from '@/lib/server/library/paths'
import { errorResponse, jsonBody, noStore } from '@/lib/server/http'

/** The learner's path: their goal project, the modules that lead to it, and what is open. */
export async function GET() {
  try {
    return Response.json(await pathFor(await learnerId()), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

/** Choose (or change) the goal project. Module progress is kept. */
export async function POST(req: Request) {
  try {
    const body = ((await jsonBody(req)) ?? {}) as { capstoneId?: unknown }
    return Response.json(await choosePath(await learnerId(true), body.capstoneId), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}

export async function DELETE() {
  try {
    const lid = await learnerId()
    return Response.json(lid ? await leavePath(lid) : await pathFor(null), { headers: noStore })
  } catch (e) {
    return errorResponse(e)
  }
}
