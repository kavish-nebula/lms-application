import { type ArgumentsHost, Catch, type ExceptionFilter, HttpException, Logger } from '@nestjs/common'
import type { Response } from 'express'

/** Every error leaves as {"error": "a plain sentence"}, the shape the web app already knows. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly log = new Logger('error')

  catch(e: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>()
    const status = e instanceof HttpException ? e.getStatus() : 500
    if (status >= 500) this.log.error(`${String(res.getHeader('x-request-id'))} ${e instanceof Error ? (e.stack ?? e.message) : String(e)}`)
    if (res.headersSent) return void res.end()
    // NestJS's own "Cannot GET /api/x" is for developers; people get a sentence. Nothing internal is ever shown
    const said = e instanceof HttpException && status < 500 ? (status === 404 && e.message.startsWith('Cannot ') ? 'There is nothing at this address.' : e.message) : 'Something went wrong on our side.'
    res.status(status).json({ error: said })
  }
}
