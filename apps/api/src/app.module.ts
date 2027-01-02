import { type DynamicModule, Module } from '@nestjs/common'
import { AccountController } from './account/account.controller.ts'
import { AuthController } from './auth/auth.controller.ts'
import { Codes } from './auth/codes.ts'
import { CoreModule } from './core/core.module.ts'
import { LearnerController } from './learning/learner.controller.ts'
import { Lessons } from './learning/lessons.ts'
import { ModuleController } from './learning/module.controller.ts'
import { PathController } from './learning/path.controller.ts'
import type { Settings } from './core/settings.ts'
import { HealthController } from './health/health.controller.ts'
import { Mailer } from './mail/mailer.ts'

@Module({})
export class AppModule {
  static with(settings: Settings): DynamicModule {
    return { module: AppModule, imports: [CoreModule.with(settings)], controllers: [HealthController, AuthController, AccountController, LearnerController, ModuleController, PathController], providers: [Codes, Mailer, Lessons] }
  }
}
