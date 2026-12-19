import 'server-only'
import type { Slot } from '@/lib/course/types'
import { AI_COURSE_ID, AI_CURRICULUM } from '@/lib/curriculum/ai'
import type { SrcItem, SrcModule, SrcCourse } from './types'

/* ───────── Course template: four modules, six stages each ─────────
   Every slot is a clearly marked placeholder that says what belongs there
   (following the ILD pipeline's 9-step module guidance). Nothing here is
   presented as finished learning content. The content team replaces each
   `ph(...)` with real text, flipping `placeholder` to false. Answer keys and
   quiz items have the same shape as real ones, so the player, progress and
   grading all work end to end before the content exists. */

const ph = (text: string): Slot => ({ text, placeholder: true })
const real = (text: string): Slot => ({ text, placeholder: false })

/** module 1 shows the 4-video layout, the others 3 (the structure allows 3–4) */
const videoCount = (n: number) => (n === 1 ? 4 : 3)

/** What a course supplies for a module; anything left out stays a placeholder. */
interface ModuleSeed {
  title?: Slot
  objectives?: Slot[]
  /** real subtopics for the concept stage (otherwise 3–4 placeholders) */
  topics?: SrcModule['videos']
}

function item(key: string, label: string, review?: string): SrcItem {
  return {
    key,
    prompt: ph(`${label}: write a question that tests one objective. Use a realistic situation from the learner's field.`),
    options: [
      { key: 'c', text: 'Correct answer (placeholder)', correct: true, rationale: ph('Explain why this answer is right, in one or two sentences.') },
      { key: 'd1', text: 'Distractor 1: a common mistake (placeholder)', rationale: ph('Explain the misconception behind this option and how to fix it.') },
      { key: 'd2', text: 'Distractor 2: a plausible but wrong idea (placeholder)', rationale: ph('Explain why this sounds right but is not.') },
      { key: 'd3', text: 'Distractor 3: a partly right answer (placeholder)', rationale: ph('Explain what is missing from this option.') },
    ],
    hints: [ph('Hint 1: point to the idea to use, without giving the answer.'), ph('Hint 2: narrow it down: rule out one option and say why.')],
    review,
  }
}

const SCRIPT = ph('Script or transcript: narration over a visual (no on-screen text that repeats the narration), conversational "you" and "we", ending with one quick check question.')

function moduleN(n: number, seed: ModuleSeed = {}): SrcModule {
  const vids = videoCount(n)
  return {
    key: `m${n}`,
    title: seed.title ?? ph(`Module ${n} title`),
    objectives: seed.objectives ?? [
      ph('Objective 1 (Understand): "Explain …", one verb and an observable outcome.'),
      ph('Objective 2 (Apply): "Use … to …", tested in guided practice and the quiz.'),
      ph('Objective 3 (Analyze): "Decide between … when …", tested in the scenario lab and the quiz.'),
    ],
    hook: {
      scenario: ph('Problem hook (2–3 min): describe a real problem a learner in this field runs into, with specific details (who, what went wrong, what it cost). No decorative visuals.'),
      question: ph('The question the hook leaves open, which the module answers. For example: "How would you stop this happening again?"'),
      objective: ph('Link to the objective this hook sets up (usually objective 1).'),
    },
    videos:
      seed.topics ??
      Array.from({ length: vids }, (_, i) => ({
        key: `v${i + 1}`,
        title: ph(`Subtopic ${i + 1} title`),
        goal: ph(`What the learner can explain after subtopic ${i + 1}. One main idea, at most 4–5 new terms.`),
        concepts: [ph('Key concept 1'), ph('Key concept 2'), ph('Key concept 3')],
        duration: i === 0 ? '3–5 min' : '4–6 min',
        script: SCRIPT,
      })),
    worked: {
      problem: ph('Problem statement: a realistic problem with a clear starting point and what "solved" looks like.'),
      steps: [1, 2, 3].map((s) => ({
        key: `s${s}`,
        title: ph(`Step ${s}: what we're doing`),
        body: ph(`Why we do step ${s}, the action itself, and the result. Show the reasoning, not just the action.`),
      })),
      takeaway: ph('Key takeaway: the general pattern ("whenever …, do …") that carries over to new problems.'),
      yourTurn: ph('Your turn: a similar problem with different values, which leads into guided practice.'),
    },
    practice: [item('p1', 'Practice item 1'), item('p2', 'Practice item 2'), item('p3', 'Practice item 3')],
    scenario: {
      title: ph('Scenario title: sounds like a real situation, not a textbook exercise.'),
      context: ph('Context (1–2 paragraphs): who you are, what just happened, what is at stake. Use names, numbers and systems from the learner\'s field.'),
      decision: ph('Decision point: what do you do first?'),
      options: [
        { key: 'e', text: 'Expert choice (placeholder)', expert: true, consequence: ph('What happens next when the learner makes the expert call, and why it works.') },
        { key: 'm1', text: 'Common real-world mistake (placeholder)', expert: false, consequence: ph('A realistic consequence, not just "incorrect". Show how the situation gets worse, then how to recover.') },
        { key: 'm2', text: 'Plausible shortcut (placeholder)', expert: false, consequence: ph('What the shortcut costs, and what the learner would notice.') },
      ],
      debrief: ph('Debrief: what an expert would do and why, connected back to the concept videos.'),
    },
    quiz: {
      passPct: 80,
      variants: ['A', 'B'].map((v) => [
        item(`q1${v}`, `Quiz question 1 (set ${v}, objective 1)`, 'Concept video 1'),
        item(`q2${v}`, `Quiz question 2 (set ${v}, objective 1)`, `Concept video ${Math.min(2, vids)}`),
        item(`q3${v}`, `Quiz question 3 (set ${v}, objective 2)`, 'Worked example'),
        item(`q4${v}`, `Quiz question 4 (set ${v}, objective 2)`, 'Guided practice'),
        item(`q5${v}`, `Quiz question 5 (set ${v}, objective 3, new context)`, 'Scenario lab'),
      ]),
    },
  }
}

/* ───────── After the modules: capstone project and final assessment ─────────
   Milestones and assessment sections follow the course's own modules; what
   each one asks for is still a placeholder. The final assessment's 12
   questions are authored here (placeholders for now), never generated at
   runtime, and graded on the server like the module quizzes. */

function capstoneFor(mods: SrcModule[]): SrcCourse['capstone'] {
  return {
    title: ph('Capstone title: name the project the learner builds.'),
    summary: ph('One paragraph: what the learner builds, for whom, and why it matters. It should use what every module taught.'),
    scenario: ph('The brief, as a client or manager would give it: the situation, the goal, the constraints and the deadline.'),
    estimate: '8–10 hours',
    milestones: mods.map((m, i) => ({
      key: `ms${i + 1}`,
      moduleId: m.key,
      title: m.title.placeholder ? ph(`Milestone ${i + 1}: apply module ${i + 1}`) : real(`Apply ${m.title.text}`),
      detail: ph(`What the learner does in this part of the project, using module ${i + 1}, and what they hand in for it.`),
    })),
    deliverables: [
      { key: 'd1', title: ph('Deliverable 1: the working build'), detail: ph('The app, workflow or model itself. Say exactly what "working" means.') },
      { key: 'd2', title: ph('Deliverable 2: a short write-up'), detail: ph('One or two pages: the problem, the approach, the trade-offs and what they would do next.') },
      { key: 'd3', title: ph('Deliverable 3: a demo walkthrough'), detail: ph('A 3–5 minute recording or live demo of the build doing its job.') },
    ],
    rubric: [
      { key: 'r1', criterion: ph('Criterion 1: it works'), weight: 30, excellent: ph('What an excellent result looks like for this criterion.') },
      { key: 'r2', criterion: ph('Criterion 2: uses the course methods'), weight: 25, excellent: ph('What an excellent result looks like for this criterion.') },
      { key: 'r3', criterion: ph('Criterion 3: quality and judgement'), weight: 25, excellent: ph('What an excellent result looks like for this criterion.') },
      { key: 'r4', criterion: ph('Criterion 4: communication'), weight: 20, excellent: ph('What an excellent result looks like for this criterion.') },
    ],
    submission: ph('How to submit: what to upload or link, the format, and who reviews it.'),
  }
}

function finalFor(mods: SrcModule[]): SrcCourse['final'] {
  // 12 questions, spread across the modules in turn; a miss points back to its module
  return {
    passPct: 70,
    questions: Array.from({ length: 12 }, (_, i) => {
      const n = (i % mods.length) + 1
      const t = mods[n - 1].title
      return item(`f${i + 1}`, `Final question ${i + 1}`, t.placeholder ? `module ${n}` : `module ${n}: ${t.text}`)
    }),
  }
}

function course(id: string, title: string, modules: SrcModule[], version = 1): SrcCourse {
  return { id, version, title, template: true, modules, capstone: capstoneFor(modules), final: finalFor(modules) }
}

export const TEMPLATE_COURSE: SrcCourse = course(
  'course-template',
  'Course template: six-stage modules',
  Array.from({ length: 4 }, (_, i) => moduleN(i + 1)),
)

/* The AI course from the SCORM catalogue, in the six-stage structure. Module
   titles and the topics each module covers are the catalogue's own (real
   content); every stage slot is still a placeholder until it is written. */
export const AI_COURSE: SrcCourse = course(
  AI_COURSE_ID,
  'AI: from prompts to working apps',
  AI_CURRICULUM.map((m, i) =>
    moduleN(i + 1, {
      title: real(m.title),
      objectives: m.topics.map((t) => real(`${t.title}: ${t.summary} (${t.code})`)),
      // the catalogue's topics are this module's subtopics; lesson scripts are still to be written
      topics: m.topics.map((t, j) => ({
        key: `t${j + 1}`,
        code: t.code,
        title: real(t.title),
        goal: real(t.summary),
        concepts: t.concepts.map(real),
        script: SCRIPT,
      })),
    }),
  ),
  2, // v2: concept videos became the catalogue's subtopics
)
