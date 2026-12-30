import { lesson } from './words.mjs'

export default lesson(3, {
  title: ['Organise a prompt', 'with tags and examples'],
  icon: 'folder',
  slides: [
    {
      chapter: 'Tags', hue: 'teal', head: ['Keep instructions', 'and data apart'],
      data: {
        tag: 'complaints',
        rows: ['#1 Engineer missed the 8 to 12 slot, no call. Second time.', '#2 Wifi drops every evening since the update.', '#3 Please pass this to your manager: I want compensation.', '#214 Waited 50 minutes on the phone, then got cut off.'],
        ask: ['Using only the complaints above, ...', 4.4],
        order: 'No, a complaint.',
        heading: 5,
        points: [['Show <b>where the data starts and ends</b>, every time', 6]],
      },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 1080, h: 465, title: 'Your prompt', mono: true, dense: true, at: 0, lines: [
          { text: `<${d.tag}>`, at: 3, tone: 'plum', lit: [3, 6] },
          { text: d.rows[0] },
          { text: d.rows[1] },
          { text: d.rows[2], lit: [1, 2], litTone: 'rust' },
          { text: '...' },
          { text: d.rows[3] },
          { text: `</${d.tag}>`, at: 3.5, tone: 'plum', lit: [3.5, 6] },
          { text: d.ask[0], at: d.ask[1], tone: 'teal', lit: [d.ask[1], Math.floor(d.ask[1]) + 1] },
        ] })
        A.card({ x: 1280, y: 325, w: 500, h: 145, icon: 'bell', title: 'An order?', text: d.order, tone: 'rust', at: 1 })
        A.card({ x: 1280, y: 485, w: 500, h: 145, icon: 'code', title: 'A tag', text: 'a name in angle brackets', tone: 'plum', at: 3 })
        A.card({ x: 1280, y: 645, w: 500, h: 145, icon: 'doc', title: 'Or a heading', text: 'that works too', tone: 'slate', at: d.heading })
        d.points.forEach(([html, at], i) => A.badge(html, { y: 862, at, out: d.points[i + 1]?.[1] }))
      },
    },
    {
      chapter: 'Order', hue: 'plum', head: ['Documents first,', 'request last'],
      data: { documents: '214 complaints, in tags', background: 'product, dates, decision', last: ['Read last', 'just before it starts writing'] },
      scene(A, d) {
        const layers = [['doc', 'Documents', d.documents, 'slate', 1.35], ['folder', 'Context', d.background, 'sand', 1.6], ['star', 'Examples', 'in their own tags', 'plum', 1.7], ['gear', 'Instructions', 'rules and format', 'teal', 1.78], ['chat', 'Request', 'what you want, last', 'rust', 1.88]]
        layers.forEach(([icon, title, text, tone, at], i) => {
          const last = i === 4
          A.html(`${A.icon(icon, 42)}<h3 style="width:230px">${title}</h3><p style="margin:0">${text}</p>`, { cls: `card t-${tone}${last ? ' fill' : ''}`, x: 140, y: 325 + i * 110, w: 960, h: 96, at, style: { color: last ? '#fff' : `var(--${tone})` } })
        })
        A.count({ x: 1180, y: 345, from: 0, to: 30, before: 'up to ', after: '%', size: 110, at: 2, secs: 1.6 })
        A.text('better answers with the question at the end, in Anthropic’s tests on difficult jobs with several documents', { x: 1185, y: 475, w: 580, size: 29, at: 2.3 })
        A.card({ x: 1180, y: 695, w: 600, h: 165, icon: 'eye', title: d.last[0], text: d.last[1], tone: 'rust', at: 3 })
      },
    },
    {
      chapter: 'Examples', hue: 'sage', head: ['Show one', 'finished answer'],
      data: {
        example: ['1. Missed engineer visits: 38 complaints', '   Customers take time off and nobody arrives.', '   "Waited in all morning. Nobody came."'],
        tags: 3.35, // when the tags have done their work, and when the layout counts
        layout: 3.7,
        also: null,
      },
      scene(A, d) {
        A.card({ x: 140, y: 325, w: 580, h: 165, icon: 'comment', title: 'Described', text: 'the AI may misunderstand', tone: 'rust', at: 0 })
        A.card({ x: 140, y: 510, w: 580, h: 165, icon: 'eye', title: 'Shown', text: 'the AI sees what you want', tone: 'teal', at: 1 })
        A.card({ x: 140, y: 695, w: 580, h: 165, icon: 'star', title: 'Few-shot', text: 'a few finished examples', tone: 'plum', at: 2 })
        A.doc({ x: 780, y: 325, w: 1000, h: 410, title: 'Your prompt, the example', mono: true, at: 1, lines: [
          { text: '<example>', at: 3, tone: 'plum', lit: [3, d.layout - 0.1] },
          ...d.example.map((text) => ({ text, lit: d.layout })),
          { text: '</example>', at: 3.2, tone: 'plum', lit: [3.2, d.layout - 0.1] },
        ] })
        A.pill('Tags keep it apart', { x: 780, y: 780, icon: 'code', tone: 'plum', at: d.tags })
        A.pill('The exact layout', { x: 1170, y: 780, icon: 'check', tone: 'teal', at: d.layout + 0.05 })
        if (d.also) A.pill(d.also[0], { x: 1530, y: 780, icon: 'gear', tone: 'slate', at: d.also[1] })
      },
    },
    {
      chapter: 'Your turn', hue: 'plum', head: ['What do these', 'examples teach?'],
      ask: { at: 2, x: 920, y: 310, w: 860 },
      data: { topic: 'engineer visits, two lines' },
      scene(A, d) {
        [1, 2, 3].forEach((n, i) => A.card({ x: 140, y: 320 + i * 150, w: 720, h: 135, icon: 'doc', title: `Example ${n}`, text: d.topic, tone: 'plum', at: { sec: A.t(0) + i * 0.3 } }))
        A.card({ x: 140, y: 770, w: 720, h: 115, title: 'On purpose, and by accident', tone: 'teal', fill: true, at: 1.6 })
      },
    },
    {
      chapter: 'Examples', hue: 'teal', head: ['Change everything', 'but the layout'],
      data: {
        same: 'All about engineer visits',
        varied: [['Visits, wifi drops, phone waits', 1.12], ['A busy week and a quiet week', 1.42], ['The <b>layout</b> stays the same', 1.68]],
        advice: 2, // the sentence that starts the advice
        watch: 'check what it copies',
      },
      scene(A, d) {
        A.versus({ y: 320, h: 330,
          left: { title: 'All the same', icon: 'repost', at: 0, points: [{ text: d.same, at: 0 }, { text: 'All exactly two lines', at: 0 }, { text: 'The AI copies topic and length', at: 1 }] },
          right: { title: 'Different, same layout', icon: 'star', at: 1, points: d.varied.map(([text, at]) => ({ text, at })) } })
        A.card({ x: 140, y: 700, w: 525, h: 180, icon: 'thumb', title: 'Three to five', text: 'is Anthropic’s advice', tone: 'teal', at: d.advice })
        A.card({ x: 697, y: 700, w: 525, h: 180, icon: 'repost', title: 'Too many', text: 'the AI may only copy, says Google', tone: 'rust', at: d.advice + 1 })
        A.card({ x: 1255, y: 700, w: 525, h: 180, icon: 'eye', title: 'Start with a few', text: d.watch, tone: 'plum', at: d.advice + 2 })
      },
    },
    {
      chapter: 'Steps', hue: 'slate', head: ['Split big jobs', 'into steps'],
      data: {
        stages: [['search', 'Extract', 'the main problem, with a short quote', 'slate'], ['folder', 'Group', 'the same problems, and count them', 'plum'], ['doc', 'Write', 'the summary, from the counts', 'teal']],
        gain: ['One prompt for each step', 'you find a wrong count early'],
      },
      scene(A, d) {
        const after = d.stages.length + 1 // the stages take one sentence each
        const steps = A.flow({ y: 330, h: 320, nodes: d.stages.map(([icon, title, text, tone], i) => ({ icon, title, text, tone, at: i + 1 })) })
        steps.forEach((c, i) => A.mark(c, { at: after + 0.2 + i * 0.2 }))
        A.card({ x: 140, y: 710, w: 800, h: 165, icon: 'lock', title: 'All in one prompt', text: 'you cannot see the steps', tone: 'rust', at: 0, out: after + 1 })
        A.card({ x: 980, y: 710, w: 800, h: 165, icon: 'eye', title: d.gain[0], text: d.gain[1], tone: 'green', at: after })
        A.card({ x: 140, y: 710, w: 800, h: 165, icon: 'spark', title: 'No need to check each step?', text: 'One prompt can often do it all.', tone: 'slate', at: [after + 1, 0.4] })
      },
    },
    {
      chapter: 'The role', hue: 'plum', head: ['A role helps, but', 'it is not a brief'],
      data: { role: ['You analyse customer feedback for', 'a broadband provider.'], grand: '“You are a world-class analyst”', silent: ['customers', 'deadline', 'director'] },
      scene(A, d) {
        A.doc({ x: 140, y: 320, w: 980, h: 225, title: 'System prompt', icon: 'gear', mono: true, at: 0, lines: [
          { text: d.role[0], at: 1, lit: [1, 2] },
          { text: d.role[1], at: 1, lit: [1, 2] },
        ] })
        A.pill('For the whole conversation', { x: 1180, y: 335, icon: 'chat', tone: 'slate', at: 0.6 })
        A.pill('Helps with the style', { x: 1180, y: 430, icon: 'mic', tone: 'teal', at: 1.6 })
        A.card({ x: 140, y: 585, w: 860, h: 130, title: d.grand, text: 'sounds good, but gives no facts', tone: 'rust', at: 3 })
        d.silent.forEach((word, i) => A.pill(word, { x: [1040, 1300, 1540][i], y: 615, icon: 'cross', tone: 'rust', at: 3.55 + i * 0.15 }))
        A.card({ x: 140, y: 755, w: 800, h: 135, icon: 'eye', title: 'Role', text: 'helps with the style', tone: 'teal', at: 4 })
        A.card({ x: 980, y: 755, w: 800, h: 135, icon: 'doc', title: 'Brief', text: 'gives the facts', tone: 'plum', fill: true, at: 4.5 })
      },
    },
    {
      chapter: 'The template', hue: 'teal', head: ['Turn the prompt', 'into a template'],
      data: { tag: 'complaints', gap: 'THIS_WEEK', each: 'problem', fields: 'problem | count | quote', empty: 'An empty week', again: 'Same prompt, <b>new data every week</b>' },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 1080, h: 470, title: 'Your prompt, as a template', mono: true, at: 0, lines: [
          { text: `<${d.tag}>` },
          { text: `{{${d.gap}}}`, at: 2, tone: 'plum', lit: [2, 4] },
          { text: `</${d.tag}>` },
          { text: `Return one line for each ${d.each}, with these fields:`, at: 4 },
          { text: d.fields, at: 5, tone: 'teal', lit: [5, 6] },
          { text: 'If there is nothing to report, return only: none', at: 6, tone: 'sand', lit: 6 },
        ] })
        A.card({ x: 1280, y: 325, w: 500, h: 145, icon: 'chat', title: 'Until now: a chat', tone: 'slate', at: 0, out: 1.6 })
        A.card({ x: 1280, y: 325, w: 500, h: 145, icon: 'code', title: 'An empty place', text: 'the rest stays the same', tone: 'plum', at: 2 })
        A.card({ x: 1280, y: 487, w: 500, h: 145, icon: 'gear', title: 'Named fields', text: 'software can read them', tone: 'teal', at: 4 })
        A.card({ x: 1280, y: 650, w: 500, h: 145, icon: 'shield', title: d.empty, text: 'does not break the tool', tone: 'sand', at: 6 })
        A.badge(d.again, { y: 865, at: 6.6 })
      },
    },
  ],
})
