import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Person } from './people'

/* The published course, read from the same files the app loads. The tests know the right answers from here;
   a learner's browser never does. */

/* eslint-disable @typescript-eslint/no-explicit-any */
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../deploy/content')
const read = (f: string) => JSON.parse(readFileSync(path.join(dir, f), 'utf8'))

export const moduleRecords: any[] = readdirSync(path.join(dir, 'modules')).map((f) => read(`modules/${f}`))
export const editionRecords: any[] = readdirSync(path.join(dir, 'editions')).map((f) => read(`editions/${f}`))
export const capstoneRecord: any = read(`capstones/${readdirSync(path.join(dir, 'capstones'))[0]}`)
export const publishedDoc = (id: string): any => read(`versions/${id}/${moduleRecords.find((m) => m.id === id).live}.json`).doc
export const editionDoc = (id: string, sector: string): any => editionRecords.find((e) => e.moduleId === id && e.sector === sector).live.doc

export const MODULE = {
  prompts: 'mod-38cf269810',
  agents: 'mod-597d3a0024',
  antigravity: 'mod-6730a04900',
  mcp: 'mod-9060255ad2',
  claudeCode: 'mod-eadb5d1a7b',
}

type Question = { stepId: string; options: { id: string; text: string }[] }

/** The id this learner's browser has for the right (or a wrong) option of a question. */
export function pick(q: Question, item: any, right = true): string {
  const texts = item.options.filter((o: any) => !!o.correct === right).map((o: any) => o.text.trim())
  const found = q.options.find((o) => texts.includes(o.text.trim()))
  if (!found) throw new Error(`No ${right ? 'right' : 'wrong'} option for ${q.stepId}`)
  return found.id
}

/** Answers for a whole set of questions: all right, or all wrong. */
export const answers = (questions: Question[], items: any[], right = true) => Object.fromEntries(questions.map((q) => [q.stepId, pick(q, items.find((it) => q.stepId.endsWith(`.${it.key}`)), right)]))

export const open = async (p: Person, moduleId: string) => (await p.call('GET', '/api/module/{moduleId}', { params: { moduleId } })).body
export const send = (p: Person, moduleId: string, body: object) => p.call('POST', '/api/module/{moduleId}/event', { params: { moduleId }, body })

/** Passes the pre-check, the quickest honest way to have a module count as known. */
export async function testOut(p: Person, moduleId: string, doc = publishedDoc(moduleId)) {
  const { module } = await open(p, moduleId)
  return send(p, moduleId, { type: 'precheck', answers: answers(module.precheck.questions, doc.precheck) })
}

/** What to send to finish a practice task that is done by hand. */
export function solution(item: any): string[] {
  if (item.kind === 'try') return ['sample', 'better:0']
  if (item.kind === 'do') return ['sample', item.guide.accept[0]]
  if (item.kind === 'write') return [item.solution]
  throw new Error(`No solution known for a ${item.kind} task`)
}

/** Finishes everything except the quiz, answering each question correctly. */
export async function learnAll(p: Person, moduleId: string, doc = publishedDoc(moduleId)) {
  const { module: m } = await open(p, moduleId)
  const must = async (body: object) => {
    const r = await send(p, moduleId, body)
    if (r.status !== 200) throw new Error(`${JSON.stringify(body)} was refused: ${r.body.error}`)
    return r.body
  }
  if (m.hook.guess) await must({ type: 'answer', itemId: m.hook.guess.stepId, optionId: pick(m.hook.guess, doc.hook.guess) })
  await must({ type: 'complete', stage: 'hook' })
  for (const [i, lesson] of m.concept.videos.entries()) {
    const from = doc.concept.videos[i]
    for (const [j, s] of lesson.steps.entries()) if (s.predict) await must({ type: 'answer', itemId: s.predict.stepId, optionId: pick(s.predict, from.steps[j].predict) })
    if (lesson.check) await must({ type: 'answer', itemId: lesson.check.stepId, optionId: pick(lesson.check, from.check) })
    await must({ type: 'video', videoId: lesson.stepId })
  }
  for (const [i, s] of m.worked.steps.entries()) {
    if (s.think) await must({ type: 'answer', itemId: s.think.stepId, optionId: pick(s.think, doc.worked.steps[i].think) })
    await must({ type: 'worked-step' })
  }
  await must({ type: 'complete', stage: 'worked' })
  for (const [i, it] of m.practice.items.entries()) {
    const from = doc.practice[i]
    if (it.kind === 'choice') await must({ type: 'answer', itemId: it.stepId, optionId: pick(it, from) })
    else await must({ type: 'solve', itemId: it.stepId, value: solution(from) })
  }
  return m
}

/** Takes the quiz once, all right or all wrong. */
export async function takeQuiz(p: Person, moduleId: string, right = true, doc = publishedDoc(moduleId)) {
  const { module: m } = await open(p, moduleId)
  return send(p, moduleId, { type: 'quiz', answers: answers(m.quiz.questions, doc.quiz.variants[m.quiz.variant], right) })
}
