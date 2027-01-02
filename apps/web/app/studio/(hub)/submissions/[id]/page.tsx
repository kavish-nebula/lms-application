import { Suspense } from 'react'
import { SubmissionReview } from '@/components/studio/Submissions'

type Params = PageProps<'/studio/submissions/[id]'>['params']

export default function StudioSubmissionPage({ params }: PageProps<'/studio/submissions/[id]'>) {
  return (
    <Suspense fallback={null}>
      <Review params={params} />
    </Suspense>
  )
}

async function Review({ params }: { params: Params }) {
  const { id } = await params
  return <SubmissionReview id={id} />
}
