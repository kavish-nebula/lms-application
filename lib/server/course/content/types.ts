import 'server-only'
import type { PublicCapstone, Slot } from '@/lib/course/types'

/* Authoring shapes for structured courses. These include answer keys, option
   rationales and quiz review pointers, so they never leave the server. */

export interface SrcOption {
  key: string
  text: string
  correct?: boolean
  /** why this option is right or wrong; shown as feedback */
  rationale: Slot
}

export interface SrcItem {
  key: string
  prompt: Slot
  options: SrcOption[]
  /** tiered hints, gentlest first */
  hints: Slot[]
  /** quiz only: which part of the module to review when this is missed */
  review?: string
}

export interface SrcScenarioOption {
  key: string
  text: string
  expert: boolean
  consequence: Slot
}

export interface SrcModule {
  key: string
  title: Slot
  objectives: Slot[]
  hook: { scenario: Slot; question: Slot; objective: Slot }
  /** the concept stage: one subtopic per entry, each with its lesson video */
  videos: { key: string; code?: string; title: Slot; goal: Slot; concepts: Slot[]; duration?: string; script: Slot; src?: string }[]
  worked: { problem: Slot; steps: { key: string; title: Slot; body: Slot }[]; takeaway: Slot; yourTurn: Slot }
  practice: SrcItem[]
  scenario: { title: Slot; context: Slot; decision: Slot; options: SrcScenarioOption[]; debrief: Slot }
  /** each variant is a full question set; a retry moves to the next variant */
  quiz: { passPct: number; variants: SrcItem[][] }
}

export interface SrcCourse {
  id: string
  version: number
  title: string
  /** true while every slot is still a placeholder */
  template: boolean
  modules: SrcModule[]
  /** holds no answer keys, so it is sent as it is (plus a step id) */
  capstone: Omit<PublicCapstone, 'stepId'>
  /** one question set across the course; answer keys stay here */
  final: { passPct: number; questions: SrcItem[] }
}
