import type { Field, Role, StyleArt, StyleCard, StyleMeta, SwipeDir } from './types'
import { cap } from './env'

/* ───────── Icon markup (inner SVG strings, rendered through <Ic/>) ───────── */

export const CHECK_P = '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
export const PERSON_P = '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'
export const PENCIL_P = '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>'
export const ARROW_P = '<path d="M5 12h14M13 6l6 6-6 6"/>'
export const PLAY_P = '<path d="M8 5.5v13l10-6.5z"/>'

/* ───────── Data: field → role ─────────
   Each field has its own roles. (An older version also carried per-role tool
   suggestions; the tools step is gone but the shape is kept.) */

const R = (id: string, label: string, kind: Role['kind'] = 'pro', tools: string[] = []): Role => ({ id, label, kind, tools })
const STU = R('stu', 'I’m a student', 'student', ['Learning portal', 'Notes app'])
const ELSE = R('else', 'Something else', 'pro')

export const FIELDS: Field[] = [
  {
    id: 'health',
    label: 'Healthcare',
    icon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    roles: [
      R('clin', 'Clinician'),
      R('cadmin', 'Clinic administrator', 'pro', ['Billing software']),
      R('lab', 'Lab or pharmacy staff', 'pro', ['Lab system', 'Stock tracker']),
      R('ops', 'Operations manager', 'lead', ['Staff rota', 'Dashboards']),
      STU,
      ELSE,
    ],
    tools: ['Patient records', 'Appointment booking', 'Email', 'Spreadsheets', 'Video calls', 'AI chatbot'],
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
    roles: [
      R('acc', 'Accountant', 'pro', ['Accounting software']),
      R('fa', 'Financial analyst', 'pro', ['BI dashboards']),
      R('bank', 'Banking or advisory', 'pro', ['CRM']),
      R('fm', 'Finance manager', 'lead', ['Budgeting tool']),
      STU,
      ELSE,
    ],
    tools: ['Spreadsheets', 'Accounting software', 'ERP system', 'Email', 'Video calls', 'AI chatbot'],
  },
  {
    id: 'it',
    label: 'IT and software',
    icon: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
    roles: [
      R('dev', 'Software developer', 'pro', ['Code editor', 'Git']),
      R('qa', 'QA or tester', 'pro', ['Test runner', 'Bug tracker']),
      R('sup', 'IT support', 'pro', ['Ticketing system', 'Remote desktop']),
      R('data', 'Data or analytics', 'pro', ['SQL', 'Notebooks']),
      R('em', 'Engineering manager', 'lead', ['Roadmap tool']),
      STU,
      ELSE,
    ],
    tools: ['Issue tracker', 'Cloud console', 'Terminal', 'Team chat', 'AI coding assistant', 'Email'],
  },
  {
    id: 'mfg',
    label: 'Manufacturing',
    icon: '<path d="M3 20V10l5 3v-3l5 3V6h3l1 4h4v10z"/><path d="M7 16h2M12 16h2M17 16h1"/>',
    roles: [
      R('op', 'Production operator', 'pro', ['Machine panels']),
      R('qe', 'Quality engineer', 'pro', ['Inspection reports']),
      R('mt', 'Maintenance technician', 'pro', ['Maintenance logs']),
      R('sc', 'Supply chain planner', 'pro', ['Inventory system']),
      R('pm', 'Plant manager', 'lead', ['Production dashboards']),
      STU,
      ELSE,
    ],
    tools: ['ERP system', 'Spreadsheets', 'Shift reports', 'Email', 'Video calls', 'AI chatbot'],
  },
  {
    id: 'mkt',
    label: 'Marketing and sales',
    icon: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    roles: [
      R('me', 'Marketing executive', 'pro', ['Social media']),
      R('sr', 'Sales representative', 'pro', ['CRM']),
      R('cc', 'Content creator', 'pro', ['Design tools']),
      R('gp', 'Growth or performance', 'pro', ['Ad platforms']),
      R('mm', 'Marketing or sales manager', 'lead', ['Dashboards']),
      STU,
      ELSE,
    ],
    tools: ['CRM', 'Email campaigns', 'Analytics', 'Spreadsheets', 'Video calls', 'AI chatbot'],
  },
  {
    id: 'edu',
    label: 'Education',
    icon: '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6z"/><path d="M12 6v14.5"/>',
    roles: [
      R('tch', 'Teacher', 'pro', ['Quiz tools']),
      R('lec', 'Lecturer or professor', 'pro', ['Research databases']),
      R('sa', 'School administrator', 'pro', ['Student records']),
      R('id', 'Instructional designer', 'pro', ['Course builder']),
      R('hod', 'Head of department', 'lead', ['Timetabling']),
      STU,
      ELSE,
    ],
    tools: ['Learning portal', 'Slides', 'Video calls', 'Spreadsheets', 'Email', 'AI chatbot'],
  },
  {
    id: 'pub',
    label: 'Public services',
    icon: '<path d="M3 9l9-5 9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    roles: [
      R('fd', 'Front-desk officer', 'pro', ['Appointment booking']),
      R('cw', 'Case worker', 'pro', ['Case management system']),
      R('po', 'Policy officer', 'pro', ['Research databases']),
      R('dh', 'Department head', 'lead', ['Performance dashboards']),
      STU,
      ELSE,
    ],
    tools: ['Case management system', 'Document system', 'Online forms', 'Email', 'Spreadsheets', 'Video calls'],
  },
  {
    id: 'other',
    label: 'Something else',
    icon: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
    roles: [
      R('ic', 'Individual contributor'),
      R('tl', 'Team lead', 'lead'),
      R('mgr', 'Manager', 'lead', ['Dashboards']),
      R('own', 'Business owner', 'lead', ['Accounting software']),
      STU,
      ELSE,
    ],
    tools: ['Email', 'Spreadsheets', 'Documents', 'Video calls', 'Project boards', 'AI chatbot'],
  },
]

export const ROLE_IC: Record<string, string> = {
  pro: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  lead: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14c2.2.6 3.5 2.8 3.5 6"/>',
  student: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
  else: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
}

export const roleIcon = (r: Role): string => ROLE_IC[r.id === 'else' ? 'else' : r.kind]

/* ───────── Learning-style cards for the swipe step ───────── */

export const STYLE_META: StyleMeta[] = [
  { id: 'expert', name: 'Expert answers', gets: 'a model answer next to yours after each exercise', art: 'compare', g: ['#335a64', '#7fa3a8'] },
  { id: 'short', name: 'Short lessons', gets: 'lessons under 10 minutes, with a quick check-in', art: 'timer', g: ['#3f1932', '#592d58'] },
  { id: 'cheat', name: 'Cheat sheets', gets: 'a one-page cheat sheet at the end of each lesson', art: 'sheet', g: ['#a63826', '#c7a699'] },
]

export const STYLE_N = STYLE_META.length

const TXT: Record<string, [string, string, string]> = {
  expert: ['Feedback', 'I like seeing how my answer compares to an expert’s.', 'If this is you, you’ll see a model answer next to yours after each exercise.'],
  short: ['Focus', 'My mind wanders after 10 minutes.', 'If this is you, lessons stay under 10 minutes, with a quick check-in partway.'],
  cheat: ['Review', 'I like a one-page cheat sheet at the end.', 'If this is you, every lesson ends with a one-page summary you can keep.'],
}

export const styleCards = (): StyleCard[] =>
  STYLE_META.map((m) => ({ ...m, tag: TXT[m.id][0], title: TXT[m.id][1], body: TXT[m.id][2] }))

/** Full card artwork, keyed by art id. */
export const ART: Record<StyleArt, string> = {
  compare:
    '<svg viewBox="0 0 200 120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="28" y="14" width="64" height="92" rx="9" fill="#fff" fill-opacity=".14"/><rect x="108" y="14" width="64" height="92" rx="9" fill="#fff" fill-opacity=".3"/><path d="M40 34h40M40 48h28M40 62h34" opacity=".7"/><path d="M120 34h40M120 48h40M120 62h26" opacity=".95"/><path d="M126 84l9 9 18-18" stroke-width="5"/><path d="M96 60h8" opacity=".6"/></svg>',
  timer:
    '<svg viewBox="0 0 200 120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><circle cx="100" cy="66" r="40" fill="#fff" fill-opacity=".14"/><path d="M100 26a40 40 0 0 1 34.6 20" stroke-width="7"/><path d="M100 66V44M100 66l15 9" stroke-width="4"/><path d="M88 12h24M100 12v14"/><circle cx="100" cy="66" r="4" fill="#fff" stroke="none"/></svg>',
  sheet:
    '<svg viewBox="0 0 200 120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="62" y="6" width="76" height="108" rx="9" fill="#fff" fill-opacity=".18"/><path d="M76 26h40" stroke-width="5"/><path d="M76 48l5 5 9-9M98 49h26M76 70l5 5 9-9M98 71h26M76 92l5 5 9-9M98 93h18" opacity=".9"/></svg>',
}

/** Swipe demo: three dummy cards are swiped right, left and up before the real deck appears. */
export interface TutStep {
  dir: SwipeDir
  x: number
  y: number
  how: string
  word: string
  arrow: string
  g: [string, string]
}

export const TUT: TutStep[] = [
  { dir: 'yes', x: 1, y: 0, how: 'Swipe right', word: 'Yes', arrow: 'M5 12h14M13 6l6 6-6 6', g: ['#335a64', '#7fa3a8'] },
  { dir: 'no', x: -1, y: 0, how: 'Swipe left', word: 'No', arrow: 'M19 12H5M11 6l-6 6 6 6', g: ['#3f1932', '#592d58'] },
  { dir: 'pass', x: 0, y: -1, how: 'Swipe up', word: 'Skip', arrow: 'M12 19V5M6 11l6-6 6 6', g: ['#a63826', '#c7a699'] },
]

/** Small status icons for the answer rows. */
export const ST_IC: Record<'y' | 'n' | 's', string> = {
  y: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  n: '<path d="M6 6l12 12M18 6L6 18"/>',
  s: '<path d="M12 19V5M6 11l6-6 6 6"/>',
}

/* ───────── Goal parsing: turn free text into topic + intent chips ───────── */

interface Rule {
  re: RegExp
  label: string
}

const TOPIC_RULES: Rule[] = [
  { re: /\bux\b|\bui\b|user experience|figma|interaction design|product design/i, label: 'UX Design' },
  { re: /visuali[sz]|dashboard|chart|\bviz\b|tableau|power ?bi/i, label: 'Data Viz' },
  { re: /data|analytic|sql|excel|python|statistic/i, label: 'Data Analytics' },
  { re: /\bweb\b|front ?end|react|javascript|\bjs\b|html|css|web app|full ?stack/i, label: 'Web Dev' },
  { re: /\bai\b|\bml\b|machine learning|deep learning|\bllm|neural/i, label: 'AI & ML' },
  { re: /aws|cloud|azure|gcp|devops|kubernetes/i, label: 'Cloud' },
  { re: /product manag|\bpm\b|business|startup|marketing|strategy/i, label: 'Product' },
  { re: /graphic|visual design|brand|illustrat|typograph|\bdesign/i, label: 'Visual Design' },
]

const INTENT_RULES: Rule[] = [
  { re: /switch|career|\bjob\b|hired|new role|transition/i, label: 'Career switch' },
  { re: /exam|certif|\bpass\b/i, label: 'Certification' },
  { re: /portfolio|project|\bbuild\b|ship/i, label: 'Build projects' },
  { re: /master|advanced|expert|deep/i, label: 'Mastery' },
  { re: /fix|solve|problem|reduce|cut|improve|faster|stuck/i, label: 'Solve a problem' },
]

export function parse(text: string): { label: string; topic: boolean }[] {
  const out: { label: string; topic: boolean }[] = []
  TOPIC_RULES.forEach((r) => {
    if (r.re.test(text) && !(r.label === 'Visual Design' && out.some((c) => c.label === 'UX Design'))) {
      out.push({ label: r.label, topic: true })
    }
  })
  INTENT_RULES.forEach((r) => {
    if (r.re.test(text)) out.push({ label: r.label, topic: false })
  })
  if (!out.length) {
    const t = cap(text.trim())
    out.push({ label: t.length > 32 ? t.slice(0, 32).replace(/\s+\S*$/, '') + '…' : t, topic: false })
  }
  return out
}

/** Example goals typed into the placeholder, matched to the learner's field. */
export const PH_BY_FIELD: Record<string, string[]> = {
  health: ['patients waiting too long at the front desk', 'reading lab reports faster', 'writing clearer patient notes'],
  finance: ['month-end numbers that never match', 'building a cash-flow forecast', 'explaining a budget to my team'],
  it: ['a bug I can’t reproduce', 'slow database queries', 'my first cloud deployment'],
  mfg: ['too many defects on my line', 'planning stock without shortages', 'cutting machine downtime'],
  mkt: ['ads that get clicks but no sign-ups', 'writing a sales email that gets replies', 'reading my campaign numbers'],
  edu: ['keeping students engaged online', 'grading faster', 'writing a fair quiz'],
  pub: ['a growing case backlog', 'writing clearer public forms', 'handling difficult callers'],
  other: ['managing my time better', 'making sense of a messy spreadsheet', 'running shorter meetings'],
}
