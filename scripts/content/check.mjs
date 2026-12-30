// Checks a module content file before it is loaded into the app.
//   node scripts/content/check.mjs scripts/content/ai/<file>.mjs
// Prints every problem it finds and exits with 1 if there are errors.
//
// A module's versions for a field (scripts/content/ai/editions/<file>.<field>.mjs) are checked with
// it: each is laid over the general version, as a learner of that field gets it, and has to pass
// the same checks and keep the same shape.

import '../ts.mjs'
import { existsSync, readdirSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { bindEdition } from './helpers.mjs'

const { PROBE_KINDS } = await import('../../lib/library/types.ts')
const { criteriaMet } = await import('../../lib/library/match.ts')
const { quotesIn } = await import('../../lib/library/mission.ts')
const { figureIssues } = await import('../../lib/library/figure.ts')
const { paneIssues, paneText } = await import('../../lib/library/screen.ts')
const { judge } = await import('../../lib/library/guide.ts')
const { cleanModuleDoc } = await import('../../lib/server/library/clean.ts')
const { editionIssues, mergeEdition } = await import('../../lib/library/editions.ts')

/** The field versions written for a module file, as [field, edition]. */
export async function editionsFor(file) {
  const dir = join(dirname(file), 'editions')
  const slug = basename(file, '.mjs')
  if (!existsSync(dir)) return []
  const names = readdirSync(dir).filter((f) => f.startsWith(`${slug}.`) && f.endsWith('.mjs'))
  return Promise.all(names.map(async (f) => [f.slice(slug.length + 1, -4), (await import(pathToFileURL(join(dir, f)).href)).default]))
}

/** What the app would cut when the file is loaded: its limits drop extra entries and long text without a word. */
function cutBy(was, now, at, out) {
  if (Array.isArray(was) && Array.isArray(now)) {
    if (now.length < was.length) out.push(`${at}: ${was.length - now.length} of its ${was.length} entries would be dropped when it is loaded`)
    else was.forEach((x, i) => cutBy(x, now[i], `${at}[${i}]`, out))
  } else if (typeof was === 'string' && typeof now === 'string') {
    if (now.trim().length < was.trim().length) out.push(`${at}: its text would be cut from ${was.trim().length} to ${now.trim().length} characters when it is loaded`)
  } else if (was && now && typeof was === 'object' && typeof now === 'object') for (const k of Object.keys(was)) cutBy(was[k], now[k], at ? `${at}.${k}` : k, out)
  return out
}

export function checkDoc(doc) {
  const errors = []
  const warns = []
  const err = (where, text) => errors.push(`${where}: ${text}`)
  const warn = (where, text) => warns.push(`${where}: ${text}`)
  const words = (s) => (s ?? '').trim().split(/\s+/).filter(Boolean).length
  const has = (s) => typeof s === 'string' && s.trim().length > 0

  function checkFigure(where, f) {
    if (!f) return
    for (const t of figureIssues(f)) err(where + ' figure', t)
    if (f.kind !== 'image' && f.notes.length === 0) warn(where + ' figure', 'no notes: add one to three numbered notes that explain the picture')
  }

  const gapsOf = (text) => {
    const answers = []
    const parts = []
    let last = 0
    for (const m of text.matchAll(/\[\[([^\]]*)\]\]/g)) {
      parts.push(text.slice(last, m.index))
      answers.push(m[1].split('|').map((s) => s.trim()).filter(Boolean))
      last = m.index + m[0].length
    }
    parts.push(text.slice(last))
    return { parts, answers }
  }

  // the same matcher the app grades with
  const metBy = criteriaMet

  function checkItem(where, it, { choiceOnly = false, precheck = false } = {}) {
    if (!it) return err(where, 'missing')
    if (!has(it.prompt)) err(where, 'no prompt')
    checkFigure(where, it.figure)
    if (choiceOnly && it.kind !== 'choice') err(where, 'must be multiple choice')
    switch (it.kind) {
      case 'choice': {
        const right = it.options.filter((o) => o.correct).length
        if (precheck && it.options.map((o) => o.text).join() === 'True,False') {
          if (right !== 1 || !it.options.every((o) => has(o.rationale))) err(where, 'true or false needs one right answer and the reason')
          break
        }
        if (it.options.length < 3 || it.options.length > 5) err(where, 'needs 3 to 5 options')
        if (right !== 1) err(where, 'needs exactly one right option')
        for (const o of it.options) {
          if (!has(o.text)) err(where, 'an option has no text')
          if (!has(o.rationale)) err(where, `option "${o.text}" has no reason (why it is right or wrong)`)
        }
        const lens = it.options.map((o) => o.text.length)
        if (Math.max(...lens) > 2.6 * Math.min(...lens) && it.options.find((o) => o.correct).text.length === Math.max(...lens)) warn(where, 'the right option is much longer than the others, which gives it away')
        break
      }
      case 'order':
        if (it.lines.length < 3 || it.lines.length > 8) err(where, 'order needs 3 to 8 lines')
        if (new Set(it.lines).size !== it.lines.length) err(where, 'order lines must all differ')
        break
      case 'gap': {
        const g = gapsOf(it.gapText)
        if (!g.answers.length) err(where, 'gap text has no [[blank]]')
        if (g.answers.some((a) => !a.length)) err(where, 'a blank is empty')
        if (g.answers.length > 5) err(where, 'at most 5 blanks')
        if (it.bank.length < 2) warn(where, 'give at least two extra wrong words in the bank')
        break
      }
      case 'spot':
        if (it.lines.length < 3 || it.lines.length > 12) err(where, 'spot needs 3 to 12 lines')
        if (!(it.target >= 0 && it.target < it.lines.length)) err(where, 'spot target is outside the lines')
        break
      case 'sort':
        if (it.buckets.length < 2 || it.buckets.length > 4) err(where, 'sort needs 2 to 4 groups')
        if (it.lines.length < 4 || it.lines.length > 10) err(where, 'sort needs 4 to 10 cards')
        if (it.sortKey.some((b) => !(b >= 0 && b < it.buckets.length))) err(where, 'a card points at a group that does not exist')
        if (new Set(it.lines).size !== it.lines.length) err(where, 'sort cards must all differ')
        if (it.buckets.some((_, b) => !it.sortKey.includes(b))) warn(where, 'a group gets no cards')
        break
      case 'write': {
        if (it.criteria.length < 2 || it.criteria.length > 6) err(where, 'write needs 2 to 6 criteria')
        if (!has(it.solution)) err(where, 'write needs a model answer (solution)')
        for (const c of it.criteria) if (!has(c.label) || !c.any.length) err(where, 'a criterion needs a label and at least one phrase')
        const sol = metBy(it.solution, it.criteria)
        sol.forEach((ok, i) => !ok && err(where, `the model answer does not meet its own criterion "${it.criteria[i].label}"`))
        if (metBy(it.starter, it.criteria).every(Boolean)) err(where, 'the starting text already meets every criterion')
        break
      }
      case 'try': {
        const m = it.mission
        if (!m || !has(m.data) || !has(m.rough) || !has(m.sampleRough) || !has(m.sampleBetter)) err(where, 'try needs data, a rough prompt and both sample replies')
        else {
          if (m.parts.length < 3 || m.parts.length > 6) err(where, 'try needs 3 to 6 pieces')
          if (m.looks.length < 3 || m.looks.length > 5) err(where, 'try needs 3 to 5 things to look for')
          const q = quotesIn(m.sampleBetter, m.data)
          if (!q.length || q.some((x) => !x.real)) err(where, 'every quote in the upgraded sample reply must be in the data')
        }
        break
      }
      case 'do': {
        const g = it.guide
        if (!g || !has(g.tool) || !has(g.ask) || !has(g.sample) || !g.need.length || !g.links.length) {
          err(where, 'do needs a tool, what to have ready, links, a line for people without the tool and a closing question')
          break
        }
        if (g.steps.length < 4 || g.steps.length > 8) err(where, 'do needs 4 to 8 steps')
        if (!g.steps.some((s) => s.copy)) err(where, 'no step gives the learner anything to paste into the tool')
        if (!g.steps.some((s) => s.pane)) err(where, 'no step shows what the tool looks like')
        g.steps.forEach((s, i) => {
          const at = `${where} step ${i + 1}`
          if (!has(s.title) || !has(s.body)) err(at, 'needs a title and what to do')
          if (words(s.body) > 75) err(at, `is ${words(s.body)} words; keep it under 75`)
          if (s.pane) for (const t of paneIssues(s.pane)) err(at, t)
        })
        if (!g.accept.length || !g.accept.every((a) => judge(a, g).right)) err(where, 'needs answers that count as right')
        if (!g.near.length) err(where, 'needs at least one near miss, with what it means')
        for (const n of g.near) for (const a of n.any) if (judge(a, g).right || judge(a, g).say !== n.say) err(where, `the near miss "${a}" is not told apart`)
        break
      }
      default:
        err(where, `unknown kind "${it.kind}"`)
    }
    if (it.kind !== 'choice' && !has(it.explain)) err(where, 'hands-on tasks need an explanation (explain)')
  }

  for (const t of cutBy(doc, cleanModuleDoc(doc), '', [])) errors.push(t)

  // basics
  for (const k of ['title', 'summary']) if (!has(doc[k])) err('basics', `no ${k}`)
  if (doc.objectives?.length < 3) err('basics', 'give 3 to 5 objectives')
  if (!doc.labels?.topic || !doc.labels?.minutes || !doc.labels?.teaches?.length) err('basics', 'labels need topic, minutes and teaches')

  // hook
  const h = doc.hook
  if (!has(h.scenario) || !has(h.question) || !has(h.objective)) err('hook', 'needs scenario, question and objective')
  if (!has(h.problem) || !has(h.risk)) err('hook', 'needs a problem statement and what it costs when it goes wrong (risk)')
  if (!h.guess) err('hook', 'needs a decision question, with what happens next for every option')
  else checkItem('hook decision', h.guess, { choiceOnly: true })
  if (!h.figure) err('hook', 'needs a figure (the picture of the problem)')
  checkFigure('hook', h.figure)
  if (words(h.say) < 30) err('hook', 'say (the narration) should be 30 to 130 words')
  if (words(h.say) > 130) err('hook', `say is ${words(h.say)} words; it should be 30 to 130`)

  // lessons
  const L = doc.concept.videos
  if (L.length < 3 || L.length > 4) err('concept', 'needs 3 or 4 lessons')
  L.forEach((v, i) => {
    const w = `lesson ${i + 1}`
    if (!has(v.title) || !has(v.goal) || !has(v.transcript)) err(w, 'needs title, goal and transcript')
    if (v.steps.length < 4 || v.steps.length > 8) err(w, 'needs 4 to 8 steps')
    const figs = v.steps.filter((s) => s.figure).length
    if (figs < Math.ceil(v.steps.length / 2)) err(w, `only ${figs} of ${v.steps.length} steps have a figure; at least half should`)
    if (!v.steps.some((s) => s.predict)) err(w, 'needs at least one step with a predict question')
    if (!v.check) err(w, 'needs a check question')
    else checkItem(w + ' check', v.check, { choiceOnly: true })
    v.steps.forEach((s, j) => {
      const ws = `${w} step ${j + 1}`
      if (!has(s.caption)) err(ws, 'no caption')
      if (words(s.caption) > 48) warn(ws, `caption is ${words(s.caption)} words; keep it under about 40`)
      if (words(s.say) < 12 || words(s.say) > 90) err(ws, `say is ${words(s.say)} words; it should be 12 to 90`)
      if (s.say.trim() === s.caption.trim()) err(ws, 'say repeats the caption; the narrator should explain, not read')
      if (s.kind === 'code' && !has(s.code)) err(ws, 'code step with no code')
      if (s.kind === 'compare' && (!has(s.code) || !has(s.codeB))) err(ws, 'compare step needs code and codeB')
      checkFigure(ws, s.figure)
      if (s.predict) checkItem(ws + ' predict', s.predict, { choiceOnly: true })
    })
  })

  // worked example
  const W = doc.worked
  if (!has(W.problem) || !has(W.takeaway) || !has(W.yourTurn)) err('worked', 'needs problem, takeaway and yourTurn')
  if (W.steps.length < 4 || W.steps.length > 6) err('worked', 'needs 4 to 6 steps')
  if (W.steps.filter((s) => s.think).length < 2) err('worked', 'at least two steps need a think question')
  if (W.steps.filter((s) => s.figure || s.scene).length < 3) err('worked', 'at least three steps need a figure or a scene')
  W.steps.forEach((s, i) => {
    const w = `worked step ${i + 1}`
    if (!has(s.title) || !has(s.body)) err(w, 'needs title and body')
    if (words(s.say) < 12) err(w, 'say (the narration) should be 12 to 90 words')
    checkFigure(w, s.figure)
    if (s.scene) {
      const c = s.scene
      if (!has(c.lead) || !has(c.punch) || !c.parts.length || !has(c.reply)) err(w, 'its scene needs two headline lines, a prompt and a reply')
      if (words(`${c.lead} ${c.punch}`) > 10) err(w, 'the scene headline should be 10 words or fewer')
      if (words(c.reply) > 60) err(w, `the scene reply is ${words(c.reply)} words; keep it under 60`)
      for (const p of c.panes) {
        for (const t of paneIssues(p)) err(w, t)
        if (words(paneText(p)) > 75) err(w, `the panel "${p.title}" is ${words(paneText(p))} words; keep it under 75`)
      }
    }
    if (s.think) checkItem(w + ' think', s.think, { choiceOnly: true })
  })

  // practice
  const kinds = new Set(doc.practice.map((p) => p.kind))
  if (!kinds.has('write')) err('practice', 'needs a write task')
  // a task done in a real AI tool takes the place of a set of short ones
  if (!kinds.has('try') && !kinds.has('do')) {
    if (doc.practice.length < 5 || doc.practice.length > 7) err('practice', 'needs 5 to 7 tasks')
    if (kinds.size < 4) err('practice', `uses ${kinds.size} kinds of task; use at least 4 different kinds`)
    if (!kinds.has('sort')) err('practice', 'needs a sort task')
  } else if (doc.practice.length < 2) err('practice', 'needs at least one more task next to the one done in a real AI tool')
  doc.practice.forEach((p, i) => {
    checkItem(`practice ${i + 1}`, p)
    if (p.hints.length < 2) err(`practice ${i + 1}`, 'needs two hints, gentlest first')
  })

  // scenario
  const S = doc.scenario
  if (!has(S.title) || !has(S.context) || !has(S.decision) || !has(S.debrief)) err('scenario', 'needs title, context, decision and debrief')
  if (S.options.length < 3 || S.options.filter((o) => o.expert).length !== 1) err('scenario', 'needs 3 or 4 options with exactly one expert call')
  checkFigure('scenario', S.figure)

  // quiz, precheck
  if (doc.quiz.variants.length !== 2) err('quiz', 'needs two question sets')
  doc.quiz.variants.forEach((v, i) => {
    if (v.length !== 5) err(`quiz set ${i + 1}`, 'needs 5 questions')
    v.forEach((x, j) => {
      checkItem(`quiz set ${i + 1} q${j + 1}`, x, { choiceOnly: true })
      if (!has(x.review)) err(`quiz set ${i + 1} q${j + 1}`, 'needs review (where to look again)')
    })
  })
  // three questions, or two about every lesson so that known lessons can be shortened
  const plan = L.some((v) => v.recap?.length)
  if (!plan && doc.precheck.length !== 3) err('precheck', 'needs 3 questions')
  if (plan) {
    if (doc.precheck.length !== 2 * L.length) err('precheck', `needs two questions about each lesson (${2 * L.length})`)
    L.forEach((v, i) => {
      if (!v.recap?.length) err(`lesson ${i + 1}`, 'needs a recap, like the other lessons')
      if (doc.precheck.filter((x) => x.see?.split('.')[0] === v.key).length !== 2) err('precheck', `needs two questions whose see points at lesson ${i + 1}`)
      if (!v.again) err(`lesson ${i + 1}`, 'needs a second question (again) for people who miss the check')
      else checkItem(`lesson ${i + 1} second question`, v.again, { choiceOnly: true })
    })
  }
  doc.precheck.forEach((x, i) => {
    if (!PROBE_KINDS.includes(x.kind)) err(`precheck ${i + 1}`, `cannot be asked in a pre-check: ${x.kind}`)
    if (x.kind !== 'choice' && !has(x.explain)) err(`precheck ${i + 1}`, 'needs explain: every answer is explained at once')
    checkItem(`precheck ${i + 1}`, x, { precheck: true })
  })
  if (plan && new Set(doc.precheck.map((x) => x.kind)).size < 2) warn('precheck', 'only one kind of question; mix in sorting, ordering, gaps or spotting a line')

  // cheat sheet, overview, sources
  if (doc.cheatSheet.length < 6 || doc.cheatSheet.length > 9) err('cheatSheet', 'needs 6 to 9 points')
  const ov = doc.overview
  const lines = ov.script.split('\n')
  if (lines.length < 14 || lines.length > 30) err('overview', `has ${lines.length} lines; write 14 to 30`)
  if (lines.some((l) => !/^[AB]: \S/.test(l))) err('overview', 'every line starts with "A: " or "B: "')
  const ovw = words(ov.script)
  if (ovw < 380 || ovw > 750) err('overview', `is ${ovw} words; aim for 450 to 650 (about three to four minutes)`)
  if (!doc.sources?.length || doc.sources.length < 3) err('sources', 'list at least 3 sources you used')
  for (const s of doc.sources ?? []) if (!/https?:\/\//.test(s)) err('sources', `"${s}" has no web address`)

  // the learner's own world
  const A = doc.adapt
  if (A?.transfer) checkItem('transfer', A.transfer, { choiceOnly: true })
  if (A?.own) checkItem('own work', A.own)
  A?.ask?.forEach((a) => {
    if (words(a.a) < 12 || words(a.a) > 80) err(`answer "${a.q}"`, `is ${words(a.a)} words; it should be 12 to 80`)
    if (!a.words.length || !a.see) err(`answer "${a.q}"`, 'needs phrases that point to it and a place in the lessons')
  })

  // unique keys within each list
  const dupes = (where, xs) => {
    const seen = new Set()
    for (const x of xs) {
      if (seen.has(x.key)) err(where, `key "${x.key}" is used twice`)
      seen.add(x.key)
    }
  }
  dupes('practice', doc.practice)
  doc.quiz.variants.forEach((v, i) => dupes(`quiz set ${i + 1}`, v))
  L.forEach((v, i) => dupes(`lesson ${i + 1} steps`, v.steps))

  const total = words(JSON.stringify(doc))
  const facts = `lessons ${L.length}, steps ${L.reduce((a, v) => a + v.steps.length, 0)}, practice ${doc.practice.length} (${[...kinds].join(', ')}), about ${total} words`
  return { errors, warns, facts }
}

/** Checks one field's version against the module it is written for. */
export function checkEdition(e, core) {
  const ed = bindEdition(e, core)
  const { errors, warns, facts } = checkDoc(mergeEdition(core, ed))
  for (const i of editionIssues(core, ed)) (i.level === 'error' ? errors : warns).push(`version: ${i.text}`)
  return { errors, warns, facts }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const file = process.argv[2] && resolve(process.argv[2])
  if (!file) {
    console.error('Usage: node scripts/content/check.mjs <module file>')
    process.exit(2)
  }
  let bad = 0
  const show = (name, { errors, warns, facts }) => {
    console.log(`${name}\n  ${facts}`)
    for (const w of warns) console.log('  warning  ' + w)
    for (const e of errors) console.log('  ERROR    ' + e)
    bad += errors.length
  }
  const doc = (await import(pathToFileURL(file).href)).default
  show(doc.title, checkDoc(doc))
  for (const [name, e] of await editionsFor(file)) {
    if (e.sector !== name) {
      console.log(`  ERROR    the file is named ${name} but its sector is ${e.sector}`)
      bad++
    }
    show(`${doc.title} [${name}]`, checkEdition(e, doc))
  }
  console.log(bad ? `\n${bad} errors.` : '\nNo errors.')
  process.exit(bad ? 1 : 0)
}
