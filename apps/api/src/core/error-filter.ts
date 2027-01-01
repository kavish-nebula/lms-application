import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common'
import { DrizzleQueryError } from 'drizzle-orm'
import { ApiError } from '@knowlab/shared/learning/error'
import type { NextFunction, Request, Response } from 'express'

/** What went wrong, for the log. A failed query carries the values it was sent, which can be somebody's email: those stay out. */
export function describeError(e: unknown): string {
  if (e instanceof DrizzleQueryError) return `${e.query}\n${describeError(e.cause)}`
  return e instanceof Error ? (e.stack ?? e.message) : String(e)
}

/** A body that is not JSON, or too large, is refused by Express before NestJS sees it. */
// Express knows this is for errors by its four arguments, so the last one has to be here
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function bodyError(e: { status?: number }, _req: Request, res: Response, _next: NextFunction) {
  const status = e.status === 413 ? 413 : 400
  res.status(status).json({ error: status === 413 ? 'Request too large.' : 'Malformed JSON.' })
}

/** Every error leaves as {"error": "a plain sentence"}, the shape the web app already knows. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly log = new Logger('error')

  catch(thrown: unknown, host: ArgumentsHost) {
    // the learning rules know nothing of NestJS, and refuse in their own way
    const e = thrown instanceof ApiError ? new HttpException(thrown.message, thrown.status) : thrown
    const res = host.switchToHttp().getResponse<Response>()
    const status = e instanceof HttpException ? e.getStatus() : 500
    if (status >= 500 && status !== 503) this.log.error(`${String(res.getHeader('x-request-id'))} ${describeError(e)}`)
    if (res.headersSent) return void res.end()
    // NestJS's own "Cannot GET /api/x" is for developers; people get a sentence. Nothing internal is ever shown
    // a 503 is said on purpose ("we could not send the email"); any other failure of ours is not explained
    const said = e instanceof HttpException && (status < 500 || status === 503) ? (status === 404 && e.message.startsWith('Cannot ') ? 'There is nothing at this address.' : e.message) : 'Something went wrong on our side.'
    res.status(status).json({ error: said })
  }
}
