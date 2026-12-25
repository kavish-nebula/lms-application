import type { Metadata } from 'next'
import PathPage from '@/components/learner/PathPage'

export const metadata: Metadata = { title: 'My path · Nebula KnowLab' }

export default function Page() {
  return <PathPage />
}
