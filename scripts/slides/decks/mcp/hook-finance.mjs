import { inField } from './words.mjs'
import general from './hook.mjs'
import { places, byHand, shortcut, opens } from './hook-scenes.mjs'

export default await inField('finance', general, {
  1: {
    head: ['A Monday list,', 'three places'],
    scene: places,
    data: {
      where: 'in the finance team where you work',
      want: ['A list by ten o’clock', 'overdue invoices, with a reason for each'],
      places: [
        ['folder', 'The ledger', 'what is owed, and when'],
        ['doc', 'The purchase orders', 'what was agreed'],
        ['mail', 'The approvals inbox', 'who said yes'],
      ],
    },
  },
  2: {
    head: ['Everything goes', 'through your hands'],
    chapter: 'The situation',
    hue: 'slate',
    scene: byHand,
    data: {
      places: [['folder', 'Ledger'], ['doc', 'Purchase orders'], ['mail', 'Approvals']],
      paste: ['The ledger, pasted', 'Two emails, pasted'],
    },
  },
  3: {
    head: ['A colleague offers', 'a shortcut'],
    chapter: 'The offer',
    hue: 'sand',
    scene: shortcut,
    data: {
      offer: ['Just give it the ledger admin password.', 'Then it can look things up itself.'],
      key: 'The ledger password',
    },
  },
  4: {
    chapter: 'The problem',
    hue: 'rust',
    head: ['One password', 'opens everything'],
    scene: opens,
    data: {
      key: 'Ledger password',
      point: 'One misunderstanding, <b>and money could leave</b>',
      doors: [
        ['check', 'Read overdue invoices', 'all that you need', 1],
        ['doc', 'Post entries', 'into the ledger', 2],
        ['users', 'Change bank details', 'of any supplier', 2.5],
        ['send', 'Release a payment', 'and it is gone', 3],
      ],
    },
  },
})
