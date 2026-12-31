import 'server-only'
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { cookies, headers } from 'next/headers'
import { askWho, backendUrl, SESSION_COOKIE } from './backend'
import { ApiError } from './errors'
import { learners, validLearnerId } from './store'
import { Collection, serverSecret } from './library/files'

/* ───────── Accounts and sign-in ─────────
   One account per person: an email, a password (stored only as a salted
   scrypt hash) and a role. A learner account owns one learner record; an
   admin account can also open the Content Studio. Signing in sets a signed,
   httpOnly session cookie. Accounts are JSON files for now, behind the same
   storage layer as everything else, so a database can replace them later. */

export type Role = 'learner' | 'admin'

export interface Account {
  id: string
  email: string
  name: string
  role: Role
  salt: string
  hash: string
  /** the learner record this account's progress is kept in */
  learnerId: string
  createdAt: string
  /** goes up when an admin signs out, so every older session cookie stops working (absent: 0) */
  session?: number
}

export interface Session {
  accountId: string
  learnerId: string
  role: Role
  name: string
  email: string
}

const ANON_COOKIE = 'nkl_lid'
/** set when a visitor chooses the free demo: they can use the learner side without an account */
export const DEMO_COOKIE = 'nkl_demo'
const SESSION_DAYS = 30
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const accounts = new Collection<Account>('accounts')

const idOf = (email: string) => `acc-${createHash('sha256').update(email).digest('hex').slice(0, 24)}`
const normal = (v: unknown) => (typeof v === 'string' ? v.trim().toLowerCase().slice(0, 254) : '')

const hashPassword = (password: string, salt: string) =>
  new Promise<Buffer>((resolve, reject) => scrypt(password, salt, 64, (err, key) => (err ? reject(err) : resolve(key))))

/* ── session cookie: <payload>.<signature>, signed with the server's own secret ── */

const sign = (body: string) => createHmac('sha256', `session|${serverSecret()}`).update(body).digest('base64url')

function seal(a: Account): string {
  const body = Buffer.from(JSON.stringify({ a: a.id, v: a.session ?? 0, exp: Date.now() + SESSION_DAYS * 86_400_000 })).toString('base64url')
  return `${body}.${sign(body)}`
}

/** The account a cookie was made for, and the session version it was made at. */
function unseal(token: string | undefined): { accountId: string; version: number } | null {
  if (!token) return null
  const [body, mac] = token.split('.')
  if (!body || !mac) return null
  const want = Buffer.from(sign(body))
  const got = Buffer.from(mac)
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Record<string, unknown>
    if (typeof p.a !== 'string' || typeof p.exp !== 'number' || p.exp < Date.now()) return null
    return { accountId: p.a, version: typeof p.v === 'number' ? p.v : 0 }
  } catch {
    return null
  }
}

/** Who is signed in on this request, or null. The role comes from the account as it is now, not from the cookie. */
export async function currentSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (backendUrl()) {
    const { user, learnerId } = await askWho(token)
    // always a learner here, whatever their role: a code by email must not open the Studio (feature 007)
    return user && learnerId ? { accountId: learnerId, learnerId, role: 'learner', name: user.name, email: user.email } : null
  }
  const s = unseal(token)
  const a = s && (await accounts.get(s.accountId))
  if (!a || (a.session ?? 0) !== s.version) return null
  return { accountId: a.id, learnerId: a.learnerId, role: a.role, name: a.name, email: a.email }
}

async function startSession(a: Account) {
  const jar = await cookies()
  jar.set(SESSION_COOKIE, seal(a), { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: SESSION_DAYS * 86_400 })
  // the anonymous visitor id has done its job: progress now belongs to the account
  jar.delete(ANON_COOKIE)
  jar.delete(DEMO_COOKIE)
}

export async function endSession() {
  const jar = await cookies()
  const s = await currentSession()
  // an admin's old cookies stop working everywhere, not only in this browser
  if (s?.role === 'admin') await accounts.update(s.accountId, (a) => void (a.session = (a.session ?? 0) + 1))
  jar.delete(SESSION_COOKIE)
  jar.delete(ANON_COOKIE)
  jar.delete(DEMO_COOKIE)
}

/** Start the free demo: no account, the learner side only, progress kept in this browser for a week. */
export async function startDemo() {
  ;(await cookies()).set(DEMO_COOKIE, '1', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 7 * 86_400 })
}

export const inDemo = async () => (await cookies()).has(DEMO_COOKIE)

/* ── the code that lets someone create an admin account ── */

/** STUDIO_PASSCODE when set; on a developer machine without one, the word "admin"; otherwise nobody can. */
export function adminCode(): { code: string | null; dev: boolean } {
  const set = process.env.STUDIO_PASSCODE?.trim()
  if (set) return { code: set, dev: false }
  return process.env.NODE_ENV === 'production' ? { code: null, dev: false } : { code: 'admin', dev: true }
}

const sameText = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

/* ── wrong-password guesses are limited per email and address, and per address ──
   Never across everyone: then a stranger could lock people out. An address can be faked when no proxy
   sets it, so one email (or the admin code) also has a much higher limit over all addresses together. */

const g = globalThis as unknown as { __nklSignInTries?: Map<string, number[]> }
const tries: Map<string, number[]> = g.__nklSignInTries ?? (g.__nklSignInTries = new Map<string, number[]>())
const LIMIT = { max: 8, perAddress: 80, perTarget: 100, windowMs: 10 * 60 * 1000 }

/** Where the request came from: the last hop, added by our own proxy (or by Next when there is none). */
const address = async () => (await headers()).get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown'

/** Counts a try before it is checked, so guesses sent side by side all count. Call the result when the try was right. */
async function guard(what: string) {
  const from = `${await address()}|`
  const key = from + what
  const now = Date.now()
  for (const [k, v] of tries) if (!v.some((t) => now - t < LIMIT.windowMs)) tries.delete(k)
  const mine = (tries.get(key) ?? []).filter((t) => now - t < LIMIT.windowMs)
  const count = (match: (k: string) => boolean) => [...tries].reduce((n, [k, v]) => n + (match(k) ? v.filter((t) => now - t < LIMIT.windowMs).length : 0), 0)
  if (mine.length >= LIMIT.max || count((k) => k.startsWith(from)) >= LIMIT.perAddress || count((k) => k.endsWith(`|${what}`)) >= LIMIT.perTarget) throw new ApiError('Too many attempts. Wait a few minutes and try again.', 429)
  tries.set(key, [...mine, now])
  return () => tries.delete(key)
}

export interface FieldErrors {
  name?: string
  email?: string
  password?: string
  code?: string
}

export class FormError extends Error {
  constructor(
    public fields: FieldErrors,
    message = '',
  ) {
    super(message)
  }
}

/**
 * Whether this learner id is someone's account. Asked of the accounts themselves, so there is no mark on the record
 * that could be missing. If one account cannot be read the answer is not known, and "no" would open that person's
 * progress to an old demo cookie: so it refuses instead.
 */
export async function hasAccount(lid: string): Promise<boolean> {
  const all = await accounts.list(true).catch(() => {
    throw new ApiError('We could not open your progress just now. Try again in a moment.', 503)
  })
  return all.some((a) => a.learnerId === lid)
}

/**
 * A new account that takes over a demo is still a new learner, so it goes through the first questions like any other: under
 * the name they signed up with, and with the demo's answers filled in, to keep or change. What they learned is kept.
 */
export async function askAgain(lid: string, name: string) {
  if (!(await learners.get(lid))?.profile) return
  await learners.update(lid, (r) => {
    if (r.profile) r.profile = { ...r.profile, name, max: -1 }
    delete r.demo
    // their own answer decides which field they see, not one picked in a module during the demo
    delete r.sector
  })
}

export async function signUp(raw: { name: unknown; email: unknown; password: unknown; code: unknown }): Promise<Session> {
  const email = normal(raw.email)
  const name = (typeof raw.name === 'string' ? raw.name : '').replace(/[^\p{L}\p{M}\p{N} .'’-]/gu, '').trim().slice(0, 40)
  const password = typeof raw.password === 'string' ? raw.password : ''
  const wantsAdmin = typeof raw.code === 'string' && raw.code.length > 0
  const code = typeof raw.code === 'string' ? raw.code.trim() : ''

  const fields: FieldErrors = {}
  if (name.length < 2) fields.name = 'Enter your name.'
  if (!email) fields.email = 'Enter your email address.'
  else if (!EMAIL_RE.test(email)) fields.email = 'Enter an email like name@company.com.'
  if (password.length < 8) fields.password = 'Use at least 8 characters.'
  else if (password.length > 200) fields.password = 'That password is too long.'
  let role: Role = 'learner'
  if (wantsAdmin && !code) fields.code = 'Enter the admin code your organisation gave you.'
  if (code) {
    const want = adminCode().code
    const right = await guard('admin-code')
    if (!want || !sameText(code, want)) fields.code = 'That admin code is not right.'
    else {
      right()
      role = 'admin'
    }
  }
  if (Object.keys(fields).length) throw new FormError(fields)
  if (await accounts.get(idOf(email))) throw new FormError({ email: 'There is already an account with this email. Sign in instead.' })

  // someone who looked around before signing up keeps what they did
  const cookie = (await cookies()).get(ANON_COOKIE)?.value
  const anon = validLearnerId(cookie) && !(await hasAccount(cookie)) ? cookie : null
  const salt = randomBytes(16).toString('hex')
  const account: Account = {
    id: idOf(email),
    email,
    name,
    role,
    salt,
    hash: (await hashPassword(password, salt)).toString('hex'),
    learnerId: anon ?? crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  try {
    await accounts.create(account)
  } catch {
    throw new FormError({ email: 'There is already an account with this email. Sign in instead.' })
  }
  if (anon) await askAgain(anon, name).catch((e) => console.error('[accounts] could not reset the first questions:', (e as Error).message))
  await startSession(account)
  return { accountId: account.id, learnerId: account.learnerId, role, name, email }
}

export async function signInAccount(raw: { email: unknown; password: unknown }): Promise<Session> {
  const email = normal(raw.email)
  const password = typeof raw.password === 'string' ? raw.password : ''
  const fields: FieldErrors = {}
  if (!email) fields.email = 'Enter your email address.'
  else if (!EMAIL_RE.test(email)) fields.email = 'Enter an email like name@company.com.'
  if (!password) fields.password = 'Enter your password.'
  if (Object.keys(fields).length) throw new FormError(fields)

  const right = await guard(email)
  const account = await accounts.get(idOf(email))
  // the same work and the same answer whether the email or the password is wrong
  const given = await hashPassword(password.slice(0, 200), account?.salt ?? 'no-such-account')
  const ok = !!account && timingSafeEqual(given, Buffer.from(account.hash, 'hex'))
  if (!ok) throw new FormError({}, 'That email and password do not match an account.')
  right()
  await startSession(account)
  return { accountId: account.id, learnerId: account.learnerId, role: account.role, name: account.name, email }
}
