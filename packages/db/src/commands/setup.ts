import { randomBytes } from 'node:crypto'
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import pg from 'pg'
import { settingsFile } from '../env.ts'
import { migrate } from '../migrate.ts'
import { createDatabase, createRoles, existingRoles, ROLES, roleNames, type Role } from '../roles.ts'

/* Sets up the database on a developer's computer, once: the four database users, an empty database, its tables, and the
   settings in .env.local. The administrator's password is asked for here, used once and not kept anywhere. */

const NAME = 'knowlab'

async function ask(question: string, fallback = '') {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = (await rl.question(question)).trim()
  rl.close()
  return answer || fallback
}

/** Reads a line without showing it. */
function askHidden(question: string): Promise<string> {
  const { stdin, stdout } = process
  if (!stdin.isTTY) throw new Error('Run this in a terminal window: it asks for a password.')
  stdout.write(question)
  stdin.setRawMode(true)
  stdin.resume()
  stdin.setEncoding('utf8')
  return new Promise((done, fail) => {
    let typed = ''
    const end = () => {
      stdin.off('data', onData)
      stdin.setRawMode(false)
      stdin.pause()
      stdout.write('\n')
    }
    const onData = (chunk: string) => {
      for (const c of chunk) {
        if (c === '\r' || c === '\n') return void (end(), done(typed))
        if (c === '\u0003') return void (end(), fail(new Error('Stopped. Nothing was changed.')))
        if (c === '\u007f' || c === '\b') typed = typed.slice(0, -1)
        else if (c >= ' ') typed += c
      }
    }
    stdin.on('data', onData)
  })
}

const secret = () => randomBytes(32).toString('base64url')

export async function setup() {
  const have = existsSync(settingsFile) ? readFileSync(settingsFile, 'utf8') : ''
  const isSet = (key: string) => new RegExp(`^${key}=.+`, 'm').test(have)
  const urls = Object.values(ROLES)
  if (urls.every(isSet)) {
    console.log('The database is already set up: .env.local names it. To add new tables, run  npm run db:migrate')
    return
  }
  if (urls.some(isSet)) throw new Error('.env.local names some of the database users but not all four. Remove those DATABASE_ lines, then run this again.')

  console.log('This makes the database "knowlab" on this computer, with its own four users.\nYour administrator password is used once, here, and is not saved.\n')
  const port = await ask('PostgreSQL port [5432]: ', '5432')
  const user = await ask('Administrator name [postgres]: ', 'postgres')
  const password = await askHidden('Administrator password (nothing shows while you type): ')
  const adminUrl = (database: string) => Object.assign(new URL(`postgres://127.0.0.1:${port}/${database}`), { username: encodeURIComponent(user), password: encodeURIComponent(password) }).href

  const admin = new pg.Client({ connectionString: adminUrl('postgres'), connectionTimeoutMillis: 5_000 })
  await admin.connect().catch((e: { code?: string; message: string }) => {
    throw new Error(e.code === '28P01' ? 'PostgreSQL did not accept that password. Nothing was changed.' : `PostgreSQL could not be reached on port ${port}: ${e.message}`)
  })
  const passwords = Object.fromEntries(roleNames.map((r) => [r, randomBytes(24).toString('base64url')])) as Record<Role, string>
  try {
    const there = await existingRoles(admin)
    if (there.length && !/^y/i.test(await ask(`These database users exist already: ${there.join(', ')}.\nThey need new passwords, and anything using the old ones will stop working. Go on? [y/N]: `))) throw new Error('Stopped. Nothing was changed.')
    await createRoles(admin, passwords)
    const made = await createDatabase(admin, NAME, adminUrl)
    console.log(`\n✓ Four database users${there.length ? ' (with new passwords)' : ''}\n✓ Database "${NAME}"${made ? '' : ' (it was there already, and nothing in it was removed)'}`)
  } finally {
    await admin.end()
  }

  const url = (r: Role) => `postgres://${r}:${passwords[r]}@127.0.0.1:${port}/${NAME}`
  const lines = [
    ...roleNames.map((r) => `${ROLES[r]}=${url(r)}`),
    // the web app's sign-in needs these too; a value that is there already stays
    ...(isSet('JWT_SECRET') ? [] : [`JWT_SECRET=${secret()}`]),
    ...(isSet('CODE_SECRET') ? [] : [`CODE_SECRET=${secret()}`]),
  ]
  // saved before the tables are made: if that fails, the passwords are not lost
  appendFileSync(settingsFile, `${have && !have.endsWith('\n') ? '\n' : ''}\n# Made by npm run db:setup. Secret: never share or commit.\n${lines.join('\n')}\n`, { mode: 0o600 })
  console.log('✓ Settings saved in .env.local, which Git ignores')

  const ran = await migrate(url('knowlab_owner'))
  console.log(ran.length ? `✓ Tables made: ${ran.join(', ')}` : '✓ The tables were there already')
  console.log('\nReady. Next:  npm run dev -- --backend')
}
