import type { Metadata } from 'next'
import '../course/[courseId]/course.css'
import '../course/[courseId]/theme.css'
import '../styles/library.css'
import '../styles/figure.css'
import '../styles/scenes.css'
import '../styles/focus.css'
import '../styles/studio.css'

export const metadata: Metadata = {
  title: 'Content Studio · Nebula KnowLab',
  robots: { index: false, follow: false },
}

/** The admin side: where modules and capstones are written, reviewed and published. */
export default function StudioLayout({ children }: LayoutProps<'/studio'>) {
  return children
}
