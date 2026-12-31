import { Controller, Delete, ForbiddenException, Get, HttpCode, HttpException, Inject, Logger, Post, Query, Req, Res, Body as RequestBody } from '@nestjs/common'
import { ApiOperation } from '@nestjs/swagger'
import { and, eq, isNull, sql } from 'drizzle-orm'
import type { Request, Response } from 'express'
import { z } from 'zod'
import { sessions as sessionsTable, users } from '@knowlab/db/schema'
import { landing } from '@knowlab/shared/landing'
import { Body, code, email, from, name } from '../core/body.ts'
import { CODE_COOKIE, clearCookie } from '../core/cookies.ts'
import { Databases } from '../core/databases.ts'
import { describeError } from '../core/error-filter.ts'
import { Limits } from '../core/limits.ts'
import { Account, type AccountSession, Anyone } from '../core/session.guard.ts'
import { Sessions } from '../core/sessions.ts'
import { SETTINGS, type Settings } from '../core/settings.ts'
import { Codes } from './codes.ts'
import { Google, type GooglePerson, type GoogleProblem } from './google.ts'
import { personByEmail, shownRole, startDemo, startSession } from './people.ts'

const SUSPENDED = 'This account is suspended. Write to the people who run your platform.'

const CodeRequest = z.object({ email })
const CodeCheck = z.object({ email, code, from })
const NewName = z.object({ name, from })

@Controller('api/auth')
export class AuthController {
  private readonly log = new Logger('google')
  private readonly settings: Settings
  private readonly databases: Databases
  private readonly sessions: Sessions
  private readonly limits: Limits
  private readonly codes: Codes
  private readonly google: Google
  constructor(@Inject(SETTINGS) settings: Settings, databases: Databases, sessions: Sessions, limits: Limits, codes: Codes, google: Google) {
    this.settings = settings
    this.databases = databases
    this.sessions = sessions
    this.limits = limits
    this.codes = codes
    this.google = google
  }

  @Get()
  @Anyone()
  @ApiOperation({ operationId: 'getSession' })
  async who(@Req() req: Request) {
    const s = await this.sessions.current(req)
    const p = s?.person
    const waiting = p ? null : await this.google.waiting(req)
    // the shared admin code is gone; the field stays until the old backend does
    return { user: p ? { name: p.name, email: p.email, role: shownRole(p.roles) } : null, demo: s?.kind === 'demo', devAdminCode: null, google: this.google.on, googleEmail: waiting?.email ?? null }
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
    const waiting = await this.google.waiting(req)
    const done = await this.codes.check(req, 'sign_in', body, body.code, async (tx, confirmed) => {
      const { user, isNew } = await personByEmail(tx, confirmed)
      if (user.status !== 'active') return null
      await this.google.join(tx, user, waiting)
      return { user, session: await startSession(tx, user, isNew, before, req.get('user-agent')) }
    })
    // only now: they have shown that the address is theirs, so this tells a stranger nothing
    if (!done) throw new ForbiddenException(SUSPENDED)
    await this.sessions.give(res, done.session)
    await this.codes.remember(res, body.email)
    clearCookie(res, CODE_COOKIE)
    if (waiting) this.google.stopWaiting(res)
    return done.user.name ? { next: 'done', to: landing(body.from, done.session.role) } : { next: 'name' }
  }

  @Post('name')
  @HttpCode(200)
  @ApiOperation({ operationId: 'setNewAccountName' })
  async setName(@Account() me: AccountSession, @RequestBody(new Body(NewName)) body: z.infer<typeof NewName>) {
    await this.sessions.run(me, (tx) => tx.update(users).set({ name: body.name }).where(eq(users.id, me.person.id)))
    return { next: 'done', to: landing(body.from, shownRole(me.person.roles)) }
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

  /** These two are pages the browser goes to, so every answer is another page, never an error in JSON. */
  private toLogin(res: Response, problem: GoogleProblem | null, from: string) {
    const q = new URLSearchParams({ ...(problem ? { error: problem } : {}), ...(from ? { from } : {}) }).toString()
    res.redirect(302, `${this.settings.PUBLIC_URL}/login${q && `?${q}`}`)
  }

  private failed(e: unknown): GoogleProblem {
    this.log.error(describeError(e))
    return 'google-failed'
  }

  private async enter(req: Request, person: GooglePerson) {
    const before = await this.sessions.current(req)
    return this.databases.auth.transaction(async (tx) => {
      const found = await this.google.person(tx, person)
      return !('user' in found) ? found : { user: found.user, session: await startSession(tx, found.user, found.isNew, before, req.get('user-agent')) }
    })
  }

  @Get('google')
  @Anyone()
  @ApiOperation({ operationId: 'startGoogleSignIn' })
  async toGoogle(@Req() req: Request, @Res() res: Response, @Query('from') wanted?: unknown) {
    const from = typeof wanted === 'string' ? wanted.slice(0, 1_000) : ''
    if (!this.google.on) return this.toLogin(res, 'google-failed', from)
    try {
      await this.limits.count('google', req.ip, 60, 60)
      res.redirect(302, await this.google.start(res, from))
    } catch (e) {
      this.toLogin(res, e instanceof HttpException && e.getStatus() === 429 ? 'too-many' : this.failed(e), from)
    }
  }

  @Get('google/callback')
  @Anyone()
  @ApiOperation({ operationId: 'finishGoogleSignIn' })
  async fromGoogle(@Req() req: Request, @Res() res: Response) {
    if (!this.google.on) return this.toLogin(res, 'google-failed', '')
    const { person, problem, from: wanted } = await this.google.finish(req, res)
    if (!person) return this.toLogin(res, problem ?? 'google-failed', wanted)
    const done = await this.enter(req, person).catch((e: unknown) => ({ problem: this.failed(e) }))
    if ('problem' in done) return this.toLogin(res, done.problem, wanted)
    if ('needsCode' in done) {
      // the sign-in page asks for a code to this address
      await this.google.wait(res, person)
      return this.toLogin(res, null, wanted)
    }
    await this.sessions.give(res, done.session)
    if (done.user.email) await this.codes.remember(res, done.user.email)
    // the sign-in page asks for a name when Google gave none
    if (done.user.name.length < 2) return this.toLogin(res, null, wanted)
    res.redirect(302, this.settings.PUBLIC_URL + landing(wanted, done.session.role))
  }
}
