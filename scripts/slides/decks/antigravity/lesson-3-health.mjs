import { inField } from './words.mjs'
import general from './lesson-3.mjs'
import { screen } from './screen.mjs'

export default await inField('health', general, {
  3: {
    ask: { at: 6.3, x: 880, y: 315, w: 900 },
    data: {
      runs: 4,
      live: ['The live page covers tonight’s shifts', 3],
    },
  },
  4: {
    data: {
      add: '$ git add app/swaps lib/api',
      cards: [
        ['lock', 'The push is blocked', 'deny is checked first', 'rust', 0],
        ['repost', 'It works like a swap', 'offered, accepted, then approved', 'teal', 1],
        ['users', 'It prepares, you decide', 'the live page stays with you', 'plum', 2],
      ],
      windows: 3,
    },
  },
  5: {
    data: {
      steps: [
        '~ Opened localhost:3000/swaps, with made-up staff',
        '~ Set the dates: 3 to 9 March',
        '= 6 open shifts, no page errors',
        '~ Resized the page to 390px wide',
        '! The menu hides the Offer shift button',
        '# Screenshot saved as an artifact',
      ],
      when: [1, 2, 2.5, 3, 3.4, 3.7],
      page: screen('Shift swaps', ['Friday, late','Saturday, early',['Offer shift','button'],['Menu: it covers the button','fault']]),
    },
  },
  6: {
    data: {
      rules: [
        '# Commands',
        '- Test: npm test. Start: npm run dev',
        '# How we do things',
        '- A swap counts when the nurse in charge approves',
        '- Nothing about patients on these pages, ever',
        '- Tests use made-up staff: Staff A, Staff B',
        '# Evidence for page work',
        '- Check the page at 1280px and at 390px wide',
        '- Put the screenshots in the walkthrough',
      ],
    },
  },
})
