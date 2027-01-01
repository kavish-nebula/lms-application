import path from 'node:path'
import { copyProgress, describeCopy } from '../copy-progress.ts'
import { loadSettingsFile } from '../env.ts'
import { checkContent, describe, importContent } from '../import.ts'
import { migrate } from '../migrate.ts'
import { createFirstAdmin, createTestPeople, TEST_PEOPLE } from '../people.ts'
import { setup } from './setup.ts'

/* npm run db:setup, db:migrate, db:import, db:copy-progress, db:test-people and admin:create */

loadSettingsFile()
const owner = () => process.env.DATABASE_OWNER_URL || Promise.reject(new Error('DATABASE_OWNER_URL is not set. On a new computer, run  npm run db:setup  first.'))

const commands: Record<string, () => Promise<void>> = {
  setup,
  async migrate() {
    const ran = await migrate(await owner())
    console.log(ran.length ? `Ran ${ran.join(', ')}.` : 'The database is up to date.')
  },
  async import() {
    const folder = process.argv.slice(3).find((a) => !a.startsWith('--'))
    if (!folder) throw new Error('Give the folder with the course:  npm run db:import -- deploy/content\nTo compare without writing, add  --check')
    const only = process.argv.includes('--check')
    // npm runs this from the project's folder; the path is meant from where the person is
    const from = path.resolve(process.env.INIT_CWD ?? '.', folder)
    console.log(`${only ? 'Comparing' : 'Importing'} ${from}\n`)
    const report = await (only ? checkContent : importContent)(await owner(), from)
    console.log(describe(report))
    if (!only) console.log(report.written ? `\nDone: ${report.written} records added or updated.` : '\nThe database had it all already. Nothing was changed.')
    if (report.differences.length) process.exitCode = 1
  },
  async 'copy-progress'() {
    const folder = process.argv.slice(3).find((a) => !a.startsWith('--'))
    if (!folder) throw new Error('Give the folder with the saved learners:  npm run db:copy-progress -- .data\nTo see what it would do, add  --check')
    if (!process.env.CODE_SECRET) throw new Error('CODE_SECRET is not set. It has to be the one the backend uses.')
    const check = process.argv.includes('--check')
    const from = path.resolve(process.env.INIT_CWD ?? '.', folder)
    console.log(describeCopy(await copyProgress(await owner(), from, process.env.CODE_SECRET, { check }), check))
    if (check) console.log('\nThis was only a check. Nothing was changed.')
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
