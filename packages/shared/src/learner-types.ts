export interface Chip {
  label: string
  topic: boolean
}

/** The onboarding answers, as saved against the learner (see lib/profile-sync.ts). */
export interface LearnerProfile {
  name: string
  field: string | null
  fieldOther: string
  role: string | null
  roleOther: string
  goalText: string
  chips: Chip[]
  hours: number
  weeks: number
  rhythmDone: boolean
  styles: Record<string, 0 | 1 | null>
  /** how far through the style deck they got (mirrors OnboardingState.idx) */
  styleIdx: number
  deckDone: boolean
  tutSeen: boolean
  enrolled: Record<string, true>
  /** highest onboarding step reached */
  max: number
}

/** Whether they have been through the first questions (name, field, role and so on) as far as their dashboard, which is step 7. */
export const questionsDone = (p: LearnerProfile | null | undefined) => !!p && p.max >= 7
