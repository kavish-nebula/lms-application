import 'reflect-metadata'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { AppModule } from './app.module.ts'
import { ErrorFilter } from './core/error-filter.ts'
import { createLogger } from './core/log.ts'
import { requestLog } from './core/request-log.ts'

/** The backend, ready to listen. Tests use it too. */
export async function createApp() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { logger: createLogger('api') })
  app.disable('x-powered-by')
  app.use(requestLog)
  app.useGlobalFilters(new ErrorFilter())
  app.enableShutdownHooks()
  return app
}

/** The backend's own description of its API, made from the code. A test compares it with the contract. */
export const describeApi = (app: NestExpressApplication) => SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('Nebula KnowLab API').build())
