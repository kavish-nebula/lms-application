import { Controller, Get, Inject, Logger, ServiceUnavailableException } from '@nestjs/common'
import { sql } from 'drizzle-orm'
import { Databases } from '../core/databases.ts'
import { Anyone } from '../core/session.guard.ts'
import { SETTINGS, type Settings } from '../core/settings.ts'
import { ApiOkResponse, ApiOperation, ApiProperty } from '@nestjs/swagger'

export class Health {
  @ApiProperty({ enum: ['ok'] })
  status!: 'ok'

  @ApiProperty()
  version!: string
}

@Controller('api/health')
export class HealthController {
  private readonly settings: Settings
  private readonly databases: Databases
  constructor(@Inject(SETTINGS) settings: Settings, databases: Databases) {
    this.settings = settings
    this.databases = databases
  }

  @Get()
  @Anyone()
  @ApiOperation({ operationId: 'getHealth', summary: 'Say whether the backend is up' })
  @ApiOkResponse({ type: Health })
  async health(): Promise<Health> {
    // a developer's computer may run without a database
    if (!this.settings.missing.length)
      await this.databases.api.execute(sql`select 1`).catch((e: { cause?: { message?: string } }) => {
        new Logger('health').error(`The database does not answer: ${e.cause?.message}`)
        throw new ServiceUnavailableException('The database does not answer.')
      })
    return { status: 'ok', version: process.env.APP_VERSION || 'dev' }
  }
}
