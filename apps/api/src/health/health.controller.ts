import { Controller, Get } from '@nestjs/common'
import { ApiOkResponse, ApiOperation, ApiProperty } from '@nestjs/swagger'

export class Health {
  @ApiProperty({ enum: ['ok'] })
  status!: 'ok'

  @ApiProperty()
  version!: string
}

@Controller('api/health')
export class HealthController {
  /** Phase 2 adds the check that the database answers. */
  @Get()
  @ApiOperation({ operationId: 'getHealth', summary: 'Say whether the backend is up' })
  @ApiOkResponse({ type: Health })
  health(): Health {
    return { status: 'ok', version: process.env.APP_VERSION || 'dev' }
  }
}
