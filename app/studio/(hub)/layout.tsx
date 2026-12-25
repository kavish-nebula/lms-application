import StudioShell from '@/components/studio/StudioShell'

export default function StudioHubLayout({ children }: LayoutProps<'/studio'>) {
  return <StudioShell>{children}</StudioShell>
}
