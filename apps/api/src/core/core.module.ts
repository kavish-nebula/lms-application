import { type DynamicModule, Global, Module } from '@nestjs/common'
import { APP_GUARD } from '@nestjs/core'
import { Databases } from './databases.ts'
import { Limits } from './limits.ts'
import { SessionGuard } from './session.guard.ts'
import { Sessions } from './sessions.ts'
import { readSettings, SETTINGS, type Settings } from './settings.ts'
import { Tokens } from './tokens.ts'

@Global()
@Module({})
export class CoreModule {
  static with(settings: Settings = readSettings()): DynamicModule {
    return {
      module: CoreModule,
      providers: [
        { provide: SETTINGS, useValue: settings },
        { provide: Databases, useValue: new Databases(settings) },
        { provide: Tokens, useValue: new Tokens(settings) },
        { provide: Limits, useFactory: (db: Databases) => new Limits(db, settings.CODE_SECRET), inject: [Databases] },
        Sessions,
        { provide: APP_GUARD, useClass: SessionGuard },
      ],
      exports: [SETTINGS, Databases, Tokens, Limits, Sessions],
    }
  }
}
