import 'server-only'
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { ApiError } from './errors'
import { validLearnerId } from './store'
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
}

export interface Session {
  accountId: string
  learnerId: string
  role: Role
  name: string
  email: string
}

export const SESSION_COOKIE = 'nkl_session'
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
  const body = Buffer.from(JSON.stringify({ a: a.id, l: a.learnerId, r: a.role, n: a.name, e: a.email, exp: Date.now() + SESSION_DAYS * 86_400_000 })).toString('base64url')
  return `${body}.${sign(body)}`
}

function unseal(token: string | undefined): Session | null {
  if (!token) return null
  const [body, mac] = token.split('.')
  if (!body || !mac) return null
  const want = Buffer.from(sign(body))
  const got = Buffer.from(mac)
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Record<string, unknown>
    if (typeof p.a !== 'string' || typeof p.l !== 'string' || typeof p.n !== 'string' || typeof p.e !== 'string' || typeof p.exp !== 'number' || p.exp < Date.now()) return null
    if (!validLearnerId(p.l)) return null
    return { accountId: p.a, learnerId: p.l, role: p.r === 'admin' ? 'admin' : 'learner', name: p.n, email: p.e }
  } catch {
    return null
  }
}

/** Who is signed in on this request, or null. */
export async function currentSession(): Promise<Session | null> {
  return unseal((await cookies()).get(SESSION_COOKIE)?.value)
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

/* ── wrong-password guesses are limited per email and across everyone ── */

const g = globalThis as unknown as { __nklSignInTries?: Map<string, number[]> }
const tries: Map<string, number[]> = g.__nklSignInTries ?? (g.__nklSignInTries = new Map<string, number[]>())
const LIMIT = { max: 8, windowMs: 10 * 60 * 1000 }

function guard(key: string) {
  const now = Date.now()
  for (const [k, v] of tries) if (!v.some((t) => now - t < LIMIT.windowMs)) tries.delete(k)
  const mine = (tries.get(key) ?? []).filter((t) => now - t < LIMIT.windowMs)
  const everyone = [...tries.values()].reduce((n, v) => n + v.filter((t) => now - t < LIMIT.windowMs).length, 0)
  if (mine.length >= LIMIT.max || everyone >= LIMIT.max * 10) throw new ApiError('Too many attempts. Wait a few minutes and try again.', 429)
  return () => tries.set(key, [...mine, now])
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

export async function signUp(raw: { name: unknown; email: unknown; password: unknown; code: unknown }): Promise<Session> {
  const email = normal(raw.email)
  const name = (typeof raw.name === 'string' ? raw.name : '').replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 40)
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
    const miss = guard('admin-code')
    if (!want || !sameText(code, want)) {
      miss()
      fields.code = 'That admin code is not right.'
    } else role = 'admin'
  }
  if (Object.keys(fields).length) throw new FormError(fields)
  if (await accounts.get(idOf(email))) throw new FormError({ email: 'There is already an account with this email. Sign in instead.' })

  // someone who looked around before signing up keeps what they did
  const anon = (await cookies()).get(ANON_COOKIE)?.value
  const salt = randomBytes(16).toString('hex')
  const account: Account = {
    id: idOf(email),
    email,
    name,
    role,
    salt,
    hash: (await hashPassword(password, salt)).toString('hex'),
    learnerId: validLearnerId(anon) ? anon : crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  }
  try {
    await accounts.create(account)
  } catch {
    throw new FormError({ email: 'There is already an account with this email. Sign in instead.' })
  }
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

  const miss = guard(email)
  const account = await accounts.get(idOf(email))
  // the same work and the same answer whether the email or the password is wrong
  const given = await hashPassword(password.slice(0, 200), account?.salt ?? 'no-such-account')
  const ok = !!account && timingSafeEqual(given, Buffer.from(account.hash, 'hex'))
  if (!ok) {
    miss()
    throw new FormError({}, 'That email and password do not match an account.')
  }
  tries.delete(email)
  await startSession(account)
  return { accountId: account.id, learnerId: account.learnerId, role: account.role, name: account.name, email }
}
