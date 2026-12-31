import { randomBytes } from 'node:crypto'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { SignJWT, UnsecuredJWT } from 'jose'
import pg from 'pg'
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest'
import { disagreement, type Method } from '../../../tests/contract/contract.ts'
import { startDatabase, type TestDatabase } from '../../../tests/database.ts'
import { fakeGoogle, fakeResend } from './stand-ins.ts'

/* Every way of signing in, tried over HTTP against the real backend and a real PostgreSQL. */

const SITE = 'http://localhost:3000'
const JWT_SECRET = randomBytes(32).toString('hex')
const OLD_SECRET = randomBytes(32).toString('hex')

let db: TestDatabase
let sql: pg.Client
let resend: Awaited<ReturnType<typeof fakeResend>>
let google: Awaited<ReturnType<typeof fakeGoogle>>
let app: NestExpressApplication
let base = ''
let logged = ''
const secrets = new Set<string>()

beforeAll(async () => {
  ;[db, resend, google] = await Promise.all([startDatabase(), fakeResend(), fakeGoogle('client', 'client-secret')])
  sql = new pg.Client({ connectionString: db.admin })
  await sql.connect()
  Object.assign(process.env, db.env, { DATABASE_OWNER_URL: '', JWT_SECRET, JWT_SECRET_OLD: OLD_SECRET, CODE_SECRET: randomBytes(32).toString('hex'), PUBLIC_URL: SITE, MAIL_MODE: 'resend', RESEND_API_KEY: 'key', MAIL_FROM: 'KnowLab <hello@example.test>', RESEND_TEST_URL: resend.url, GOOGLE_CLIENT_ID: 'client', GOOGLE_CLIENT_SECRET: 'client-secret', GOOGLE_TEST_URL: google.url })
  // everything the backend writes, to prove at the end that no code or cookie is in it
  for (const out of [process.stdout, process.stderr]) vi.spyOn(out, 'write').mockImplementation((s) => ((logged += String(s)), true))
  const { createApp } = (await import('../dist/app.js' as string)) as typeof import('../src/app.ts')
  app = await createApp()
  await app.listen(0, '127.0.0.1')
  base = await app.getUrl()
}, 60_000)
afterAll(async () => {
  vi.restoreAllMocks()
  await app?.close()
  await sql?.end()
  resend?.stop()
  google?.stop()
  await db?.stop()
})
beforeEach(async () => {
  resend.mode = 'ok'
  google.bend = {}
  // limits for each network address have a test of their own
  await sql.query('delete from request_limits')
})

const newEmail = () => `${randomBytes(5).toString('hex')}@example.test`
const lastCode = (to: string) => {
  const code = resend.sent.findLast((m) => m.to === to)?.text.match(/\b\d{6}\b/)?.[0]
  if (!code) throw new Error(`No code was sent to ${to}`)
  secrets.add(code)
  return code
}
const notThis = (code: string) => String((Number(code) + 1) % 1_000_000).padStart(6, '0')

interface Answer {
  error?: string
  next?: string
  to?: string
  user?: { name: string; email: string; role: string } | null
  demo?: boolean
  google?: boolean
  sessions?: { id: string; device: string; current: boolean }[]
}

/** One browser: keeps its cookies, like a real one, and checks every answer against the contract. */
class Browser {
  jar = new Map<string, string>()
  agent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0 Safari/537.36'

  async raw(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
    const url = new URL(path, base)
    const res = await fetch(url, {
      method,
      redirect: 'manual',
      headers: { 'user-agent': this.agent, cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join('; '), ...(method === 'GET' ? {} : { origin: SITE }), ...(body === undefined ? {} : { 'content-type': 'application/json' }), ...headers },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    })
    for (const c of res.headers.getSetCookie()) {
      const [, name, value] = c.match(/^([^=]+)=([^;]*)/)!
      if (value && !/Expires=Thu, 01 Jan 1970/.test(c)) {
        this.jar.set(name, value)
        secrets.add(value)
        expect(c).toMatch(/HttpOnly/)
        expect(c).toMatch(/SameSite=Lax/)
      } else this.jar.delete(name)
    }
    return res
  }
  async call(method: Method, path: string, body?: unknown, headers?: Record<string, string>) {
    const res = await this.raw(method, path, body, headers)
    const answer = (await res.json()) as Answer
    const route = path.split('?')[0].replace(/(sessions\/).+/, '$1{sessionId}')
    expect(disagreement(method, route, res.status, answer)).toBeNull()
    return { status: res.status, ...answer }
  }
  /** the network it is on; empty for this computer */
  net = ''
  private at = () => (this.net ? { 'x-forwarded-for': this.net } : undefined)
  ask = (email: string) => this.call('POST', '/api/auth/code', { email }, this.at())
  type = (email: string, code: string, from?: string) => this.call('POST', '/api/auth/code/verify', { email, code, from }, this.at())
  async signIn(email = newEmail(), name = 'Sam') {
    // the limit of one code a minute is tested by itself
    await later(email, 2)
    expect(await this.ask(email)).toMatchObject({ status: 200 })
    const r = await this.type(email, lastCode(email))
    expect(r.status).toBe(200)
    if (r.next === 'name') await this.call('POST', '/api/auth/name', { name })
    return email
  }
  who = async () => (await this.call('GET', '/api/auth')).user ?? null
  get sid() {
    return JSON.parse(Buffer.from(this.jar.get('nkl_session')!.split('.')[1], 'base64url').toString()).sid as string
  }
  copy() {
    const b = new Browser()
    b.jar = new Map(this.jar)
    b.net = this.net
    return b
  }
  /** To Google and back. Gives the address the browser ends at. */
  async viaGoogle(from = '', change?: (back: URL) => void) {
    const start = await this.raw('GET', `/api/auth/google?from=${encodeURIComponent(from)}`)
    const there = await fetch(start.headers.get('location')!, { redirect: 'manual' })
    const back = new URL(there.headers.get('location')!)
    change?.(back)
    const end = await this.raw('GET', back.pathname + back.search)
    expect(end.status).toBe(302)
    return end.headers.get('location')!.replace(SITE, '')
  }
}
const one = async (text: string, ...values: unknown[]) => (await sql.query(text, values)).rows[0]
/** Makes a code, and all counted tries, some minutes older. */
const later = async (email: string, minutes: number) => {
  await sql.query(`update login_codes set created_at = created_at - make_interval(mins => $2), expires_at = expires_at - make_interval(mins => $2) where email = $1`, [email, minutes])
  await sql.query(`update request_limits set window_start = window_start - make_interval(mins => $1) where key ~ '^code-(mail|wrong):'`, [minutes])
}

describe('an emailed code', () => {
  test('makes an account, asks for a name, and signs in', async () => {
    const b = new Browser()
    const email = newEmail()
    expect(await b.ask(` ${email.toUpperCase()} `)).toMatchObject({ status: 200, ok: true })
    expect(await b.type(email, lastCode(email), '/path')).toEqual({ status: 200, next: 'name' })
    expect(await b.call('POST', '/api/auth/name', { name: ' <b>Asha</b>  K. ', from: '/path' })).toEqual({ status: 200, next: 'done', to: '/path' })
    expect(await b.who()).toEqual({ name: 'bAshab K.', email, role: 'learner' })
    expect(await one(`select count(*)::int n from learners l join users u on u.id = l.user_id where u.email = $1`, email)).toEqual({ n: 1 })
  })
  test('signs an existing person in, and sends them where they were going', async () => {
    const email = await new Browser().signIn()
    await later(email, 2)
    const b = new Browser()
    await b.ask(email)
    expect(await b.type(email, lastCode(email), '/library?q=ai')).toEqual({ status: 200, next: 'done', to: '/library?q=ai' })
    await later(email, 2)
    await b.ask(email)
    expect((await b.type(email, lastCode(email), '//evil.example')).to).toBe('/')
  })
  test('is stored only scrambled', async () => {
    const b = new Browser()
    const email = newEmail()
    await b.ask(email)
    const row = JSON.stringify(await one('select * from login_codes where email = $1', email))
    expect(row).not.toContain(lastCode(email))
    expect(row).not.toContain(b.jar.get('nkl_code'))
  })

  describe('gives one and the same answer when it is', () => {
    const refused = { status: 400, error: 'That code does not work. Check the digits, or ask for a new code.' }
    test('wrong', async () => {
      const b = new Browser()
      const email = newEmail()
      await b.ask(email)
      expect(await b.type(email, notThis(lastCode(email)))).toEqual(refused)
      expect((await b.type(email, lastCode(email))).status).toBe(200)
    })
    test('expired', async () => {
      const b = new Browser()
      const email = newEmail()
      await b.ask(email)
      await later(email, 10)
      expect(await b.type(email, lastCode(email))).toEqual(refused)
    })
    test('used', async () => {
      const b = new Browser()
      const email = newEmail()
      await b.ask(email)
      const copy = b.copy()
      expect((await b.type(email, lastCode(email))).status).toBe(200)
      expect(await copy.type(email, lastCode(email))).toEqual(refused)
    })
    test('replaced by a newer one', async () => {
      const b = new Browser()
      const email = newEmail()
      await b.ask(email)
      const [first, before] = [lastCode(email), b.copy()]
      await later(email, 2)
      await b.ask(email)
      expect(await before.type(email, first)).toEqual(refused)
      expect((await b.type(email, lastCode(email))).status).toBe(200)
    })
    test('typed in another browser', async () => {
      const email = newEmail()
      await new Browser().ask(email)
      const other = new Browser()
      expect(await other.type(email, lastCode(email))).toEqual(refused)
      await other.ask(newEmail())
      expect(await other.type(email, lastCode(email))).toEqual(refused)
    })
    test('right, but after five wrong tries', async () => {
      const b = new Browser()
      const email = newEmail()
      await b.ask(email)
      for (let i = 0; i < 5; i++) expect(await b.type(email, notThis(lastCode(email)))).toEqual(refused)
      expect(await b.type(email, lastCode(email))).toEqual(refused)
    })
    test('for an email nobody asked a code for', async () => {
      expect(await new Browser().type(newEmail(), '123456')).toEqual(refused)
    })
  })

  test('works for one of two tries at the same moment, and guesses side by side all count', async () => {
    const b = new Browser()
    const email = newEmail()
    await b.ask(email)
    const both = await Promise.all([b.copy().type(email, lastCode(email)), b.copy().type(email, lastCode(email))])
    expect(both.map((r) => r.status).sort()).toEqual([200, 400])

    const second = newEmail()
    await b.ask(second)
    await Promise.all(Array.from({ length: 5 }, () => b.copy().type(second, notThis(lastCode(second)))))
    expect((await b.type(second, lastCode(second))).status).toBe(400)
  })
  test('ten wrong ones in an hour pause that email for an hour', async () => {
    const b = new Browser()
    const email = newEmail()
    for (let round = 0; round < 2; round++) {
      await b.ask(email)
      const code = lastCode(email)
      for (let i = 0; i < 5; i++) expect((await b.type(email, notThis(code))).status).toBe(round === 1 && i === 4 ? 429 : 400)
      await later(email, 2)
    }
    expect(await b.ask(email)).toMatchObject({ status: 429, error: expect.stringContaining('Wait an hour') })
    // another email is not held up
    expect((await b.ask(newEmail())).status).toBe(200)
    await later(email, 60)
    expect((await b.ask(email)).status).toBe(200)
  })
  test('is sent once a minute and five times an hour for one email, also side by side', async () => {
    const email = newEmail()
    const together = await Promise.all([new Browser().ask(email), new Browser().ask(email), new Browser().ask(email)])
    expect(together.map((r) => r.status).sort()).toEqual([200, 429, 429])
    for (let i = 0; i < 4; i++) {
      await later(email, 2)
      expect((await new Browser().ask(email)).status).toBe(200)
    }
    await later(email, 2)
    expect(await new Browser().ask(email)).toMatchObject({ status: 429, error: expect.stringContaining('hour') })
  })
  describe('cannot be kept from its owner by somebody who knows their email', () => {
    const at = (net: string) => Object.assign(new Browser(), { net })
    /** Uses up everything one network has: ten wrong codes. */
    const annoy = async (b: Browser, email: string) => {
      for (let round = 0; round < 2; round++) {
        expect((await b.ask(email)).status).toBe(200)
        for (let i = 0; i < 5; i++) await b.type(email, notThis(lastCode(email)))
        await later(email, 2)
      }
      expect((await b.ask(email)).status).toBe(429)
    }

    test('asking for another code does not cancel theirs', async () => {
      const [owner, stranger, email] = [at('203.0.113.1'), at('203.0.113.2'), newEmail()]
      await owner.ask(email)
      const code = lastCode(email)
      expect((await stranger.ask(email)).status).toBe(200)
      expect(await stranger.type(email, code)).toMatchObject({ status: 400 })
      expect((await owner.type(email, code)).status).toBe(200)
    })
    test('wrong codes from one network do not hold up another', async () => {
      const [owner, stranger, email] = [at('203.0.113.1'), at('203.0.113.2'), newEmail()]
      await annoy(stranger, email)
      expect((await owner.ask(email)).status).toBe(200)
      expect((await owner.type(email, lastCode(email))).status).toBe(200)
    })
    test('all strangers together reach a ceiling, but a browser that signed in before does not', async () => {
      const owner = at('203.0.113.1')
      const email = await owner.signIn()
      await owner.call('DELETE', '/api/auth')
      await later(email, 61)
      const strangers = [2, 3, 4].map((n) => at(`203.0.113.${n}`))
      // the last one has a good code in hand when the ceiling is reached
      const late = at('203.0.113.6')
      await late.ask(email)
      const code = lastCode(email)
      for (const s of strangers) await annoy(s, email)
      expect(await at('203.0.113.5').ask(email)).toMatchObject({ status: 429, error: expect.stringContaining('a browser you have signed in with before') })
      // making the tries older made this code older too
      await sql.query(`update login_codes set expires_at = now() + interval '5 minutes' where email = $1`, [email])
      expect((await late.type(email, code)).status).toBe(429)

      expect((await owner.ask(email)).status).toBe(200)
      expect((await owner.type(email, lastCode(email))).status).toBe(200)
    })
    test('no more than fifteen codes an hour are sent to one email, from however many networks', async () => {
      const email = newEmail()
      const sent = await Promise.all(Array.from({ length: 18 }, (_, i) => at(`203.0.113.${i + 10}`).ask(email)))
      expect(sent.filter((r) => r.status === 200)).toHaveLength(15)
    })
    test('a browser that signed in before has limits too, and only for its own email', async () => {
      const b = new Browser()
      const email = await b.signIn()
      await later(email, 61)
      await annoy(b, email)
      const other = newEmail()
      const stranger = new Browser()
      await annoy(stranger, other)
      // signed in as one person, it is a stranger to the next
      expect((await b.ask(other)).status).toBe(429)
      expect(Buffer.from(b.jar.get('nkl_device')!.split('.')[1], 'base64url').toString()).not.toContain(email.split('@')[0])
    })
    test('a forged or borrowed token is not believed', async () => {
      const [known, email] = [new Browser(), newEmail()]
      await known.signIn()
      const b = new Browser()
      await annoy(b, email)
      const [h, p, s] = known.jar.get('nkl_device')!.split('.')
      const changed = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, 'base64url').toString()), id: 'x' })).toString('base64url')
      for (const value of [`${h}.${p}.${s}`, `${h}.${changed}.${s}`, known.jar.get('nkl_session')!]) {
        b.jar.set('nkl_device', value)
        expect((await b.ask(email)).status).toBe(429)
      }
      // and it is not a way in
      b.jar.set('nkl_session', known.jar.get('nkl_device')!)
      expect(await b.who()).toBeNull()
    })
  })
  test('is limited for one network address, which is not stored', async () => {
    const b = new Browser()
    const ask = (from: string) => b.call('POST', '/api/auth/code', { email: newEmail() }, { 'x-forwarded-for': from })
    for (let i = 0; i < 20; i++) expect((await ask('203.0.113.9')).status).toBe(200)
    expect((await ask('203.0.113.9')).status).toBe(429)
    // writing another address in front of the real one does not help
    expect((await ask('198.51.100.1, 203.0.113.9')).status).toBe(429)
    expect((await ask('203.0.113.10')).status).toBe(200)
    // one IPv6 line has billions of addresses: they count together
    for (let i = 0; i < 20; i++) expect((await ask(`2001:db8:1:2::${i + 1}`)).status).toBe(200)
    expect((await ask('2001:db8:1:2:ffff::9')).status).toBe(429)
    expect((await ask('2001:db8:1:3::1')).status).toBe(200)
    expect(JSON.stringify((await sql.query('select * from request_limits')).rows)).not.toContain('203.0.113')
  })
  test('answers the same for an email with an account and one without', async () => {
    const known = await new Browser().signIn()
    await later(known, 2)
    const [a, b] = [await new Browser().ask(known), await new Browser().ask(newEmail())]
    expect(a).toEqual(b)
  })
  test('is refused for a suspended person, who is told why', async () => {
    const email = await new Browser().signIn()
    await later(email, 2)
    await sql.query(`update users set status = 'suspended' where email = $1`, [email])
    const b = new Browser()
    expect((await b.ask(email)).status).toBe(200)
    expect(await b.type(email, lastCode(email))).toMatchObject({ status: 403, error: expect.stringContaining('suspended') })
    expect(b.jar.has('nkl_session')).toBe(false)
  })
  test('two sign-ups for one email at the same moment make one account', async () => {
    const email = newEmail()
    const [a, b] = [new Browser(), new Browser()]
    await a.ask(email)
    const first = lastCode(email)
    await later(email, 2)
    await b.ask(email)
    // make the first one live again, as if both had been sent in the same instant
    await sql.query('update login_codes set cancelled_at = null where email = $1', [email])
    await sql.query(`update login_codes set expires_at = now() + interval '5 minutes' where email = $1`, [email])
    const done = await Promise.all([a.type(email, first), b.type(email, lastCode(email))])
    expect(done.map((r) => r.status)).toEqual([200, 200])
    expect(await one('select count(*)::int n from users where email = $1', email)).toEqual({ n: 1 })
  })
  test.each([
    [{}, 'Enter your email address.'],
    [{ email: 5 }, 'Enter your email address.'],
    [{ email: 'a\u0000b@example.test' }, 'Enter an email like name@company.com.'],
    [{ email: 'sam@home' }, 'Enter an email like name@company.com.'],
    [{ email: 'Sam <sam@example.test>' }, 'Enter an email like name@company.com.'],
    [{ email: `${'a'.repeat(250)}@b.cd` }, 'That email address is too long.'],
  ])('is not sent for %j', async (body, error) => {
    expect(await new Browser().call('POST', '/api/auth/code', body)).toEqual({ status: 400, error })
  })
})

describe('email', () => {
  test('is recorded with its result, never with the code', async () => {
    const email = newEmail()
    await new Browser().ask(email)
    const row = await one('select * from email_log where to_email = $1', email)
    expect(row).toMatchObject({ kind: 'code', status: 'sent', attempts: 1, provider_id: expect.stringMatching(/^re_/) })
    expect(JSON.stringify(row)).not.toContain(lastCode(email))
    expect(resend.sent.at(-1)!.key).toBe(row.id)
  })
  test('is tried once more after a hiccup, under the same number', async () => {
    resend.mode = 'broken-once'
    const email = newEmail()
    expect((await new Browser().ask(email)).status).toBe(200)
    expect(await one('select status, attempts from email_log where to_email = $1', email)).toEqual({ status: 'sent', attempts: 2 })
  })
  test.each(['refuse', 'broken', 'silent'] as const)('that cannot be sent (%s) is said plainly within seconds, and its code does not work', async (mode) => {
    resend.mode = mode
    const email = newEmail()
    const started = Date.now()
    expect(await new Browser().ask(email)).toMatchObject({ status: 503, error: expect.stringContaining('use Google') })
    expect(Date.now() - started).toBeLessThan(6_500)
    expect(await one('select cancelled_at is not null as cancelled from login_codes where email = $1', email)).toEqual({ cancelled: true })
    expect(await one('select status, error from email_log where to_email = $1', email)).toMatchObject({ status: 'failed', error: expect.not.stringContaining(email) })
  }, 15_000)
})

describe('a session', () => {
  const token = (claims: Record<string, unknown>, { secret = JWT_SECRET, kid = '', aud = 'session', iss = 'nebula-knowlab', exp = '1h' as string | number, alg = 'HS256' } = {}) =>
    new SignJWT(claims).setProtectedHeader({ alg, kid }).setIssuer(iss).setAudience(aud).setIssuedAt().setExpirationTime(exp).sign(new TextEncoder().encode(secret))
  const kidOf = (jwt: string) => JSON.parse(Buffer.from(jwt.split('.')[0], 'base64url').toString()).kid as string

  test('puts nothing personal in the cookie, and lasts 30 days', async () => {
    const b = new Browser()
    await b.signIn()
    const payload = JSON.parse(Buffer.from(b.jar.get('nkl_session')!.split('.')[1], 'base64url').toString())
    expect(Object.keys(payload).sort()).toEqual(['aud', 'exp', 'iat', 'iss', 'sid'])
    expect((payload.exp - payload.iat) / 86_400).toBeCloseTo(30, 1)
  })
  test('lasts 12 hours for staff', async () => {
    const email = await new Browser().signIn()
    await sql.query(`insert into user_roles (user_id, role) select id, 'author' from users where email = $1`, [email])
    const b = new Browser()
    await b.signIn(email)
    expect((await one(`select extract(epoch from expires_at - created_at)::int / 3600 h, kind from sessions where id = $1`, b.sid))).toEqual({ h: 12, kind: 'staff' })
    expect((await b.who())!.role).toBe('admin')
  })
  test('is over everywhere it was copied once the person signs out', async () => {
    const b = new Browser()
    await b.signIn()
    const copy = b.copy()
    expect(await copy.who()).not.toBeNull()
    expect((await b.call('DELETE', '/api/auth')).status).toBe(200)
    expect(b.jar.has('nkl_session')).toBe(false)
    expect(await copy.who()).toBeNull()
    expect((await copy.call('GET', '/api/account')).status).toBe(401)
  })
  test('is refused at the next request after a suspension, and after its time', async () => {
    const [a, b] = [new Browser(), new Browser()]
    const email = await a.signIn()
    await b.signIn()
    await sql.query(`update users set status = 'suspended' where email = $1`, [email])
    await sql.query(`update sessions set expires_at = now() where id = $1`, [b.sid])
    expect([(await a.call('GET', '/api/account')).status, (await b.call('GET', '/api/account')).status]).toEqual([401, 401])
  })
  test('survives a change of the signing key while the old one is kept', async () => {
    const b = new Browser()
    await b.signIn()
    const { createHash } = await import('node:crypto')
    b.jar.set('nkl_session', await token({ sid: b.sid }, { secret: OLD_SECRET, kid: createHash('sha256').update(`kid|${OLD_SECRET}`).digest('hex').slice(0, 8) }))
    expect(await b.who()).not.toBeNull()
  })
  test('is refused for every token that is not exactly ours', async () => {
    const b = new Browser()
    await b.signIn()
    const good = b.jar.get('nkl_session')!
    const [kid, sid] = [kidOf(good), b.sid]
    const [h, p, s] = good.split('.')
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(p, 'base64url').toString()), sid: crypto.randomUUID() })).toString('base64url')
    const bad: Record<string, string> = {
      changed: `${h}.${forged}.${s}`,
      'cut short': `${h}.${p}.`,
      expired: await token({ sid }, { kid, exp: Math.floor(Date.now() / 1000) - 1 }),
      'signed with another key': await token({ sid }, { kid, secret: 'x'.repeat(40) }),
      'signed with an unknown key': await token({ sid }, { kid: 'nobody', secret: 'x'.repeat(40) }),
      'of another algorithm': await token({ sid }, { kid, alg: 'HS512' }),
      'of no algorithm': new UnsecuredJWT({ sid }).setIssuer('nebula-knowlab').setAudience('session').setIssuedAt().setExpirationTime('1h').encode(),
      'made for the trip to Google': await token({ sid }, { kid, aud: 'google' }),
      'from another issuer': await token({ sid }, { kid, iss: 'someone' }),
      'for a session that does not exist': await token({ sid: crypto.randomUUID() }, { kid }),
      'without a session': await token({}, { kid }),
      'with nonsense for a session': await token({ sid: `' or true --` }, { kid }),
      'the cookie of the old sign-in': 'eyJhIjoiYWNjLTEifQ.c2lnbmF0dXJl',
      nonsense: 'hello',
    }
    for (const [what, value] of Object.entries(bad)) {
      b.jar.set('nkl_session', value)
      expect((await b.call('GET', '/api/account')).status, what).toBe(401)
      expect(await b.who(), what).toBeNull()
    }
    b.jar.set('nkl_session', await token({ sid }, { kid }))
    expect(await b.who()).not.toBeNull()
  })
  test('cannot be used by another website', async () => {
    const b = new Browser()
    await b.signIn()
    const from = async (headers: Record<string, string>) => (await b.call('PATCH', '/api/account', { name: 'Hacked' }, headers)).status
    expect(await from({ origin: 'https://evil.example' })).toBe(403)
    expect(await from({ origin: 'null' })).toBe(403)
    expect(await from({ origin: '', 'sec-fetch-site': 'cross-site' })).toBe(403)
    expect((await b.who())!.name).toBe('Sam')
  })
  test('ends the one before it in the same browser', async () => {
    const b = new Browser()
    await b.signIn()
    const old = b.copy()
    await b.signIn()
    expect(await old.who()).toBeNull()
  })
  test('is needed for everything that is not marked as open', async () => {
    for (const [m, p] of [['GET', '/api/account'], ['PATCH', '/api/account'], ['POST', '/api/account/email'], ['POST', '/api/account/email/verify'], ['GET', '/api/account/sessions'], ['DELETE', '/api/account/sessions/x'], ['POST', '/api/auth/name'], ['POST', '/api/auth/sign-out-everywhere']] as [Method, string][]) expect((await new Browser().call(m, p, m === 'GET' ? undefined : {})).status, `${m} ${p}`).toBe(401)
  })
})

describe('the demo', () => {
  const learnerOf = async (b: Browser) => (await one('select learner_id from sessions where id = $1', b.sid)).learner_id as string

  test('lasts 7 days, without an account', async () => {
    const b = new Browser()
    expect((await b.call('POST', '/api/auth/demo')).status).toBe(200)
    expect(await b.call('GET', '/api/auth')).toMatchObject({ user: null, demo: true })
    expect((await b.call('GET', '/api/account')).status).toBe(401)
    expect(await one(`select round(extract(epoch from s.expires_at - now()) / 86400)::int s, round(extract(epoch from l.demo_expires_at - now()) / 86400)::int l from sessions s join learners l on l.id = s.learner_id where s.id = $1`, b.sid)).toEqual({ s: 7, l: 7 })
    // pressing the button again keeps what they did
    const before = await learnerOf(b)
    await b.call('POST', '/api/auth/demo')
    expect(await learnerOf(b)).toBe(before)
  })
  test('becomes the new account’s learner record, and copies of the demo stop working', async () => {
    const b = new Browser()
    await b.call('POST', '/api/auth/demo')
    const [learner, copy] = [await learnerOf(b), b.copy()]
    const email = await b.signIn()
    expect(await learnerOf(b)).toBe(learner)
    expect(await one(`select u.email, l.demo_expires_at from learners l join users u on u.id = l.user_id where l.id = $1`, learner)).toEqual({ email, demo_expires_at: null })
    expect((await copy.call('GET', '/api/auth')).demo).toBe(false)
  })
  test('does not replace the progress of an account that exists', async () => {
    const first = new Browser()
    const email = await first.signIn()
    const learner = await learnerOf(first)
    const b = new Browser()
    await b.call('POST', '/api/auth/demo')
    await b.signIn(email)
    expect(await learnerOf(b)).toBe(learner)
  })
  test('is over after 7 days, and signing up then starts fresh', async () => {
    const b = new Browser()
    await b.call('POST', '/api/auth/demo')
    const old = await learnerOf(b)
    await sql.query(`update learners set demo_expires_at = now() where id = $1`, [old])
    expect((await b.call('GET', '/api/auth')).demo).toBe(false)
    await b.signIn()
    expect(await learnerOf(b)).not.toBe(old)
  })
})

describe('Google', () => {
  const person = (over: Partial<typeof google.person> = {}) => (google.person = { sub: randomBytes(6).toString('hex'), email: newEmail(), email_verified: true, name: 'Gita Rao', hd: 'example.test', ...over })

  test('makes an account with the name Google gives', async () => {
    const { email } = person()
    const b = new Browser()
    expect((await b.call('GET', '/api/auth')).google).toBe(true)
    expect(await b.viaGoogle('/path')).toBe('/path')
    expect(await b.who()).toEqual({ name: 'Gita Rao', email, role: 'learner' })
    expect(b.jar.has('nkl_google')).toBe(false)
  })
  test('without a name goes to the page that asks for one', async () => {
    person({ name: '' })
    const b = new Browser()
    expect(await b.viaGoogle('/path')).toBe('/login?from=%2Fpath')
    expect((await b.who())!.name).toBe('')
  })
  test('reaches the account that has the same email, and keeps it when the Google email changes', async () => {
    const email = await new Browser().signIn()
    person({ email: email.toUpperCase() })
    const b = new Browser()
    await b.viaGoogle()
    expect(await b.who()).toMatchObject({ email, name: 'Sam' })
    google.person.email = newEmail()
    const again = new Browser()
    await again.viaGoogle()
    expect(await again.who()).toMatchObject({ email })
  })
  test('keeps the demo’s progress at sign-up', async () => {
    person()
    const b = new Browser()
    await b.call('POST', '/api/auth/demo')
    const { learner_id } = await one('select learner_id from sessions where id = $1', b.sid)
    await b.viaGoogle()
    expect((await one('select learner_id from sessions where id = $1', b.sid)).learner_id).toBe(learner_id)
  })
  test('works for one new person on two devices at the same moment', async () => {
    const { email } = person()
    const [a, b] = [new Browser(), new Browser()]
    expect(await Promise.all([a.viaGoogle(), b.viaGoogle()])).toEqual(['/', '/'])
    expect([(await a.who())?.email, (await b.who())?.email]).toEqual([email, email])
  })
  test('of the old address is cut off when the email changes, and joins again under the new one', async () => {
    const old = person()
    const b = new Browser()
    await b.viaGoogle()
    const next = newEmail()
    await b.call('POST', '/api/account/email', { email: next })
    expect((await b.call('POST', '/api/account/email/verify', { code: lastCode(next) })).status).toBe(200)
    google.person = old
    const stranger = new Browser()
    await stranger.viaGoogle()
    expect((await stranger.who())?.email).toBe(old.email)
    person({ email: next })
    const again = new Browser()
    await again.viaGoogle()
    expect((await again.who())?.email).toBe(next)
  })
  test('sends people back to the login page when something of ours fails', async () => {
    person()
    await sql.query('alter table users rename to users_away')
    try {
      expect(await new Browser().viaGoogle('/path')).toBe('/login?error=google-failed&from=%2Fpath')
    } finally {
      await sql.query('alter table users_away rename to users')
    }
  })
  describe('for an address that Google does not run', () => {
    // a company that left Google, or another email service: Google knows who had the address once, not who has it now
    test('needs a code once, and then joins the account', async () => {
      const email = await new Browser().signIn()
      person({ email, hd: undefined })
      const b = new Browser()
      expect(await b.viaGoogle('/path')).toBe('/login?from=%2Fpath')
      expect(await b.call('GET', '/api/auth')).toMatchObject({ user: null, googleEmail: email })
      expect(await one('select google_id from users where email = $1', email)).toEqual({ google_id: null })
      await later(email, 2)
      await b.ask(email)
      expect(await b.type(email, lastCode(email), '/path')).toEqual({ status: 200, next: 'done', to: '/path' })
      expect(b.jar.has('nkl_join')).toBe(false)
      const next = new Browser()
      expect(await next.viaGoogle()).toBe('/')
      expect((await next.who())!.email).toBe(email)
    })
    test('makes no new account before the code, so nobody can wait there for its next owner', async () => {
      const { email } = person({ hd: undefined })
      const b = new Browser()
      expect(await b.viaGoogle()).toBe('/login')
      expect(await b.who()).toBeNull()
      expect(await one('select count(*)::int n from users where email = $1', email)).toEqual({ n: 0 })
      await b.signIn(email)
      expect(await b.call('GET', '/api/account')).toMatchObject({ email, google: true })
    })
    test('joins nothing when the code was for another address', async () => {
      const { email } = person({ hd: undefined })
      const b = new Browser()
      await b.viaGoogle()
      await b.signIn()
      expect(await b.call('GET', '/api/account')).toMatchObject({ google: false })
      expect(b.jar.has('nkl_join')).toBe(false)
      expect(await one('select count(*)::int n from users where email = $1', email)).toEqual({ n: 0 })
    })
    test('does not replace a Google account that is joined already', async () => {
      const { email } = person()
      await new Browser().viaGoogle()
      person({ email, hd: undefined })
      expect(await new Browser().viaGoogle()).toBe('/login?error=google-other')
    })
    test.each([
      ['sam@gmail.com', undefined, true],
      ['sam@corp.test', 'corp.test', true],
      ['sam@corp.test', 'CORP.test', true],
      ['sam@corp.test', 'other.test', false],
      ['sam@evilcorp.test', 'corp.test', false],
      ['sam@corp.test', '', false],
      ['sam@gmail.com.evil.test', undefined, false],
    ])('is that for %s, when Google names the company %s: enough is %s', async (address, hd, enough) => {
      const email = `${randomBytes(4).toString('hex')}${address}`
      person({ email, hd })
      const b = new Browser()
      await b.viaGoogle()
      expect(!!(await b.who())).toBe(enough)
    })
  })
  test('is refused when Google has not confirmed the email', async () => {
    for (const email_verified of [false, 'true', undefined]) {
      person({ email_verified })
      const b = new Browser()
      expect(await b.viaGoogle()).toBe('/login?error=google-unconfirmed')
      expect(await b.who()).toBeNull()
    }
  })
  test('is refused when the account is joined to another Google account, or suspended', async () => {
    const { email } = person()
    await new Browser().viaGoogle()
    person({ email })
    expect(await new Browser().viaGoogle()).toBe('/login?error=google-other')
    person()
    await new Browser().viaGoogle()
    await sql.query(`update users set status = 'suspended' where email = $1`, [google.person.email])
    expect(await new Browser().viaGoogle()).toBe('/login?error=suspended')
  })
  test('says so plainly when the person cancels', async () => {
    const cancel = (u: URL) => (u.searchParams.delete('code'), u.searchParams.set('error', 'access_denied'))
    expect(await new Browser().viaGoogle('/path', cancel)).toBe('/login?error=google-cancelled&from=%2Fpath')
  })
  test('sends people back to the login page, not to an error, after too many tries', async () => {
    const b = new Browser()
    const go = async () => (await b.raw('GET', '/api/auth/google', undefined, { 'x-forwarded-for': '203.0.113.50' })).headers.get('location')
    for (let i = 0; i < 60; i++) await go()
    expect(await go()).toBe(`${SITE}/login?error=too-many`)
  })
  test('is refused for an answer that is not to our question', async () => {
    person()
    expect(await new Browser().viaGoogle('', (u) => u.searchParams.set('state', 'other'))).toBe('/login?error=google-failed')
    expect(await new Browser().viaGoogle('', (u) => u.searchParams.set('code', 'made-up'))).toBe('/login?error=google-failed')
    // somebody else's way back, opened in this browser
    const res = await new Browser().raw('GET', '/api/auth/google/callback?code=x&state=y')
    expect(res.headers.get('location')).toBe(`${SITE}/login?error=google-failed`)
  })
  test.each([
    ['another nonce', { nonce: 'x' }],
    ['another app’s number', { aud: 'someone-else' }],
    ['another issuer', { iss: 'https://evil.example' }],
    ['a time that is past', { exp: 1_000 }],
    ['another key', { key: 'stranger' as const }],
  ])('is refused for an ID token with %s', async (_what, bend) => {
    person()
    google.bend = bend
    const b = new Browser()
    expect(await b.viaGoogle()).toBe('/login?error=google-failed')
    expect(await b.who()).toBeNull()
  })
})

describe('my account', () => {
  test('shows and changes the name and the email choices', async () => {
    const b = new Browser()
    const email = await b.signIn()
    expect(await b.call('GET', '/api/account')).toEqual({ status: 200, name: 'Sam', email, google: false, roles: [], emailPrefs: {} })
    expect((await b.call('PATCH', '/api/account', { name: 'Zoë O’Neil', emailPrefs: { reminders: false } })).status).toBe(200)
    expect(await b.call('GET', '/api/account')).toMatchObject({ name: 'Zoë O’Neil', emailPrefs: { reminders: false } })
    expect(await b.call('PATCH', '/api/account', { name: '!' })).toEqual({ status: 400, error: 'Enter your name.' })
    // what is not on the list is not changed, whatever the browser sends
    await b.call('PATCH', '/api/account', { status: 'suspended', email: 'x@example.test' })
    expect(await b.call('GET', '/api/account')).toMatchObject({ email })
  })
  test('changes the email after a code at the new address, and tells the old one', async () => {
    const b = new Browser()
    const [old, next] = [await b.signIn(), newEmail()]
    expect(await b.call('POST', '/api/account/email', { email: old })).toMatchObject({ status: 400 })
    expect((await b.call('POST', '/api/account/email', { email: next })).status).toBe(200)
    expect((await b.call('POST', '/api/account/email/verify', { code: notThis(lastCode(next)) })).status).toBe(400)
    // a code to change an address does not sign anyone in
    expect((await b.copy().type(next, lastCode(next))).status).toBe(400)
    expect((await b.call('POST', '/api/account/email/verify', { code: lastCode(next) })).status).toBe(200)
    expect(await b.who()).toMatchObject({ email: next })
    expect(resend.sent.at(-1)).toMatchObject({ to: old, subject: 'Your email address was changed', text: expect.not.stringContaining(next) })
  })
  test('signs out every other device when the email changes, and drops other changes that wait', async () => {
    const [b, thief] = [new Browser(), new Browser()]
    const email = await b.signIn()
    await thief.signIn(email)
    const [next, theirs] = [newEmail(), newEmail()]
    await thief.call('POST', '/api/account/email', { email: theirs })
    await b.call('POST', '/api/account/email', { email: next })
    const copy = b.copy()
    expect((await b.call('POST', '/api/account/email/verify', { code: lastCode(next) })).status).toBe(200)
    expect([(await thief.call('GET', '/api/account')).status, (await b.call('GET', '/api/account')).status]).toEqual([401, 200])
    expect(await one('select cancelled_at is not null as gone from login_codes where email = $1', theirs)).toEqual({ gone: true })
    expect(await copy.who()).toMatchObject({ email: next })
    expect((await b.call('GET', '/api/account/sessions')).sessions).toHaveLength(1)
  })
  test('does not take an address that has an account, and says so only to its owner', async () => {
    const taken = await new Browser().signIn()
    await later(taken, 2)
    const b = new Browser()
    const mine = await b.signIn()
    expect(await b.call('POST', '/api/account/email', { email: taken })).toEqual({ status: 200, ok: true })
    expect((await b.call('POST', '/api/account/email/verify', { code: lastCode(taken) })).status).toBe(409)
    expect(await b.who()).toMatchObject({ email: mine })
  })
  test('lists devices and signs one out from another', async () => {
    const [laptop, phone] = [new Browser(), new Browser()]
    phone.agent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 Version/19.0 Mobile Safari/604.1'
    const email = await laptop.signIn()
    await phone.signIn(email)
    const { sessions } = await laptop.call('GET', '/api/account/sessions')
    expect(sessions!.map((s) => [s.device, s.current]).sort()).toEqual([['Chrome on Windows', true], ['Safari on iPhone', false]])
    expect((await laptop.call('DELETE', `/api/account/sessions/${phone.sid}`)).status).toBe(200)
    expect(await phone.who()).toBeNull()
    expect((await laptop.call('DELETE', `/api/account/sessions/${phone.sid}`)).status).toBe(404)
    expect(await laptop.who()).not.toBeNull()
  })
  test('cannot sign out somebody else’s device', async () => {
    const [me, other] = [new Browser(), new Browser()]
    await me.signIn()
    await other.signIn()
    expect((await me.call('DELETE', `/api/account/sessions/${other.sid}`)).status).toBe(404)
    expect((await me.call('DELETE', '/api/account/sessions/nonsense')).status).toBe(404)
    expect(await other.who()).not.toBeNull()
  })
  test('signs out everywhere at once', async () => {
    const [a, b] = [new Browser(), new Browser()]
    const email = await a.signIn()
    await b.signIn(email)
    expect((await a.call('POST', '/api/auth/sign-out-everywhere')).status).toBe(200)
    expect([a.jar.has('nkl_session'), await b.who()]).toEqual([false, null])
  })
})

describe('the backend', () => {
  test('answers a body that is broken or too large with a plain sentence', async () => {
    const send = async (body: string) => {
      const res = await new Browser().raw('POST', '/api/auth/code', body)
      return [res.status, await res.json()]
    }
    expect(await send('{"email":')).toEqual([400, { error: 'Malformed JSON.' }])
    expect(await send(JSON.stringify({ email: 'x'.repeat(20_000) }))).toEqual([413, { error: 'Request too large.' }])
  })
  test('lets nothing on the way keep an answer', async () => {
    expect((await new Browser().raw('GET', '/api/auth')).headers.get('cache-control')).toBe('no-store')
  })
  test('refuses to start in production with settings that are not safe', async () => {
    const { readSettings } = (await import('../dist/core/settings.js' as string)) as typeof import('../src/core/settings.ts')
    const good = { ...db.env, NODE_ENV: 'production', JWT_SECRET, CODE_SECRET: JWT_SECRET, PUBLIC_URL: 'https://learn.example.com', MAIL_MODE: 'resend', RESEND_API_KEY: 'k', MAIL_FROM: 'a@b.cd' }
    expect(readSettings(good).production).toBe(true)
    for (const [change, says] of [[{ MAIL_MODE: 'terminal' }, 'never printed'], [{ JWT_SECRET: '' }, 'JWT_SECRET must be set'], [{ JWT_SECRET: 'short' }, '32 characters'], [{ PUBLIC_URL: 'http://learn.example.com' }, 'https'], [{ DATABASE_AUTH_URL: '' }, 'DATABASE_AUTH_URL'], [{ GOOGLE_CLIENT_ID: 'x' }, 'go together'], [{ RESEND_TEST_URL: 'http://localhost' }, 'tests only']] as const) expect(() => readSettings({ ...good, ...change }), says).toThrow(says)
    // it says which setting, never what is in it
    expect(() => readSettings({ ...good, JWT_SECRET: 'hunter2' })).not.toThrow('hunter2')
    expect(readSettings({}).missing).toHaveLength(4)
  })
  test('has written no code, cookie or email address in its log', () => {
    expect(logged).toContain('/api/auth/code/verify')
    expect(secrets.size).toBeGreaterThan(100)
    // request numbers and times are full of digits, so a code is looked for as a word of its own
    const found = [...secrets].filter((s) => (s.length === 6 ? new RegExp(`(?<![\\w-])${s}(?![\\w-])`).test(logged) : logged.includes(s)))
    expect(found).toEqual([])
    expect(logged).not.toContain('@example.test')
  })
})
