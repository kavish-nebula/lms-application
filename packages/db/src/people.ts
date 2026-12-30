import { and, eq, isNull, sql } from 'drizzle-orm'
import { connect, type Tx } from './client.ts'
import { auditLog, learners, sessions, userRoles, users } from './schema.ts'

/* People made by a command, not by signing up. They run as the database's owner and are never part of a running service. */

type StaffRole = (typeof userRoles.role.enumValues)[number]

const validEmail = (raw: string) => {
  const email = raw.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error('That is not an email address.')
  return email
}

/** The person with this email, made if needed, with these roles. */
async function person(tx: Tx, email: string, name: string, roles: StaffRole[]) {
  await tx.insert(users).values({ id: crypto.randomUUID(), email, name }).onConflictDoNothing()
  const [user] = await tx.select().from(users).where(eq(users.email, email))
  if (user.status !== 'active') throw new Error('This account is suspended.')
  await tx.insert(learners).values({ id: crypto.randomUUID(), userId: user.id }).onConflictDoNothing()
  for (const role of roles) await tx.insert(userRoles).values({ userId: user.id, role }).onConflictDoNothing()
  // whoever is signed in already has a learner's 30 days: staff sign in again, for 12 hours
  if (roles.length) await tx.update(sessions).set({ revokedAt: sql`now()` }).where(and(eq(sessions.userId, user.id), isNull(sessions.revokedAt)))
  return user.id
}

/** The first admin. Refuses when there is one already: from then on admins are made by an admin, on the platform. */
export async function createFirstAdmin(ownerUrl: string, rawEmail: string) {
  const email = validEmail(rawEmail)
  const db = connect(ownerUrl, 1)
  try {
    await db.transaction(async (tx) => {
      // two of these at the same moment must not both find no admin
      await tx.execute(sql`lock table user_roles in share row exclusive mode`)
      if ((await tx.select().from(userRoles).where(eq(userRoles.role, 'admin'))).length) throw new Error('There is already an admin. Nothing was changed.')
      const id = await person(tx, email, '', ['admin'])
      await tx.insert(auditLog).values({ action: 'role.given', entityType: 'user', entityId: id, note: 'First admin, made with admin:create' })
    })
  } finally {
    await db.close()
  }
}

export const TEST_PEOPLE: [email: string, name: string, roles: StaffRole[]][] = [
  ['learner@example.test', 'Test Learner', []],
  ['author@example.test', 'Test Author', ['author']],
  ['reviewer@example.test', 'Test Reviewer', ['reviewer']],
  ['admin2@example.test', 'Second Admin', ['admin']],
]

/** Test people, for a developer's own computer only: anyone who can read the terminal can sign in as them. */
export async function createTestPeople(ownerUrl: string, env: NodeJS.ProcessEnv = process.env) {
  const host = new URL(ownerUrl).hostname
  if (env.NODE_ENV === 'production' || !['localhost', '127.0.0.1', '[::1]'].includes(host)) throw new Error('Test people are only for a database on a developer’s own computer.')
  const db = connect(ownerUrl, 1)
  try {
    await db.transaction(async (tx) => {
      for (const [email, name, roles] of TEST_PEOPLE) await person(tx, email, name, roles)
    })
  } finally {
    await db.close()
  }
}
