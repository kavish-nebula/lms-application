import pg from 'pg'

/* The four database users (specs/003-database/rls-policy.md, section 2). None is a superuser. */
export const ROLES = {
  knowlab_owner: 'DATABASE_OWNER_URL',
  knowlab_api: 'DATABASE_URL',
  knowlab_auth: 'DATABASE_AUTH_URL',
  knowlab_worker: 'DATABASE_WORKER_URL',
} as const
export type Role = keyof typeof ROLES
export const roleNames = Object.keys(ROLES) as Role[]

export const existingRoles = async (admin: pg.Client) => (await admin.query<{ rolname: Role }>('select rolname from pg_roles where rolname = any($1)', [roleNames])).rows.map((r) => r.rolname)

/** Creates the database users that are missing, and gives every user in `passwords` that password. */
export async function createRoles(admin: pg.Client, passwords: Partial<Record<Role, string>>) {
  const there = await existingRoles(admin)
  // the statement that carries a password must not end up in the server's log
  await admin.query(`set log_statement = 'none'; set log_min_duration_statement = -1; set log_min_error_statement = 'panic'`)
  for (const role of roleNames) {
    if (!there.includes(role)) await admin.query(`create role ${role} login nosuperuser nocreatedb nocreaterole nobypassrls`)
    const password = passwords[role]
    if (password) await admin.query(`alter role ${role} password ${admin.escapeLiteral(password)}`)
  }
}

/** Creates an empty database that belongs to the owner user, if it is not there yet. `adminUrl(name)` gives the administrator's address of a database. */
export async function createDatabase(admin: pg.Client, name: string, adminUrl: (database: string) => string) {
  const there = (await admin.query('select 1 from pg_database where datname = $1', [name])).rowCount
  if (!there) await admin.query(`create database ${admin.escapeIdentifier(name)} owner knowlab_owner`)
  const inside = new pg.Client({ connectionString: adminUrl(name) })
  await inside.connect()
  try {
    await inside.query('alter schema public owner to knowlab_owner')
    // nobody else on this server needs to look in
    await inside.query(`revoke all on database ${admin.escapeIdentifier(name)} from public`)
    await inside.query(`grant connect on database ${admin.escapeIdentifier(name)} to ${roleNames.join(', ')}`)
  } finally {
    await inside.end()
  }
  return !there
}
