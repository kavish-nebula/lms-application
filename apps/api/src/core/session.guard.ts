import { type CanActivate, createParamDecorator, type ExecutionContext, Injectable, SetMetadata, UnauthorizedException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { Request } from 'express'
import { type Person, type Session, Sessions } from './sessions.ts'

const OPEN = 'open to anyone'

/** Lets anyone use this operation. Without it, every operation needs an account: forgetting it closes a door, never opens one. */
export const Anyone = () => SetMetadata(OPEN, true)

export type AccountSession = Session & { person: Person }
type Known = Request & { account?: AccountSession }

/** The signed-in person's session, on an operation that needs an account. */
export const Account = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<Known>().account)

@Injectable()
export class SessionGuard implements CanActivate {
  private readonly reflector: Reflector
  private readonly sessions: Sessions
  constructor(reflector: Reflector, sessions: Sessions) {
    this.reflector = reflector
    this.sessions = sessions
  }

  async canActivate(ctx: ExecutionContext) {
    if (this.reflector.getAllAndOverride<boolean>(OPEN, [ctx.getHandler(), ctx.getClass()])) return true
    const req = ctx.switchToHttp().getRequest<Known>()
    const session = await this.sessions.current(req)
    if (!session?.person) throw new UnauthorizedException('Sign in to carry on.')
    req.account = session as AccountSession
    return true
  }
}
