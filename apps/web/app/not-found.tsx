import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Page not found · Nebula KnowLab' }

/** Any address that leads nowhere: the app's own look, and a way back. */
export default function NotFound() {
  return (
    <main style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center' }}>
      <span className="logo" aria-hidden="true" style={{ width: 88 }} />
      <div className="eyebrow">Page not found</div>
      <h1 className="title">
        Nothing orbits <em>here</em>.
      </h1>
      <p className="sub">The address may be mistyped, or the page may have moved.</p>
      <Link href="/" className="btn" style={{ textDecoration: 'none' }}>
        Go to my home page
      </Link>
    </main>
  )
}
