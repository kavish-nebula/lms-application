import type { Metadata } from 'next'
import ReviewPage from '@/components/learner/ReviewPage'

export const metadata: Metadata = { title: 'Review · Nebula KnowLab' }

export default function Page() {
  return <ReviewPage />
}
