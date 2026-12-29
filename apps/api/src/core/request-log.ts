import { randomUUID } from 'node:crypto'
import { Logger } from '@nestjs/common'
import type { NextFunction, Request, Response } from 'express'

const log = new Logger('request')

/**
 * Gives every request a number and writes one line when it is answered. The number goes back in `x-request-id`,
 * so a problem somebody reports can be found. Never written: cookies, bodies, and what comes after the "?".
 */
export function requestLog(req: Request, res: Response, next: NextFunction) {
  const given = req.get('x-request-id') ?? ''
  const id = /^[\w-]{8,64}$/.test(given) ? given : randomUUID()
  const started = performance.now()
  res.setHeader('x-request-id', id)
  res.on('finish', () => {
    const line = { request: id, method: req.method, path: req.path, status: res.statusCode, ms: Math.round(performance.now() - started) }
    // whole in production, where it is searched; short on a developer's screen
    log.log(process.env.NODE_ENV === 'production' ? line : `${line.method} ${line.path} ${line.status} in ${line.ms} ms`)
  })
  next()
}
