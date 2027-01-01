import '../course/[courseId]/course.css'
import '../course/[courseId]/theme.css'
import '../styles/library.css'
import '../styles/figure.css'
import '../styles/scenes.css'
import '../styles/focus.css'

/** Learner pages built on the module library: one look, shared with the course player. */
export default function LearnerLayout({ children }: LayoutProps<'/'>) {
  return children
}
