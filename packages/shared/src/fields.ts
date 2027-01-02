import type { Field, Role } from './learner-types.ts'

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
