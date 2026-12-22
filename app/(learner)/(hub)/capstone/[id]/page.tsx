import type { Metadata } from 'next'
import { Suspense } from 'react'
import CapstonePage from '@/components/learner/CapstonePage'

export const metadata: Metadata = { title: 'Goal project · Nebula KnowLab' }

type Params = PageProps<'/capstone/[id]'>['params']

export default function Page({ params }: PageProps<'/capstone/[id]'>) {
  return (
    <Suspense fallback={null}>
      <Capstone params={params} />
    </Suspense>
  )
}

async function Capstone({ params }: { params: Params }) {
  const { id } = await params
  return <CapstonePage id={id} />
}
