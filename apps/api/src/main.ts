import { loadSettingsFile } from '@knowlab/db/env'
import { createApp } from './app.ts'

loadSettingsFile()
// the owner of the tables is for migrations only: a running service must not even hold its password
delete process.env.DATABASE_OWNER_URL

const app = await createApp()
await app.listen(Number(process.env.PORT) || 4000, process.env.HOST || '127.0.0.1')
