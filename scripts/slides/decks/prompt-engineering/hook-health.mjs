import { inField } from './words.mjs'
import general from './hook.mjs'

export default await inField('health', general, {
  1: { head: ['One question,', '214 comments'], data: { asks: ['Head of nursing', 'wants the top 3 problems'], source: ['doc', 'End-of-shift form', '214 staff comments'] } },
  2: { head: ['You ask the AI,', 'in four words'], data: { app: 'AI chat, approved by your hospital', pasted: '214 comments pasted, names removed', ask: 'summarise these staff comments' } },
  3: { data: {
    app: 'AI chat, approved by your hospital', ask: 'summarise these staff comments', send: 'Send it now',
    lines: ['Staff are frustrated with communication.', 'Some teams report issues with rooms.', 'Several staff say equipment checks are being missed.'],
    doubts: ['Communication about what?', 'Which rooms?', 'A safety worry. Serious.'],
  } },
  4: { head: ['But nobody', 'mentioned equipment'], data: {
    lines: ['Staff are frustrated with communication.', 'Some teams report issues with rooms.', 'Several staff say equipment checks are being missed.'],
    word: 'equipment', of: 'in 214 comments',
  } },
}, { title: ['Monday, 9.10.', 'The head of nursing is waiting.'] })
