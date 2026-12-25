import { Suspense } from 'react'
import ModuleEditor from '@/components/studio/ModuleEditor'

type Params = PageProps<'/studio/modules/[id]'>['params']

export default function StudioModulePage({ params }: PageProps<'/studio/modules/[id]'>) {
  return (
    <Suspense fallback={null}>
      <Editor params={params} />
    </Suspense>
  )
}

async function Editor({ params }: { params: Params }) {
  const { id } = await params
  return <ModuleEditor id={id} />
}
