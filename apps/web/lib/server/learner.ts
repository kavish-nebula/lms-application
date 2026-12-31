import 'server-only'
import { cookies } from 'next/headers'
import { FIELDS } from '@/lib/data'
import { cleanNeeds } from '@knowlab/shared/needs'
import type { LearnerProfile } from '@knowlab/shared/learner-types'
import { ApiError } from './errors'
import { validLearnerId } from './store'
import { currentSession, hasAccount, inDemo } from './accounts'
import { askWho, backendUrl, SESSION_COOKIE } from './backend'

/* ───────── Who is this learner? ─────────
   Someone who is signed in learns under their account's id. A visitor on the
   free demo gets an anonymous id in an httpOnly cookie, and keeps what they did
   if they sign up. Nobody else has anywhere to save to: they are told to sign
   in, rather than working on into a record they will never see again. */

const COOKIE = 'nkl_lid'
const ENDED = 'Your session has ended. Sign in again to carry on. What you did before is saved.'

/** The learner id from the cookie; creates one (and sets the cookie) when asked to. */
export async function learnerId(create: true): Promise<string>
export async function learnerId(create?: false): Promise<string | null>
export async function learnerId(create = false): Promise<string | null> {
  if (backendUrl()) {
    // only the backend says whose record this is: a cookie of the old demo opens nothing here
    const { learnerId } = await askWho((await cookies()).get(SESSION_COOKIE)?.value)
    if (!learnerId && create) throw new ApiError(ENDED, 401)
    return learnerId
  }
  // a signed-in person's progress lives with their account
  const session = await currentSession()
  if (session) return session.learnerId
  const jar = await cookies()
  const id = jar.get(COOKIE)?.value
  // an id that became someone's account opens only with their sign-in
  if (validLearnerId(id) && !(await hasAccount(id))) return id
  if (!create) return null
  if (!(await inDemo())) throw new ApiError(ENDED, 401)
  const fresh = crypto.randomUUID()
  jar.set(COOKIE, fresh, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  })
  return fresh
}

/* ───────── Profile validation: never trust what the browser sends ───────── */

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
const int = (v: unknown, lo: number, hi: number, dflt: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : dflt

/** The learning-style cards of before: no longer asked, but what somebody answered still counts. */
const STYLE_CARDS = ['expert', 'short', 'cheat', 'testout', 'tryfirst', 'spaced', 'practice']

export function cleanProfile(raw: unknown): LearnerProfile | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const field = FIELDS.find((f) => f.id === r.field) ?? null
  const role = field?.roles.find((x) => x.id === r.role) ?? null

  const chips = Array.isArray(r.chips)
    ? r.chips
        .filter((c): c is { label: string; topic: boolean } => !!c && typeof c === 'object' && typeof (c as { label?: unknown }).label === 'string')
        .slice(0, 12)
        .map((c) => ({ label: c.label.slice(0, 48), topic: !!c.topic }))
    : []

  const styles: Record<string, 0 | 1 | null> = {}
  if (r.styles && typeof r.styles === 'object') {
    for (const k of STYLE_CARDS) {
      const v = (r.styles as Record<string, unknown>)[k]
      if (v === 0 || v === 1 || v === null) styles[k] = v
    }
  }

  const enrolled: Record<string, true> = {}
  if (r.enrolled && typeof r.enrolled === 'object') {
    for (const k of Object.keys(r.enrolled).slice(0, 50)) if (/^[a-z0-9-]{1,32}$/.test(k)) enrolled[k] = true
  }

  return {
    name: str(r.name, 40).trim(),
    field: field?.id ?? null,
    fieldOther: field?.id === 'other' ? str(r.fieldOther, 60) : '',
    role: role?.id ?? null,
    roleOther: role?.id === 'else' ? str(r.roleOther, 60) : '',
    goalText: str(r.goalText, 300),
    chips,
    hours: int(r.hours, 1, 20, 5),
    weeks: int(r.weeks, 4, 52, 12),
    rhythmDone: !!r.rhythmDone,
    needs: cleanNeeds(r.needs),
    styles,
    enrolled,
    max: int(r.max, -1, 8, -1),
  }
}

/** Has the learner told us anything we can personalise from? */
export const hasAnswers = (p: LearnerProfile | null): p is LearnerProfile =>
  !!p && (!!p.field || !!p.role || p.chips.length > 0 || !!p.name)
