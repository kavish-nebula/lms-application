import { Suspense } from 'react'
import ModulePlayer from '@/components/module/ModulePlayer'

type Params = PageProps<'/studio/modules/[id]/preview'>['params']

/** The working draft, played exactly as a learner would see it. Progress here is a sandbox. */
export default function StudioPreviewPage({ params }: PageProps<'/studio/modules/[id]/preview'>) {
  return (
    <Suspense fallback={null}>
      <Preview params={params} />
    </Suspense>
  )
}

async function Preview({ params }: { params: Params }) {
  const { id } = await params
  const safe = encodeURIComponent(id)
  return <ModulePlayer base={`/api/studio/modules/${safe}/preview`} exit={{ href: `/studio/modules/${safe}`, label: 'Editor' }} />
}
