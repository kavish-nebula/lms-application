import { loadSettingsFile } from '../env.ts'
import { migrate } from '../migrate.ts'
import { createFirstAdmin, createTestPeople, TEST_PEOPLE } from '../people.ts'
import { setup } from './setup.ts'

/* npm run db:setup, db:migrate, db:test-people and admin:create */

loadSettingsFile()
const owner = () => process.env.DATABASE_OWNER_URL || Promise.reject(new Error('DATABASE_OWNER_URL is not set. On a new computer, run  npm run db:setup  first.'))

const commands: Record<string, () => Promise<void>> = {
  setup,
  async migrate() {
    const ran = await migrate(await owner())
    console.log(ran.length ? `Ran ${ran.join(', ')}.` : 'The database is up to date.')
  },
  async 'test-people'() {
    await createTestPeople(await owner())
    console.log(`Test people, for this computer only. Sign in with an emailed code; it shows in the terminal.\n${TEST_PEOPLE.map(([email, , roles]) => `  ${email.padEnd(24)}${roles[0] ?? 'learner'}`).join('\n')}`)
  },
  async admin() {
    const email = process.argv[3]
    if (!email) throw new Error('Give the email address:  npm run admin:create -- name@company.com')
    await createFirstAdmin(await owner(), email)
    console.log('The first admin is ready. They sign in with a code sent to that address.')
  },
}

try {
  const command = commands[process.argv[2]]
  if (!command) throw new Error(`Choose one of: ${Object.keys(commands).join(', ')}`)
  await command()
} catch (e) {
  console.error((e as Error).message)
  process.exitCode = 1
}
