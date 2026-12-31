import { existsSync } from 'node:fs'
import path from 'node:path'

export const root = path.resolve(import.meta.dirname, '../../..')
export const settingsFile = path.join(root, '.env.local')

/** Settings from .env.local at the top of the repository. A value that is already set always wins. */
export function loadSettingsFile() {
  if (existsSync(settingsFile)) process.loadEnvFile(settingsFile)
}
