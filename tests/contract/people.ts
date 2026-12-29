import { randomBytes, randomInt } from 'node:crypto'
import { inject } from 'vitest'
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

  signIn(password = this.password) {
    return this.call('POST', '/api/auth', { body: { email: this.email, password } })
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
  const r = await p.call('POST', '/api/auth', { body: { mode: 'signup', name, email: p.email, password: p.password, code } })
  if (r.status !== 200) throw new Error(`Sign-up failed: ${JSON.stringify(r.body)}`)
  return p
}

export const learner = (name = `Learner ${word()}`, from = new Person()) => signUp(from, name)
export const admin = (name = `Admin ${word()}`) => signUp(new Person(), name, inject('adminCode'))
