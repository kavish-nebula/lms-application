import 'server-only'
import type { SrcCourse } from './types'
import { AI_COURSE, TEMPLATE_COURSE } from './template'

const COURSES: Record<string, SrcCourse> = {
  [AI_COURSE.id]: AI_COURSE,
  [TEMPLATE_COURSE.id]: TEMPLATE_COURSE,
}

export const courseSource = (courseId: string): SrcCourse | null => COURSES[courseId] ?? null

/** Courses that open in the six-stage module player at /course/<id>. */
export const PLAYER_COURSE_IDS = Object.keys(COURSES)
