import { checkModule, gapsOf } from './rules.ts'
import { paneText } from './screen.ts'
import type { EditionDoc, EditionRow, FigureDoc, GuideDoc, Issue, ItemDoc, MissionDoc, ModuleDoc, PromptPart, SceneDoc } from './types.ts'

/* ───────── Laying a field's edition over the core module ─────────
   Pure functions, shared by the server, the Studio and the content checker.

   An edition changes the setting, never the teaching: it must have the same
   steps, the same kinds of task and the right answer in the same place as the
   core. That is what lets a learner switch edition half-way and keep their
   progress, and what makes results comparable between fields. */

/** What a task asks for, without its words. Two tasks with the same shape can stand in for each other. */
function itemShape(it: ItemDoc | null): string {
  if (!it) return '-'
  switch (it.kind) {
    case 'choice':
      return `choice:${it.options.length}:${it.options.findIndex((o) => o.correct)}`
    case 'gap':
      return `gap:${gapsOf(it.gapText).answers.length}`
    case 'sort':
      return `sort:${it.buckets.length}:${it.lines.length}`
    case 'write':
      return `write:${it.criteria.length}`
    case 'try':
      return `try:${it.mission?.parts.length ?? 0}:${it.mission?.looks.length ?? 0}`
    case 'do':
      return `do:${it.guide?.steps.length ?? 0}`
    case 'code':
      return `code:${it.checks.length}`
    default:
      return `${it.kind}:${it.lines.length}`
  }
}

/** Every block an edition may touch: its key and its shape, in order. */
function shapeRows(d: ModuleDoc): [string, string][] {
  const out: [string, string][] = [['The first guess', itemShape(d.hook.guess)]]
  d.concept.videos.forEach((v, i) => {
    v.steps.forEach((s, j) => out.push([`Lesson ${i + 1}, step ${j + 1}`, `${v.key}.${s.key}:${itemShape(s.predict)}`]))
    out.push([`Lesson ${i + 1}, quick check`, `${v.key}:${itemShape(v.check)}`], [`Lesson ${i + 1}, second question`, `${v.key}:${itemShape(v.again)}`])
  })
  d.worked.steps.forEach((s, i) => out.push([`Worked example, step ${i + 1}`, `${s.key}:${itemShape(s.think)}`]))
  d.practice.forEach((it, i) => out.push([`Practice task ${i + 1}`, `${it.key}:${itemShape(it)}`]))
  out.push(['The scenario', d.scenario.enabled ? `${d.scenario.options.map((o) => o.key).join(',')}:${d.scenario.options.findIndex((o) => o.expert)}` : 'off'])
  return out
}

export const moduleShape = (d: ModuleDoc) =>
  shapeRows(d)
    .map((r) => r[1])
    .join('|')

/** The edition's version of a core task: its own words, under the core's key and link. */
const over = (core: ItemDoc | null, mine: ItemDoc | null): ItemDoc | null => (mine ? { ...mine, key: core?.key ?? mine.key, see: core?.see || mine.see, review: core?.review ?? '' } : core)

/** The module a learner of that field gets. Anything the edition leaves out stays as the core has it. */
export function mergeEdition(core: ModuleDoc, ed: EditionDoc): ModuleDoc {
  const steps = core.worked.steps
  return {
    ...core,
    summary: ed.summary.trim() || core.summary,
    // what the module promises stays the core's
    hook: ed.hook ? { ...ed.hook, question: core.hook.question, objective: core.hook.objective, guess: over(core.hook.guess, ed.hook.guess) } : core.hook,
    concept: {
      videos: core.concept.videos.map((v) => {
        const e = ed.lessons.find((x) => x.key === v.key)
        if (!e) return v
        return {
          ...v,
          transcript: e.transcript.trim() || v.transcript,
          steps: v.steps.map((s) => {
            const mine = e.steps.find((x) => x.key === s.key)
            return mine ? { ...mine, predict: over(s.predict, mine.predict) } : s
          }),
          check: over(v.check, e.check),
          again: over(v.again, e.again),
        }
      }),
    },
    worked: ed.worked
      ? {
          ...ed.worked,
          takeaway: ed.worked.takeaway.trim() || core.worked.takeaway,
          yourTurn: ed.worked.yourTurn.trim() || core.worked.yourTurn,
          steps: ed.worked.steps.map((s, i) => ({ ...s, key: steps[i]?.key ?? s.key, think: over(steps[i]?.think ?? null, s.think) })),
        }
      : core.worked,
    practice: core.practice.map((it) => over(it, ed.practice.find((x) => x.key === it.key) ?? null)!),
    scenario: ed.scenario ? { ...ed.scenario, enabled: core.scenario.enabled, options: ed.scenario.options.map((o, i) => ({ ...o, key: core.scenario.options[i]?.key ?? o.key })) } : core.scenario,
    overview: ed.overview ?? core.overview,
    adapt: {
      transfer: ed.transfer ?? core.adapt.transfer,
      same: core.adapt.same,
      own: over(core.adapt.own, ed.own),
      // the field's own questions first, so they are the ones suggested
      ask: [...ed.ask.map((a, i) => ({ ...a, key: `x${i + 1}` })), ...core.adapt.ask],
    },
  }
}

/** Blocks the edition writes for that the core does not have (the core changed since). */
function strays(core: ModuleDoc, ed: EditionDoc): string[] {
  const out: string[] = []
  for (const l of ed.lessons) {
    const v = core.concept.videos.find((x) => x.key === l.key)
    if (!v) out.push('a lesson')
    else if (l.steps.some((s) => !v.steps.some((x) => x.key === s.key))) out.push(`a step of "${v.title}"`)
  }
  if (ed.practice.some((p) => !core.practice.some((x) => x.key === p.key))) out.push('a practice task')
  return out
}

/** What stands between an edition and learners. Errors block approval. */
export function editionIssues(core: ModuleDoc, ed: EditionDoc): Issue[] {
  const merged = mergeEdition(core, ed)
  const out: Issue[] = strays(core, ed).map((x) => ({ section: 'concept', level: 'error', text: `Changes ${x} that the module no longer has.` }))
  const a = shapeRows(core)
  const b = shapeRows(merged)
  if (a.length !== b.length) out.push({ section: 'worked', level: 'error', text: 'The worked example must have the same number of steps as the general version.' })
  else a.forEach(([where, shape], i) => shape !== b[i][1] && out.push({ section: 'practice', level: 'error', text: `${where}: must be the same kind of task as in the general version, with as many parts and the right answer in the same place.` }))
  if (!ed.hook) out.push({ section: 'hook', level: 'warning', text: 'Uses the general opening story. The hook is what makes a version feel written for a field.' })
  // the core's question is a decision, so the field's has to be one too
  if (ed.hook && core.hook.problem?.trim() && !ed.hook.problem?.trim()) out.push({ section: 'hook', level: 'error', text: 'The opening story needs its own problem statement, as in the general version.' })
  if (!ed.worked) out.push({ section: 'worked', level: 'warning', text: 'Uses the general worked example.' })
  if (!ed.transfer) out.push({ section: 'hook', level: 'warning', text: 'Has no question for learners from other fields to finish on.' })
  // problems the core already has are the core's to fix
  const known = new Set(checkModule(core).map((x) => x.text))
  return [...out, ...checkModule(merged).filter((x) => !known.has(x.text))]
}

/** What an edition changes, in a few words each. */
export function coversOf(core: ModuleDoc, ed: EditionDoc): string[] {
  const total = core.concept.videos.reduce((n, v) => n + v.steps.length, 0)
  const mine = ed.lessons.reduce((n, l) => n + l.steps.length, 0)
  return [
    ed.hook ? 'Opening story' : '',
    mine ? `${mine} of ${total} lesson steps` : '',
    ed.worked ? 'Worked example' : '',
    ed.practice.length ? `${ed.practice.length} of ${core.practice.length} practice tasks` : '',
    ed.scenario ? 'Scenario' : '',
    ed.overview ? 'Audio overview' : '',
    ed.ask.length ? `${ed.ask.length} extra answers` : '',
  ].filter(Boolean)
}

/* ───────── Side by side, for the person who approves it ───────── */

const figText = (f: FigureDoc | null) => (f ? `[Picture: ${f.title}]\n${f.body.replace(/\s*\{\d+\}/g, '')}${f.notes.length ? `\n${f.notes.map((n, i) => `${i + 1}. ${n}`).join('\n')}` : ''}` : '')

const partsText = (parts: PromptPart[]) => parts.map((p) => `${p.label}: ${p.text}`).join('\n')
const missionText = (m: MissionDoc | null) =>
  m ? `Rough prompt: ${m.rough}\n${m.dataLabel}:\n${m.data}\nPieces to add:\n${partsText(m.parts)}\nLook for: ${m.looks.join(' / ')}\nSample reply, rough: ${m.sampleRough}\nSample reply, upgraded: ${m.sampleBetter}` : ''
const guideText = (g: GuideDoc | null) =>
  g
    ? [
        `Done in: ${g.tool}, about ${g.minutes} minutes\nYou need: ${g.need.join(' / ')}\n${g.links.map((l) => `${l.label}: ${l.url}`).join('\n')}`,
        ...g.steps.map((s, i) => [`${i + 1}. ${s.title}`, s.body, s.copy && `Copies: ${s.copy}`, s.file && `File ${s.file.name}:\n${s.file.text}`, s.pane && `${s.recorded ? 'Recorded run' : 'Shown'}: ${paneText(s.pane)}`, s.stuck && `If it looks different: ${s.stuck}`].filter(Boolean).join('\n')),
        `Without the tool: ${g.sample}`,
        `Closing question: ${g.ask}\nRight: ${g.accept.join(', ')}\n${g.near.map((n) => `Near miss ${n.any.join(', ')}: ${n.say}`).join('\n')}`,
      ].join('\n')
    : ''
const sceneText = (s: SceneDoc | null | undefined) =>
  s ? `[Scene: ${s.lead} ${s.punch}]\n${[s.app, s.file].filter(Boolean).join(': ')}\n${partsText(s.parts)}\nReply:\n${s.reply}\n${(s.panes ?? []).map((p) => `${paneText(p)}\n`).join('')}${s.marks.map((m) => `${m.ok ? '✓' : '✗'} ${m.text}`).join('\n')}${s.before ? `\nCompared with: ${s.before.prompt}\n${s.before.reply}` : ''}` : ''

function itemText(it: ItemDoc | null): string {
  if (!it) return ''
  const body =
    it.kind === 'choice'
      ? it.options.map((o) => `${o.correct ? '✓' : '✗'} ${o.text}\n   ${o.rationale}`).join('\n')
      : it.kind === 'gap'
        ? `${it.gapText}\nExtra words: ${it.bank.join(', ')}`
        : it.kind === 'write'
          ? `Starts with: ${it.starter}\n${it.criteria.map((c) => `• ${c.label} (looks for: ${c.any.map((x) => x.trim()).join(', ')})`).join('\n')}\nA strong answer: ${it.solution}`
          : it.kind === 'sort'
            ? it.lines.map((l, i) => `${it.buckets[it.sortKey[i]]}: ${l}`).join('\n')
            : it.kind === 'try'
              ? missionText(it.mission)
              : it.kind === 'do'
              ? guideText(it.guide)
              : it.kind === 'code'
              ? `Starts with:\n${it.starter}\nChecks: ${JSON.stringify(it.checks)}\nA solution:\n${it.solution}`
              : it.lines.map((l, i) => `${i + 1}. ${l}${it.kind === 'spot' && i === it.target ? '  ← the answer' : ''}`).join('\n')
  return [it.prompt, figText(it.figure), body, it.explain, ...it.hints.filter(Boolean).map((h, i) => `Hint ${i + 1}: ${h}`)].filter(Boolean).join('\n')
}

const join = (...parts: string[]) => parts.filter((x) => x.trim()).join('\n\n')

/** Every piece of text the edition changes, next to the core's. */
export function sideBySide(core: ModuleDoc, ed: EditionDoc): EditionRow[] {
  const m = mergeEdition(core, ed)
  const rows: EditionRow[] = []
  const add = (part: string, label: string, a: string, b: string) => a !== b && rows.push({ part, label, core: a, edition: b })
  add('Opening', 'Summary', core.summary, m.summary)
  add('Opening', 'The situation', core.hook.scenario, m.hook.scenario)
  add('Opening', 'Problem statement', core.hook.problem ?? '', m.hook.problem ?? '')
  add('Opening', 'If this goes wrong at work', core.hook.risk ?? '', m.hook.risk ?? '')
  add('Opening', 'What the narrator says', core.hook.say, m.hook.say)
  add('Opening', 'Picture', figText(core.hook.figure), figText(m.hook.figure))
  add('Opening', 'First guess', itemText(core.hook.guess), itemText(m.hook.guess))
  core.concept.videos.forEach((v, i) => {
    const w = m.concept.videos[i]
    const part = `Lesson ${i + 1}: ${v.title}`
    add(part, 'Text version', v.transcript, w.transcript)
    v.steps.forEach((s, j) => {
      const text = (x: typeof s) => join(x.caption, `Narrator: ${x.say}`, figText(x.figure), x.code && `${x.labelA}\n${x.code}`, x.codeB && `${x.labelB}\n${x.codeB}`, itemText(x.predict))
      add(part, `Step ${j + 1}`, text(s), text(w.steps[j]))
    })
    add(part, 'Quick check', itemText(v.check), itemText(w.check))
    add(part, 'Second question', itemText(v.again), itemText(w.again))
  })
  add('Worked example', 'The problem', core.worked.problem, m.worked.problem)
  m.worked.steps.forEach((s, i) => {
    const text = (x: typeof s | undefined) => (x ? join(x.title, x.body, `Narrator: ${x.say}`, figText(x.figure), sceneText(x.scene), itemText(x.think)) : '')
    add('Worked example', `Step ${i + 1}`, text(core.worked.steps[i]), text(s))
  })
  add('Worked example', 'Takeaway and your turn', join(core.worked.takeaway, core.worked.yourTurn), join(m.worked.takeaway, m.worked.yourTurn))
  core.practice.forEach((it, i) => add('Practice', `Task ${i + 1}`, itemText(it), itemText(m.practice[i])))
  const scene = (d: ModuleDoc) => join(d.scenario.title, d.scenario.context, figText(d.scenario.figure), d.scenario.decision, d.scenario.options.map((o) => `${o.expert ? '✓' : '✗'} ${o.text}\n   ${o.consequence}`).join('\n'), d.scenario.debrief)
  add('Scenario', 'The whole scenario', scene(core), scene(m))
  const talk = (d: ModuleDoc) => join(`${d.overview.title} (${d.overview.hosts.join(' and ')})`, d.overview.script)
  add('Audio overview', 'Title and script', talk(core), talk(m))
  add('Wrap-up', 'Question for other fields', itemText(core.adapt.transfer), itemText(m.adapt.transfer))
  add('Wrap-up', 'Own-work task', itemText(core.adapt.own), itemText(m.adapt.own))
  const placeOf = (see: string) => {
    const [l, st] = see.split('.')
    const i = core.concept.videos.findIndex((v) => v.key === l)
    const j = i < 0 ? -1 : core.concept.videos[i].steps.findIndex((x) => x.key === st)
    return i < 0 ? '' : `Points to lesson ${i + 1}${j < 0 ? '' : `, step ${j + 1}`}`
  }
  ed.ask.forEach((a) => add('Ask Orbi', a.q, '', join(a.a, placeOf(a.see))))
  return rows
}
