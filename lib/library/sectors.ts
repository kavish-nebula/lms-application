/* ───────── Fields of work ─────────
   The fields a module can be set in. They are the onboarding fields (FIELDS in
   lib/data.ts), except that "Something else" has no version of its own: people
   who type their field are matched by what they typed, and everyone else gets
   the general version. No imports, so scripts can load this file in Node. */

export const SECTORS = ['general', 'health', 'finance', 'it', 'mfg', 'mkt', 'edu', 'pub'] as const
export type SectorId = (typeof SECTORS)[number]

export const SECTOR_LABEL: Record<SectorId, string> = {
  general: 'Any workplace',
  health: 'Healthcare',
  finance: 'Finance',
  it: 'IT and software',
  mfg: 'Manufacturing',
  mkt: 'Marketing and sales',
  edu: 'Education',
  pub: 'Public services',
}

export const isSector = (v: unknown): v is SectorId => SECTORS.includes(v as SectorId)

/* What people type when their field is not on the list. The first match wins, so the narrower words come first. */
const TYPED: [SectorId, RegExp][] = [
  ['health', /\b(health|doctors?\b|physician|nurs(e|es|ing)\b|medic|clinic|hospitals?\b|dent(al|ist)|pharma|physio|surg(ery|eon|ical)|midwi|paramedic|therap(y|ist)|care home|social care|veterinar|vet\b|optom|radiolog)/i],
  ['finance', /\b(financ|account(ing|ancy|ants?)\b|bank(s|ing|er)?\b|audit(s|or|ors|ing)?\b|insur(ance|er)|tax(es|ation)?\b|invest(ment|ments|or|ors|ing)\b|bookkeep|payroll|actuar|treasury|mortgage)/i],
  ['it', /\b(software|programm(er|ers|ing)\b|information technology|it support|cyber|devops|web dev|developer|data scien|data engineer|machine learning|sysadmin)/i],
  ['edu', /\b(teach(er|ers|ing)?\b|educat|schools?\b|universit|colleges?\b|tutor|lectur|academi)/i],
  ['mfg', /\b(manufactur|factor(y|ies)\b|production line|machin(ist|ing|e operat)|assembly|plant operat)/i],
  ['mkt', /\b(marketing|sales\b|advertis|brand(s|ing)?\b|public relations)/i],
  ['pub', /\b(government|council|civil serv|public serv|public sector|municipal|ministry)/i],
]

export function sectorFromText(text: string): SectorId | null {
  return TYPED.find(([, re]) => re.test(text))?.[0] ?? null
}

/** The field a learner works or studies in, or null when they have not said or it fits none of ours. */
export function sectorOf(p: { field: string | null; fieldOther: string; role?: string | null; roleOther: string } | null | undefined): SectorId | null {
  if (!p?.field) return null
  if (p.field === 'other') return sectorFromText(p.fieldOther) ?? sectorFromText(p.roleOther)
  return isSector(p.field) && p.field !== 'general' ? p.field : null
}
