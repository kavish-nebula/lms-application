import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import AccountPage from '@/components/account/AccountPage'
import './account.css'

export const metadata: Metadata = { title: 'My account · Nebula KnowLab' }

export default function Page() {
  // accounts as they are here exist only on the new backend
  if (!process.env.BACKEND_URL) notFound()
  return <AccountPage />
}
