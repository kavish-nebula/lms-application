import type { Metadata } from 'next'
import { Suspense } from 'react'
import ModulePlayer from '@/components/module/ModulePlayer'

export const metadata: Metadata = { title: 'Module · Nebula KnowLab' }

type Params = PageProps<'/module/[moduleId]'>['params']

/** One module from the library. The player loads it for this learner and keeps their progress on the server. */
export default function ModulePage({ params }: PageProps<'/module/[moduleId]'>) {
  return (
    <Suspense fallback={null}>
      <Module params={params} />
    </Suspense>
  )
}

async function Module({ params }: { params: Params }) {
  const { moduleId } = await params
  return <ModulePlayer base={`/api/module/${encodeURIComponent(moduleId)}`} />
}
