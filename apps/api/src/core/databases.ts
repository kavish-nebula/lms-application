import { type OnApplicationShutdown, ServiceUnavailableException } from '@nestjs/common'
import { connect, type Database } from '@knowlab/db/client'
import type { Settings } from './settings.ts'

/**
 * The two ways into the database. `api` serves people who are known, and shows each of them only their own rows. `auth` is
 * for signing in, before anyone is known; only the sign-in part may use it.
 */
export class Databases implements OnApplicationShutdown {
  private readonly open = new Map<string, Database>()
  private readonly settings: Settings
  constructor(settings: Settings) {
    this.settings = settings
  }
  private get(url: string, max: number) {
    if (this.settings.missing.length) throw new ServiceUnavailableException('Sign-in is not set up on this computer yet. Run: npm run db:setup')
    let db = this.open.get(url)
    if (!db) this.open.set(url, (db = connect(url, max)))
    return db
  }
  get api() {
    return this.get(this.settings.DATABASE_URL, 5)
  }
  get auth() {
    return this.get(this.settings.DATABASE_AUTH_URL, 3)
  }
  async onApplicationShutdown() {
    await Promise.all([...this.open.values()].map((db) => db.close()))
  }
}
