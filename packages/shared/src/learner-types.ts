import type { Needs } from './needs.ts'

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
  /** the seven questions about what they need (needs.ts) */
  needs?: Needs
  /** answers to the learning-style cards that the seven questions replaced: still respected, no longer asked */
  styles: Record<string, 0 | 1 | null>
  enrolled: Record<string, true>
  /** highest onboarding step reached */
  max: number
}

/** Whether they have been through the first questions (name, field, role and so on) as far as their dashboard, which is step 7. */
export const questionsDone = (p: LearnerProfile | null | undefined) => !!p && p.max >= 7
