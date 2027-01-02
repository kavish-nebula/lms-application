import { inField } from './words.mjs'
import general from './lesson-3.mjs'
import { screen } from './screen.mjs'

export default await inField('it', general, {
  2: {
    data: {
      when: { allow: 1, ask: 1.35, deny: 1.6, few: 2 },
      team: 3,
    },
  },
  3: {
    data: {
      allow: 'so it can save its work',
    },
  },
  4: {
    data: {
      add: '$ git add app/returns lib/api',
      cards: [
        ['lock', 'The push is blocked', 'deny is checked first', 'rust', 0],
        ['shield', 'Allow many commands', 'status, diff and commit', 'green', 1],
        ['users', 'It prepares, you decide', 'when it leaves your machine', 'plum', 3],
      ],
    },
  },
  5: {
    data: {
      steps: [
        '~ Opened localhost:3000/returns',
        '~ Set the dates: 3 to 7 March',
        '= 41 returns, no console errors',
        '~ Resized the page to 390px wide',
        '! The date inputs run off the right edge',
        '# Screenshot saved as an artifact',
      ],
      page: screen('Returns', [['From: 3 March','wide'],['To: 7 March','wide'],'Return 1','Return 2','Return 3']),
      notes: [
        ['No passwords: it waits for you', 'lock', 'rust', 4],
        ['Localhost: your own machine', 'globe', 'slate', 4.6],
        ['Full address, with its port', 'link', 'teal', 5],
      ],
    },
  },
  6: {
    data: {
      rules: [
        '# Commands',
        '- Test: npm test. Dev server: npm run dev',
        '# Conventions',
        '- Parse and format dates only with lib/dates.ts',
        '- Never change an API shape without saying so',
        '- Keep filter state in the URL',
        '# Evidence for UI work',
        '- Check the page at 1280px and at 390px wide',
        '- Put the screenshots in the walkthrough',
      ],
    },
  },
  7: {
    data: {
      first: ['Read test diffs before code diffs', 3.75],
      habits: 4,
    },
  },
})
