import { Controller, Delete, ForbiddenException, Get, HttpCode, Post, Req, Res, Body as RequestBody } from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import { and, eq, isNull, sql } from 'drizzle-orm'
import type { Request, Response } from 'express'
import { z } from 'zod'
import { sessions as sessionsTable, users } from '@knowlab/db/schema'
import { landing } from '@knowlab/shared/landing'
import { Body, code, email, from, name } from '../core/body.ts'
import { CODE_COOKIE, clearCookie } from '../core/cookies.ts'
import { Databases } from '../core/databases.ts'
import { Limits } from '../core/limits.ts'
import { Account, type AccountSession, Anyone } from '../core/session.guard.ts'
import { Sessions } from '../core/sessions.ts'
import { Codes } from './codes.ts'
import { personByEmail, shownRole, startDemo, startSession } from './people.ts'

const SUSPENDED = 'This account is suspended. Write to the people who run your platform.'

const CodeRequest = z.object({ email })
const CodeCheck = z.object({ email, code, from })
const NewName = z.object({ name, from })

@Controller('api/auth')
export class AuthController {
  private readonly databases: Databases
  private readonly sessions: Sessions
  private readonly limits: Limits
  private readonly codes: Codes
  constructor(databases: Databases, sessions: Sessions, limits: Limits, codes: Codes) {
    this.databases = databases
    this.sessions = sessions
    this.limits = limits
    this.codes = codes
  }

  @Get()
  @Anyone()
  @ApiOperation({ operationId: 'getSession' })
  async who(@Req() req: Request) {
    const s = await this.sessions.current(req)
    const p = s?.person
    // learnerId: the web app keeps lessons and progress until feature 005, and needs to know whose they are
    // the shared admin code is gone; the field stays until the old backend does
    return { user: p ? { name: p.name, email: p.email, role: shownRole(s.kind, p.roles) } : null, demo: s?.kind === 'demo', devAdminCode: null, learnerId: s?.learnerId ?? null }
  }

  /** Ends the session itself, not only this browser's cookie: a copy stops working too. */
  @Delete()
  @Anyone()
  @ApiOperation({ operationId: 'signOut' })
  async signOut(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const s = await this.sessions.current(req)
    if (s) await this.sessions.run(s, (tx) => tx.update(sessionsTable).set({ revokedAt: sql`now()` }).where(eq(sessionsTable.id, s.id)))
    this.sessions.forget(res)
    return { ok: true }
  }

  @Post('sign-out-everywhere')
  @HttpCode(200)
  @ApiOperation({ operationId: 'signOutEverywhere' })
  async signOutEverywhere(@Account() me: AccountSession, @Res({ passthrough: true }) res: Response) {
    await this.sessions.run(me, (tx) => tx.update(sessionsTable).set({ revokedAt: sql`now()` }).where(and(eq(sessionsTable.userId, me.person.id), isNull(sessionsTable.revokedAt))))
    this.sessions.forget(res)
    return { ok: true }
  }

  @Post('code')
  @Anyone()
  @HttpCode(200)
  @ApiOperation({ operationId: 'requestSignInCode' })
  async sendCode(@Req() req: Request, @Res({ passthrough: true }) res: Response, @RequestBody(new Body(CodeRequest)) body: z.infer<typeof CodeRequest>) {
    await this.codes.request(req, res, body.email, 'sign_in')
    return { ok: true }
  }

  @Post('code/verify')
  @Anyone()
  @HttpCode(200)
  @ApiOperation({ operationId: 'verifySignInCode' })
  async checkCode(@Req() req: Request, @Res({ passthrough: true }) res: Response, @RequestBody(new Body(CodeCheck)) body: z.infer<typeof CodeCheck>) {
    const before = await this.sessions.current(req)
    const done = await this.codes.check(req, 'sign_in', body, body.code, async (tx, confirmed) => {
      const { user, isNew } = await personByEmail(tx, confirmed)
      if (user.status !== 'active') return null
      return { user, session: await startSession(tx, user, isNew, before, req.get('user-agent')) }
    })
    // only now: they have shown that the address is theirs, so this tells a stranger nothing
    if (!done) throw new ForbiddenException(SUSPENDED)
    await this.sessions.give(res, done.session)
    await this.codes.remember(res, body.email, done.session.id)
    clearCookie(res, CODE_COOKIE)
    return done.user.name ? { next: 'done', to: landing(body.from, done.session.role) } : { next: 'name' }
  }

  @Post('name')
  @HttpCode(200)
  @ApiOperation({ operationId: 'setNewAccountName' })
  async setName(@Account() me: AccountSession, @RequestBody(new Body(NewName)) body: z.infer<typeof NewName>) {
    await this.sessions.run(me, (tx) => tx.update(users).set({ name: body.name }).where(eq(users.id, me.person.id)))
    return { next: 'done', to: landing(body.from, shownRole(me.kind, me.person.roles)) }
  }

  @Post('demo')
  @Anyone()
  @HttpCode(200)
  @ApiOperation({ operationId: 'startDemo' })
  async demo(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.limits.count('demo', req.ip, 20, 60)
    // someone who is already in keeps what they have: a second demo would lose the first one
    if (await this.sessions.current(req)) return { ok: true }
    await this.sessions.give(res, await this.databases.auth.transaction((tx) => startDemo(tx, req.get('user-agent'))))
    return { ok: true }
  }
}
