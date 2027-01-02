import { BadRequestException, Body as RequestBody, ConflictException, Controller, Delete, Get, HttpCode, NotFoundException, Param, Patch, Post, Req, Res } from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import { and, desc, eq, gt, isNull, ne, sql } from 'drizzle-orm'
import type { Request, Response } from 'express'
import { z } from 'zod'
import { learnerProfiles, loginCodes, sessions as sessionsTable, users } from '@knowlab/db/schema'
import { Codes } from '../auth/codes.ts'
import { Body, code, email, name } from '../core/body.ts'
import { CODE_COOKIE, clearCookie } from '../core/cookies.ts'
import { Account, type AccountSession } from '../core/session.guard.ts'
import { Sessions } from '../core/sessions.ts'
import { Mailer } from '../mail/mailer.ts'
import { emailChangedMessage } from '../mail/messages.ts'

const Changes = z.object({
  name: name.optional(),
  // the kinds of email are named in feature 008
  emailPrefs: z.record(z.string().regex(/^[a-z-]{1,40}$/), z.boolean(), 'Choose which emails you want.').refine((r) => Object.keys(r).length <= 20, 'Choose which emails you want.').optional(),
})
const NewEmail = z.object({ email })
const CodeCheck = z.object({ code })

const TAKEN = 'Another account uses that email address.'

@Controller('api/account')
export class AccountController {
  private readonly sessions: Sessions
  private readonly codes: Codes
  private readonly mailer: Mailer
  constructor(sessions: Sessions, codes: Codes, mailer: Mailer) {
    this.sessions = sessions
    this.codes = codes
    this.mailer = mailer
  }

  @Get()
  @ApiOperation({ operationId: 'getAccount' })
  async show(@Account() me: AccountSession) {
    const [row] = await this.sessions.run(me, (tx) => tx.select({ emailPrefs: users.emailPrefs }).from(users).where(eq(users.id, me.person.id)))
    const { name, email, roles } = me.person
    return { name, email, roles, emailPrefs: row.emailPrefs }
  }

  @Patch()
  @ApiOperation({ operationId: 'updateAccount' })
  async change(@Account() me: AccountSession, @RequestBody(new Body(Changes)) body: z.infer<typeof Changes>) {
    if (Object.keys(body).length)
      await this.sessions.run(me, async (tx) => {
        await tx.update(users).set(body).where(eq(users.id, me.person.id))
        // the lessons greet them by the name in their answers
        if (body.name && me.learnerId) await tx.update(learnerProfiles).set({ displayName: body.name }).where(eq(learnerProfiles.learnerId, me.learnerId))
      })
    return { ok: true }
  }

  @Post('email')
  @HttpCode(200)
  @ApiOperation({ operationId: 'requestEmailChange' })
  async askNewEmail(@Account() me: AccountSession, @Req() req: Request, @Res({ passthrough: true }) res: Response, @RequestBody(new Body(NewEmail)) body: z.infer<typeof NewEmail>) {
    if (body.email === me.person.email) throw new BadRequestException('That is already your email address.')
    // an address that has an account gets the same answer here: only its owner, with the code, may learn that
    await this.codes.request(req, res, body.email, 'change_email', me.person.id)
    return { ok: true }
  }

  @Post('email/verify')
  @HttpCode(200)
  @ApiOperation({ operationId: 'confirmEmailChange' })
  async confirmNewEmail(@Account() me: AccountSession, @Req() req: Request, @Res({ passthrough: true }) res: Response, @RequestBody(new Body(CodeCheck)) body: z.infer<typeof CodeCheck>) {
    const done = await this.codes
      .check(req, 'change_email', { userId: me.person.id }, body.code, async (tx, confirmed) => {
        if ((await tx.select({ id: users.id }).from(users).where(eq(users.email, confirmed))).length) return null
        const [before] = await tx.select({ email: users.email }).from(users).where(eq(users.id, me.person.id)).for('update')
        await tx.update(users).set({ email: confirmed }).where(eq(users.id, me.person.id))
        // people change their email when somebody else may be in: only the browser that typed the code stays signed in
        await tx.update(sessionsTable).set({ revokedAt: sql`now()` }).where(and(eq(sessionsTable.userId, me.person.id), ne(sessionsTable.id, me.id), isNull(sessionsTable.revokedAt)))
        await tx.update(loginCodes).set({ cancelledAt: sql`now()` }).where(and(eq(loginCodes.userId, me.person.id), isNull(loginCodes.usedAt), isNull(loginCodes.cancelledAt)))
        return { old: before.email, confirmed }
      })
      // taken in the same instant: the unique email in the database decides
      .catch((e: { code?: string; cause?: { code?: string } }) => {
        if ((e.cause?.code ?? e.code) === '23505') return null
        throw e
      })
    if (!done) throw new ConflictException(TAKEN)
    clearCookie(res, CODE_COOKIE)
    await this.codes.remember(res, done.confirmed, me.id)
    // the change stands even if this message cannot be sent; the mailer records that
    if (done.old) await this.mailer.send(crypto.randomUUID(), done.old, 'email-changed', emailChangedMessage(), me.person.id)
    return { ok: true }
  }

  @Get('sessions')
  @ApiOperation({ operationId: 'listSessions' })
  async devices(@Account() me: AccountSession) {
    const t = sessionsTable
    const rows = await this.sessions.run(me, (tx) =>
      tx
        .select({ id: t.id, device: t.device, createdAt: t.createdAt, lastSeenAt: t.lastSeenAt })
        .from(t)
        .where(and(eq(t.userId, me.person.id), isNull(t.revokedAt), gt(t.expiresAt, sql`now()`)))
        .orderBy(desc(t.lastSeenAt)),
    )
    return { sessions: rows.map((r) => ({ ...r, current: r.id === me.id })) }
  }

  @Delete('sessions/:sessionId')
  @ApiOperation({ operationId: 'endSession' })
  async endDevice(@Account() me: AccountSession, @Param('sessionId') id: string, @Res({ passthrough: true }) res: Response) {
    const missing = new NotFoundException('That device is not signed in any more.')
    if (!z.uuid().safeParse(id).success) throw missing
    // the database lets this touch only the person's own sessions; the condition says so as well
    const done = await this.sessions.run(me, (tx) => tx.update(sessionsTable).set({ revokedAt: sql`now()` }).where(and(eq(sessionsTable.id, id), eq(sessionsTable.userId, me.person.id), isNull(sessionsTable.revokedAt))))
    if (!done.rowCount) throw missing
    if (id === me.id) this.sessions.forget(res)
    return { ok: true }
  }
}
