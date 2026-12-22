import type { Metadata } from 'next'
import { Suspense } from 'react'
import CertificatePage from '@/components/learner/CertificatePage'

export const metadata: Metadata = { title: 'Certificate · Nebula KnowLab', robots: { index: false } }

type Params = PageProps<'/certificate/[id]'>['params']

export default function Page({ params }: PageProps<'/certificate/[id]'>) {
  return (
    <Suspense fallback={null}>
      <Cert params={params} />
    </Suspense>
  )
}

async function Cert({ params }: { params: Params }) {
  const { id } = await params
  return <CertificatePage id={id} />
}
