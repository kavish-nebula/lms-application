import { inField } from './words.mjs'
import general from './hook.mjs'

export default await inField('it', general, {
  1: { head: ['One question,', '214 bug reports'], data: { asks: ['Head of engineering', 'wants the top 3 problems'], source: ['doc', 'Issue tracker', '214 bug reports'], prize: 'Only <b>one problem</b> gets two engineers' } },
  2: { head: ['You ask the AI,', 'in four words'], data: { app: 'AI chat, approved by your company', pasted: '214 bug reports, pasted from the tracker', ask: 'summarise these bug reports' } },
  3: { data: {
    app: 'AI chat, approved by your company', ask: 'summarise these bug reports', send: 'Send it now',
    lines: ['Users are frustrated with performance.', 'Some users report issues with exports.', 'A memory leak is affecting many users.'],
    doubts: ['Which screens?', 'What kind of issues?', 'This one sounds serious'],
  } },
  4: { head: ['But nobody', 'mentioned memory'], data: {
    lines: ['Users are frustrated with performance.', 'Some users report issues with exports.', 'A memory leak is affecting many users.'],
    word: 'memory', of: 'in 214 bug reports',
  } },
}, { title: ['Monday, 9.10.', 'Your head of engineering is waiting.'] })
