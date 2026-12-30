import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { BadRequestException, Inject, Injectable, ServiceUnavailableException } from '@nestjs/common'
import { and, desc, eq, gt, isNull, sql } from 'drizzle-orm'
import type { Request, Response } from 'express'
import type { Tx } from '@knowlab/db/client'
import { loginCodes, requestLimits } from '@knowlab/db/schema'
import { CODE_COOKIE, readCookie, setCookie } from '../core/cookies.ts'
import { Databases } from '../core/databases.ts'
import { Limits, tooMany } from '../core/limits.ts'
import { SETTINGS, type Settings } from '../core/settings.ts'
import { Mailer } from '../mail/mailer.ts'
import { codeMessage } from '../mail/messages.ts'

type Purpose = 'sign_in' | 'change_email'

/** One sentence for every way a code can be wrong, so it helps nobody who is guessing. */
const WRONG = 'That code does not work. Check the digits, or ask for a new code.'
const PAUSED = 'Too many wrong codes for this email. Wait an hour and try again'

/** Emailed one-time codes. The rules are FR-001 to FR-004 in specs/001-platform-baseline/spec.md. */
@Injectable()
export class Codes {
  private readonly settings: Settings
  private readonly databases: Databases
  private readonly limits: Limits
  private readonly mailer: Mailer
  constructor(@Inject(SETTINGS) settings: Settings, databases: Databases, limits: Limits, mailer: Mailer) {
    this.settings = settings
    this.databases = databases
    this.limits = limits
    this.mailer = mailer
  }

  /** Points to Google only where that helps: when it is switched on, and the person is signing in. */
  private orGoogle(sentence: string, purpose: Purpose) {
    return `${sentence}${purpose === 'sign_in' && this.settings.GOOGLE_CLIENT_ID ? ', or use Google' : ''}.`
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

    const expiresAt = await this.databases.auth.transaction(async (tx) => {
      // requests for one email take turns, so two at once cannot both slip under a limit
      await this.lock(tx, email)
      if (await this.paused(tx, email)) throw tooMany(this.orGoogle(PAUSED, purpose))
      const [sent] = (
        await tx.execute<{ minute: number; hour: number }>(sql`
          select count(*) filter (where created_at > now() - interval '1 minute')::int as minute, count(*)::int as hour
          from login_codes where email = ${email} and created_at > now() - interval '1 hour'`)
      ).rows
      if (sent.hour >= 5) throw tooMany(this.orGoogle('That is a lot of codes for one email. Wait an hour and try again', purpose))
      if (sent.minute >= 1) throw tooMany('We sent a code less than a minute ago. Check your email, or wait a minute for a new one.')
      // a new code replaces the one before
      await tx.update(loginCodes).set({ cancelledAt: sql`now()` }).where(and(eq(loginCodes.email, email), eq(loginCodes.purpose, purpose), isNull(loginCodes.usedAt), isNull(loginCodes.cancelledAt)))
      const [row] = await tx
        .insert(loginCodes)
        .values({ id, email, purpose, userId, codeHash: this.scramble('code', id, code), browserHash: this.scramble('browser', browser), expiresAt: sql`now() + interval '10 minutes'` })
        .returning({ expiresAt: loginCodes.expiresAt })
      return row.expiresAt
    })

    if (!(await this.mailer.send(id, email, purpose === 'sign_in' ? 'code' : 'change-email-code', codeMessage(purpose, code), userId))) {
      // it may still arrive late, and must not work then
      await this.databases.auth.update(loginCodes).set({ cancelledAt: sql`now()` }).where(eq(loginCodes.id, id))
      throw new ServiceUnavailableException(this.orGoogle('We could not send the email just now. Wait a minute and try again', purpose))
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
      const [row] = await tx
        .select()
        .from(loginCodes)
        .where(
          and(
            eq(loginCodes.browserHash, this.scramble('browser', browser)),
            eq(loginCodes.purpose, purpose),
            'email' in whose ? eq(loginCodes.email, whose.email) : eq(loginCodes.userId, whose.userId),
            isNull(loginCodes.usedAt),
            isNull(loginCodes.cancelledAt),
            gt(loginCodes.expiresAt, sql`now()`),
          ),
        )
        .orderBy(desc(loginCodes.createdAt))
        .limit(1)
        // two tries at the same moment take turns: only one can use the code
        .for('update')
      if (!row) return { refused: WRONG }
      if (!timingSafeEqual(Buffer.from(this.scramble('code', row.id, code)), Buffer.from(row.codeHash))) {
        const tries = row.wrongTries + 1
        await tx.update(loginCodes).set({ wrongTries: tries, ...(tries >= 5 ? { cancelledAt: sql`now()` } : {}) }).where(eq(loginCodes.id, row.id))
        return { refused: WRONG, tired: await this.countWrong(tx, row.email) }
      }
      await tx.update(loginCodes).set({ usedAt: sql`now()` }).where(eq(loginCodes.id, row.id))
      return { done: await then(tx, row.email) }
    })
    // refused outside the transaction: a refusal inside it would also undo the count of wrong tries
    if ('done' in outcome) return outcome.done as T
    if (outcome.tired) throw tooMany(this.orGoogle(PAUSED, purpose))
    throw new BadRequestException(outcome.refused)
  }

  private lock(tx: Tx, email: string) {
    return tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`code|${email}`}, 0))`)
  }

  private pauseKey(email: string) {
    return `code-pause:email:${this.scramble('email', email).slice(0, 32)}`
  }

  private async paused(tx: Tx, email: string) {
    return !!(await tx.select({ key: requestLimits.key }).from(requestLimits).where(and(eq(requestLimits.key, this.pauseKey(email)), gt(requestLimits.windowStart, sql`now() - interval '1 hour'`))).limit(1)).length
  }

  /** Ten wrong codes for one email in an hour: cancel what is open and send nothing for an hour. */
  private async countWrong(tx: Tx, email: string) {
    const [{ wrong }] = (await tx.execute<{ wrong: number }>(sql`select coalesce(sum(wrong_tries), 0)::int as wrong from login_codes where email = ${email} and created_at > now() - interval '1 hour'`)).rows
    if (wrong < 10) return false
    await tx.insert(requestLimits).values({ key: this.pauseKey(email), windowStart: sql`now()`, count: wrong }).onConflictDoNothing()
    await tx.update(loginCodes).set({ cancelledAt: sql`now()` }).where(and(eq(loginCodes.email, email), isNull(loginCodes.usedAt), isNull(loginCodes.cancelledAt)))
    return true
  }
}
