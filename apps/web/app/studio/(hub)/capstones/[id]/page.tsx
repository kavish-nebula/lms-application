import { Suspense } from 'react'
import CapstoneEditor from '@/components/studio/CapstoneEditor'

type Params = PageProps<'/studio/capstones/[id]'>['params']

export default function StudioCapstonePage({ params }: PageProps<'/studio/capstones/[id]'>) {
  return (
    <Suspense fallback={null}>
      <Editor params={params} />
    </Suspense>
  )
}

async function Editor({ params }: { params: Params }) {
  const { id } = await params
  return <CapstoneEditor id={id} />
}
