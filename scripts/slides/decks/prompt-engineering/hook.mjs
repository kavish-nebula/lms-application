import { hook } from './words.mjs'

export default hook({
  title: ['Monday, 9.10.', 'The director wants an answer.'],
  icon: 'mail',
  slides: [
    {
      chapter: 'The situation', hue: 'teal', head: ['One question,', '214 complaints'],
      data: {
        asks: ['The director', 'wants the top 3 problems'],
        source: ['mail', 'Sam’s inbox', '214 complaints from last week'],
        meeting: 'the planning meeting',
        prize: 'Only <b>one problem</b> gets the money',
      },
      scene(A, d) {
        A.flow({ y: 360, h: 320, nodes: [
          { icon: 'chat', title: d.asks[0], text: d.asks[1], tone: 'plum', at: 1 },
          { icon: d.source[0], title: d.source[1], text: d.source[2], tone: 'teal', at: 2 },
          { icon: 'calendar', title: 'Thursday', text: d.meeting, tone: 'rust', at: 3 },
        ] })
        A.badge(d.prize, { y: 790, at: 3.5 })
      },
    },
    {
      chapter: 'The situation', hue: 'plum', head: ['Sam asks the AI,', 'in four words'],
      data: { app: 'AI chat, approved by the company', pasted: '214 complaints, pasted from the support inbox', ask: 'summarise these customer complaints' },
      scene(A, d) {
        const chat = A.chat({ x: 140, y: 340, w: 1080, h: 360, title: d.app, at: 0 })
        chat.say('note', d.pasted, { at: 1 })
        chat.say('user', d.ask, { at: 2.35, cps: 16 })
        A.card({ x: 1290, y: 340, w: 490, h: 360, center: true, icon: 'clock', title: 'Four words', text: 'That is the whole request.', tone: 'rust', at: 3 })
      },
    },
    {
      chapter: 'The situation', hue: 'sage', head: ['Ten seconds later,', 'five short points'],
      data: {
        app: 'AI chat, approved by the company',
        ask: 'summarise these customer complaints',
        lines: ['Customers are frustrated with delays.', 'Some users report issues with the app.', 'A billing error is affecting many customers.'],
        doubts: ['Delays to what?', 'Which issues?', 'This one sounds serious'],
        send: 'Send to the director',
      },
      scene(A, d) {
        const chat = A.chat({ x: 140, y: 330, w: 1040, h: 480, title: d.app, at: 0 })
        chat.say('user', d.ask, { at: 0, cps: 90 })
        d.lines.forEach((line, i) => chat.say('ai', line, { at: i + 1, cps: 18 }))
        d.doubts.forEach((doubt, i) => A.pill(doubt, { x: 1240, y: 440 + i * 90, icon: i === 2 ? 'bell' : 'comment', tone: i === 2 ? 'rust' : 'slate', at: i + 1.6 }))
        A.card({ x: 1240, y: 730, w: 540, h: 140, icon: 'send', title: d.send, fill: true, at: 4 })
        A.cursor({ path: [{ at: 4, x: 1100, y: 850 }, { at: 5, x: 1640, y: 810 }] })
      },
    },
    {
      chapter: 'The problem', hue: 'rust', head: ['But nobody', 'mentioned billing'],
      data: {
        lines: ['Customers are frustrated with delays.', 'Some users report issues with the app.', 'A billing error is affecting many customers.'],
        word: 'billing',
        of: 'in 214 complaints',
      },
      scene(A, d) {
        const doc = A.doc({ x: 140, y: 330, w: 900, h: 400, title: 'The AI’s summary', at: 0, lines: [
          { text: d.lines[0], lit: [4, 5], litTone: 'slate' },
          { text: d.lines[1], lit: [4, 5], litTone: 'slate' },
          { text: d.lines[2], lit: 1.5, litTone: 'rust', tick: 3, cross: true },
        ] })
        A.strike(doc.querySelectorAll('.line span')[2], { at: 3 })
        A.card({ x: 1110, y: 330, w: 670, h: 135, icon: 'search', title: `Search: ${d.word}`, tone: 'slate', at: 1 })
        A.count({ x: 1110, y: 505, from: 214, to: 0, after: ' found', at: 2, secs: 1.4 })
        A.text(d.of, { x: 1120, y: 645, size: 32, at: 2 })
        A.badge('Easy to read does not mean <b>true</b>', { y: 830, at: 5 })
      },
    },
  ],
})
