import { inField } from './words.mjs'
import general from './lesson-1.mjs'

export default await inField('it', general, {
  1: {
    data: {
      code: null,
      at: [1, 2, 3, 4],
      agent: 'reads files, runs tests, can open a browser',
    },
  },
  2: {
    data: {
      ide: 'and extensions for other editors',
    },
  },
  3: {
    data: {
      title: 'Returns dashboard: new conversation',
      ask: [
        '> Add a date filter to the Returns page.',
        '> Keep the API response shape.',
        '> Done when npm test passes and March matches.',
      ],
      reads: ['~ Reading app/returns/page.tsx'],
      when: { open: 0, project: 0.3, brief: 1, parts: 1.45, reads: 3, pause: 4 },
      project: 'which repositories and files',
      parts: 'the check for the result',
    },
  },
  4: {
    data: {
      jobs: ['Fixes the CSS', 'Renames a module', 'Upgrades a library'],
    },
  },
  5: {
    data: {
      terms: [['Worktree: a second checkout of the same repository, on its own branch', 0]],
      jobs: ['fixes the CSS', 'renames a module', 'upgrades a library'],
      when: { copy: 1, branch: 2, local: 3 },
    },
  },
})
