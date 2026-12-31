import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { BadRequestException, Inject, Injectable, ServiceUnavailableException } from '@nestjs/common'
import { and, desc, eq, gt, inArray, isNull, sql } from 'drizzle-orm'
import type { Request, Response } from 'express'
import type { Tx } from '@knowlab/db/client'
import { loginCodes, requestLimits, sessions, users } from '@knowlab/db/schema'
import { CODE_COOKIE, DEVICE_COOKIE, readCookie, setCookie } from '../core/cookies.ts'
import { Databases } from '../core/databases.ts'
import { Limits, network, tooMany } from '../core/limits.ts'
import { SETTINGS, type Settings } from '../core/settings.ts'
import { Tokens } from '../core/tokens.ts'
import { Mailer } from '../mail/mailer.ts'
import { codeMessage } from '../mail/messages.ts'

type Purpose = 'sign_in' | 'change_email'

/** One sentence for every way a code can be wrong, so it helps nobody who is guessing. */
const WRONG = 'That code does not work. Check the digits, or ask for a new code.'
const PAUSED = 'Too many wrong codes for this email.'
const MANY = 'That is a lot of codes for one email.'

/* How much is allowed for one email in an hour. A stranger who knows an email must not be able to use up its owner's tries,
   and nobody may have enough tries to guess a code. So the browser that signed in with this email last counts by itself: only
   somebody who can read the inbox can become that one. Browsers that signed in earlier count each, and together they have a
   ceiling, because somebody who had the inbox before may have collected many. All others count for each network, and together
   they have a ceiling of their own. */
const OWN = { mail: 5, wrong: 10 }
const TOGETHER = { mail: 15, wrong: 30 }
type Counted = keyof typeof OWN
interface Counter {
  who: string
  max: typeof OWN
}

/** Emailed one-time codes. The rules are FR-001 to FR-004 in specs/001-platform-baseline/spec.md. */
@Injectable()
export class Codes {
  private readonly settings: Settings
  private readonly databases: Databases
  private readonly limits: Limits
  private readonly mailer: Mailer
  private readonly tokens: Tokens
  constructor(@Inject(SETTINGS) settings: Settings, databases: Databases, limits: Limits, mailer: Mailer, tokens: Tokens) {
    this.settings = settings
    this.databases = databases
    this.limits = limits
    this.mailer = mailer
    this.tokens = tokens
  }

  /** What somebody who is held up can still do. The same words for every email, so they do not show who has an account. */
  private held(sentence: string, purpose: Purpose) {
    if (purpose === 'change_email') return `${sentence} Wait an hour and try again.`
    return `${sentence} Wait an hour, or use the browser you signed in with last.`
  }

  private scramble(...parts: string[]) {
    return createHmac('sha256', this.settings.CODE_SECRET).update(parts.join('|')).digest('base64url')
  }

  /** Emails a new code. Nothing here looks at whether the email has an account, so the answer cannot show it. */
  async request(req: Request, res: Response, email: string, purpose: Purpose, userId: string | null = null) {
    await this.limits.count('code-send', req.ip, 20, 60)
    const id = crypto.randomUUID()
    const code = String(randomInt(1_000_000)).padStart(6, '0')
    const browser = randomBytes(32).toString('base64url')
    const old = readCookie(req, CODE_COOKIE)

    const expiresAt = await this.databases.auth.transaction(async (tx) => {
      // requests for one email take turns, so two at once cannot both slip under a limit
      await this.lock(tx, email)
      const counters = await this.counters(tx, req, email)
      if (await this.over(tx, 'wrong', counters)) throw tooMany(this.held(PAUSED, purpose))
      if (await this.over(tx, 'mail', counters)) throw tooMany(this.held(MANY, purpose))
      if (await this.over(tx, 'mail', [{ ...counters[0], max: { ...OWN, mail: 1 } }], 1)) throw tooMany('We sent a code less than a minute ago. Check your email, or wait a minute for a new one.')
      await this.count(tx, 'mail', counters)
      // a new code replaces the one before in this browser, never somebody else's: they may be typing it
      if (old) await tx.update(loginCodes).set({ cancelledAt: sql`now()` }).where(and(eq(loginCodes.browserHash, this.scramble('browser', old)), isNull(loginCodes.usedAt), isNull(loginCodes.cancelledAt)))
      const [row] = await tx
        .insert(loginCodes)
        .values({ id, email, purpose, userId, codeHash: this.scramble('code', id, code), browserHash: this.scramble('browser', browser), expiresAt: sql`now() + interval '10 minutes'` })
        .returning({ expiresAt: loginCodes.expiresAt })
      return row.expiresAt
    })

    if (!(await this.mailer.send(id, email, purpose === 'sign_in' ? 'code' : 'change-email-code', codeMessage(purpose, code), userId))) {
      // it may still arrive late, and must not work then
      await this.databases.auth.update(loginCodes).set({ cancelledAt: sql`now()` }).where(eq(loginCodes.id, id))
      throw new ServiceUnavailableException('We could not send the email just now. Wait a minute and try again.')
    }
    setCookie(res, CODE_COOKIE, browser, expiresAt)
  }

  /**
   * Checks a code and, when it is right, runs `then` in the same transaction: the code is used up only if everything it was
   * for has worked too. A code is found by the browser it was sent for, and by the email or the person.
   */
  async check<T>(req: Request, purpose: Purpose, whose: { email: string } | { userId: string }, code: string, then: (tx: Tx, email: string) => Promise<T>): Promise<T> {
    await this.limits.count('code-check', req.ip, 60, 60)
    const browser = readCookie(req, CODE_COOKIE)
    if (!browser) throw new BadRequestException(WRONG)

    const outcome = await this.databases.auth.transaction(async (tx) => {
      const live = [isNull(loginCodes.usedAt), isNull(loginCodes.cancelledAt), gt(loginCodes.expiresAt, sql`now()`)]
      const [found] = await tx
        .select({ id: loginCodes.id, email: loginCodes.email })
        .from(loginCodes)
        .where(
          and(
            eq(loginCodes.browserHash, this.scramble('browser', browser)),
            eq(loginCodes.purpose, purpose),
            'email' in whose ? eq(loginCodes.email, whose.email) : eq(loginCodes.userId, whose.userId),
            ...live,
          ),
        )
        .orderBy(desc(loginCodes.createdAt))
        .limit(1)
      if (!found) return { refused: WRONG }
      // tries for one email take turns: only one can use the code, and every wrong one is counted before the next
      await this.lock(tx, found.email)
      const [row] = await tx.select().from(loginCodes).where(and(eq(loginCodes.id, found.id), ...live)).for('update')
      if (!row) return { refused: WRONG }
      const counters = await this.counters(tx, req, row.email)
      if (await this.over(tx, 'wrong', counters)) return { tired: true }
      if (!timingSafeEqual(Buffer.from(this.scramble('code', row.id, code)), Buffer.from(row.codeHash))) {
        const tries = row.wrongTries + 1
        await tx.update(loginCodes).set({ wrongTries: tries, ...(tries >= 5 ? { cancelledAt: sql`now()` } : {}) }).where(eq(loginCodes.id, row.id))
        await this.count(tx, 'wrong', counters)
        return { refused: WRONG, tired: await this.over(tx, 'wrong', counters) }
      }
      await tx.update(loginCodes).set({ usedAt: sql`now()` }).where(eq(loginCodes.id, row.id))
      return { done: await then(tx, row.email) }
    })
    // refused outside the transaction: a refusal inside it would also undo the count of wrong tries
    if ('done' in outcome) return outcome.done as T
    if (outcome.tired) throw tooMany(this.held(PAUSED, purpose))
    throw new BadRequestException(outcome.refused)
  }

  private lock(tx: Tx, email: string) {
    return tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`code|${email}`}, 0))`)
  }

  /** Remembers that this browser has signed in with this email, and in which session, so strangers cannot use up its tries. */
  async remember(res: Response, email: string, sessionId: string) {
    const expires = new Date(Date.now() + 180 * 86_400_000)
    setCookie(res, DEVICE_COOKIE, await this.tokens.sign('device', { for: this.scramble('email', email), id: sessionId }, expires), expires, '/api')
  }

  /** Where this try is counted; the first is the asker's own. Neither the email nor the network address can be read from it. */
  private async counters(tx: Tx, req: Request, email: string): Promise<Counter[]> {
    const whose = this.scramble('email', email)
    const device = await this.tokens.read('device', readCookie(req, DEVICE_COOKIE))
    if (device?.for === whose && typeof device.id === 'string') {
      const own = { who: `device:${this.scramble('device', device.id, email)}`, max: OWN }
      const [last] = await tx.select({ id: sessions.id }).from(sessions).innerJoin(users, eq(users.id, sessions.userId)).where(eq(users.email, email)).orderBy(desc(sessions.createdAt)).limit(1)
      return last?.id === device.id ? [own] : [own, { who: `known:${whose}`, max: TOGETHER }]
    }
    return [
      { who: `network:${this.scramble('network', network(req.ip), email)}`, max: OWN },
      { who: `email:${whose}`, max: TOGETHER },
    ]
  }

  private async count(tx: Tx, what: Counted, counters: Counter[]) {
    await tx
      .insert(requestLimits)
      .values(counters.map((c) => ({ key: `code-${what}:${c.who}`, windowStart: sql`now()`, count: 1 })))
      .onConflictDoUpdate({ target: [requestLimits.key, requestLimits.windowStart], set: { count: sql`${requestLimits.count} + 1` } })
  }

  /** Whether one of these counters is full, looking back over the last minutes. */
  private async over(tx: Tx, what: Counted, counters: Counter[], minutes = 60) {
    const keys = counters.map((c) => `code-${what}:${c.who}`)
    const rows = await tx
      .select({ key: requestLimits.key, n: sql<number>`sum(${requestLimits.count})::int` })
      .from(requestLimits)
      .where(and(inArray(requestLimits.key, keys), gt(requestLimits.windowStart, sql`now() - make_interval(mins => ${minutes})`)))
      .groupBy(requestLimits.key)
    return rows.some((r) => r.n >= counters[keys.indexOf(r.key)].max[what])
  }
}
