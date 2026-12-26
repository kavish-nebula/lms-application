import { inField } from './words.mjs'
import general from './hook.mjs'
import { places, byHand, shortcut, opens } from './hook-scenes.mjs'

export default await inField('it', general, {
  1: {
    head: ['A Monday summary,', 'three places'],
    scene: places,
    data: {
      where: 'at the software company where you work',
      want: ['A summary by ten o’clock', 'last week’s refund complaints'],
      places: [
        ['folder', 'The ticket database', 'what customers said'],
        ['code', 'The issue tracker', 'bugs the engineers logged'],
        ['doc', 'A wiki', 'known problems'],
      ],
    },
  },
  2: {
    head: ['Everything goes', 'through your hands'],
    chapter: 'The situation',
    hue: 'slate',
    scene: byHand,
    data: {
      places: [['folder', 'Ticket database'], ['code', 'Issue tracker'], ['doc', 'Wiki']],
      paste: ['The tickets, pasted', 'Two bug reports, pasted'],
    },
  },
  3: {
    head: ['A colleague offers', 'a shortcut'],
    chapter: 'The offer',
    hue: 'sand',
    scene: shortcut,
    data: {
      offer: ['Just give it the production database password.', 'Then it can look things up itself.'],
      key: 'The live password',
    },
  },
  4: {
    chapter: 'The problem',
    hue: 'rust',
    head: ['One password', 'opens everything'],
    scene: opens,
    data: {
      key: 'Live password',
      point: 'Live data <b>that customers depend on</b>',
      doors: [
        ['check', 'Read refund tickets', 'all that you need', 1],
        ['users', 'Every customer record', 'that you hold', 2],
        ['code', 'Change live data', 'without asking', 3],
        ['cross', 'Delete live data', 'without asking', 3.4],
      ],
    },
  },
})
