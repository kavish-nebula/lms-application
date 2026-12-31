/* ───────── Seven questions, and what they are for ─────────
   Asked once during the first questions and changeable from the dashboard. Every
   answer changes something: which modules are recommended and why, which lesson to
   look out for, how a module opens, or which AI tool the practice offers.

   Recommendations are fixed rules over what authors already write about a module
   (title, summary, skills, lessons), so a new module is recommended as soon as it
   is published. Nothing here asks an AI. */

import type { Level } from './types.ts'

export interface NeedOption {
  id: string
  label: string
}

export interface NeedQuestion {
  id: 'experience' | 'aim' | 'trouble' | 'technical' | 'tool' | 'data' | 'success'
  /** short name, for lists of answers */
  name: string
  ask: string
  hint: string
  /** how many answers may be picked */
  max: 1 | 2
  options: NeedOption[]
}

export const NEEDS: NeedQuestion[] = [
  {
    id: 'experience',
    name: 'AI experience',
    ask: 'How much have you used AI tools so far?',
    hint: 'So you start at the right level.',
    max: 1,
    options: [
      { id: 'never', label: 'Never' },
      { id: 'few', label: 'A few times' },
      { id: 'weekly', label: 'Every week' },
      { id: 'build', label: 'I build things with them' },
    ],
  },
  {
    id: 'aim',
    name: 'AI should help me',
    ask: 'What do you most want AI to help you do?',
    hint: 'Pick up to two. This decides which modules come first.',
    max: 2,
    options: [
      { id: 'write', label: 'Write and summarise' },
      { id: 'analyse', label: 'Make sense of information' },
      { id: 'automate', label: 'Automate repeated work' },
      { id: 'connect', label: 'Connect AI to my files and systems' },
      { id: 'build', label: 'Build an app or tool' },
    ],
  },
  {
    id: 'trouble',
    name: 'What goes wrong',
    ask: 'What usually goes wrong when you use AI?',
    hint: 'We point you to the lesson that fixes it.',
    max: 1,
    options: [
      { id: 'ask', label: 'I don’t know what to ask' },
      { id: 'wrong', label: 'Answers are wrong or made up' },
      { id: 'tries', label: 'It takes too many tries' },
      { id: 'privacy', label: 'I worry about privacy' },
      { id: 'none', label: 'I haven’t tried yet' },
    ],
  },
  {
    id: 'technical',
    name: 'Technical tools',
    ask: 'How comfortable are you with technical tools?',
    hint: 'Some modules are about writing software. We only suggest them if they suit you.',
    max: 1,
    options: [
      { id: 'avoid', label: 'I avoid them' },
      { id: 'steps', label: 'I can follow steps' },
      { id: 'some', label: 'I write some code' },
      { id: 'coder', label: 'I code for a living' },
    ],
  },
  {
    id: 'tool',
    name: 'My AI tool',
    ask: 'Which AI tool can you use?',
    hint: 'Practice happens in your own tool, or with prepared samples.',
    max: 1,
    options: [
      { id: 'chatgpt', label: 'ChatGPT' },
      { id: 'claude', label: 'Claude' },
      { id: 'gemini', label: 'Gemini' },
      { id: 'copilot', label: 'Copilot' },
      { id: 'none', label: 'None, or not allowed' },
    ],
  },
  {
    id: 'data',
    name: 'Information I use',
    ask: 'What information do you work with most?',
    hint: 'The more sensitive it is, the earlier safety comes. Don’t tell us any details.',
    max: 1,
    options: [
      { id: 'public', label: 'Public information' },
      { id: 'internal', label: 'Internal company information' },
      { id: 'people', label: 'Customer or patient details' },
      { id: 'money', label: 'Financial records' },
    ],
  },
  {
    id: 'success',
    name: 'Success for me',
    ask: 'What would success look like for you?',
    hint: 'A full project, or a few modules you can use straight away.',
    max: 1,
    options: [
      { id: 'daily', label: 'Save time every day' },
      { id: 'project', label: 'Finish a real project' },
      { id: 'lead', label: 'Guide my team' },
      { id: 'explore', label: 'Just explore' },
    ],
  },
]

/** Question id to the picked option ids. An empty list means the question was skipped. */
export type Needs = Partial<Record<NeedQuestion['id'], string[]>>

/** Only known questions and options, never more than a question allows. */
export function cleanNeeds(raw: unknown): Needs {
  const out: Needs = {}
  if (!raw || typeof raw !== 'object') return out
  for (const q of NEEDS) {
    const v = (raw as Record<string, unknown>)[q.id]
    if (Array.isArray(v)) out[q.id] = q.options.map((o) => o.id).filter((id) => v.includes(id)).slice(0, q.max)
  }
  return out
}

/** Every question answered or skipped. */
export const needsDone = (n: Needs) => NEEDS.every((q) => !!n[q.id])
/** At least one real answer. */
export const needsGiven = (n: Needs) => NEEDS.some((q) => !!n[q.id]?.length)
export const needLabels = (q: NeedQuestion, n: Needs) => q.options.filter((o) => n[q.id]?.includes(o.id)).map((o) => o.label)

/* ───────── Recommendations ───────── */

/** What the rules read about a module. */
export interface Suggestible {
  id: string
  title: string
  summary: string
  level: Level
  teaches: string[]
  lessons: { title: string; goal: string }[]
}

export interface Suggestion {
  id: string
  /** why, most important first */
  reasons: string[]
  /** the lesson to look out for */
  lesson: string | null
}

const AIMS: Record<string, { find: RegExp; why: string }> = {
  write: { find: /prompt engineering|clear prompts|summari[sz]|clear writing/i, why: 'You want help with writing and summarising' },
  analyse: { find: /reliable|made-up|\bprompt(s|ing)? engineering|analy[sz]/i, why: 'You want to make sense of information' },
  automate: { find: /\bagents?\b|automat/i, why: 'You want to automate repeated work' },
  connect: { find: /\bconnect|\bmcp\b|your tools/i, why: 'You want AI to reach your files and systems' },
  build: { find: /build software|\bcod(e|ing)\b|agent-first development/i, why: 'You want to build an app or tool' },
}

const TROUBLES: Record<string, { find: RegExp; why: string }> = {
  ask: { find: /clear request|clear prompts|\bbrief/i, why: 'It shows you what to ask for, and how' },
  wrong: { find: /made-up|verif|checking work|\btest a prompt/i, why: 'It helps when answers are wrong or made up' },
  tries: { find: /examples|clear request|context window|template/i, why: 'It helps you get there in fewer tries' },
  privacy: { find: /safe|permission|securit/i, why: 'It covers keeping information safe' },
}

const SAFE = /safe|permission|securit/i
/** About writing software, so only for people who are comfortable with that. */
const CODING = /build software|\bcoding\b|agent-first development/i

const SENSITIVE: Record<string, string> = {
  internal: 'You work with internal information, and it covers safe use',
  people: 'You work with people’s details, and it covers safe use',
  money: 'You work with financial records, and it covers safe use',
}

/** How strongly a module is about something: its title counts most, then its skills and summary. */
const about = (m: Suggestible, find: RegExp) => (find.test(m.title) ? 1 : m.teaches.some((t) => find.test(t)) || find.test(m.summary) ? 0.5 : 0)

/**
 * The modules that suit these answers best, best first, each with its reasons.
 * Pass only modules the learner can still take. Without any answer there is
 * nothing to go on, so there is nothing to recommend.
 */
export function recommend(modules: Suggestible[], needs: Needs, most = 3): Suggestion[] {
  if (!needsGiven(needs)) return []
  const one = (id: NeedQuestion['id']) => needs[id]?.[0]
  const experience = one('experience')
  const trouble = TROUBLES[one('trouble') ?? '']
  const technical = one('technical')
  const started = experience === 'weekly' || experience === 'build'

  const scored = modules.flatMap((m, order) => {
    const coding = CODING.test(`${m.title} ${m.teaches.join(' ')}`)
    // never put a software module in front of somebody who avoids technical tools
    if (coding && technical === 'avoid') return []
    const why: { points: number; text: string }[] = []
    const add = (points: number, text: string) => void (points > 0 && why.push({ points, text }))
    let score = 0

    for (const id of needs.aim ?? []) if (AIMS[id]) add(40 * about(m, AIMS[id].find), AIMS[id].why)
    const lesson = trouble ? (m.lessons.find((l) => trouble.find.test(l.title)) ?? m.lessons.find((l) => trouble.find.test(l.goal))) : undefined
    if (trouble && (lesson || about(m, trouble.find))) add(25, trouble.why)
    if (experience || one('trouble') === 'none') {
      if (m.level === 'beginner' && !started) add(22, 'It’s a good place to start')
      if (m.level !== 'beginner' && started) add(experience === 'build' ? 22 : 12, 'You already use AI, so it goes further')
      if (m.level !== 'beginner' && !started) score -= 15
    }
    if (coding && technical === 'steps') score -= 25
    if (technical === 'avoid' && m.level !== 'beginner') score -= 20
    if (coding && (technical === 'some' || technical === 'coder')) add(technical === 'coder' ? 18 : 10, 'It suits somebody who writes code')
    const care = SENSITIVE[one('data') ?? '']
    if (care && (SAFE.test(m.teaches.join(' ')) || m.lessons.some((l) => SAFE.test(l.title)))) add(one('data') === 'internal' ? 10 : 24, care)
    if (one('success') === 'lead' && m.level === 'beginner') add(12, 'It gives you the ground to guide others')
    if (one('success') === 'daily' && !coding) add(8, 'You can use it in your work straight away')

    score += why.reduce((n, w) => n + w.points, 0)
    // one weak reason is not a recommendation: a short list that fits beats a full one that does not
    if (score < 10 || !why.length) return []
    const reasons = why.sort((a, b) => b.points - a.points).slice(0, 2).map((w) => w.text)
    return [{ score, order, id: m.id, reasons, lesson: lesson?.title ?? null }]
  })
  return scored
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, most)
    .map(({ id, reasons, lesson }) => ({ id, reasons, lesson }))
}
