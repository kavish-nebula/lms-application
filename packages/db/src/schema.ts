import { bigint, boolean, date, integer, jsonb, pgTable, primaryKey, smallint, text, timestamp, uuid } from 'drizzle-orm/pg-core'

/* The tables as the code sees them, so queries are checked by TypeScript. The migrations are what creates them, with every
   rule, index and access policy; a test compares the two. */

const at = (name: string) => timestamp(name, { withTimezone: true })
const json = <T = unknown>(name: string) => jsonb(name).$type<T>()

/* ───────── Sign-in (0001) ───────── */

export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  /** always lower case; empty only for a deleted person */
  email: text('email'),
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

/* ───────── Organisations and staff security (0003) ───────── */

export const organisations = pgTable('organisations', {
  id: uuid('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull(),
  status: text('status', { enum: ['active', 'suspended'] }).notNull().default('active'),
  createdBy: uuid('created_by'),
  createdAt: at('created_at').notNull().defaultNow(),
  updatedAt: at('updated_at').notNull().defaultNow(),
})

export const memberships = pgTable(
  'memberships',
  {
    organisationId: uuid('organisation_id').notNull(),
    /** in one organisation at most */
    userId: uuid('user_id').notNull(),
    role: text('role', { enum: ['learner', 'manager'] }).notNull(),
    invitedBy: uuid('invited_by'),
    joinedAt: at('joined_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.organisationId, t.userId] })],
)

export const invitations = pgTable('invitations', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull(),
  kind: text('kind', { enum: ['staff', 'organisation'] }).notNull(),
  organisationId: uuid('organisation_id'),
  /** a staff role for staff, learner or manager for an organisation */
  role: text('role').$type<'author' | 'reviewer' | 'admin' | 'learner' | 'manager'>().notNull(),
  tokenHash: text('token_hash').notNull(),
  invitedBy: uuid('invited_by').notNull(),
  createdAt: at('created_at').notNull().defaultNow(),
  expiresAt: at('expires_at').notNull(),
  acceptedAt: at('accepted_at'),
  acceptedBy: uuid('accepted_by'),
  revokedAt: at('revoked_at'),
})

export const secondSteps = pgTable('second_steps', {
  userId: uuid('user_id').primaryKey(),
  secretEncrypted: text('secret_encrypted').notNull(),
  recoveryCodeHashes: text('recovery_code_hashes').array().notNull().default([]),
  createdAt: at('created_at').notNull().defaultNow(),
  confirmedAt: at('confirmed_at'),
})

/* ───────── Content (0004) ───────── */

const STATUSES = ['draft', 'in_review', 'published', 'archived'] as const
const KINDS_OF_CONTENT = ['module', 'edition', 'capstone'] as const

/** What a draft that goes through review keeps, whatever it is. */
const underReview = () => ({
  draft: json('draft').notNull(),
  liveVersion: integer('live_version'),
  /** raised on every save: a save that names an older one is refused */
  revision: integer('revision').notNull().default(1),
  /** everyone who changed this draft; none of them may publish it */
  contributors: uuid('contributors').array().notNull().default([]),
  submittedBy: uuid('submitted_by'),
  submittedAt: at('submitted_at'),
  /** the revision the reviewer is reading */
  submittedRevision: integer('submitted_revision'),
  createdAt: at('created_at').notNull().defaultNow(),
  updatedAt: at('updated_at').notNull().defaultNow(),
})

export const modules = pgTable('modules', {
  id: text('id').primaryKey(),
  title: text('title').notNull().default(''),
  topic: text('topic').notNull().default(''),
  level: text('level').notNull().default(''),
  minutes: integer('minutes').notNull().default(0),
  status: text('status', { enum: STATUSES }).notNull().default('draft'),
  ...underReview(),
  /** sections drafted by AI and not yet checked */
  aiPending: text('ai_pending').array().notNull().default([]),
  submittedNote: text('submitted_note'),
  createdBy: uuid('created_by'),
  publishedAt: at('published_at'),
  archivedAt: at('archived_at'),
})

/** Added once and never changed, like the two other tables of versions. */
export const moduleVersions = pgTable(
  'module_versions',
  {
    moduleId: text('module_id').notNull(),
    version: integer('version').notNull(),
    content: json('content').notNull(),
    /** what a field version must match to be shown */
    shape: text('shape').notNull(),
    title: text('title').notNull(),
    minutes: integer('minutes').notNull().default(0),
    publishedBy: uuid('published_by'),
    publishedAt: at('published_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.moduleId, t.version] })],
)

/** Field versions: the same module in the words of one field. */
export const editions = pgTable('editions', {
  id: text('id').primaryKey(),
  moduleId: text('module_id').notNull(),
  sector: text('sector', { enum: ['health', 'finance', 'it', 'mfg', 'mkt', 'edu', 'pub'] }).notNull(),
  status: text('status', { enum: ['draft', 'in_review', 'live', 'off'] }).notNull().default('draft'),
  ...underReview(),
  aiPending: text('ai_pending').array().notNull().default([]),
})

export const editionVersions = pgTable(
  'edition_versions',
  {
    editionId: text('edition_id').notNull(),
    version: integer('version').notNull(),
    content: json('content').notNull(),
    coreVersion: integer('core_version').notNull(),
    coreShape: text('core_shape').notNull(),
    approvedBy: uuid('approved_by'),
    approvedAt: at('approved_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.editionId, t.version] })],
)

/** Goal projects. */
export const capstones = pgTable('capstones', {
  id: text('id').primaryKey(),
  title: text('title').notNull().default(''),
  status: text('status', { enum: STATUSES }).notNull().default('draft'),
  ...underReview(),
  createdBy: uuid('created_by'),
  publishedAt: at('published_at'),
  archivedAt: at('archived_at'),
})

export const capstoneVersions = pgTable(
  'capstone_versions',
  {
    capstoneId: text('capstone_id').notNull(),
    version: integer('version').notNull(),
    content: json('content').notNull(),
    title: text('title').notNull(),
    publishedBy: uuid('published_by'),
    publishedAt: at('published_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.capstoneId, t.version] })],
)

export const reviewComments = pgTable('review_comments', {
  id: uuid('id').primaryKey(),
  entityType: text('entity_type', { enum: KINDS_OF_CONTENT }).notNull(),
  entityId: text('entity_id').notNull(),
  section: text('section').notNull(),
  authorId: uuid('author_id').notNull(),
  body: text('body').notNull(),
  createdAt: at('created_at').notNull().defaultNow(),
  resolvedAt: at('resolved_at'),
  resolvedBy: uuid('resolved_by'),
})

export const contentHistory = pgTable('content_history', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  entityType: text('entity_type', { enum: KINDS_OF_CONTENT }).notNull(),
  entityId: text('entity_id').notNull(),
  at: at('at').notNull().defaultNow(),
  actorId: uuid('actor_id'),
  /** as shown on the day */
  actorName: text('actor_name').notNull().default(''),
  action: text('action').notNull(),
  note: text('note'),
})

const SCAN = ['pending', 'clean', 'infected', 'failed', 'not_needed'] as const

export const mediaAssets = pgTable('media_assets', {
  id: uuid('id').primaryKey(),
  kind: text('kind', { enum: ['narration', 'overview', 'slides', 'picture', 'video', 'captions', 'file'] }).notNull(),
  /** narration: made from the voice and the words, so nothing is recorded twice */
  textHash: text('text_hash'),
  storageKey: text('storage_key').notNull(),
  contentHash: text('content_hash').notNull(),
  bytes: bigint('bytes', { mode: 'number' }).notNull(),
  mime: text('mime', {
    enum: ['image/png', 'image/jpeg', 'image/webp', 'audio/mpeg', 'audio/mp4', 'video/mp4', 'text/vtt', 'text/csv', 'text/plain', 'text/markdown', 'application/json', 'text/html'],
  }).notNull(),
  status: text('status', { enum: ['pending', 'ready', 'approved', 'failed'] }).notNull().default('pending'),
  origin: text('origin', { enum: ['upload', 'made', 'imported'] }).notNull(),
  scanStatus: text('scan_status', { enum: SCAN }).notNull().default('pending'),
  createdBy: uuid('created_by'),
  approvedBy: uuid('approved_by'),
  createdAt: at('created_at').notNull().defaultNow(),
  approvedAt: at('approved_at'),
})

export const mediaUses = pgTable(
  'media_uses',
  {
    assetId: uuid('asset_id').notNull(),
    moduleId: text('module_id').notNull(),
    sector: text('sector').notNull().default('general'),
    /** where in the module, for example concept.<lesson>.<step> */
    place: text('place').notNull(),
  },
  (t) => [primaryKey({ columns: [t.assetId, t.moduleId, t.sector, t.place] })],
)

/* ───────── Learning (0005) ───────── */

export const learnerProfiles = pgTable('learner_profiles', {
  learnerId: uuid('learner_id').primaryKey(),
  displayName: text('display_name').notNull().default(''),
  field: text('field').notNull().default(''),
  fieldOther: text('field_other').notNull().default(''),
  role: text('role').notNull().default(''),
  roleOther: text('role_other').notNull().default(''),
  goalText: text('goal_text').notNull().default(''),
  topics: json<{ label: string; topic: boolean }[]>('topics').notNull().default([]),
  hoursPerWeek: smallint('hours_per_week'),
  weeks: smallint('weeks'),
  /** the first questions: question id → chosen option ids */
  needs: json<Record<string, string[]>>('needs').notNull().default({}),
  styles: json<Record<string, 0 | 1 | null>>('styles').notNull().default({}),
  chosenSector: text('chosen_sector'),
  preferences: json<Record<string, boolean>>('preferences').notNull().default({}),
  /** 7 or more: finished */
  onboardingStep: smallint('onboarding_step').notNull().default(-1),
  onboardingFlags: json<Record<string, unknown>>('onboarding_flags').notNull().default({}),
  updatedAt: at('updated_at').notNull().defaultNow(),
})

export const learningPaths = pgTable('learning_paths', {
  id: uuid('id').primaryKey(),
  learnerId: uuid('learner_id').notNull(),
  capstoneId: text('capstone_id').notNull(),
  capstoneVersion: integer('capstone_version').notNull(),
  /** one active path for each learner */
  active: boolean('active').notNull().default(true),
  createdAt: at('created_at').notNull().defaultNow(),
  endedAt: at('ended_at'),
})

export const pathModules = pgTable(
  'path_modules',
  {
    pathId: uuid('path_id').notNull(),
    moduleId: text('module_id').notNull(),
    position: integer('position').notNull(),
    milestoneKey: text('milestone_key'),
    prerequisite: boolean('prerequisite').notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.pathId, t.moduleId] })],
)

export const moduleProgress = pgTable('module_progress', {
  id: uuid('id').primaryKey(),
  learnerId: uuid('learner_id').notNull(),
  moduleId: text('module_id').notNull(),
  version: integer('version').notNull(),
  sector: text('sector'),
  /** raised when the module is restarted */
  cycle: integer('cycle').notNull().default(1),
  startedAt: at('started_at').notNull().defaultNow(),
  updatedAt: at('updated_at').notNull().defaultNow(),
  lastStage: text('last_stage'),
  testedOut: boolean('tested_out').notNull().default(false),
  completedAt: at('completed_at'),
  completedVersion: integer('completed_version'),
  restartedFrom: integer('restarted_from'),
  /** what is only read together with the module: stages done, tries, known lessons, own work */
  state: json<Record<string, unknown>>('state').notNull().default({}),
})

export const quizAttempts = pgTable('quiz_attempts', {
  id: uuid('id').primaryKey(),
  progressId: uuid('progress_id').notNull(),
  version: integer('version').notNull(),
  kind: text('kind', { enum: ['quiz', 'precheck'] }).notNull(),
  cycle: integer('cycle').notNull(),
  variant: integer('variant').notNull(),
  score: integer('score').notNull(),
  total: integer('total').notNull(),
  passed: boolean('passed').notNull(),
  /** question key → right or wrong */
  items: json<Record<string, boolean>>('items').notNull(),
  createdAt: at('created_at').notNull().defaultNow(),
})

export const reviewProgress = pgTable(
  'review_progress',
  {
    learnerId: uuid('learner_id').notNull(),
    moduleId: text('module_id').notNull(),
    day: smallint('day').$type<1 | 3 | 7>().notNull(),
    dueAt: at('due_at').notNull(),
    remindedAt: at('reminded_at'),
    completedAt: at('completed_at'),
  },
  (t) => [primaryKey({ columns: [t.learnerId, t.moduleId, t.day] })],
)

/** Staff trying a module out. Never counted as learning. */
export const previewProgress = pgTable(
  'preview_progress',
  {
    userId: uuid('user_id').notNull(),
    moduleId: text('module_id').notNull(),
    sector: text('sector'),
    state: json<Record<string, unknown>>('state').notNull().default({}),
    updatedAt: at('updated_at').notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.moduleId] })],
)

/* ───────── Projects (0006) ───────── */

export const files = pgTable('files', {
  id: uuid('id').primaryKey(),
  purpose: text('purpose', { enum: ['hand_in', 'export'] }).notNull(),
  ownerLearnerId: uuid('owner_learner_id'),
  ownerUserId: uuid('owner_user_id'),
  storageKey: text('storage_key').notNull(),
  name: text('name').notNull(),
  size: bigint('size', { mode: 'number' }).notNull(),
  type: text('type').notNull(),
  scanStatus: text('scan_status', { enum: SCAN }).notNull().default('pending'),
  scannedAt: at('scanned_at'),
  createdAt: at('created_at').notNull().defaultNow(),
  expiresAt: at('expires_at'),
})

export const submissions = pgTable('submissions', {
  id: uuid('id').primaryKey(),
  learnerId: uuid('learner_id').notNull(),
  capstoneId: text('capstone_id').notNull(),
  capstoneVersion: integer('capstone_version').notNull(),
  /** a milestone key, or 'final' */
  part: text('part').notNull(),
  status: text('status', { enum: ['scanning', 'submitted', 'meets', 'needs_changes', 'void'] }).notNull().default('submitted'),
  learnerName: text('learner_name').notNull(),
  capstoneTitle: text('capstone_title').notNull(),
  partTitle: text('part_title').notNull(),
  createdAt: at('created_at').notNull().defaultNow(),
  updatedAt: at('updated_at').notNull().defaultNow(),
})

export const submissionAttempts = pgTable('submission_attempts', {
  id: uuid('id').primaryKey(),
  submissionId: uuid('submission_id').notNull(),
  number: integer('number').notNull(),
  kind: text('kind', { enum: ['text', 'link', 'file'] }).notNull(),
  body: text('body'),
  link: text('link'),
  fileId: uuid('file_id'),
  note: text('note').notNull().default(''),
  capstoneVersion: integer('capstone_version').notNull(),
  /** its file failed the scan: kept, but does not count */
  voidedAt: at('voided_at'),
  createdAt: at('created_at').notNull().defaultNow(),
})

export const submissionReviews = pgTable('submission_reviews', {
  id: uuid('id').primaryKey(),
  attemptId: uuid('attempt_id').notNull(),
  reviewerId: uuid('reviewer_id').notNull(),
  status: text('status', { enum: ['meets', 'needs_changes'] }).notNull(),
  feedback: text('feedback').notNull().default(''),
  rubric: json<Record<string, boolean>>('rubric').notNull().default({}),
  createdAt: at('created_at').notNull().defaultNow(),
})

export const certificates = pgTable('certificates', {
  /** the public number */
  id: text('id').primaryKey(),
  submissionId: uuid('submission_id').notNull(),
  learnerId: uuid('learner_id').notNull(),
  capstoneId: text('capstone_id').notNull(),
  learnerName: text('learner_name').notNull(),
  projectTitle: text('project_title').notNull(),
  modules: json<{ title: string; minutes: number }[]>('modules').notNull(),
  skills: json<string[]>('skills').notNull(),
  reviewedByName: text('reviewed_by_name').notNull(),
  issuedAt: at('issued_at').notNull().defaultNow(),
  revokedAt: at('revoked_at'),
  revokedBy: uuid('revoked_by'),
  revokeReason: text('revoke_reason'),
})

/* ───────── Reports and background work (0007) ───────── */

export const learningEvents = pgTable('learning_events', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  at: at('at').notNull().defaultNow(),
  /** not a link, on purpose: events outlive a deleted account, without a name */
  learnerId: uuid('learner_id').notNull(),
  audience: text('audience', { enum: ['learner', 'demo', 'staff'] }).notNull().default('learner'),
  verb: text('verb', {
    enum: ['launched', 'experienced', 'completed', 'answered', 'asked-hint', 'revealed', 'passed', 'failed', 'tested-out', 'restarted', 'enrolled', 'submitted', 'reviewed', 'earned', 'asked'],
  }).notNull(),
  objectType: text('object_type').notNull(),
  objectId: text('object_id').notNull(),
  moduleId: text('module_id'),
  version: integer('version'),
  sector: text('sector'),
  stage: text('stage'),
  capstoneId: text('capstone_id'),
  result: json<{ success?: boolean; score?: number; max?: number; tries?: number }>('result'),
})

export const eventTotals = pgTable(
  'event_totals',
  {
    /** the first day of the month */
    month: date('month').notNull(),
    moduleId: text('module_id').notNull().default(''),
    version: integer('version').notNull().default(0),
    sector: text('sector').notNull().default(''),
    verb: text('verb').notNull(),
    events: integer('events').notNull(),
    learners: integer('learners').notNull(),
  },
  (t) => [primaryKey({ columns: [t.month, t.moduleId, t.version, t.sector, t.verb] })],
)

export const reportCache = pgTable('report_cache', {
  key: text('key').primaryKey(),
  computedAt: at('computed_at').notNull().defaultNow(),
  data: json('data').notNull(),
})

export const jobs = pgTable('jobs', {
  id: uuid('id').primaryKey(),
  kind: text('kind').notNull(),
  payload: json<Record<string, unknown>>('payload').notNull().default({}),
  status: text('status', { enum: ['queued', 'running', 'done', 'failed', 'cancelled'] }).notNull().default('queued'),
  attempts: smallint('attempts').notNull().default(0),
  maxAttempts: smallint('max_attempts').notNull().default(5),
  runAfter: at('run_after').notNull().defaultNow(),
  progress: json<{ done: number; of: number }>('progress'),
  result: json('result'),
  lastError: text('last_error'),
  /** the same work is never queued twice */
  dedupeKey: text('dedupe_key'),
  createdBy: uuid('created_by'),
  createdAt: at('created_at').notNull().defaultNow(),
  startedAt: at('started_at'),
  finishedAt: at('finished_at'),
})

export const notifications = pgTable('notifications', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id').notNull(),
  kind: text('kind').notNull(),
  data: json<Record<string, unknown>>('data').notNull().default({}),
  link: text('link'),
  createdAt: at('created_at').notNull().defaultNow(),
  readAt: at('read_at'),
})
