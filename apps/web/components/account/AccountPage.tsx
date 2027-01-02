'use client'

import { type FormEvent, type ReactNode, useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { backend, codeDigits } from '@/lib/backend'
import { store } from '@/lib/store'
import { toggleTheme } from '@/lib/theme'
import Sky from '@/components/Sky'

/* ───────── My account ─────────
   Name, email and signed-in devices. */

interface Me {
  name: string
  email: string
  roles: string[]
}
interface Device {
  id: string
  device: string
  createdAt: string
  lastSeenAt: string
  current: boolean
}
interface Said {
  text: string
  bad?: boolean
}

const when = (iso: string) => {
  const minutes = (Date.now() - Date.parse(iso)) / 60_000
  return minutes < 10 ? 'just now' : new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
}
const toLogin = () => location.assign('/login?from=/account')

/** What came of the last thing done in a card. Always there, so a screen reader hears it change. */
const Message = ({ said }: { said: Said | null }) => (
  <p className={`ac-said${said?.bad ? ' bad' : ''}`} role="status">
    {said?.text}
  </p>
)

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="panel ac-card" aria-label={title}>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

/** What it is now, with a button to change it. The boxes come only when asked for: open boxes look like something is missing. */
function Shown({ what, value, note, onChange }: { what: string; value: string; note?: string; onChange: () => void }) {
  return (
    <div className="ac-shown">
      <div>
        <b>{value}</b>
        {note ? <span>{note}</span> : null}
      </div>
      <button type="button" className="link" onClick={onChange} aria-label={`Change your ${what}`}>
        Change
      </button>
    </div>
  )
}

function NameCard({ me, onSaved }: { me: Me; onSaved: (name: string) => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState(me.name)
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState<Said | null>(null)
  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    const r = await backend('PATCH', '/api/account', { name })
    setBusy(false)
    if (!r.ok) return r.status === 401 ? toLogin() : setSaid({ text: r.error, bad: true })
    setSaid({ text: 'Your name is saved.' })
    setOpen(false)
    onSaved(name)
  }
  return (
    <Card title="Name">
      {open ? (
        <form className="ac-row" onSubmit={save} noValidate>
          <div className="ac-field">
            <label htmlFor="acName">Your name</label>
            <input id="acName" autoFocus autoComplete="name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <button className="btn" disabled={busy}>
            {busy ? 'Saving…' : 'Save'}
          </button>
          <Cancel
            onClick={() => {
              setOpen(false)
              setName(me.name)
              setSaid(null)
            }}
          />
        </form>
      ) : (
        <Shown
          what="name"
          value={me.name}
          onChange={() => {
            setOpen(true)
            setSaid(null)
          }}
        />
      )}
      <Message said={said} />
    </Card>
  )
}

const Cancel = ({ onClick }: { onClick: () => void }) => (
  <button type="button" className="link ac-cancel" onClick={onClick}>
    Cancel
  </button>
)

function EmailCard({ me, onChanged }: { me: Me; onChanged: (email: string) => void }) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sentTo, setSentTo] = useState('')
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState<Said | null>(null)
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    const r = sentTo ? await backend('POST', '/api/account/email/verify', { code }) : await backend('POST', '/api/account/email', { email })
    setBusy(false)
    if (!r.ok) return r.status === 401 ? toLogin() : setSaid({ text: r.error, bad: true })
    if (!sentTo) {
      setSentTo(email.trim())
      setSaid({ text: `We sent six digits to ${email.trim()}. Your address changes when you type them here.` })
      return
    }
    onChanged(sentTo.toLowerCase())
    setSaid({ text: 'Your email address is changed, and your other devices are signed out.' })
    close()
  }
  function close() {
    setOpen(false)
    setSentTo('')
    setEmail('')
    setCode('')
  }
  return (
    <Card title="Email">
      {open ? (
        <>
          <p>
            We send a code to the new address. After that, your other devices are signed out.
          </p>
          <form className="ac-row" onSubmit={submit} noValidate>
            {sentTo ? (
              <div className="ac-field">
                <label htmlFor="acCode">Six-digit code</label>
                <input key="code" id="acCode" className="code" inputMode="numeric" autoComplete="one-time-code" autoFocus value={code} onChange={(e) => setCode(codeDigits(e.target.value))} />
              </div>
            ) : (
              <div className="ac-field">
                <label htmlFor="acEmail">New email address</label>
                <input key="email" id="acEmail" autoFocus type="email" autoComplete="email" maxLength={254} spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
            )}
            <button className="btn" disabled={busy}>
              {sentTo ? (busy ? 'Checking…' : 'Confirm') : busy ? 'Sending…' : 'Send a code'}
            </button>
            <Cancel
              onClick={() => {
                close()
                setSaid(null)
              }}
            />
          </form>
        </>
      ) : (
        <Shown
          what="email address"
          value={me.email}
          note="You sign in with a code to this address."
          onChange={() => {
            setOpen(true)
            setSaid(null)
          }}
        />
      )}
      <Message said={said} />
    </Card>
  )
}

function DevicesCard() {
  const [devices, setDevices] = useState<Device[] | null>(null)
  const [busy, setBusy] = useState('')
  const [said, setSaid] = useState<Said | null>(null)
  const load = useCallback(async () => {
    const r = await backend<{ sessions: Device[] }>('GET', '/api/account/sessions')
    if (r.ok) setDevices(r.data.sessions)
    else if (r.status === 401) toLogin()
    else setSaid({ text: r.error, bad: true })
  }, [])
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the list comes from the server, after the page is drawn
    void load()
  }, [load])
  async function end(d: Device) {
    setBusy(d.id)
    const r = await backend('DELETE', `/api/account/sessions/${d.id}`)
    setBusy('')
    if (!r.ok && r.status === 401) return toLogin()
    setSaid(r.ok ? { text: `${d.device} is signed out.` } : { text: r.error, bad: true })
    await load()
  }
  async function everywhere() {
    setBusy('all')
    const r = await backend('POST', '/api/auth/sign-out-everywhere')
    if (r.ok || r.status === 401) return location.assign('/login')
    setBusy('')
    setSaid({ text: r.error, bad: true })
  }
  return (
    <Card title="Signed-in devices">
      <p>If you do not know one of these, sign it out.</p>
      {devices ? (
        <ul className="ac-devices">
          {devices.map((d) => (
            <li key={d.id}>
              <div>
                <b>{d.device}</b>
                <span>{d.current ? 'This device' : `Last used ${when(d.lastSeenAt)}`}</span>
              </div>
              {d.current ? null : (
                <button type="button" className="link" disabled={!!busy} onClick={() => void end(d)} aria-label={`Sign out ${d.device}, last used ${when(d.lastSeenAt)}`}>
                  {busy === d.id ? 'Signing out…' : 'Sign out'}
                </button>
              )}
            </li>
          ))}
        </ul>
      ) : said ? null : (
        <p>Loading your devices…</p>
      )}
      <Message said={said} />
      <button type="button" className="btn ghost" disabled={!!busy} onClick={() => void everywhere()}>
        {busy === 'all' ? 'Signing out…' : 'Sign out everywhere'}
      </button>
    </Card>
  )
}

export default function AccountPage() {
  const [me, setMe] = useState<Me | 'demo' | null>(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let live = true
    void (async () => {
      const account = await backend<Me>('GET', '/api/account')
      if (!live) return
      if (account.ok) return account.data.name ? setMe(account.data) : location.replace('/login')
      if (account.status !== 401) return setError(account.error)
      const who = await backend<{ demo: boolean }>('GET', '/api/auth')
      if (!live) return
      if (who.ok && who.data.demo) setMe('demo')
      else toLogin()
    })()
    return () => {
      live = false
    }
  }, [])

  async function signOut() {
    const r = await backend('DELETE', '/api/auth')
    if (r.ok) location.assign('/login')
    else setError(r.error)
  }

  return (
    <>
      <Sky />
      <div className="app">
        <header className="ac-top">
          <Link href="/" className="ac-brand">
            <span className="logo" aria-hidden="true" />
            <span>Nebula KnowLab</span>
          </Link>
          <div className="ac-actions">
            <button className="icon-btn" aria-label="Toggle light and dark theme" title="Toggle theme" onClick={toggleTheme}>
              <svg className="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
              </svg>
              <svg className="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
              </svg>
            </button>
            {me ? (
              <button className="link" onClick={() => void signOut()}>
                {me === 'demo' ? 'Leave the demo' : 'Sign out'}
              </button>
            ) : null}
          </div>
        </header>
        <main className="ac-main">
          {error ? (
            <p className="ac-said bad" role="alert">
              {error}
            </p>
          ) : null}
          {!me ? (
            error ? null : <p className="ac-lead">Opening your account…</p>
          ) : me === 'demo' ? (
            <>
              <h1>You are in the free demo</h1>
              <p className="ac-lead">It lasts 7 days. Make an account in that time and you keep what you did.</p>
              <Link href="/" className="btn">
                Go to my lessons
              </Link>
              <Link href="/login" className="btn ghost">
                Make an account
              </Link>
            </>
          ) : (
            <>
              <h1>Hello, {me.name}</h1>
              <p className="ac-lead">
                You are signed in, and there is nothing to fill in here.
                {me.roles.length && !me.roles.includes('admin') ? ' The Content Studio does not open for your role yet.' : ''}
              </p>
              <Link href="/" className="btn">
                Go to my lessons
              </Link>
              {/* a full page load: the Studio checks who they are first */}
              {me.roles.includes('admin') ? (
                <a href="/studio" className="btn ghost">
                  Open the Content Studio
                </a>
              ) : null}
              <NameCard
                me={me}
                onSaved={(name) => {
                  setMe({ ...me, name })
                  // their answers may still be in memory, and would be saved again with the old name
                  if (store.get().name) store.update((s) => void (s.name = name.trim()))
                }}
              />
              <EmailCard me={me} onChanged={(email) => setMe({ ...me, email })} />
              {/* a new email signs out the other devices: read the list again */}
              <DevicesCard key={me.email} />
            </>
          )}
        </main>
      </div>
    </>
  )
}
