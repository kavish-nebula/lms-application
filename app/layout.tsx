import type { Metadata } from 'next'
import Script from 'next/script'
import { DM_Sans, Ubuntu } from 'next/font/google'
import './globals.css'

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm',
  display: 'swap',
})

const ubuntu = Ubuntu({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-ubuntu',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Nebula KnowLab Onboarding',
  description: 'Learning that orbits around you.',
}

// Set theme before first paint to avoid a flash. Runs during HTML parsing,
// before the app markup below it is rendered.
const themeInit = `(function () {
  var p = new URLSearchParams(location.search), t = p.get('theme');
  if (!t && !p.has('embed')) { try { t = localStorage.getItem('nkl-theme'); } catch (e) {} }
  if (!t) t = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
})();`

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${dmSans.variable} ${ubuntu.variable}`}>
      <body data-step="-1">
        {children}
        {/* beforeInteractive: injected into the initial HTML, runs before hydration */}
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInit }} />
      </body>
    </html>
  )
}
