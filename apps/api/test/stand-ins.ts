import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'

/* A stand-in for the outside email service, so tests send no real email. */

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
