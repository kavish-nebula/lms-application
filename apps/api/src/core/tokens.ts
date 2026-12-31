import { createHash } from 'node:crypto'
import { jwtVerify, SignJWT } from 'jose'
import type { Settings } from './settings.ts'

/* The signed tokens (JWT) that the browser keeps in cookies it cannot read. A session token holds only the number of the
   session: never a name, an email or a role. On its own it opens nothing; the session record is read on every request. */

const ISSUER = 'nebula-knowlab'
const ALG = 'HS256'

export type Use = 'session' | 'google' | 'join' | 'device'

export class Tokens {
  private readonly keys: { id: string; key: Uint8Array }[]

  constructor(s: Pick<Settings, 'JWT_SECRET' | 'JWT_SECRET_OLD'>) {
    // the first one signs; the older one is still accepted, so changing the key signs nobody out
    this.keys = [s.JWT_SECRET, s.JWT_SECRET_OLD].filter(Boolean).map((secret) => ({
      id: createHash('sha256').update(`kid|${secret}`).digest('hex').slice(0, 8),
      key: new TextEncoder().encode(secret),
    }))
  }

  /** `use` keeps kinds of token apart: one made for the trip to Google can never pass as a session. */
  sign(use: Use, claims: Record<string, string>, expires: Date) {
    const [{ id, key }] = this.keys
    return new SignJWT(claims).setProtectedHeader({ alg: ALG, kid: id }).setIssuer(ISSUER).setAudience(use).setIssuedAt().setExpirationTime(expires).sign(key)
  }

  /** What the token says, or null for anything wrong with it: changed, expired, another key, another algorithm, another kind. */
  async read(use: Use, token: string | undefined): Promise<Record<string, unknown> | null> {
    if (!token || token.length > 4_000) return null
    try {
      const { payload } = await jwtVerify(
        token,
        ({ kid }) => {
          const known = this.keys.find((k) => k.id === kid)
          if (!known) throw new Error('unknown key')
          return known.key
        },
        { algorithms: [ALG], issuer: ISSUER, audience: use, requiredClaims: ['exp', 'iat'] },
      )
      return payload
    } catch {
      return null
    }
  }
}
