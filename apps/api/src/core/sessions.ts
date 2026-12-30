import { Injectable } from '@nestjs/common'
import { sql } from 'drizzle-orm'
import type { Request, Response } from 'express'
import { asSession, type Tx } from '@knowlab/db/client'
import { CODE_COOKIE, clearCookie, OLD_COOKIES, readCookie, SESSION_COOKIE, setCookie } from './cookies.ts'
import { Databases } from './databases.ts'
import { Tokens } from './tokens.ts'

export type Role = 'author' | 'reviewer' | 'admin'

export interface Person {
  id: string
  name: string
  email: string
  google: boolean
  roles: Role[]
}

/** Who is asking. `person` is null for a visitor on the free demo. */
export interface Session {
  id: string
  kind: 'learner' | 'staff' | 'demo'
  learnerId: string | null
  person: Person | null
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

@Injectable()
export class Sessions {
  private readonly databases: Databases
  private readonly tokens: Tokens
  constructor(databases: Databases, tokens: Tokens) {
    this.databases = databases
    this.tokens = tokens
  }

  /**
   * Who is asking, or null. Both locks are tried on every request: the token must be one we signed, and the database must
   * still know the session as live, of an active person. So signing out or suspending someone works at their next click.
   */
  async current(req: Request): Promise<Session | null> {
    const id = (await this.tokens.read('session', readCookie(req, SESSION_COOKIE)))?.sid
    if (typeof id !== 'string' || !UUID.test(id)) return null
    return asSession(this.databases.api, id, async (tx) => {
      type Row = { id: string; kind: Session['kind']; learner_id: string | null; user_id: string | null; name: string; email: string; google: boolean; roles: Role[]; stale: boolean }
      const [row] = (
        await tx.execute<Row & Record<string, unknown>>(sql`
          select l.session_id as id, l.kind, l.learner_id, u.id as user_id, u.name, u.email, u.google_id is not null as google,
                 array(select r.role from user_roles r where r.user_id = u.id order by r.role) as roles,
                 s.last_seen_at < now() - interval '5 minutes' as stale
          from app.live_session() l join sessions s on s.id = l.session_id left join users u on u.id = l.user_id`)
      ).rows
      if (!row) return null
      // "last seen" is for people reading their list of devices: a few minutes is close enough, and saves a write on every click
      if (row.stale) await tx.execute(sql`update sessions set last_seen_at = now() where id = ${id}`)
      return { id: row.id, kind: row.kind, learnerId: row.learner_id, person: row.user_id ? { id: row.user_id, name: row.name, email: row.email, google: row.google, roles: row.roles } : null }
    })
  }

  /** Runs database work as this session: the database shows only what that person may see. */
  run<T>(session: Session, work: (tx: Tx) => Promise<T>) {
    return asSession(this.databases.api, session.id, work)
  }

  /** Gives the browser its token. */
  async give(res: Response, session: { id: string; expiresAt: Date }) {
    setCookie(res, SESSION_COOKIE, await this.tokens.sign('session', { sid: session.id }, session.expiresAt), session.expiresAt)
    for (const name of OLD_COOKIES) clearCookie(res, name)
  }

  forget(res: Response) {
    for (const name of [SESSION_COOKIE, CODE_COOKIE, ...OLD_COOKIES]) clearCookie(res, name)
  }
}
