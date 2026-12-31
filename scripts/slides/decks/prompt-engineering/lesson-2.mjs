import { lesson } from './words.mjs'

export default lesson(2, {
  title: ['Write a', 'clear request'],
  icon: 'chat',
  slides: [
    {
      chapter: 'What is missing', hue: 'rust', head: ['Four words in,', 'a general answer'],
      data: { pasted: 'and 214 pasted complaints', result: 'could be any company', matters: 'What is important?' },
      scene(A, d) {
        A.flow({ y: 320, h: 280, nodes: [
          { icon: 'comment', title: 'Four words', text: d.pasted, tone: 'teal', at: 0 },
          { icon: 'spark', title: 'The AI', text: 'does not know what is missing', tone: 'plum', at: 1 },
          { icon: 'doc', title: 'A general summary', text: d.result, tone: 'rust', at: 2.3 },
        ] })
        const gaps = [['users', 'Who reads it?', 1.1], ['arrow', 'What decision?', 1.4], ['star', d.matters, 1.75]]
        gaps.forEach(([icon, title, at], i) => {
          const c = A.card({ x: 140 + i * 571, y: 645, w: 498, h: 135, icon, title, tone: 'slate', at })
          A.mark(c, { at: at + 0.15, kind: 'cross' })
        })
        A.badge('Facts are missing. <b>The AI is not bad</b>', { y: 860, at: 3.4 })
      },
    },
    {
      chapter: 'The test', hue: 'plum', head: ['Would a new', 'colleague get it?'],
      data: { who: 'A colleague on their first day', ask: 'summarise these customer complaints', questions: ['Who is the summary for?', 'What should I count?', 'What if there is very little data?'] },
      scene(A, d) {
        const chat = A.chat({ x: 140, y: 330, w: 960, h: 470, title: d.who, at: 0 })
        chat.say('user', d.ask, { at: 1.1, cps: 16 })
        d.questions.forEach((question, i) => chat.say('ai', question, { at: i + 2, cps: i === 1 ? 22 : 18 }))
        A.card({ x: 1170, y: 330, w: 610, h: 145, icon: 'spark', title: 'The AI', text: 'is missing the same facts', tone: 'plum', at: 5.4 })
        A.card({ x: 1170, y: 492, w: 610, h: 145, icon: 'chat', title: 'It rarely asks', text: 'even when facts are missing', tone: 'slate', at: 6 })
        A.card({ x: 1170, y: 655, w: 610, h: 145, icon: 'eye', title: 'It guesses', text: 'and it does not say so', fill: true, at: 7 })
      },
    },
    {
      chapter: 'The brief', hue: 'teal', head: ['A clear brief', 'has five parts'],
      data: { title: 'Sam’s request', limits: 'length and sources', brief: [
        'Our director will choose one problem to pay to fix.',
        'Write for the director, who reads this on a phone.',
        'These are last week’s complaints from our broadband support inbox.',
        'Keep it under 150 words.',
        'Give three problems, ranked, with a count for each.',
      ] },
      scene(A, d) {
        A.parts({ y: 340, at: 0, title: d.title, items: [
          { name: 'Goal', hint: 'what is it for?', text: d.brief[0], at: 1 },
          { name: 'Reader', hint: 'who reads it?', text: d.brief[1], at: 2 },
          { name: 'Context', hint: 'what only you know', text: d.brief[2], at: 3 },
          { name: 'Limits', hint: d.limits, text: d.brief[3], at: 4 },
          { name: 'Format', hint: 'how should it look?', text: d.brief[4], at: 5 },
        ] })
      },
    },
    {
      chapter: 'Try it', hue: 'sage', head: ['Now add one line', 'about the goal'],
      ask: { at: 2, x: 860, y: 310, w: 920 },
      data: { ask: 'summarise these customer complaints', purpose: ['This goes to our director, who will', 'choose one problem to pay to fix', 'next quarter.'] },
      scene(A, d) {
        A.doc({ x: 140, y: 330, w: 690, h: 345, title: 'Your prompt', mono: true, at: 0, lines: [
          { text: d.ask },
          ...d.purpose.map((text, i) => ({ text, at: 1.35 + i / 10, tone: 'teal', lit: 1.35 + i / 10 })),
        ] })
        A.pill('Same prompt', { x: 140, y: 715, icon: 'lock', tone: 'slate', at: 1 })
        A.pill('One new line', { x: 440, y: 715, icon: 'spark', tone: 'teal', at: 1.6 })
      },
    },
    {
      chapter: 'The reason', hue: 'plum', head: ['Give every rule', 'its reason'],
      data: {
        first: ['Hurts customers most', 'this is the one to fix'],
        bare: [['“Keep it short.”', 2], ['How short?', 2.45], ['Why?', 2.7]],
        reasoned: [['Keep it <b>under 150 words</b>', 3.05], ['The director reads it <b>on a phone</b>', 3.35], ['A <b>limit</b>, and a <b>reason</b>', 3.75], ['So a wide table? <b>No</b>', 4.5]],
        point: 4.05,
      },
      scene(A, d) {
        const ranked = [[`1. ${d.first[0]}`, d.first[1], 1640, 'rust'], ['2. The next problem', 'less important', 1240, 'plum'], ['3. Then this one', 'can wait', 840, 'slate']]
        ranked.forEach(([title, text, w, tone], i) => A.card({ x: 140, y: 340 + i * 180, w, h: 155, title, text, tone, at: { sec: A.t(0) + i * 0.25 }, out: 1.6 }))
        A.versus({ y: 340, h: 400,
          left: { title: 'A rule with no reason', icon: 'cross', at: d.bare[0][1], points: d.bare.map(([text, at], i) => ({ text, at, ...(i ? {} : { icon: 'comment' }) })) },
          right: { title: 'A rule with a reason', icon: 'check', at: d.reasoned[0][1] - 0.05, points: d.reasoned.map(([text, at]) => ({ text, at })) } })
        A.badge('The reason helps with <b>other choices</b> too', { y: 825, at: d.point })
      },
    },
    {
      chapter: 'The result', hue: 'teal', head: ['The prompt now says', 'what you want'],
      data: {
        file: 'weekly-summary',
        source: ['Last week’s 214 customer complaints are pasted below.', 'They come from our broadband support inbox, 7 to 13 December.'],
        goal: ['Goal: our director will choose one problem to pay to fix', 'next quarter. Help them choose well.'],
        reader: ['Write for the director, who reads this on a phone between', 'meetings, so keep it under 150 words.'],
        format: ['Give the three most common problems, ranked by how many', 'complaints mention each. For each one, give the count and', 'one sentence on what customers experience.'],
        sourceIs: 'Source and dates',
        target: '“Give the count”',
        guard: 'a way to stop made-up problems',
      },
      scene(A, d) {
        const part = (lines, at, litTone) => lines.map((text) => ({ text, at, lit: [at, at + 1], litTone }))
        const format = part(d.format, 4, 'green').map((l, i) => ({ ...l, at: [4, 4.3, 4.5][i], ...(i === 1 ? { lit: [4, 7] } : {}) }))
        A.doc({ x: 140, y: 310, w: 1080, h: 575, title: d.file, mono: true, dense: true, at: 0, lines: [...part(d.source, 1, 'teal'), ...part(d.goal, 2, 'plum'), ...part(d.reader, 3, 'sand'), ...format] })
        A.pill(d.sourceIs, { x: 1270, y: 370, icon: 'mail', tone: 'teal', at: 1, out: 5 })
        A.pill('The decision', { x: 1270, y: 465, icon: 'bolt', tone: 'plum', at: 2, out: 5 })
        A.pill('The reader', { x: 1270, y: 560, icon: 'users', tone: 'sand', at: 3, out: 5 })
        A.pill('The format', { x: 1270, y: 655, icon: 'doc', tone: 'green', at: 4, out: 5 })
        A.card({ x: 1270, y: 330, w: 510, h: 160, icon: 'cross', title: '“Don’t be vague”', text: 'only says what to avoid', tone: 'rust', at: [5, 0.4] })
        A.card({ x: 1270, y: 510, w: 510, h: 160, icon: 'check', title: d.target, text: 'says what to do', tone: 'green', at: 6 })
        A.card({ x: 1270, y: 690, w: 510, h: 175, icon: 'shield', title: 'Still missing', text: d.guard, fill: true, tone: 'plum', at: 7.4 })
      },
    },
  ],
})
