import 'reflect-metadata'
import { ConsoleLogger, Logger, Module } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'

/** Does slow work in the background. Phase 7 adds the jobs; until then it only starts and stops cleanly. */
@Module({})
class WorkerModule {}

const app = await NestFactory.createApplicationContext(WorkerModule, { logger: new ConsoleLogger('worker', { json: process.env.NODE_ENV === 'production', colors: process.stdout.isTTY }) })
const log = new Logger('worker')
log.log('Ready. No jobs to do yet.')

const alive = setInterval(() => {}, 2 ** 30)
for (const signal of ['SIGINT', 'SIGTERM'] as const)
  process.once(signal, async () => {
    clearInterval(alive)
    await app.close()
    log.log('Stopped.')
    process.exit(0)
  })
