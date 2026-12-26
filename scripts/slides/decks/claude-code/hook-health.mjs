import { inField } from './words.mjs'
import general from './hook.mjs'
import { inherited, offer, lastMonth } from './hook-scenes.mjs'

export default await inField('health', general, {
  1: {
    head: ['Yours now, and', 'due on Friday'],
    scene: inherited,
    data: {
      yours: ['calendar', 'The shift-swap page', 'it is yours, from today'],
      gone: ['users', 'The colleague who built it', 'has left'],
      about: ['clock', 'Yesterday’s swap', 2],
      pain: [['A night shift, ending 08:00', 2.2], ['Straight into a late shift', 2.45], ['Nobody noticed', 2.75, 1]],
      want: ['bell', 'The nurse in charge', 'wants a warning about short rest', 3],
      by: ['The next rota goes out on Friday', 3.7],
      unseen: ['You have never seen the code', 4],
    },
  },
  2: {
    chapter: 'The offer',
    head: ['“It will take', 'ten minutes”'],
    scene: offer,
    data: {
      can: [['eye', 'Read the files'], ['gear', 'Change them'], ['code', 'Run commands']],
    },
  },
  3: {
    chapter: 'The problem',
    head: ['“Finished,” it said', 'last month'],
    scene: lastMonth,
    data: {
      broke: ['globe', 'The page would not open', 'for the whole night team'],
      also: ['calendar', 'It edited a published rota', 'two people came in on the wrong day'],
      now: 'This time, <b>your name is on the change</b>',
    },
  },
}, { title: ['Tuesday. The rota', 'page is yours now.'], icon: 'calendar' })
