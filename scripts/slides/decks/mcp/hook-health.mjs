import { inField } from './words.mjs'
import general from './hook.mjs'
import { places, byHand, shortcut, opens } from './hook-scenes.mjs'

export default await inField('health', general, {
  1: {
    head: ['A Monday list,', 'three places'],
    scene: places,
    data: {
      where: 'at the clinic where you work',
      want: ['A list by ten o’clock', 'what ran short last week'],
      places: [
        ['folder', 'The stock system', 'what is on the shelf'],
        ['mail', 'The delivery emails', 'what came, and what did not'],
        ['doc', 'A shared page', 'known supply problems'],
      ],
    },
  },
  2: {
    head: ['Everything goes', 'through your hands'],
    chapter: 'The situation',
    hue: 'slate',
    scene: byHand,
    data: {
      places: [['folder', 'Stock system'], ['mail', 'Delivery emails'], ['doc', 'Shared page']],
      paste: ['The stock list, pasted', 'Two emails, pasted'],
    },
  },
  3: {
    head: ['A colleague offers', 'a shortcut'],
    chapter: 'The offer',
    hue: 'sand',
    scene: shortcut,
    data: {
      offer: ['Just give it the admin login.', 'Then it can look things up itself.'],
      key: 'The admin login',
    },
  },
  4: {
    chapter: 'The problem',
    hue: 'rust',
    head: ['One login', 'opens everything'],
    scene: opens,
    data: {
      key: 'The admin login',
      point: 'One misunderstanding <b>could reach all of it</b>',
      doors: [
        ['check', 'Read the stock list', 'all that you need', 1],
        ['calendar', 'The rota', 'nothing to do with supplies', 2],
        ['users', 'The staff files', 'nothing to do with supplies', 2.5],
        ['lock', 'Every patient record', 'in the clinic', 3],
      ],
    },
  },
})
