import { inField } from './words.mjs'
import general from './hook.mjs'
import { screen } from './screen.mjs'

export default await inField('it', general, {
  1: {
    head: ['A checkout that', 'fails on phones'],
    data: {
      page: screen('Checkout', ['One parcel, next day','Delivery address','Card details',['Pay now','button']]),
      broken: 2.2,
      cards: [
        ['users', 'You lead a web team of four', 'at Parcelwise, a parcel delivery firm', 'teal', 0],
        ['globe', 'One of your pages is the checkout', 'where customers pay', 'sand', 1],
        ['bell', 'It is not working', 'on phones', 'rust', 2],
      ],
      agent: ['You give the job to a coding agent', 3],
    },
  },
  2: {
    data: {
      ask: 'Fix the checkout page on mobile',
      files: 'Fourteen files changed',
      tests: 4,
    },
  },
  3: {
    data: {
      page: ['eye', 'The checkout on a phone', 'nobody has opened it yet'],
      soon: ['clock', 'The release goes out this afternoon', 'and customers pay on this page'],
    },
  },
})
