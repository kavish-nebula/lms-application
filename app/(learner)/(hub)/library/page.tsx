import type { Metadata } from 'next'
import LibraryPage from '@/components/learner/LibraryPage'

export const metadata: Metadata = { title: 'Library · Nebula KnowLab' }

export default function Page() {
  return <LibraryPage />
}
