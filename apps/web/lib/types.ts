import type { Chip } from '@knowlab/shared/learner-types'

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

export type SwipeDir = 'yes' | 'no' | 'pass'

export type StyleArt = 'compare' | 'timer' | 'sheet' | 'leap' | 'attempt' | 'spaced' | 'drill'

export interface StyleMeta {
  id: string
  name: string
  gets: string
  art: StyleArt
  g: [string, string]
}

export interface StyleCard extends StyleMeta {
  tag: string
  title: string
  body: string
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
  /** learning-style answers: 1 = yes, 0 = no, null = skipped; missing key = not seen yet */
  styles: Record<string, 0 | 1 | null>
  idx: number
  deckDone: boolean
  tutoring: boolean
  tutSeen: boolean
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
