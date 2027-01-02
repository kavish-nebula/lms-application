import { randomBytes, randomInt } from 'node:crypto'
import { inject } from 'vitest'
import pg from 'pg'
import { disagreement, type Method } from './contract'

export interface Answer<T = any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  status: number
  body: T
  headers: Headers
}

interface Options {
  params?: Record<string, string | number>
  body?: unknown
  form?: FormData
  headers?: Record<string, string>
}

const word = () => randomBytes(5).toString('hex')

const backend = inject('backend')

/** Somebody using the app: their own cookies and their own network address. */
export class Person {
  jar = new Map<string, string>()
  // sign-in tries are limited for each address, so everybody gets one of their own
  address = `10.${randomInt(255)}.${randomInt(255)}.${randomInt(1, 255)}`
  name = ''
  email = ''
  password = ''

  /** Sends one request and checks the answer against the contract. `route` is written as in the contract. */
  async call<T = any>(method: Method, route: string, { params = {}, body, form, headers = {} }: Options = {}): Promise<Answer<T>> { // eslint-disable-line @typescript-eslint/no-explicit-any
    if (backend && this.jar.delete('nkl_demo')) await this.call('POST', '/api/auth/demo')
    const url = inject('baseUrl') + route.replace(/\{(\w+)\}/g, (_, k: string) => encodeURIComponent(String(params[k])))
    const res = await fetch(url, {
      method,
      redirect: 'manual',
      headers: {
        'x-forwarded-for': this.address,
        ...(this.jar.size ? { cookie: [...this.jar].map(([k, v]) => `${k}=${v}`).join('; ') } : {}),
        ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
        ...headers,
      },
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    })
    for (const line of res.headers.getSetCookie()) {
      const [, k, v] = /^([^=]+)=([^;]*)/.exec(line)!
      if (!v || /max-age=0|expires=thu, 01 jan 1970/i.test(line)) this.jar.delete(k)
      else this.jar.set(k, v)
    }
    const json = (res.headers.get('content-type') ?? '').includes('application/json')
    const out = { status: res.status, body: json ? await res.json() : await res.arrayBuffer(), headers: res.headers }
    const wrong = disagreement(method, route, res.status, out.body)
    if (wrong) throw new Error(`${wrong}\n${json ? JSON.stringify(out.body).slice(0, 600) : ''}`)
    return out as Answer<T>
  }

  signIn(password = this.password): Promise<Answer> {
    if (backend) return this.signInWithCode()
    return this.call('POST', '/api/auth', { body: { email: this.email, password } })
  }

  private async signInWithCode() {
    // one code a minute for each address: these tests are not about that
    await database('delete from request_limits')
    await this.call('POST', '/api/auth/code', { body: { email: this.email } })
    const mails = (await (await fetch(backend!.mail)).json()) as { to: string; text: string }[]
    const code = mails.findLast((m) => m.to === this.email)?.text.match(/\b\d{6}\b/)?.[0]
    const r = await this.call('POST', '/api/auth/code/verify', { body: { email: this.email, code } })
    return r.body.next === 'name' ? this.call('POST', '/api/auth/name', { body: { name: this.name } }) : r
  }
}

/** Looks behind the backend, or changes what a test cannot wait for. */
export async function database(text: string, values: unknown[] = []) {
  const c = new pg.Client({ connectionString: backend!.admin })
  await c.connect()
  try {
    return (await c.query(text, values)).rows
  } finally {
    await c.end()
  }
}

/** Nobody in particular: no account and no demo. */
export const visitor = () => new Person()

/** Somebody trying the free demo. */
export function demoVisitor() {
  const p = new Person()
  // the demo is started by a form on the sign-in page, which only sets this cookie
  p.jar.set('nkl_demo', '1')
  return p
}

async function signUp(p: Person, name: string, code?: string) {
  p.name = name
  p.email = `${word()}@example.test`
  p.password = word() + word()
  if (backend) {
    if (code) await database(`with u as (insert into users (id, email, name) values (gen_random_uuid(), $1, $2) returning id) insert into user_roles (user_id, role) select id, 'admin' from u`, [p.email, name])
    const r = await p.signIn()
    if (r.status !== 200) throw new Error(`Sign-in failed: ${JSON.stringify(r.body)}`)
    return p
  }
  const r = await p.call('POST', '/api/auth', { body: { mode: 'signup', name, email: p.email, password: p.password, code } })
  if (r.status !== 200) throw new Error(`Sign-up failed: ${JSON.stringify(r.body)}`)
  return p
}

export const learner = (name = `Learner ${word()}`, from = new Person()) => signUp(from, name)
export const admin = (name = `Admin ${word()}`) => signUp(new Person(), name, inject('adminCode'))
