import { bigint, integer, jsonb, pgTable, primaryKey, smallint, text, timestamp, uuid } from 'drizzle-orm/pg-core'

/* The tables as the code sees them, so queries are checked by TypeScript. The migrations are what creates them, with every
   rule, index and access policy; a test compares the two. */

const at = (name: string) => timestamp(name, { withTimezone: true })

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  /** always lower case; empty only for a deleted person */
  email: text('email'),
  /** Google's own number for the person: their email can change, this cannot */
  googleId: text('google_id'),
  name: text('name').notNull().default(''),
  status: text('status', { enum: ['active', 'suspended', 'deleted'] }).notNull().default('active'),
  emailPrefs: jsonb('email_prefs').$type<Record<string, boolean>>().notNull().default({}),
  createdAt: at('created_at').notNull().defaultNow(),
  lastSignInAt: at('last_sign_in_at'),
  deletedAt: at('deleted_at'),
})

export const loginCodes = pgTable('login_codes', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull(),
  purpose: text('purpose', { enum: ['sign_in', 'change_email'] }).notNull().default('sign_in'),
  userId: uuid('user_id'),
  codeHash: text('code_hash').notNull(),
  browserHash: text('browser_hash').notNull(),
  wrongTries: smallint('wrong_tries').notNull().default(0),
  createdAt: at('created_at').notNull().defaultNow(),
  expiresAt: at('expires_at').notNull(),
  usedAt: at('used_at'),
  cancelledAt: at('cancelled_at'),
})

export const userRoles = pgTable(
  'user_roles',
  {
    userId: uuid('user_id').notNull(),
    role: text('role', { enum: ['author', 'reviewer', 'admin'] }).notNull(),
    grantedBy: uuid('granted_by'),
    grantedAt: at('granted_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.role] })],
)

export const requestLimits = pgTable(
  'request_limits',
  {
    key: text('key').notNull(),
    windowStart: at('window_start').notNull(),
    count: integer('count').notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
)

export const learners = pgTable('learners', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id'),
  demoExpiresAt: at('demo_expires_at'),
  createdAt: at('created_at').notNull().defaultNow(),
})

export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey(),
  kind: text('kind', { enum: ['learner', 'staff', 'demo'] }).notNull(),
  userId: uuid('user_id'),
  learnerId: uuid('learner_id'),
  secondStepAt: at('second_step_at'),
  device: text('device').notNull().default(''),
  createdAt: at('created_at').notNull().defaultNow(),
  lastSeenAt: at('last_seen_at').notNull().defaultNow(),
  expiresAt: at('expires_at').notNull(),
  revokedAt: at('revoked_at'),
})

export const auditLog = pgTable('audit_log', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  at: at('at').notNull().defaultNow(),
  actorId: uuid('actor_id'),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  note: text('note'),
})

export const emailLog = pgTable('email_log', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id'),
  toEmail: text('to_email').notNull(),
  kind: text('kind').notNull(),
  status: text('status', { enum: ['queued', 'sent', 'failed', 'bounced'] }).notNull().default('queued'),
  providerId: text('provider_id'),
  attempts: smallint('attempts').notNull().default(0),
  error: text('error'),
  createdAt: at('created_at').notNull().defaultNow(),
  sentAt: at('sent_at'),
})
