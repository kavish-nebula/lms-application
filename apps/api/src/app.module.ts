import { type DynamicModule, Module } from '@nestjs/common'
import { AccountController } from './account/account.controller.ts'
import { AuthController } from './auth/auth.controller.ts'
import { Codes } from './auth/codes.ts'
import { Google } from './auth/google.ts'
import { CoreModule } from './core/core.module.ts'
import type { Settings } from './core/settings.ts'
import { HealthController } from './health/health.controller.ts'
import { Mailer } from './mail/mailer.ts'

@Module({})
export class AppModule {
  static with(settings: Settings): DynamicModule {
    return { module: AppModule, imports: [CoreModule.with(settings)], controllers: [HealthController, AuthController, AccountController], providers: [Codes, Google, Mailer] }
  }
}
