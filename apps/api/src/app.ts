import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import type { NextFunction, Request, Response } from 'express'
import { AppModule } from './app.module.ts'
import { bodyError, ErrorFilter } from './core/error-filter.ts'
import { createLogger } from './core/log.ts'
import { requestLog } from './core/request-log.ts'
import { sameOrigin } from './core/same-origin.ts'
import { readSettings } from './core/settings.ts'

/** The backend, ready to listen. Tests use it too. */
export async function createApp() {
  const settings = readSettings()
  const app = await NestFactory.create<NestExpressApplication>(AppModule.with(settings), { logger: createLogger('api'), bodyParser: false })
  app.disable('x-powered-by')
  app.set('trust proxy', settings.TRUST_PROXY)
  app.use(requestLog)
  // answers are about one person, now: nothing on the way may keep them
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('cache-control', 'no-store')
    next()
  })
  app.use(sameOrigin(settings.PUBLIC_URL))
  app.useBodyParser('json', { limit: '16kb' })
  app.use(bodyError)
  app.useGlobalFilters(new ErrorFilter())
  app.enableShutdownHooks()
  return app
}

/** The backend's own description of its API, made from the code. A test compares it with the contract. */
export const describeApi = (app: NestExpressApplication) => SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Nebula KnowLab API').build())
