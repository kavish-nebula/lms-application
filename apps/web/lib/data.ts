import type { Chip, Field, Role, StyleArt, StyleCard, StyleMeta, SwipeDir } from './types'
import { cap } from './env'

/* ───────── Icon markup (inner SVG strings, rendered through <Ic/>) ───────── */

export const CHECK_P = '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
export const PERSON_P = '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>'
export const PENCIL_P = '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>'
export const ARROW_P = '<path d="M5 12h14M13 6l6 6-6 6"/>'
export const PLAY_P = '<path d="M8 5.5v13l10-6.5z"/>'
export const EXT_P = '<path d="M14 5h5v5"/><path d="M19 5l-8.5 8.5"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'
export const SEARCH_P = '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'
export const CLOCK_P = '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'
export const BARS_P = '<path d="M5 19v-4M12 19v-9M19 19V5"/>'
export const CAP_P = '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>'
export const BOOK_P = '<path d="M4 19V6a2 2 0 0 1 2-2h13v13H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13"/><path d="M9 8h6"/>'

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
  // the four below switch on a behaviour of the module player (see prefsFromStyles in lib/library/rules.ts)
  { id: 'testout', name: 'Skip what I know', gets: 'a quick pre-check that lets you skip a module you already know', art: 'leap', g: ['#335a64', '#4a4a6e'] },
  { id: 'tryfirst', name: 'Try it first', gets: 'a go at each problem before the worked example opens', art: 'attempt', g: ['#4a4a6e', '#592d58'] },
  { id: 'spaced', name: 'Spaced review', gets: 'two-minute reviews 1, 3 and 7 days after each module', art: 'spaced', g: ['#2c7155', '#7fa3a8'] },
  { id: 'practice', name: 'Practice questions', gets: 'more unscored practice questions in every review', art: 'drill', g: ['#8a5a12', '#c7a699'] },
]

export const STYLE_N = STYLE_META.length

const TXT: Record<string, [string, string, string]> = {
  expert: ['Feedback', 'I like seeing how my answer compares to an expert’s.', 'If this is you, you’ll see a model answer next to yours after each exercise.'],
  short: ['Focus', 'My mind wanders after 10 minutes.', 'If this is you, lessons stay under 10 minutes, with a quick check-in partway.'],
  cheat: ['Review', 'I like a one-page cheat sheet at the end.', 'If this is you, every lesson ends with a one-page summary you can keep.'],
  testout: ['Pace', 'I’d rather skip what I already know.', 'If this is you, each module starts with a short pre-check. Pass it and you move straight on.'],
  tryfirst: ['Challenge', 'I like to try a problem before I’m shown how.', 'If this is you, you get a go at each problem before the worked example opens.'],
  spaced: ['Memory', 'I forget things unless I come back to them.', 'If this is you, each module comes back for a two-minute review after 1, 3 and 7 days.'],
  practice: ['Practice', 'I learn more from answering questions than from watching.', 'If this is you, your reviews carry extra practice questions. They are never scored.'],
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
  leap:
    '<svg viewBox="0 0 200 120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="28" y="48" width="46" height="56" rx="9" fill="#fff" fill-opacity=".14"/><rect x="126" y="48" width="46" height="56" rx="9" fill="#fff" fill-opacity=".3"/><path d="M40 68h22M40 82h14" opacity=".7"/><path d="M52 36c22-26 74-26 96 0" stroke-width="5"/><path d="M134 22l15 14-19 4" stroke-width="5"/><path d="M138 76l7 7 14-14" stroke-width="5"/></svg>',
  attempt:
    '<svg viewBox="0 0 200 120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="24" y="24" width="72" height="72" rx="9" fill="#fff" fill-opacity=".3"/><path d="M38 44h44M38 58h30M38 72h36" opacity=".9"/><path d="M104 60h16M113 52l8 8-8 8" stroke-width="4"/><rect x="128" y="24" width="48" height="72" rx="9" fill="#fff" fill-opacity=".14"/><path d="M140 44h24M140 58h24M140 72h14" opacity=".55" stroke-dasharray="3 7"/></svg>',
  spaced:
    '<svg viewBox="0 0 200 120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M26 88h148" opacity=".5"/><circle cx="40" cy="88" r="9" fill="#fff" stroke="none"/><circle cx="72" cy="88" r="9" fill="#fff" fill-opacity=".85" stroke="none"/><circle cx="160" cy="88" r="9" fill="#fff" fill-opacity=".7" stroke="none"/><path d="M40 70c7-20 25-20 32 0" stroke-width="4"/><path d="M72 70c16-48 72-48 88 0" stroke-width="4"/><path d="M34 106h12M66 106h12M152 106h16" opacity=".6"/></svg>',
  drill:
    '<svg viewBox="0 0 200 120" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="44" y="14" width="112" height="40" rx="10" fill="#fff" fill-opacity=".3"/><rect x="44" y="66" width="112" height="40" rx="10" fill="#fff" fill-opacity=".14"/><path d="M58 34l6 6 11-11" stroke-width="5"/><path d="M88 34h52" opacity=".95"/><circle cx="66" cy="86" r="8"/><path d="M88 86h40" opacity=".8"/></svg>',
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

/* ───────── Step 8: the Nebula KnowLab course catalog ─────────
   These are our own courses — nothing here links out to other platforms.
   rankCourses() orders the catalog against the learner's answers. */

export type Topic =
  | 'Cloud'
  | 'Web Dev'
  | 'Data Analytics'
  | 'Data Viz'
  | 'AI & ML'
  | 'UX Design'
  | 'Visual Design'
  | 'Product'
  | 'Template'

/** Topic glyphs for course art tiles (inner SVG paths). */
export const TOPIC_IC: Record<Topic, string> = {
  Cloud: '<path d="M17.5 18h-11a4 4 0 1 1 .88-7.9 5.5 5.5 0 0 1 10.62 1.4A3.5 3.5 0 0 1 17.5 18z"/>',
  'Web Dev': '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
  'Data Analytics': '<path d="M5 19v-6M12 19V9M19 19V4"/>',
  'Data Viz': '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  'AI & ML': '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M9.5 10.5h.01M14.5 10.5h.01M9.5 14.5h5"/>',
  'UX Design': '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  'Visual Design':
    '<path d="M12 3a9 9 0 1 0 .5 18c1.5 0 2-1 1.4-2-.8-1.3.2-3 1.8-3H18a3.5 3.5 0 0 0 3.5-3.5C21.5 7.5 17.2 3 12 3z"/><circle cx="8" cy="10.5" r="1"/><circle cx="12" cy="8" r="1"/><circle cx="16" cy="10.5" r="1"/>',
  Product: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  Template: '<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2.5"/><path d="M8 9h8M8 12h8M8 15h5"/>',
}

/** Brand gradient per topic, reused on cards and the preview header. */
export const TOPIC_G: Record<Topic, [string, string]> = {
  Cloud: ['#335a64', '#7fa3a8'],
  'Web Dev': ['#592d58', '#9a6a99'],
  'Data Analytics': ['#3f1932', '#7a3f5e'],
  'Data Viz': ['#a63826', '#c77b52'],
  'AI & ML': ['#4a1f3c', '#592d58'],
  'UX Design': ['#335a64', '#6f8f96'],
  'Visual Design': ['#7a232e', '#c7a699'],
  Product: ['#686779', '#335a64'],
  Template: ['#48575c', '#9ca4a6'],
}

export interface CourseModule {
  title: string
  lessons: number
  /** unset when the source catalogue gives no duration */
  mins?: number
}

export interface NebulaCourse {
  id: string
  title: string
  blurb: string
  topic: Topic
  fields: string[] // field ids it fits; empty = any field
  level: 'Beginner' | 'Intermediate' | 'Advanced'
  hrs?: number // total effort estimate; unset when the source catalogue gives none
  cert: boolean // ends with a certificate
  fits: Array<'expert' | 'short' | 'cheat'> // learning styles the format serves
  modules: CourseModule[]
  /** opens in the six-stage module player at /course/<id> */
  player?: boolean
}

const M = (title: string, lessons: number, mins?: number): CourseModule => ({ title, lessons, mins })

export const NEBULA_COURSES: NebulaCourse[] = [
  {
    // From the SCORM catalogue (course 1, "AI"). Module titles summarise each
    // module's topics; lesson counts are its topics. No durations are given there.
    id: 'ai',
    title: 'AI: from prompts to working apps',
    blurb: 'Vibe coding, prompt design, n8n automation, computer vision and machine learning. Each module runs problem hook → concept videos → worked example → guided practice → scenario lab → quiz.',
    topic: 'AI & ML',
    fields: [],
    level: 'Beginner',
    cert: false,
    fits: ['expert', 'short', 'cheat'],
    player: true,
    modules: [
      M('Vibe coding and rapid prototyping', 4),
      M('Prompt design and refinement', 4),
      M('Workflow automation with n8n', 5),
      M('Computer vision: classify and detect', 3),
      M('Machine learning for engineering', 1),
    ],
  },
  {
    // The six-stage module structure with placeholder slots (no course content yet).
    // Content lives in lib/server/course/content/template.ts; "lessons" here are the 6 stages.
    id: 'course-template',
    title: 'Course template: six-stage modules',
    blurb: 'Four modules, each running problem hook → concept videos → worked example → guided practice → scenario lab → quiz. Every slot is a placeholder showing what goes there.',
    topic: 'Template',
    fields: [],
    level: 'Beginner',
    cert: false,
    fits: ['expert', 'short', 'cheat'],
    player: true,
    modules: [M('Module 1 (title to be added)', 6), M('Module 2 (title to be added)', 6), M('Module 3 (title to be added)', 6), M('Module 4 (title to be added)', 6)],
  },
  {
    id: 'cloud-1',
    title: 'Cloud Foundations: your first deployment',
    blurb: 'Concepts, a free-tier sandbox and a guided project — you finish having deployed a small real app.',
    topic: 'Cloud',
    fields: ['it'],
    level: 'Beginner',
    hrs: 18,
    cert: true,
    fits: ['expert', 'short'],
    modules: [
      M('How the cloud actually works', 5, 55),
      M('Your sandbox: accounts and free tiers', 4, 40),
      M('Compute, storage and databases', 7, 90),
      M('Guided project: deploy a small app', 6, 110),
      M('Costs, security and what to learn next', 4, 45),
    ],
  },
  {
    id: 'cloud-2',
    title: 'Certification sprint: cloud exam prep',
    blurb: 'A focused pass over the exam domains with model answers, cheat sheets and two mock-exam labs.',
    topic: 'Cloud',
    fields: ['it'],
    level: 'Beginner',
    hrs: 9,
    cert: true,
    fits: ['cheat', 'expert'],
    modules: [
      M('Core services, one page each', 5, 50),
      M('Pricing, SLAs and support plans', 4, 40),
      M('Security and compliance basics', 4, 45),
      M('Mock exam lab with reviews', 2, 80),
    ],
  },
  {
    id: 'web-1',
    title: 'Modern web development from zero',
    blurb: 'HTML, CSS and JavaScript through small builds — the last project is a responsive site you can show people.',
    topic: 'Web Dev',
    fields: ['it', 'mkt'],
    level: 'Beginner',
    hrs: 30,
    cert: true,
    fits: ['short', 'cheat'],
    modules: [
      M('Pages with HTML', 6, 60),
      M('CSS that behaves: layout and responsive', 8, 100),
      M('JavaScript for interaction', 9, 120),
      M('Project: a responsive personal site', 6, 90),
    ],
  },
  {
    id: 'web-2',
    title: 'JavaScript deep dive',
    blurb: 'Closures, async and the DOM — short exercises after every concept, each with a model answer beside yours.',
    topic: 'Web Dev',
    fields: ['it'],
    level: 'Intermediate',
    hrs: 22,
    cert: false,
    fits: ['expert'],
    modules: [
      M('Values, scope and closures', 6, 80),
      M('Arrays, objects and iteration', 6, 85),
      M('Async: promises, await and fetch', 7, 95),
      M('The DOM and events, properly', 6, 80),
    ],
  },
  {
    id: 'data-1',
    title: 'Analytics with spreadsheets and SQL',
    blurb: 'Clean, query and join real datasets — every lesson ends with a one-page summary you keep.',
    topic: 'Data Analytics',
    fields: [],
    level: 'Beginner',
    hrs: 16,
    cert: true,
    fits: ['cheat', 'expert'],
    modules: [
      M('Spreadsheets beyond the basics', 6, 70),
      M('SQL: select, filter, join', 8, 95),
      M('Aggregations that answer questions', 6, 75),
      M('Capstone: a small analysis, end to end', 4, 80),
    ],
  },
  {
    id: 'data-2',
    title: 'Python for everyday automation',
    blurb: 'Scripts that clean files, crunch sheets and call APIs — built around tasks from your own work.',
    topic: 'Data Analytics',
    fields: [],
    level: 'Beginner',
    hrs: 15,
    cert: false,
    fits: ['expert', 'short'],
    modules: [
      M('Python in small, safe steps', 6, 65),
      M('Files, folders and cleanup scripts', 5, 60),
      M('Sheets and CSVs with pandas', 6, 80),
      M('Project: automate one real chore', 5, 90),
    ],
  },
  {
    id: 'viz-1',
    title: 'Dashboards that get read',
    blurb: 'Chart choice, layout and honesty with numbers — you rebuild three bad dashboards into good ones.',
    topic: 'Data Viz',
    fields: ['finance', 'mfg', 'mkt'],
    level: 'Intermediate',
    hrs: 12,
    cert: false,
    fits: ['cheat', 'expert'],
    modules: [
      M('Charts and what each one claims', 5, 55),
      M('Layout, colour and annotation', 5, 60),
      M('Rebuild lab: three bad dashboards', 6, 90),
    ],
  },
  {
    id: 'ai-1',
    title: 'Practical AI and ML foundations',
    blurb: 'What models can and cannot do, with small working examples — no heavy math before you need it.',
    topic: 'AI & ML',
    fields: ['it'],
    level: 'Intermediate',
    hrs: 20,
    cert: true,
    fits: ['expert'],
    modules: [
      M('Learning from data: the core idea', 5, 60),
      M('Your first models, trained and tested', 7, 95),
      M('Using language and image models', 6, 80),
      M('Limits, bias and judgement calls', 4, 50),
    ],
  },
  {
    id: 'ux-1',
    title: 'UX design sprint: research to prototype',
    blurb: 'Interviews, flows and a clickable prototype in ten-minute lessons with a check-in after each.',
    topic: 'UX Design',
    fields: ['mkt', 'edu', 'other'],
    level: 'Beginner',
    hrs: 14,
    cert: true,
    fits: ['short', 'expert'],
    modules: [
      M('Talking to users without leading them', 5, 55),
      M('Flows and wireframes on paper', 6, 65),
      M('Prototype and test with five people', 7, 90),
    ],
  },
  {
    id: 'vis-1',
    title: 'Visual design essentials',
    blurb: 'Type, spacing, colour and hierarchy — cheat-sheet driven, with before/after fixes on real screens.',
    topic: 'Visual Design',
    fields: [],
    level: 'Beginner',
    hrs: 10,
    cert: false,
    fits: ['cheat'],
    modules: [
      M('Hierarchy: what the eye reads first', 5, 50),
      M('Type and spacing systems', 6, 65),
      M('Colour with restraint', 5, 55),
      M('Fix-it lab: before and after', 4, 60),
    ],
  },
  {
    id: 'prod-1',
    title: 'Product thinking for everyday decisions',
    blurb: 'Scope, trade-offs and saying no kindly — short lessons built around decisions you already make.',
    topic: 'Product',
    fields: [],
    level: 'Beginner',
    hrs: 8,
    cert: false,
    fits: ['short'],
    modules: [
      M('Problems before solutions', 5, 45),
      M('Scoping: small, testable, useful', 5, 50),
      M('Trade-off decisions, made out loud', 5, 55),
    ],
  },
  {
    id: 'data-3',
    title: 'Numbers for finance teams',
    blurb: 'Variance, forecasts and clean models — analytics aimed at month-end realities.',
    topic: 'Data Analytics',
    fields: ['finance'],
    level: 'Intermediate',
    hrs: 11,
    cert: true,
    fits: ['cheat', 'expert'],
    modules: [
      M('Model hygiene: inputs, checks, versions', 5, 60),
      M('Variance stories, not just tables', 5, 55),
      M('Forecasts you can defend', 6, 75),
    ],
  },
]

export const CATALOG_TOPICS: Topic[] = [...new Set(NEBULA_COURSES.map((c) => c.topic))]

const STYLE_LABEL: Record<'expert' | 'short' | 'cheat', string> = {
  expert: 'Expert answers',
  short: 'Short lessons',
  cheat: 'Cheat sheets',
}

export interface PickedCourse extends NebulaCourse {
  /** score > 0 means it was matched to this learner's answers */
  score: number
  /** labels for the "why this" chips */
  why: string[]
}

/**
 * Rank the catalog against the learner's answers: topic chips weigh most,
 * then their field, then the learning styles they swiped "yes" to.
 */
export function rankCourses(
  chips: Chip[],
  field: string | null,
  styles: Record<string, 0 | 1 | null>,
): PickedCourse[] {
  const topics = chips.filter((c) => c.topic).map((c) => c.label)
  const yesStyles = (['expert', 'short', 'cheat'] as const).filter((s) => styles[s] === 1)
  return NEBULA_COURSES.map((c) => {
    let score = 0
    const why: string[] = []
    if (topics.includes(c.topic)) {
      score += 3
      why.push(c.topic)
    }
    if (field && c.fields.includes(field)) {
      score += 2
      why.push('Suits your field')
    }
    for (const s of yesStyles) {
      if (c.fits.includes(s)) {
        score += 1
        if (!why.includes(STYLE_LABEL[s])) why.push(STYLE_LABEL[s])
      }
    }
    return { ...c, score, why }
  }).sort((a, b) => b.score - a.score)
}

