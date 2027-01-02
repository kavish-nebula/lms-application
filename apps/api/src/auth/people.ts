import { and, eq, isNull, sql } from 'drizzle-orm'
import type { Tx } from '@knowlab/db/client'
import { learnerProfiles, learners, sessions, userRoles, users } from '@knowlab/db/schema'
import type { Session } from '../core/sessions.ts'

/* Finding or creating the person, and starting their session. Always inside the transaction that checked who they are, so a
   sign-in happens completely or not at all. */

export type User = typeof users.$inferSelect

/** The person with this confirmed email, made if there is none. Two sign-ups at the same moment end in one account: the unique email decides. */
export async function personByEmail(tx: Tx, email: string, name = ''): Promise<{ user: User; isNew: boolean }> {
  const [made] = await tx.insert(users).values({ id: crypto.randomUUID(), email, name }).onConflictDoNothing({ target: users.email }).returning()
  if (made) return { user: made, isNew: true }
  const [user] = await tx.select().from(users).where(eq(users.email, email)).for('update')
  return { user, isNew: false }
}

const DAYS = { learner: sql`now() + interval '30 days'`, staff: sql`now() + interval '12 hours'`, demo: sql`now() + interval '7 days'` }

/** Browser and system in a few words, for the list of devices: "Chrome on Windows". */
export function deviceName(userAgent = ''): string {
  const has = (re: RegExp) => re.test(userAgent)
  const browser = has(/Edg/) ? 'Edge' : has(/OPR\//) ? 'Opera' : has(/Firefox|FxiOS/) ? 'Firefox' : has(/Chrome|CriOS/) ? 'Chrome' : has(/Safari/) ? 'Safari' : ''
  const system = has(/iPhone/) ? 'iPhone' : has(/iPad/) ? 'iPad' : has(/Android/) ? 'Android' : has(/Windows/) ? 'Windows' : has(/Mac OS X/) ? 'Mac' : has(/Linux/) ? 'Linux' : ''
  return [browser || 'A browser', system].filter(Boolean).join(' on ')
}

/** Starts a session for this person. `before` is whoever used this browser until now. */
export async function startSession(tx: Tx, user: User, isNew: boolean, before: Session | null, userAgent?: string) {
  let learnerId: string | undefined
  // a new account takes over what was done in the demo; an account that has its own progress keeps that
  if (isNew && before?.kind === 'demo' && before.learnerId) {
    const [taken] = await tx.update(learners).set({ userId: user.id, demoExpiresAt: null }).where(and(eq(learners.id, before.learnerId), isNull(learners.userId))).returning({ id: learners.id })
    learnerId = taken?.id
    // the account is asked the first questions again, with the demo's answers filled in. The name is the account's, and its
    // own answer decides which field it sees, not one picked in a module during the demo
    if (taken) await tx.update(learnerProfiles).set({ displayName: '', onboardingStep: -1, chosenSector: null }).where(eq(learnerProfiles.learnerId, taken.id))
    // the demo's own session, and any copy of it, must not open the account's progress
    if (taken) await tx.update(sessions).set({ revokedAt: sql`now()` }).where(and(eq(sessions.learnerId, taken.id), eq(sessions.kind, 'demo'), isNull(sessions.revokedAt)))
  }
  if (!learnerId) {
    await tx.insert(learners).values({ id: crypto.randomUUID(), userId: user.id }).onConflictDoNothing({ target: learners.userId })
    learnerId = (await tx.select({ id: learners.id }).from(learners).where(eq(learners.userId, user.id)))[0].id
  }
  // one browser, one session: the one it had is over
  if (before) await tx.update(sessions).set({ revokedAt: sql`now()` }).where(and(eq(sessions.id, before.id), isNull(sessions.revokedAt)))

  const roles = await tx.select({ role: userRoles.role }).from(userRoles).where(eq(userRoles.userId, user.id))
  const kind = roles.length ? ('staff' as const) : ('learner' as const)
  await tx.update(users).set({ lastSignInAt: sql`now()` }).where(eq(users.id, user.id))
  const [session] = await tx
    .insert(sessions)
    .values({ id: crypto.randomUUID(), kind, userId: user.id, learnerId, device: deviceName(userAgent), expiresAt: DAYS[kind] })
    .returning({ id: sessions.id, expiresAt: sessions.expiresAt })
  return { ...session, role: shownRole(kind, roles.map((r) => r.role)) }
}

export async function startDemo(tx: Tx, userAgent?: string) {
  const learnerId = crypto.randomUUID()
  await tx.insert(learners).values({ id: learnerId, demoExpiresAt: DAYS.demo })
  const [session] = await tx
    .insert(sessions)
    .values({ id: crypto.randomUUID(), kind: 'demo', learnerId, device: deviceName(userAgent), expiresAt: DAYS.demo })
    .returning({ id: sessions.id, expiresAt: sessions.expiresAt })
  return session
}

/**
 * The web app knows two sides, and the Studio opens for an admin. It cannot tell an author from an admin yet, so authors and
 * reviewers are learners here until feature 007. Somebody made an admin while signed in signs in again first: staff sessions are short.
 */
export const shownRole = (kind: Session['kind'], roles: string[]) => (kind === 'staff' && roles.includes('admin') ? 'admin' : 'learner')
