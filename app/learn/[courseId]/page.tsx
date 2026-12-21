import { Suspense } from 'react'
import { notFound, redirect } from 'next/navigation'
import { PLAYER_COURSE_IDS } from '@/lib/server/course/content'

/* The discovery hunt has been retired. Old /learn/<id> links now open the
   course in the six-stage module player. */

export function generateStaticParams() {
  return PLAYER_COURSE_IDS.map((courseId) => ({ courseId }))
}

export default function LearnRedirect({ params }: PageProps<'/learn/[courseId]'>) {
  return (
    <Suspense fallback={null}>
      <Go params={params} />
    </Suspense>
  )
}

async function Go({ params }: { params: PageProps<'/learn/[courseId]'>['params'] }): Promise<null> {
  const { courseId } = await params
  if (!PLAYER_COURSE_IDS.includes(courseId)) notFound()
  redirect(`/course/${courseId}`)
  return null
}
