import type { Metadata } from 'next'
import LoginScreen from '@/components/login/LoginScreen'
import './login.css'

export const metadata: Metadata = {
  title: 'Sign in · Nebula KnowLab',
  description: 'Sign in to Nebula KnowLab, or create your account.',
}

export default function LoginPage() {
  return <LoginScreen />
}
