import type { Chip } from '@knowlab/shared/learner-types'
import type { Needs } from '@knowlab/shared/needs'

export type { Chip }

export type RoleKind = 'pro' | 'lead' | 'student'

export interface Role {
  id: string
  label: string
  kind: RoleKind
  tools: string[]
}

export interface Field {
  id: string
  label: string
  icon: string
  roles: Role[]
  tools: string[]
}

/** The whole onboarding flow lives in one state object. */
export interface OnboardingState {
  step: number
  /** highest step reached — gates which progress segments are clickable */
  max: number
  /** the screen that is currently animating out (kept for ~700ms before being hidden) */
  leaving: number | null
  name: string
  field: string | null
  fieldOther: string
  role: string | null
  roleOther: string
  goalText: string
  chips: Chip[]
  /** bumped when chips are replaced wholesale, so the chip nodes re-create and replay their pop animation */
  chipsNonce: number
  hours: number
  weeks: number
  rhythmDone: boolean
  /** bumped every time the rhythm screen is entered, restarting the timeline grow animation */
  rhythmKey: number
  /** the seven questions about what they need, and which one is on screen (NEEDS.length = the closing card) */
  needs: Needs
  needAt: number
  /** answers to the learning-style cards of before: kept as they were, no longer asked */
  styles: Record<string, 0 | 1 | null>
  /** where to return after an edit jump */
  returnTo: number | null
  snap: Record<number, boolean>
  drawerOpen: boolean
  greeting: string
  /** courses the learner has started in the catalog (step 8) */
  enrolled: Record<string, true>
  /** the course currently open in the player (step 9); null = none */
  activeCourse: string | null
  /** course-catalog filters + which preview is open; shared by the page and the header Explore menu */
  catalog: {
    q: string
    topic: string
    level: string
    cert: boolean
    fit: '' | 'expert' | 'short' | 'cheat'
    previewId: string | null
  }
}
