import { inField } from './words.mjs'
import general from './hook.mjs'
import { inherited, offer, lastMonth } from './hook-scenes.mjs'

export default await inField('finance', general, {
  1: {
    head: ['Yours now, and', 'due on Friday'],
    scene: inherited,
    data: {
      yours: ['doc', 'The invoices page', 'it is yours, from today'],
      gone: ['users', 'The analyst who built it', 'has moved to another job'],
      about: ['clock', 'Last month', 2],
      pain: [['Lines on the page: 214', 2.3], ['Download button: none', 2.5], ['Typed again by hand: 214', 2.7, 1]],
      want: ['folder', 'Your finance manager', 'wants the list as a spreadsheet file', 3],
      by: ['Month end is on Friday', 3.75],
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
      broke: ['doc', 'The page showed wrong totals', 'for a whole morning'],
      also: ['calendar', 'It edited a closed month', 'two days to find why the reports did not agree'],
      now: 'This time, <b>your name is on the change</b>',
    },
  },
}, { title: ['Tuesday. The invoices', 'page is yours now.'], icon: 'calendar' })
