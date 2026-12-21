import { Suspense } from 'react'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { NEBULA_COURSES } from '@/lib/data'
import { PLAYER_COURSE_IDS } from '@/lib/server/course/content'
import CoursePlayer from '@/components/course/CoursePlayer'
import './course.css'
import './theme.css'

/** Only courses with six-stage module content get a page. */
export function generateStaticParams() {
  return PLAYER_COURSE_IDS.map((courseId) => ({ courseId }))
}

export async function generateMetadata({ params }: PageProps<'/course/[courseId]'>): Promise<Metadata> {
  const { courseId } = await params
  const c = NEBULA_COURSES.find((x) => x.id === courseId)
  return {
    title: `${c ? c.title : 'Course'} · Nebula KnowLab`,
    description: 'Modules in six stages: problem hook, concept videos, worked example, guided practice, scenario lab and quiz.',
  }
}

type Params = PageProps<'/course/[courseId]'>['params']

// params are read inside <Suspense>, so navigations show the shell straight away
export default function CoursePage({ params }: PageProps<'/course/[courseId]'>) {
  return (
    <Suspense fallback={null}>
      <Course params={params} />
    </Suspense>
  )
}

async function Course({ params }: { params: Params }) {
  const { courseId } = await params
  if (!PLAYER_COURSE_IDS.includes(courseId)) notFound()
  return <CoursePlayer courseId={courseId} />
}
