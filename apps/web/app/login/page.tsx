import type { Metadata } from 'next'
import CodeLogin from '@/components/login/CodeLogin'
import LoginScreen from '@/components/login/LoginScreen'
import './login.css'

export const metadata: Metadata = {
  title: 'Sign in · Nebula KnowLab',
  description: 'Sign in to Nebula KnowLab, or create your account.',
}

export default function LoginPage() {
  // with the new backend: a code by email. Without it: the password form of before (specs/004-backend-sign-in)
  return process.env.BACKEND_URL ? <CodeLogin /> : <LoginScreen />
}
