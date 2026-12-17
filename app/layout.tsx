import type { Metadata } from 'next'
import Script from 'next/script'
import { DM_Sans, Ubuntu } from 'next/font/google'
import './globals.css'
import '@/components/loader/host.css'
// the games' stylesheet travels with the app's; their script is loaded from the same folder only when needed
import '@/public/loader/cognitive-loader.css'
import { loaderBoot } from '@/components/loader/boot'
import LoaderReady from '@/components/loader/LoaderReady'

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
        {/* brain games stand in for a slow page start: this runs while the page is read, before any app code */}
        <script id="loader-boot" dangerouslySetInnerHTML={{ __html: loaderBoot }} />
        {children}
        {/* beforeInteractive: injected into the initial HTML, runs before hydration */}
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeInit }} />
        <LoaderReady />
      </body>
    </html>
  )
}
