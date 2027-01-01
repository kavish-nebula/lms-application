import { type CanActivate, createParamDecorator, type ExecutionContext, Injectable, SetMetadata, UnauthorizedException, UnsupportedMediaTypeException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import type { Request } from 'express'
import { type Person, type Session, Sessions } from './sessions.ts'

const WHO = 'who may use this'

/** Lets anyone use this operation. Without it, every operation needs an account: forgetting it closes a door, never opens one. */
export const Anyone = () => SetMetadata(WHO, 'anyone')
/** Lets visitors on the free demo use it too, not only people with an account. */
export const InDemoToo = () => SetMetadata(WHO, 'demo')

export type AccountSession = Session & { person: Person }
type Known = Request & { who?: Session | null }

const session = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<Known>().who)
/** The signed-in person's session, on an operation that needs an account. */
export const Account = session
/** The learner's session, on an operation that is open to the demo as well. */
export const Me = session

/** Whoever is asking, or null, on an operation for anyone. */
@Injectable()
class Whoever {
  private readonly sessions: Sessions
  constructor(sessions: Sessions) {
    this.sessions = sessions
  }
  async transform(req: Request) {
    const s = await this.sessions.current(req)
    return s?.learnerId ? s : null
  }
}
const request = createParamDecorator((_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<Request>())
export const MaybeMe = () => request(Whoever)

/** The body, which has to be a JSON object. What is in it is checked by whoever uses it. */
export const Json = createParamDecorator((_: unknown, ctx: ExecutionContext): Record<string, unknown> => {
  const req = ctx.switchToHttp().getRequest<Request>()
  if (!req.is('application/json')) throw new UnsupportedMediaTypeException('Expected JSON.')
  const body: unknown = req.body
  return body && typeof body === 'object' ? (body as Record<string, unknown>) : {}
})

@Injectable()
export class SessionGuard implements CanActivate {
  private readonly reflector: Reflector
  private readonly sessions: Sessions
  constructor(reflector: Reflector, sessions: Sessions) {
    this.reflector = reflector
    this.sessions = sessions
  }

  async canActivate(ctx: ExecutionContext) {
    const allowed = this.reflector.getAllAndOverride<'anyone' | 'demo' | undefined>(WHO, [ctx.getHandler(), ctx.getClass()])
    if (allowed === 'anyone') return true
    const req = ctx.switchToHttp().getRequest<Known>()
    const who = await this.sessions.current(req)
    if (allowed === 'demo' ? !who?.learnerId : !who?.person) throw new UnauthorizedException(allowed === 'demo' ? 'Your session has ended. Sign in again to carry on. What you did before is saved.' : 'Sign in to carry on.')
    req.who = who
    return true
  }
}
