import { lesson } from './words.mjs'

export default lesson(2, {
  title: ['Check the work,', 'not the log'],
  icon: 'eye',
  slides: [
    {
      chapter: 'Artifacts', hue: 'teal', head: ['Documents that', 'show the work'],
      data: { diffs: 3, quote: 4 },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 1000, h: 225, title: 'The log: twenty minutes, dozens of commands', icon: 'code', mono: true, dense: true, at: 0, lines: ['~ Reading files …', '$ npm test', '~ Editing files …'].map((text, i) => ({ text, tone: 'slate', at: { sec: A.t(0) + 0.5 + i * 0.4 } })) })
        A.card({ x: 1190, y: 325, w: 590, h: 225, icon: 'clock', title: 'Nobody wants to read that', text: 'it takes too much of your time', tone: 'rust', at: 1 })
        A.flow({ y: 590, h: 225, nodes: [
          { icon: 'check', title: 'Checklist', text: 'what it will do', tone: 'slate', at: 2 }, { icon: 'doc', title: 'Plan', text: 'before any edit', tone: 'plum', at: 2.25 }, { icon: 'code', title: 'Diffs', text: 'what changed', tone: 'teal', at: d.diffs },
          { icon: 'camera', title: 'Pictures', text: 'how it looks', tone: 'sand', at: 2.6 }, { icon: 'star', title: 'Report', text: 'what it checked', tone: 'green', at: 2.8 },
        ] })
        A.badge('Check with artifacts, <b>not logs</b>', { y: 866, at: d.quote })
      },
    },
    {
      chapter: 'The plan', hue: 'plum', head: ['Two lines you', 'did not ask for'],
      data: {
        plan: ['# Goal', 'Let the desk see the loans between two dates.', '# lib/api/loans.ts', '- Accept optional from and to dates', '- Change the response to { items, total, filters }', '# app/loans/page.tsx', '- Add two date boxes above the table', '- Add the dayjs package to read dates', '# Check', '- npm test. Open /loans, pick 3 to 7 March'],
        when: { goal: 1, check: 2, one: 4, two: 5, neither: 6 },
        files: null,
        goal: ['The goal', 'is it what you asked for?'],
        one: ['The shared response', 'every page that asks gets it'],
      },
      scene(A, d) {
        const w = d.when, lit = { 0: [w.goal, 'teal'], 1: [w.goal, 'teal'], 4: [w.one, 'rust'], 7: [w.two, 'rust'], 8: [w.check, 'green'], 9: [w.check, 'green'], ...(d.files ? { 2: [d.files, 'slate'], 5: [d.files, 'slate'] } : {}) }
        A.doc({ x: 140, y: 325, w: 990, h: 560, title: 'implementation_plan.md', mono: true, dense: true, at: 0, lines: d.plan.map((text, i) => ({ text, ...(text[0] === '#' ? { tone: 'plum' } : {}), ...(lit[i] ? { lit: lit[i][0], litTone: lit[i][1] } : {}) })) })
        ;[['star', ...d.goal, 'teal', w.goal], ['check', 'The check', 'could you repeat it yourself?', 'green', w.check], ['link', ...d.one, 'rust', w.one], ['folder', 'A new package', 'written by somebody else', 'rust', w.two]].forEach(([icon, title, text, tone, at], i) => {
          const c = A.card({ x: 1160, y: 325 + i * 143, w: 620, h: 131, icon, title, text, tone, at })
          if (i > 1) A.mark(c, { at: w.neither, kind: 'cross' })
        })
      },
    },
    {
      chapter: 'Comments', hue: 'sand', head: ['Comment on', 'the line itself'],
      data: {
        first: ['- Change the response to { items, total, filters }', '# keep it as it is: two other pages read it'],
        second: ['- Add the dayjs package to read dates', '# use our own date helper, lib/dates.ts'],
        when: { select: 1, second: 1.7, send: 2 },
        cards: [['eye', 'Select the line', 'that worries you', 'teal', 1], ['comment', 'Say what you want', 'then go to the next line', 'plum', 1.45], ['send', 'They go together', 'with your next message', 'sand', 2], ['clock', 'It takes seconds now', 'no file has changed yet', 'plum', 3]],
      },
      scene(A, d) {
        const w = d.when, note = (text, at) => ({ text, at, tone: 'plum', lit: at, litTone: 'plum' })
        A.doc({ x: 140, y: 325, w: 990, h: 530, title: 'implementation_plan.md', mono: true, at: 0, lines: [
          { text: d.first[0], lit: [w.select, w.select + 0.4], litTone: 'rust' }, note(d.first[1], w.select + 0.45), { text: ' ' },
          { text: d.second[0], lit: [w.second - 0.2, w.second], litTone: 'rust' }, note(d.second[1], w.second), { text: ' ' },
          { text: '? 2 comments attached: Proceed', at: w.send, lit: w.send, litTone: 'teal' },
        ] })
        d.cards.forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 134, w: 620, h: 128, icon, title, text, tone, fill: i === 3, at }))
      },
    },
    {
      chapter: 'Your turn', hue: 'rust', head: ['Two comments,', 'then “Proceed”'],
      ask: { at: 3.4, x: 880, y: 315, w: 900 },
      data: { notes: ['# keep the response as it is', '# use our own date helper'] },
      scene(A, d) {
        A.doc({ x: 140, y: 325, w: 680, h: 250, title: 'Your comments', icon: 'comment', mono: true, dense: true, at: 0.3, lines: [...d.notes.map((text, i) => ({ text, tone: 'plum', at: 1 + i * 0.25 })), { text: '? Proceed', at: 1.6, lit: 1.6, litTone: 'teal' }] })
        A.card({ x: 140, y: 595, w: 680, h: 140, icon: 'doc', title: 'Build its first plan?', text: 'and keep your notes for later', tone: 'sand', at: 2 })
        A.card({ x: 140, y: 755, w: 680, h: 140, icon: 'repost', title: 'Or change the plan first?', text: 'before any file changes', tone: 'teal', at: 2.55 })
      },
    },
    {
      chapter: 'The new plan', hue: 'sage', head: ['Your comments', 'change the plan'],
      data: {
        plan: ['# lib/api/loans.ts', '- Change the response to { items, total, filters }', '+ Keep the response as it is', '# app/loans/page.tsx', '- Add the dayjs package to read dates', '+ Read dates with our own lib/dates.ts', '= Plan updated from 2 comments'],
        when: { signs: 1, one: 2, two: 3, again: 4, gain: 5 },
        one: ['Shared data is the same', 'the two other pages are safe'],
        gain: 'saves a long repair',
      },
      scene(A, d) {
        const w = d.when, at = [0, w.signs, w.signs + 0.4, 0, w.signs, w.signs + 0.4, 0], lit = { 2: w.one, 5: w.two }
        A.doc({ x: 140, y: 325, w: 990, h: 530, title: 'implementation_plan.md, new version', mono: true, at: 0, lines: d.plan.map((text, i) => ({ text, at: at[i], tone: { '-': 'rust', '+': 'green', '#': 'plum', '=': 'slate' }[text[0]], ...(lit[i] ? { lit: lit[i], litTone: 'green' } : {}) })) })
        ;[['shield', ...d.one, 'green', w.one], ['check', 'No new package', 'it uses your own date helper', 'teal', w.two], ['eye', 'Look again, or build', 'it depends on the change', 'sand', w.again], ['clock', 'One minute of reading', d.gain, 'plum', w.gain]].forEach(([icon, title, text, tone, a], i) => A.card({ x: 1160, y: 325 + i * 134, w: 620, h: 128, icon, title, text, tone, fill: i === 3, at: a }))
      },
    },
    {
      chapter: 'The walkthrough', hue: 'slate', head: ['The agent’s', 'final report'],
      data: {
        note: ['# Summary', 'Loans can now be filtered by date.', '# What was tested', '$ npm test', '= 12 passed, 0 failed', 'Browser: picked 3 to 7 March on /loans', '[Screenshot: table shows 24 loans]'],
        when: { sum: 1, tested: 2, ran: 3, look: 4, gate: 5, ask: 6 },
        look: 'screenshots, or the recording',
        first: ['The summary', 'is it what you wanted?'],
      },
      scene(A, d) {
        const w = d.when, lit = [[w.sum, 'teal'], [w.sum, 'teal'], [w.tested, 'plum'], [w.ran, 'green'], [w.ran, 'green'], [w.look, 'sand'], [w.look, 'sand']]
        A.doc({ x: 140, y: 325, w: 990, h: 530, title: 'walkthrough.md', mono: true, at: 0, lines: d.note.map((text, i) => ({ text, ...(text[0] === '#' ? { tone: 'plum' } : {}), lit: lit[i][0], litTone: lit[i][1] })) })
        ;[['doc', ...d.first, 'teal', w.sum], ['code', 'What was tested', 'the command, and its result', 'green', w.tested], ['camera', 'The pictures', d.look, 'sand', w.look], ['comment', 'No proof? Ask for it', 'comment on that line', 'plum', w.ask]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 1160, y: 325 + i * 134, w: 620, h: 128, icon, title, text, tone, fill: i === 3, at }))
      },
    },
    {
      chapter: 'When to plan', hue: 'rust', head: ['More risk?', 'Ask for a plan'],
      data: { small: ['Spelling on the Borrow button', 'A larger page heading'], big: ['How late returns are worked out', 'Data that other pages read'] },
      scene(A, d) {
        A.versus({ y: 325, h: 330,
          left: { title: 'No plan needed', icon: 'bolt', tone: 'teal', at: 1, points: [{ text: d.small[0], icon: 'code', at: 1.25 }, { text: d.small[1], icon: 'doc', at: 1.5 }, { text: 'Easy to check, easy to undo', icon: 'check', at: 1.7 }] },
          right: { title: 'Plan first', icon: 'doc', tone: 'plum', at: 2, points: [{ text: d.big[0], icon: 'gear', at: 2.25 }, { text: d.big[1], icon: 'link', at: 2.5 }, { text: 'Mistakes found before any edit', icon: 'check', at: 2.7 }] } })
        ;[['gear', 'Plan Review Policy', 'Always Ask, or Always Proceed', 'slate', 3], ['clock', 'A written plan', 'waits for your approval', 'sand', 4], ['bell', 'Hard to undo?', 'then see the plan early', 'rust', 5]].forEach(([icon, title, text, tone, at], i) => A.card({ x: 140 + i * 561, y: 695, w: 518, h: 170, icon, title, text, tone, fill: i === 2, at }))
      },
    },
  ],
})
