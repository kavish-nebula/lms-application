import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { exportJWK, generateKeyPair, SignJWT } from 'jose'

/* Stand-ins for the two outside services, so tests send no real email and need no Google account. */

const listen = async (server: Server) => {
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
}
const bodyOf = async (req: AsyncIterable<Buffer>) => {
  let raw = ''
  for await (const c of req) raw += c
  return raw
}

export interface Mail {
  key: string
  to: string
  subject: string
  text: string
}

/** Resend: keeps what it is sent. `mode` makes it fail or stay silent. */
export async function fakeResend() {
  const state = { url: '', mode: 'ok' as 'ok' | 'refuse' | 'broken' | 'silent' | 'broken-once', calls: 0, sent: [] as Mail[], stop: () => {} }
  const server = createServer(async (req, res) => {
    // for browser tests, which run in another process
    if (req.method === 'GET') return void res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(state.sent))
    state.calls++
    const mail = JSON.parse(await bodyOf(req)) as { to: string[]; subject: string; text: string }
    if (state.mode === 'silent') return
    const answer = (status: number, body: object) => void res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body))
    if (state.mode === 'refuse') return answer(422, { name: 'validation_error', message: `bad address ${mail.to[0]}` })
    if (state.mode === 'broken') return answer(500, { name: 'internal_server_error' })
    if (state.mode === 'broken-once') {
      state.mode = 'ok'
      return answer(500, { name: 'internal_server_error' })
    }
    state.sent.push({ key: String(req.headers['idempotency-key']), to: mail.to[0], subject: mail.subject, text: mail.text })
    answer(200, { id: `re_${state.sent.length}` })
  })
  state.url = await listen(server)
  state.stop = () => (server.closeAllConnections(), void server.close())
  return state
}

/** Google: signs in whoever `person` says, and checks what a real one would (PKCE, the secret, the way back). */
export async function fakeGoogle(clientId: string, clientSecret: string) {
  const { publicKey, privateKey } = await generateKeyPair('RS256')
  const stranger = await generateKeyPair('RS256')
  const state = {
    url: '',
    person: { sub: '1', email: 'g@example.test', email_verified: true as unknown, name: 'Gee', hd: 'example.test' as string | undefined },
    /** bends one thing in the next ID token */
    bend: {} as { nonce?: string; aud?: string; iss?: string; exp?: number; key?: 'stranger' },
    trips: new Map<string, URLSearchParams>(),
    /** who a browser says it is, for browser tests, which run in another process */
    asked: new Map<string, object>(),
    stop: () => {},
  }
  const server = createServer(async (req, res) => {
    const url = new URL(req.url!, 'http://x')
    if (url.pathname === '/keys') return void res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ keys: [{ ...(await exportJWK(publicKey)), kid: 'k1', alg: 'RS256', use: 'sig' }] }))
    if (url.pathname === '/auth') {
      const code = crypto.randomUUID()
      state.trips.set(code, url.searchParams)
      if (req.headers['x-test-person']) state.asked.set(code, JSON.parse(String(req.headers['x-test-person'])))
      const back = new URL(url.searchParams.get('redirect_uri')!)
      back.search = new URLSearchParams({ code, state: url.searchParams.get('state')! }).toString()
      return void res.writeHead(302, { location: back.href }).end()
    }
    const form = new URLSearchParams(await bodyOf(req))
    const trip = state.trips.get(form.get('code') ?? '')
    state.trips.delete(form.get('code') ?? '')
    const challenge = Buffer.from(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(form.get('code_verifier') ?? ''))).toString('base64url')
    if (!trip || challenge !== trip.get('code_challenge') || form.get('client_secret') !== clientSecret || form.get('redirect_uri') !== trip.get('redirect_uri')) return void res.writeHead(400).end('{}')
    const b = state.bend
    state.bend = {}
    const { sub, ...claims } = { ...state.person, ...state.asked.get(form.get('code')!) }
    const id_token = await new SignJWT({ ...claims, nonce: b.nonce ?? trip.get('nonce') })
      .setProtectedHeader({ alg: 'RS256', kid: 'k1' })
      .setSubject(sub)
      .setIssuer(b.iss ?? 'https://accounts.google.com')
      .setAudience(b.aud ?? clientId)
      .setIssuedAt()
      .setExpirationTime(b.exp ?? '1h')
      .sign(b.key ? stranger.privateKey : privateKey)
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ id_token, access_token: 'thrown-away' }))
  })
  state.url = await listen(server)
  state.stop = () => (server.closeAllConnections(), void server.close())
  return state
}
