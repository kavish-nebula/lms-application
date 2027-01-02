import { inField } from './words.mjs'
import general from './hook.mjs'

export default await inField('finance', general, {
  1: {
    head: ['One question,', '214 cost lines'],
    scene(A) {
      A.count({ x: 140, y: 400, w: 1640, from: 0, to: 41200, after: ' over budget', size: 150, at: 1, secs: 1.4, out: 1.95, style: { textAlign: 'center' } })
      A.flow({ y: 360, h: 320, nodes: [
        { icon: 'chat', title: 'Finance director', text: 'wants the 3 biggest reasons', tone: 'plum', at: [2, 0.2] },
        { icon: 'doc', title: 'Cost report', text: '214 lines, with comments', tone: 'teal', at: 3 },
        { icon: 'calendar', title: 'Thursday', text: 'the cost review', tone: 'rust', at: 4 },
      ] })
      A.badge('Only <b>one area</b> gets a closer look', { y: 790, at: 4.5 })
    },
  },
  2: { head: ['You ask the AI,', 'in four words'], data: { app: 'AI chat, approved by your company', pasted: '214 cost lines pasted, with comments', ask: 'summarise this cost report' } },
  3: { data: {
    app: 'AI chat, approved by your company', ask: 'summarise this cost report', send: 'Send to the director',
    lines: ['Costs rose in several areas.', 'Some suppliers charged more than expected.', 'Travel is 12 percent over budget.'],
    doubts: ['Which areas?', 'Which suppliers?', 'This one sounds serious'],
  } },
  4: {
    head: ['But travel is', 'under budget'],
    scene(A) {
      const doc = A.doc({ x: 140, y: 330, w: 900, h: 400, title: 'The AI’s summary', at: 0, lines: [
        { text: 'Costs rose in several areas.' },
        { text: 'Some suppliers charged more than expected.' },
        { text: 'Travel is 12 percent over budget.', lit: 1.4, litTone: 'rust', tick: 4, cross: true },
      ] })
      A.strike(doc.querySelectorAll('.line span')[2], { at: 4 })
      A.card({ x: 1110, y: 330, w: 670, h: 125, icon: 'search', title: 'Look up: travel', tone: 'slate', at: 1 })
      A.card({ x: 1110, y: 475, w: 325, h: 125, title: '8,000', text: 'budget', tone: 'slate', at: 2 })
      A.card({ x: 1455, y: 475, w: 325, h: 125, title: '7,600', text: 'actual', tone: 'teal', at: 2.5 })
      A.count({ x: 1110, y: 625, from: 0, to: 400, after: ' under', size: 100, at: 3, secs: 1, style: { color: 'var(--teal)' } })
      A.badge('Easy to read does not mean <b>true</b>', { y: 835, at: 5 })
    },
  },
}, { title: ['Monday, 9.10.', 'The finance director is waiting.'] })
