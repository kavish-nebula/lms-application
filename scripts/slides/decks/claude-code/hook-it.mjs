import { inField } from './words.mjs'
import general from './hook.mjs'
import { inherited, offer, lastMonth } from './hook-scenes.mjs'

export default await inField('it', general, {
  1: {
    head: ['A first ticket,', 'due on Friday'],
    scene: inherited,
    data: {
      yours: ['users', 'The integrations team', 'your first week'],
      gone: ['code', '40,000 lines of code', 'you have seen none of them'],
      about: ['bell', 'Ticket: customers lose events', 2],
      pain: [
        ['Their system has a bad minute', 3],
        ['The message we send it fails', 3.4],
        ['It is never sent again', 3.75, 1],
      ],
      want: ['repost', 'Your ticket', 'send the failed ones again', 4],
      by: ['The release is cut on Friday', 4.6],
      unseen: ['Where would you even start?', 4.8],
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
      broke: ['merge', 'The pull request', 'broke the build'],
      also: ['folder', 'It edited a migration', 'a file that belongs to another team'],
      now: 'This time, <b>your name is on the pull request</b>',
    },
  },
}, { title: ['Your first week.', '40,000 lines.'], icon: 'code' })
