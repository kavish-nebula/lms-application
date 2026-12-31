import { createHash, randomBytes } from 'node:crypto'
import { Inject, Injectable, Logger } from '@nestjs/common'
import { eq } from 'drizzle-orm'
import type { Request, Response } from 'express'
import { createRemoteJWKSet, jwtVerify } from 'jose'
import type { Tx } from '@knowlab/db/client'
import { users } from '@knowlab/db/schema'
import { email as emailRule, cleanName } from '../core/body.ts'
import { clearCookie, GOOGLE_COOKIE, JOIN_COOKIE, readCookie, setCookie } from '../core/cookies.ts'
import { SETTINGS, type Settings } from '../core/settings.ts'
import { Tokens } from '../core/tokens.ts'
import { personByEmail, type User } from './people.ts'

const PATH = '/api/auth/google'
const JOIN_PATH = '/api/auth'
const PATIENCE_MS = 5_000

/** Why a sign-in with Google did not work. The sign-in page has a sentence for each. */
export type GoogleProblem = 'google-cancelled' | 'google-failed' | 'google-unconfirmed' | 'google-other' | 'suspended' | 'too-many'

export interface GooglePerson {
  id: string
  email: string
  confirmed: boolean
  /** Google runs this address itself, so it knows who has it today. For any other address it only knows who had it once. */
  vouched: boolean
  name: string
}

const runsAddress = (email: string, hd: unknown) => email.endsWith('@gmail.com') || (typeof hd === 'string' && hd !== '' && email.endsWith(`@${hd.toLowerCase()}`))

/** Signing in with Google (OpenID Connect, with PKCE). Google's own tokens are read once and thrown away. */
@Injectable()
export class Google {
  private readonly log = new Logger('google')
  private readonly settings: Settings
  private readonly tokens: Tokens
  private readonly keys: ReturnType<typeof createRemoteJWKSet>
  private readonly at: { start: string; token: string; keys: string }

  constructor(@Inject(SETTINGS) settings: Settings, tokens: Tokens) {
    this.settings = settings
    this.tokens = tokens
    const test = settings.GOOGLE_TEST_URL
    this.at = test ? { start: `${test}/auth`, token: `${test}/token`, keys: `${test}/keys` } : { start: 'https://accounts.google.com/o/oauth2/v2/auth', token: 'https://oauth2.googleapis.com/token', keys: 'https://www.googleapis.com/oauth2/v3/certs' }
    this.keys = createRemoteJWKSet(new URL(this.at.keys), { timeoutDuration: PATIENCE_MS })
  }

  get on() {
    return !!this.settings.GOOGLE_CLIENT_ID
  }

  private get back() {
    return `${this.settings.PUBLIC_URL}${PATH}/callback`
  }

  /** Where to send the browser. What must come back unchanged waits in a signed cookie for 10 minutes. */
  async start(res: Response, from: string) {
    const [state, nonce, verifier] = [0, 0, 0].map(() => randomBytes(32).toString('base64url'))
    const expires = new Date(Date.now() + 10 * 60_000)
    setCookie(res, GOOGLE_COOKIE, await this.tokens.sign('google', { state, nonce, verifier, from }, expires), expires, PATH)
    const to = new URL(this.at.start)
    to.search = new URLSearchParams({
      client_id: this.settings.GOOGLE_CLIENT_ID,
      redirect_uri: this.back,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      nonce,
      code_challenge: createHash('sha256').update(verifier).digest('base64url'),
      code_challenge_method: 'S256',
      // a shared computer: let the person choose, instead of using whoever signed in last
      prompt: 'select_account',
    }).toString()
    return to.href
  }

  /** Who Google says came back, or why it did not work. */
  async finish(req: Request, res: Response): Promise<{ person?: GooglePerson; problem?: GoogleProblem; from: string }> {
    const trip = await this.tokens.read('google', readCookie(req, GOOGLE_COOKIE))
    clearCookie(res, GOOGLE_COOKIE, PATH)
    const from = typeof trip?.from === 'string' ? trip.from : ''
    const { state, code, error } = req.query
    // an answer we did not ask for, in this browser, in the last 10 minutes
    if (!trip || typeof state !== 'string' || state !== trip.state) return { problem: 'google-failed', from }
    if (error) return { problem: error === 'access_denied' ? 'google-cancelled' : 'google-failed', from }
    if (typeof code !== 'string') return { problem: 'google-failed', from }
    try {
      const answer = await fetch(this.at.token, {
        method: 'POST',
        body: new URLSearchParams({ grant_type: 'authorization_code', code, code_verifier: String(trip.verifier), client_id: this.settings.GOOGLE_CLIENT_ID, client_secret: this.settings.GOOGLE_CLIENT_SECRET, redirect_uri: this.back }),
        signal: AbortSignal.timeout(PATIENCE_MS),
      })
      if (!answer.ok) throw new Error(`the token address answered ${answer.status}`)
      const { id_token } = (await answer.json()) as { id_token?: string }
      const { payload } = await jwtVerify(String(id_token), this.keys, { algorithms: ['RS256'], issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: this.settings.GOOGLE_CLIENT_ID, requiredClaims: ['exp', 'sub'] })
      if (payload.nonce !== trip.nonce) throw new Error('the nonce is not ours')
      const email = emailRule.safeParse(payload.email)
      return { from, person: { id: String(payload.sub), email: email.data ?? '', confirmed: payload.email_verified === true && email.success, vouched: runsAddress(email.data ?? '', payload.hd), name: cleanName(typeof payload.name === 'string' ? payload.name : '') } }
    } catch (e) {
      // the reason, never the code or the token
      this.log.warn(`Signing in with Google failed: ${(e as Error).message.slice(0, 200)}`)
      return { problem: 'google-failed', from }
    }
  }

  /** The account of this Google person. Google's number comes first, because an email address can change hands. */
  async person(tx: Tx, g: GooglePerson): Promise<{ user: User; isNew: boolean } | { problem: GoogleProblem } | { needsCode: true }> {
    const [known] = await tx.select().from(users).where(eq(users.googleId, g.id)).for('update')
    if (known) return known.status === 'active' ? { user: known, isNew: false } : { problem: 'suspended' }
    if (!g.confirmed) return { problem: 'google-unconfirmed' }
    if (!g.vouched) {
      // an address can change hands: a code shows who has it now. New accounts too, or somebody who had the address once
      // could make the account first and wait for its new owner
      const [there] = await tx.select({ googleId: users.googleId }).from(users).where(eq(users.email, g.email))
      return there?.googleId ? { problem: 'google-other' } : { needsCode: true }
    }
    const { user, isNew } = await personByEmail(tx, g.email, g.name)
    if (user.status !== 'active') return { problem: 'suspended' }
    // the same person finishing on two devices at once: the other one has just joined them
    if (user.googleId === g.id) return { user, isNew: false }
    if (user.googleId) return { problem: 'google-other' }
    await tx.update(users).set({ googleId: g.id, ...(user.name ? {} : { name: g.name }) }).where(eq(users.id, user.id))
    return { user: { ...user, googleId: g.id, name: user.name || g.name }, isNew }
  }

  /** Keeps this Google account for 10 minutes, until a code shows that the address is theirs. */
  async wait(res: Response, g: GooglePerson) {
    const expires = new Date(Date.now() + 10 * 60_000)
    setCookie(res, JOIN_COOKIE, await this.tokens.sign('join', { google: g.id, email: g.email }, expires), expires, JOIN_PATH)
  }

  async waiting(req: Request): Promise<{ id: string; email: string } | null> {
    const t = await this.tokens.read('join', readCookie(req, JOIN_COOKIE))
    return typeof t?.google === 'string' && typeof t.email === 'string' ? { id: t.google, email: t.email } : null
  }

  stopWaiting(res: Response) {
    clearCookie(res, JOIN_COOKIE, JOIN_PATH)
  }

  /** Joins the Google account that was waiting for this address. One that is joined already, here or elsewhere, stays as it is. */
  async join(tx: Tx, user: User, waiting: { id: string; email: string } | null) {
    if (!waiting || waiting.email !== user.email || user.googleId) return
    if ((await tx.select({ id: users.id }).from(users).where(eq(users.googleId, waiting.id))).length) return
    await tx.update(users).set({ googleId: waiting.id }).where(eq(users.id, user.id))
  }
}
