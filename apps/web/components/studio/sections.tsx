'use client'

import { useId, useState } from 'react'
import { I, P, STAGE_ICON, Svg } from '@/components/module/kit'
import { emptyItem, newKey, overviewLines } from '@knowlab/shared/rules'
import { LEVELS, LEVEL_LABEL, PROBE_KINDS, type DocSection, type ItemDoc, type ModuleDoc, type StepDoc, type VideoDoc, type WorkedStepDoc } from '@knowlab/shared/types'
import { Area, Blocks, FigureField, ItemEditor, Items, Lines, More, NarrationFields, Num, Pick, SafePick, Tags, Text, Toggle, TypedText, filledCount } from './fields'

/* ───────── The ten parts of a module, as forms ─────────
   Each form edits the working draft through `edit`, which the editor saves
   automatically. Guidance under the fields carries the instructional-design
   rules the publish checks enforce. */

export type Edit = (fn: (d: ModuleDoc) => void) => void
export interface OtherModule {
  id: string
  title: string
  live: boolean
}

export const SECTION_ICON: Record<DocSection, React.ReactNode> = {
  basics: I.info,
  hook: STAGE_ICON.hook,
  concept: STAGE_ICON.concept,
  worked: STAGE_ICON.worked,
  practice: STAGE_ICON.practice,
  scenario: STAGE_ICON.scenario,
  quiz: STAGE_ICON.quiz,
  precheck: P.target,
  cheatSheet: I.sheet,
  overview: I.headphones,
}

export const SECTION_GUIDE: Record<DocSection, string> = {
  basics: 'What the module is, who it is for and where it fits. Learning paths are built from these labels.',
  hook: 'Open with a real problem the learner recognises. It gives them a reason to care before any teaching starts.',
  concept: 'Three or four short lessons, one idea each. Write the narration first: it is the lesson until the video exists, and the transcript after.',
  worked: 'Solve one problem step by step and show the reasoning, so learners see how an expert thinks before they try it themselves.',
  practice: 'Small tasks with instant feedback. Learners try first; a hint appears after one attempt and the answer after two.',
  scenario: 'Optional. A realistic situation with a judgement call and its consequences. Use it when the skill needs judgement, not only recall.',
  quiz: 'Checks the objectives. A second question set gives learners fresh questions when they retry.',
  precheck: 'Optional. Learners who pass it skip the module, so cover every objective. Leave it empty for no pre-check.',
  cheatSheet: 'One page of key points that learners keep and can print.',
  overview: 'Optional. A three to four minute conversation between two hosts about the module, to listen to anywhere: on the way to work, or before starting.',
}

/** Has anything been written in this section? (Drafting with AI replaces it.) */
export function hasContent(doc: ModuleDoc, s: DocSection): boolean {
  // a blank card someone added (an empty lesson, step or question) does not count as written
  const any = (...v: string[]) => v.some((x) => x.trim())
  const asked = (list: ItemDoc[]) => list.some((it) => it.prompt.trim())
  switch (s) {
    case 'basics':
      return any(doc.summary, ...doc.objectives) || doc.labels.teaches.length > 0
    case 'hook':
      return any(doc.hook.scenario, doc.hook.question, doc.hook.objective)
    case 'concept':
      return doc.concept.videos.some((v) => any(v.title, v.transcript) || v.steps.length > 0)
    case 'worked':
      return any(doc.worked.problem, doc.worked.takeaway, doc.worked.yourTurn) || doc.worked.steps.some((x) => any(x.title, x.body))
    case 'practice':
      return asked(doc.practice)
    case 'scenario':
      return any(doc.scenario.title, doc.scenario.context, doc.scenario.decision, doc.scenario.debrief) || doc.scenario.options.some((o) => o.text.trim())
    case 'quiz':
      return doc.quiz.variants.some(asked)
    case 'precheck':
      return asked(doc.precheck)
    case 'cheatSheet':
      return any(...doc.cheatSheet)
    case 'overview':
      return any(doc.overview.title, doc.overview.script)
  }
}

const itemsOf = (edit: Edit, get: (d: ModuleDoc) => ItemDoc[], set: (d: ModuleDoc, v: ItemDoc[]) => void) => (fn: (list: ItemDoc[]) => ItemDoc[] | void) =>
  edit((d) => {
    const next = fn(get(d))
    if (next) set(d, next)
  })

function Basics({ doc, edit, others }: { doc: ModuleDoc; edit: Edit; others: OtherModule[] }) {
  const L = doc.labels
  const gid = useId()
  return (
    <div className="ax-fields">
      <Text label="Title" value={doc.title} max={120} onChange={(v) => edit((d) => void (d.title = v))} />
      <Area label="Summary" hint="One or two sentences for the catalogue: what the learner gets from this module." value={doc.summary} max={400} rows={2} onChange={(v) => edit((d) => void (d.summary = v))} />
      <Lines
        label="Learning objectives"
        hint="What the learner can do afterwards. Start each with a verb you could observe: explain, use, decide, fix. Three is a good number."
        what="Objective"
        addLabel="Add an objective"
        placeholder="Explain…  Use…  Decide…"
        value={doc.objectives}
        max={8}
        maxLen={240}
        onChange={(v) => edit((d) => void (d.objectives = v))}
      />
      <div className="ax-fields three">
        <Text label="Topic" value={L.topic} max={60} placeholder="For example: Web development" onChange={(v) => edit((d) => void (d.labels.topic = v))} />
        <Pick label="Level" value={L.level} options={LEVELS.map((l) => [l, LEVEL_LABEL[l]] as const)} onChange={(v) => edit((d) => void (d.labels.level = v))} />
        <Num label="Learning time (minutes)" value={L.minutes} min={0} max={600} step={5} onChange={(v) => edit((d) => void (d.labels.minutes = v))} />
      </div>
      <Tags
        label="Skills this module teaches"
        hint="Short skill names. A capstone milestone asks for skills, and a learner’s path is built by matching them to modules."
        placeholder="Type a skill and press Enter"
        value={L.teaches}
        max={12}
        onChange={(v) => edit((d) => void (d.labels.teaches = v))}
      />
      <More what="Skills needed first, job roles, sources and modules to finish first" filled={filledCount(L.requires, L.jobs, doc.sources, L.prerequisites)}>
        <Tags label="Skills the learner should already have" placeholder="Type a skill and press Enter" value={L.requires} max={12} onChange={(v) => edit((d) => void (d.labels.requires = v))} />
        <Tags label="Written for (job roles)" hint="Leave empty if the module suits everyone." placeholder="Type a role and press Enter" value={L.jobs} max={12} onChange={(v) => edit((d) => void (d.labels.jobs = v))} />
        <Lines
          label="Sources"
          hint="Where the content comes from, so learners can read further and reviewers can check it. One per line: Title, https://address"
          what="Source"
          addLabel="Add a source"
          placeholder="Prompt engineering overview, https://…"
          value={doc.sources}
          max={12}
          maxLen={300}
          onChange={(v) => edit((d) => void (d.sources = v))}
        />
        <div className="ax-field" role="group" aria-labelledby={gid}>
          <span id={gid} className="ax-lab">
            Modules to finish first <small>{L.prerequisites.length}/12</small>
          </span>
          <p>A learner can’t open this module until these are finished or tested out of. Paths always place them earlier.</p>
          {others.length ? (
            <ul className="sx-picks">
              {others.map((o) => {
                const on = L.prerequisites.includes(o.id)
                return (
                  <li key={o.id}>
                    <label className="ax-check">
                      <input
                        type="checkbox"
                        checked={on}
                        disabled={!on && L.prerequisites.length >= 12}
                        onChange={(e) => edit((d) => void (d.labels.prerequisites = e.target.checked ? [...d.labels.prerequisites, o.id] : d.labels.prerequisites.filter((x) => x !== o.id)))}
                      />
                      <span>{o.title}</span>
                      {o.live ? null : <small>not published yet</small>}
                    </label>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="sx-none">There are no other modules yet.</p>
          )}
        </div>
      </More>
    </div>
  )
}

function Hook({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  return (
    <div className="ax-fields">
      <Area
        label="The problem"
        hint="A real situation with specifics: who, what went wrong, what it cost. Don’t solve it here. Aim for 90 to 150 words."
        value={doc.hook.scenario}
        max={3000}
        tall
        words
        onChange={(v) => edit((d) => void (d.hook.scenario = v))}
      />
      <Area
        label="Problem statement"
        hint="Optional. What is at stake right now, in two or three sentences. With one, the question below becomes a decision: write what happens next as the reason for each option, and learners can try again after a wrong choice."
        value={doc.hook.problem ?? ''}
        max={1500}
        rows={3}
        onChange={(v) => edit((d) => void (d.hook.problem = v))}
      />
      {doc.hook.problem ? <Area label="If this goes wrong at work" hint="Optional. One sentence, shown once the learner has made the right decision." value={doc.hook.risk ?? ''} max={400} rows={2} onChange={(v) => edit((d) => void (d.hook.risk = v))} /> : null}
      <Area label="The question it leaves open" hint="The one question this module answers." value={doc.hook.question} max={400} rows={2} onChange={(v) => edit((d) => void (d.hook.question = v))} />
      <More what="A picture, narration, a first-guess question and the objective it sets up" filled={filledCount(doc.hook.figure, doc.hook.say, doc.hook.guess, doc.hook.objective)}>
        <Area label="What the learner will be able to do" hint="Optional. One sentence that links the problem to an objective." value={doc.hook.objective} max={400} rows={2} onChange={(v) => edit((d) => void (d.hook.objective = v))} />
        <FigureField label="Picture of the problem" hint="Optional. One picture that shows the situation: the systems involved, the broken output, the people waiting." value={doc.hook.figure} onChange={(f) => edit((d) => void (d.hook.figure = f))} />
        <NarrationFields
          say={doc.hook.say}
          audio={doc.hook.audio}
          hint="Optional. What a warm human voice says over the hook, 40 to 100 words: set the scene, don't read the text out."
          onSay={(v) => edit((d) => void (d.hook.say = v))}
          onAudio={(v) => edit((d) => void (d.hook.audio = v))}
        />
        <div className="sx-sub">
          <span className="cx-label">{doc.hook.problem ? 'Decision question' : 'First-guess question'}</span>
          {doc.hook.guess ? (
            <>
              <ItemEditor item={doc.hook.guess} change={(fn) => edit((d) => d.hook.guess && fn(d.hook.guess))} />
              <button type="button" className="cx-link danger" onClick={() => edit((d) => void (d.hook.guess = null))}>
                <Svg d={I.trash} /> Remove the first-guess question
              </button>
            </>
          ) : (
            <>
              <p>One question asked before any teaching. Learners answer once, then see the answer: guessing first, even wrongly, makes the lesson stick.</p>
              <button
                type="button"
                className="cx-btn ghost sm sx-add"
                onClick={() =>
                  edit(
                    (d) =>
                      void (d.hook.guess = {
                        ...emptyItem('guess'),
                        hints: [],
                      }),
                  )
                }
              >
                <Svg d={I.plus} /> Add a first-guess question
              </button>
            </>
          )}
        </div>
      </More>
    </div>
  )
}

const emptyStep = (key: string): StepDoc => ({
  key,
  caption: '',
  kind: 'figure',
  code: '',
  codeB: '',
  labelA: '',
  labelB: '',
  highlight: [],
  preview: false,
  predict: null,
  figure: null,
  say: '',
  audio: '',
})
const STEP_OPTIONS = [
  ['figure', 'A picture with notes'],
  ['code', 'One code sample'],
  ['compare', 'Two samples side by side'],
  ['text', 'Caption only'],
] as const

const emptyVideo = (key: string): VideoDoc => ({
  key,
  title: '',
  goal: '',
  concepts: [],
  minutes: 2,
  transcript: '',
  src: '',
  captions: '',
  steps: [],
  check: null,
  again: null,
  recap: [],
})

function Concept({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  const vid = (i: number, fn: (v: VideoDoc) => void) => edit((d) => fn(d.concept.videos[i]))
  return (
    <Blocks
      list={doc.concept.videos}
      max={8}
      what="Lesson"
      addLabel="Add a lesson"
      empty="No lessons yet. Add the first one: a single idea, explained in a minute or two."
      make={emptyVideo}
      titleOf={(v) => v.title}
      onChange={(next) => edit((d) => void (d.concept.videos = next))}
      render={(v, i) => (
        <div className="ax-fields">
          <Text label="Lesson title" value={v.title} max={120} onChange={(x) => vid(i, (o) => void (o.title = x))} />
          <Area
            label="Narration and transcript"
            hint="Write it the way you’d say it, around one concrete example. Roughly 150 words is one minute of video. It must make sense without the pictures."
            value={v.transcript}
            max={8000}
            tall
            words
            onChange={(x) => vid(i, (o) => void (o.transcript = x))}
          />
          <div className="sx-sub">
            <span className="cx-label">Steps</span>
            <p>
              The lesson as steps the learner clicks through, or listens to: one short caption, one picture or code sample, and what the narrator says over it. Add a question to a step to make the learner predict before moving on. When a lesson has
              steps, they are shown instead of the read or the video.
            </p>
            <Blocks
              list={v.steps}
              max={10}
              what="Step"
              addLabel="Add a step"
              empty="No steps yet."
              make={emptyStep}
              titleOf={(s) => s.caption}
              onChange={(next) => vid(i, (o) => void (o.steps = next))}
              render={(s, j) => {
                const st = (fn: (x: StepDoc) => void) => vid(i, (o) => fn(o.steps[j]))
                return (
                  <div className="ax-fields">
                    <Area label="Caption" hint="One idea, in a sentence or two." value={s.caption} max={600} rows={2} onChange={(x) => st((o) => void (o.caption = x))} />
                    <SafePick loses={s.kind === 'figure' ? !!s.figure : !!(s.code.trim() || s.codeB.trim())} label="What the step shows" value={s.kind} options={STEP_OPTIONS} onChange={(x) => st((o) => void (o.kind = x))} />
                    {s.kind === 'figure' ? (
                      <FigureField label="The picture" hint="Draw what this step explains: a terminal session, a flow, an isometric diagram, a weak-versus-strong comparison." value={s.figure} onChange={(f) => st((o) => void (o.figure = f))} />
                    ) : null}
                    {s.kind === 'code' || s.kind === 'compare' ? <Area label={s.kind === 'compare' ? 'First sample' : 'Code sample'} value={s.code} max={2500} tall onChange={(x) => st((o) => void (o.code = x))} /> : null}
                    {s.kind === 'compare' ? (
                      <>
                        <Area label="Second sample" value={s.codeB} max={2500} tall onChange={(x) => st((o) => void (o.codeB = x))} />
                        <div className="ax-fields three">
                          <Text label="Label for the first" value={s.labelA} max={40} onChange={(x) => st((o) => void (o.labelA = x))} />
                          <Text label="Label for the second" value={s.labelB} max={40} onChange={(x) => st((o) => void (o.labelB = x))} />
                        </div>
                      </>
                    ) : null}
                    {s.kind === 'code' || s.kind === 'compare' ? (
                      <TypedText
                        label="Lines to highlight"
                        hint="Line numbers separated by commas, for example 2, 3."
                        value={s.highlight.join(', ')}
                        max={60}
                        onChange={(x) =>
                          st(
                            (o) =>
                              void (o.highlight = [
                                ...new Set(
                                  x
                                    .split(/[^0-9]+/)
                                    .map(Number)
                                    .filter((n) => n >= 1 && n <= 200),
                                ),
                              ]),
                          )
                        }
                      />
                    ) : null}
                    {s.kind === 'code' ? <Toggle label="Show the page it makes" hint="Puts a small browser preview next to the code." checked={s.preview} onChange={(x) => st((o) => void (o.preview = x))} /> : null}
                    <More what="Narration and a “what happens next?” question" filled={filledCount(s.say, s.audio, s.predict)}>
                      <NarrationFields say={s.say} audio={s.audio} onSay={(x) => st((o) => void (o.say = x))} onAudio={(x) => st((o) => void (o.audio = x))} />
                      <div className="sx-sub">
                        <span className="cx-label">Question on this step</span>
                        {s.predict ? (
                          <>
                            <ItemEditor item={s.predict} change={(fn) => st((o) => o.predict && fn(o.predict))} />
                            <button type="button" className="cx-link danger" onClick={() => st((o) => void (o.predict = null))}>
                              <Svg d={I.trash} /> Remove the question
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="cx-btn ghost sm sx-add"
                            onClick={() =>
                              st(
                                (o) =>
                                  void (o.predict = {
                                    ...emptyItem('predict'),
                                    hints: [],
                                  }),
                              )
                            }
                          >
                            <Svg d={I.plus} /> Ask “what happens next?”
                          </button>
                        )}
                      </div>
                    </More>
                  </div>
                )
              }}
            />
          </div>
          <More what="Goal, key terms, a check question and a video" filled={filledCount(v.goal, v.concepts, v.check, v.src)}>
            <Area label="After this lesson the learner can" value={v.goal} max={300} rows={2} onChange={(x) => vid(i, (o) => void (o.goal = x))} />
            <Tags label="Key terms" placeholder="Type a term and press Enter" value={v.concepts} max={8} onChange={(x) => vid(i, (o) => void (o.concepts = x))} />
            <div className="sx-media">
              <span className="cx-label">Video</span>
              <p>Until a video is added, learners read this lesson from the transcript. A video needs captions before the module can be published.</p>
              <div className="ax-fields three">
                <Num label="Planned length (minutes)" value={v.minutes} min={0.5} max={30} step={0.5} onChange={(x) => vid(i, (o) => void (o.minutes = x))} />
                <Text label="Video file" type="url" value={v.src} max={500} placeholder="https://… or /videos/…" onChange={(x) => vid(i, (o) => void (o.src = x))} />
                <Text label="Captions file (WebVTT)" type="url" value={v.captions} max={500} placeholder="https://… or /videos/….vtt" onChange={(x) => vid(i, (o) => void (o.captions = x))} />
              </div>
            </div>
            <div className="sx-sub">
              <span className="cx-label">Check question</span>
              {v.check ? (
                <>
                  <ItemEditor item={v.check} change={(fn) => vid(i, (o) => o.check && fn(o.check))} />
                  <button type="button" className="cx-link danger" onClick={() => vid(i, (o) => void Object.assign(o, { check: null, again: null }))}>
                    <Svg d={I.trash} /> Remove the check question
                  </button>
                </>
              ) : (
                <>
                  <p>One question straight after the lesson keeps attention up and shows the learner whether it landed.</p>
                  <button type="button" className="cx-btn ghost sm sx-add" onClick={() => vid(i, (o) => void (o.check = { ...emptyItem('check'), hints: [] }))}>
                    <Svg d={I.plus} /> Add a check question
                  </button>
                </>
              )}
            </div>
          </More>
        </div>
      )}
    />
  )
}

function Worked({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  const step = (i: number, fn: (s: WorkedStepDoc) => void) => edit((d) => fn(d.worked.steps[i]))
  return (
    <div className="ax-fields">
      <Area label="The problem" hint="One realistic problem that needs this module’s ideas." value={doc.worked.problem} max={2000} rows={3} onChange={(v) => edit((d) => void (d.worked.problem = v))} />
      <div className="ax-field">
        <span className="ax-lab">Solution steps</span>
        <p>
          Learners reveal these one at a time. Give each step a name for the move, then the reasoning behind it. Show the real thing (the prompt, the terminal, the file) in a picture, and on the steps that matter ask “what would you do next?” before
          the step opens.
        </p>
        <Blocks
          list={doc.worked.steps}
          max={12}
          what="Step"
          addLabel="Add a step"
          empty="No steps yet. Most worked examples need three to five."
          make={(key) => ({
            key,
            title: '',
            body: '',
            figure: null,
            scene: null,
            think: null,
            say: '',
            audio: '',
          })}
          titleOf={(s) => s.title}
          onChange={(next) => edit((d) => void (d.worked.steps = next))}
          render={(s, i) => (
            <div className="ax-fields">
              <Text label="What happens in this step" value={s.title} max={160} onChange={(v) => step(i, (o) => void (o.title = v))} />
              {s.scene ? <p className="cx-muted">This step plays as an animated scene. The scene is kept as it is and is edited in the content files.</p> : null}
              <Area label="The reasoning" value={s.body} max={2000} rows={3} onChange={(v) => step(i, (o) => void (o.body = v))} />
              <More what="A picture, narration and a “what would you do next?” question" filled={filledCount(s.figure, s.say, s.audio, s.think)}>
                <FigureField label="Picture" hint="Optional. The artifact at this point: the prompt as it now reads, the terminal, the file." value={s.figure} onChange={(f) => step(i, (o) => void (o.figure = f))} />
                <NarrationFields say={s.say} audio={s.audio} onSay={(v) => step(i, (o) => void (o.say = v))} onAudio={(v) => step(i, (o) => void (o.audio = v))} />
                <div className="sx-sub">
                  <span className="cx-label">“What would you do next?”</span>
                  {s.think ? (
                    <>
                      <ItemEditor item={s.think} change={(fn) => step(i, (o) => o.think && fn(o.think))} />
                      <button type="button" className="cx-link danger" onClick={() => step(i, (o) => void (o.think = null))}>
                        <Svg d={I.trash} /> Remove the question
                      </button>
                    </>
                  ) : (
                    <>
                      <p>Asked before this step opens. Learners commit to a move first, then see the expert’s.</p>
                      <button
                        type="button"
                        className="cx-btn ghost sm sx-add"
                        onClick={() =>
                          step(
                            i,
                            (o) =>
                              void (o.think = {
                                ...emptyItem('think'),
                                hints: [],
                              }),
                          )
                        }
                      >
                        <Svg d={I.plus} /> Ask before this step
                      </button>
                    </>
                  )}
                </div>
              </More>
            </div>
          )}
        />
      </div>
      <Area label="Key takeaway" hint="The one thing to remember from this example." value={doc.worked.takeaway} max={600} rows={2} onChange={(v) => edit((d) => void (d.worked.takeaway = v))} />
      <Area label="Your turn" hint="Optional. A similar problem for the learner to try alone, without the solution." value={doc.worked.yourTurn} max={600} rows={2} onChange={(v) => edit((d) => void (d.worked.yourTurn = v))} />
    </div>
  )
}

function Practice({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  return (
    <Items
      list={doc.practice}
      max={12}
      what="Task"
      addLabel="Add a practice task"
      empty="No practice tasks yet. Add at least two, easiest first."
      hints
      handsOn
      change={itemsOf(
        edit,
        (d) => d.practice,
        (d, v) => void (d.practice = v),
      )}
    />
  )
}

function Scenario({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  const sc = doc.scenario
  const name = useId()
  return (
    <div className="ax-fields">
      <Toggle label="Include a scenario lab" hint="Off: the module has five stages and goes from practice straight to the quiz." checked={sc.enabled} onChange={(v) => edit((d) => void (d.scenario.enabled = v))} />
      {sc.enabled ? (
        <>
          <Text label="Scenario title" value={sc.title} max={160} onChange={(v) => edit((d) => void (d.scenario.title = v))} />
          <Area label="The situation" hint="Enough detail to make a real decision: 100 to 180 words." value={sc.context} max={3000} tall words onChange={(v) => edit((d) => void (d.scenario.context = v))} />
          <More what="A picture of the situation" filled={filledCount(sc.figure)}>
            <FigureField
              label="Picture of the situation"
              hint="Optional. What the learner is looking at when they decide: the dashboard, the agent's output, the message."
              value={sc.figure}
              onChange={(f) => edit((d) => void (d.scenario.figure = f))}
            />
          </More>
          <Area label="The decision" hint="The question the learner has to answer." value={sc.decision} max={400} rows={2} onChange={(v) => edit((d) => void (d.scenario.decision = v))} />
          <div className="ax-field" role="group" aria-label="Choices">
            <span className="ax-lab">
              Choices <small>select the expert call</small>
            </span>
            <p>Things a sensible person might do. The learner picks once, then sees what happens next.</p>
            <ul className="sx-opts">
              {sc.options.map((o, i) => (
                <li key={o.key} className={o.expert ? 'right' : ''}>
                  <label className="sx-radio" title="Mark as the expert call">
                    <input type="radio" name={name} checked={o.expert} onChange={() => edit((d) => d.scenario.options.forEach((x, j) => (x.expert = j === i)))} />
                    <span>{String.fromCharCode(65 + i)}</span>
                    <span className="sr-only">Choice {String.fromCharCode(65 + i)} is the expert call</span>
                  </label>
                  <div>
                    <input
                      className="ax-input"
                      aria-label={`Choice ${String.fromCharCode(65 + i)}`}
                      value={o.text}
                      maxLength={400}
                      placeholder="What the learner could do"
                      onChange={(e) => edit((d) => void (d.scenario.options[i].text = e.target.value))}
                    />
                    <textarea
                      className="ax-area sx-why"
                      rows={2}
                      aria-label={`What happens after choice ${String.fromCharCode(65 + i)}`}
                      value={o.consequence}
                      maxLength={800}
                      placeholder="What happens next if they choose this"
                      onChange={(e) => edit((d) => void (d.scenario.options[i].consequence = e.target.value))}
                    />
                  </div>
                  <button type="button" className="cx-link danger" aria-label={`Remove choice ${String.fromCharCode(65 + i)}`} onClick={() => edit((d) => void d.scenario.options.splice(i, 1))}>
                    <Svg d={I.trash} />
                  </button>
                </li>
              ))}
            </ul>
            {sc.options.length < 5 ? (
              <button
                type="button"
                className="cx-link sx-add"
                onClick={() =>
                  edit(
                    (d) =>
                      void d.scenario.options.push({
                        key: newKey(
                          'c',
                          d.scenario.options.map((x) => x.key),
                        ),
                        text: '',
                        expert: d.scenario.options.length === 0,
                        consequence: '',
                      }),
                  )
                }
              >
                <Svg d={I.plus} /> Add a choice
              </button>
            ) : null}
          </div>
          <Area label="Debrief" hint="What an expert weighs up here, and why. Shown after the learner decides." value={sc.debrief} max={1500} rows={4} onChange={(v) => edit((d) => void (d.scenario.debrief = v))} />
        </>
      ) : null}
    </div>
  )
}

function Quiz({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  const sets = doc.quiz.variants
  const [tab, setTab] = useState(0)
  const at = Math.min(tab, sets.length - 1)
  const letter = (i: number) => String.fromCharCode(65 + i)
  return (
    <div className="ax-fields">
      <div className="ax-fields three">
        <Num label="Pass mark (%)" hint="80% is the default." value={doc.quiz.passPct} min={50} max={100} step={5} onChange={(v) => edit((d) => void (d.quiz.passPct = v))} />
      </div>
      <div className="ax-toolbar">
        <div className="ax-tabs" role="tablist" aria-label="Question sets">
          {sets.map((set, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === at} onClick={() => setTab(i)}>
              Set {letter(i)} <small>{set.length}</small>
            </button>
          ))}
        </div>
        {sets.length < 4 ? (
          <button
            type="button"
            className="cx-link"
            onClick={() => {
              edit((d) => void d.quiz.variants.push([]))
              setTab(sets.length)
            }}
          >
            <Svg d={I.plus} /> Add a set
          </button>
        ) : null}
        {sets.length > 1 ? (
          <button
            type="button"
            className="cx-link danger"
            onClick={() => {
              if (sets[at].length && !confirm(`Remove set ${letter(at)} and its ${sets[at].length} questions?`)) return
              edit((d) => void d.quiz.variants.splice(at, 1))
              setTab(Math.max(0, at - 1))
            }}
          >
            <Svg d={I.trash} /> Remove set {letter(at)}
          </button>
        ) : null}
      </div>
      <p className="sx-note">A learner gets set A first. Each retry moves to the next set, so they can’t pass by remembering the answers.</p>
      <Items
        key={at}
        list={sets[at]}
        max={20}
        what="Question"
        addLabel="Add a question"
        empty={`Set ${letter(at)} has no questions yet. Three to five is typical.`}
        review
        change={itemsOf(
          edit,
          (d) => d.quiz.variants[at],
          (d, v) => void (d.quiz.variants[at] = v),
        )}
      />
    </div>
  )
}

function Precheck({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  return (
    <Items
      list={doc.precheck}
      max={10}
      handsOn={PROBE_KINDS}
      what="Question"
      addLabel="Add a pre-check question"
      empty="No pre-check. Every learner starts this module from the beginning."
      change={itemsOf(
        edit,
        (d) => d.precheck,
        (d, v) => void (d.precheck = v),
      )}
    />
  )
}

function CheatSheet({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  return (
    <Lines
      label="Key points"
      hint="Five to seven is plenty. Each one should stand on its own and be something to act on: a rule of thumb, a check to run, an order of steps."
      what="Point"
      addLabel="Add a point"
      area
      value={doc.cheatSheet}
      max={12}
      maxLen={300}
      onChange={(v) => edit((d) => void (d.cheatSheet = v))}
    />
  )
}

function Overview({ doc, edit }: { doc: ModuleDoc; edit: Edit }) {
  const ov = doc.overview
  const lines = overviewLines(ov.script)
  const stale = !!ov.audio && ov.cues.length !== lines.length
  return (
    <div className="ax-fields">
      <Text label="Episode title" value={ov.title} max={160} placeholder="For example: Why your prompts give generic answers" onChange={(v) => edit((d) => void (d.overview.title = v))} />
      <More what="Host names and the recording" filled={filledCount(ov.audio)}>
        <div className="ax-fields three">
          <Text label="Host A" hint="Curious; asks what a learner would ask." value={ov.hosts[0] ?? ''} max={30} onChange={(v) => edit((d) => void (d.overview.hosts = [v, d.overview.hosts[1] ?? '']))} />
          <Text label="Host B" hint="The practitioner; gives the examples." value={ov.hosts[1] ?? ''} max={30} onChange={(v) => edit((d) => void (d.overview.hosts = [d.overview.hosts[0] ?? '', v]))} />
        </div>
        <Text
          label="Recording"
          type="url"
          value={ov.audio}
          max={500}
          hint={
            stale
              ? 'The script has changed since this was recorded. Record it again so the transcript follows along.'
              : 'Made from the script by the narration script (scripts/narrate.mjs); two voices, with music under the start and end. Empty: the browser reads the script aloud.'
          }
          onChange={(v) => edit((d) => void (d.overview.audio = v))}
        />
        {ov.audio ? <audio className="sx-audio" src={ov.audio} controls preload="none" /> : null}
      </More>
      <Area
        label="Script"
        hint={`One turn per line, starting "A: " or "B: ". About 450 to 650 words is three to four minutes. ${lines.length} turns so far.`}
        value={ov.script}
        max={12000}
        tall
        words
        onChange={(v) => edit((d) => void (d.overview.script = v))}
      />
    </div>
  )
}

export function SectionForm({ section, doc, edit, others }: { section: DocSection; doc: ModuleDoc; edit: Edit; others: OtherModule[] }) {
  switch (section) {
    case 'basics':
      return <Basics doc={doc} edit={edit} others={others} />
    case 'hook':
      return <Hook doc={doc} edit={edit} />
    case 'concept':
      return <Concept doc={doc} edit={edit} />
    case 'worked':
      return <Worked doc={doc} edit={edit} />
    case 'practice':
      return <Practice doc={doc} edit={edit} />
    case 'scenario':
      return <Scenario doc={doc} edit={edit} />
    case 'quiz':
      return <Quiz doc={doc} edit={edit} />
    case 'precheck':
      return <Precheck doc={doc} edit={edit} />
    case 'cheatSheet':
      return <CheatSheet doc={doc} edit={edit} />
    case 'overview':
      return <Overview doc={doc} edit={edit} />
  }
}
