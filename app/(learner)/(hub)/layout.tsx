import LearnerShell from '@/components/learner/LearnerShell'

/** The learner's pages around the modules: path, library, review and the goal project. */
export default function LearnerHubLayout({ children }: LayoutProps<'/'>) {
  return <LearnerShell>{children}</LearnerShell>
}
