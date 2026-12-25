import { Suspense } from 'react'
import { Editions } from '@/components/studio/Editions'

type Params = PageProps<'/studio/modules/[id]/editions'>['params']

/** Which fields a module is written for: read each version next to the general one, then approve it. */
export default function StudioEditionsPage({ params }: PageProps<'/studio/modules/[id]/editions'>) {
  return (
    <Suspense fallback={null}>
      <Fields params={params} />
    </Suspense>
  )
}

async function Fields({ params }: { params: Params }) {
  const { id } = await params
  return <Editions id={id} />
}
