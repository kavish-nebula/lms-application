// The admin account the seed scripts sign in with: from the arguments, or SEED_ADMIN_EMAIL and
// SEED_ADMIN_PASSWORD. The development account below is used only on this computer, never on a shared server.
export function adminLogin(base) {
  const email = process.argv[3] || process.env.SEED_ADMIN_EMAIL
  const password = process.argv[4] || process.env.SEED_ADMIN_PASSWORD
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(base).hostname)
  if (!local && !(email && password)) throw new Error(`Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (or pass them as arguments) to load content into ${base}.`)
  return { EMAIL: email || 'admin@nebula.test', PASSWORD: password || 'nebula-admin-1' }
}
