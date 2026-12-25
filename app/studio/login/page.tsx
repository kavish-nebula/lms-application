import { redirect } from 'next/navigation'

/** The Studio no longer has its own sign-in: everyone signs in on one page. */
export default function StudioLoginPage() {
  redirect('/login')
}
