import { FIELDS } from '../fields.ts'
import type { LearnerProfile } from '../learner-types.ts'
import { cleanNeeds } from '../needs.ts'
import { DEFAULT_PREFS } from '../rules.ts'
import type { PlayerPrefs } from '../types.ts'
import type { LearnerState } from './ports.ts'

/* ───────── Profile validation: never trust what the browser sends ───────── */

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')
const int = (v: unknown, lo: number, hi: number, dflt: number) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : dflt

/** The learning-style cards of before: no longer asked, but what somebody answered still counts. */
const STYLE_CARDS = ['expert', 'short', 'cheat', 'testout', 'tryfirst', 'spaced', 'practice']

export function cleanProfile(raw: unknown): LearnerProfile | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const field = FIELDS.find((f) => f.id === r.field) ?? null
  const role = field?.roles.find((x) => x.id === r.role) ?? null

  const chips = Array.isArray(r.chips)
    ? r.chips
        .filter((c): c is { label: string; topic: boolean } => !!c && typeof c === 'object' && typeof (c as { label?: unknown }).label === 'string')
        .slice(0, 12)
        .map((c) => ({ label: c.label.slice(0, 48), topic: !!c.topic }))
    : []

  const styles: Record<string, 0 | 1 | null> = {}
  if (r.styles && typeof r.styles === 'object') {
    for (const k of STYLE_CARDS) {
      const v = (r.styles as Record<string, unknown>)[k]
      if (v === 0 || v === 1 || v === null) styles[k] = v
    }
  }

  const enrolled: Record<string, true> = {}
  if (r.enrolled && typeof r.enrolled === 'object') {
    for (const k of Object.keys(r.enrolled).slice(0, 50)) if (/^[a-z0-9-]{1,32}$/.test(k)) enrolled[k] = true
  }

  return {
    name: str(r.name, 40).trim(),
    field: field?.id ?? null,
    fieldOther: field?.id === 'other' ? str(r.fieldOther, 60) : '',
    role: role?.id ?? null,
    roleOther: role?.id === 'else' ? str(r.roleOther, 60) : '',
    goalText: str(r.goalText, 300),
    chips,
    hours: int(r.hours, 1, 20, 5),
    weeks: int(r.weeks, 4, 52, 12),
    rhythmDone: !!r.rhythmDone,
    needs: cleanNeeds(r.needs),
    styles,
    enrolled,
    max: int(r.max, -1, 8, -1),
  }
}

/** Saves the first answers. */
export function saveAnswers(r: LearnerState, profile: LearnerProfile) {
  // answering again resets the switches that answer governs, so the newest answer wins over an old hand-set one
  const before = r.profile?.styles ?? {}
  const governs: Record<string, keyof PlayerPrefs> = { testout: 'offerPrecheck', tryfirst: 'tryFirst', cheat: 'cheatSheet', spaced: 'spacedReview' }
  for (const [card, pref] of Object.entries(governs)) if (r.prefs && before[card] !== profile.styles[card]) delete r.prefs[pref]
  if (r.prefs && r.profile?.needs?.experience?.[0] !== profile.needs?.experience?.[0]) {
    delete r.prefs.offerPrecheck
    delete r.prefs.tryFirst
  }
  r.profile = profile
}

/** The switches in what the browser sent: only known ones, with true or false. */
export function cleanPrefs(raw: unknown): Partial<PlayerPrefs> {
  const body = (raw ?? {}) as Record<string, unknown>
  const patch: Partial<PlayerPrefs> = {}
  for (const k of Object.keys(DEFAULT_PREFS) as (keyof PlayerPrefs)[]) if (typeof body[k] === 'boolean') patch[k] = body[k]
  return patch
}
