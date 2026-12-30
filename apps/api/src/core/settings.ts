import { z } from 'zod'

/* Every setting the backend reads, checked once when it starts. The list with explanations is in .env.example. */

const optional = z.string().trim().default('')
const secret = optional.refine((s) => !s || s.length >= 32, 'must be at least 32 characters. npm run db:setup makes one')
const address = optional.refine((s) => !s || URL.canParse(s), 'must be a web address')

const Settings = z.object({
  NODE_ENV: optional,
  DATABASE_URL: optional,
  DATABASE_AUTH_URL: optional,
  JWT_SECRET: secret,
  JWT_SECRET_OLD: secret,
  CODE_SECRET: secret,
  MAIL_MODE: z.enum(['terminal', 'resend']).default('terminal'),
  RESEND_API_KEY: optional,
  MAIL_FROM: optional,
  GOOGLE_CLIENT_ID: optional,
  GOOGLE_CLIENT_SECRET: optional,
  PUBLIC_URL: address,
  // which addresses in front of us may say who the visitor is (Express: "trust proxy")
  TRUST_PROXY: z.string().trim().default('loopback'),
  // stand-ins for tests; refused in production
  RESEND_TEST_URL: address,
  GOOGLE_TEST_URL: address,
})

/** Asks NestJS for the settings. */
export const SETTINGS = Symbol('settings')

export type Settings = ReturnType<typeof readSettings>

/** Settings that production cannot do without. On a developer's computer the backend starts anyway, and sign-in says what is missing. */
const NEEDED = ['DATABASE_URL', 'DATABASE_AUTH_URL', 'JWT_SECRET', 'CODE_SECRET'] as const

export function readSettings(env: NodeJS.ProcessEnv = process.env) {
  // an empty line in .env.local means "not set"
  const given = Object.fromEntries(Object.entries(env).filter(([, v]) => v !== ''))
  const parsed = Settings.safeParse(given)
  // only names and reasons: a value may be a secret
  if (!parsed.success) throw new Error(`Settings: ${parsed.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`)
  const s = parsed.data
  const production = s.NODE_ENV === 'production'

  const wrong: string[] = []
  if (s.MAIL_MODE === 'resend' && !(s.RESEND_API_KEY && s.MAIL_FROM)) wrong.push('MAIL_MODE=resend needs RESEND_API_KEY and MAIL_FROM')
  if (!!s.GOOGLE_CLIENT_ID !== !!s.GOOGLE_CLIENT_SECRET) wrong.push('GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET go together')
  const missing = NEEDED.filter((k) => !s[k])
  if (production) {
    if (missing.length) wrong.push(`${missing.join(', ')} must be set`)
    if (!s.PUBLIC_URL.startsWith('https://')) wrong.push('PUBLIC_URL must be the https address of the platform')
    if (s.MAIL_MODE !== 'resend') wrong.push('MAIL_MODE must be resend: codes are never printed in production')
    if (s.RESEND_TEST_URL || s.GOOGLE_TEST_URL) wrong.push('the _TEST_URL settings are for tests only')
  }
  if (wrong.length) throw new Error(`Settings: ${wrong.join('; ')}`)

  return { ...s, production, missing, PUBLIC_URL: new URL(s.PUBLIC_URL || 'http://localhost:3000').origin }
}
