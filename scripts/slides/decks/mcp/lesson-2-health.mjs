import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('health', general, {
  1: {
    data: {
      server: 'Stock server',
      offers: ['Tool: search stock', 'Resource: minimum levels', 'Prompt: weekly shortages'],
    },
  },
  2: {
    data: {
      lines: [
        '{ "name": "search_stock",',
        '  "description": "Search supplies by level.',
        '     Find what is low, or check one product.',
        '     Read-only. At most 25, lowest first.",',
        '  "inputSchema": {',
        '     "status": low, ok or any',
        '               (low: below the clinic’s minimum)',
        '     "query":  words in the product name },',
        '  "annotations": { "readOnlyHint": true } }',
      ],
      input: ['gear', 'What does “low” mean?', 'below the clinic’s minimum', 'sand', 3],
    },
  },
  3: {
    data: {
      tool: 'search_stock',
      args: '"status": "low", "since": …',
    },
  },
  4: {
    data: {
      said: '> The blue gloves',
      call: ['~ get_item', '    id: "the blue gloves"'],
      none: 'No item has that id',
      fix: 'and what will it tell you?',
    },
  },
  5: {
    data: {
      lines: [
        '  "text": "No item ‘the blue gloves’.',
        '     Ids look like S-4471.',
        '     To find items by name,',
        '     use search_stock with query.",',
      ],
      next: ['Think of a first shift:', 'say what to try instead'],
    },
  },
  7: {
    data: {
      ask: 'Which supplies are running low this week?',
      call: 'stock: search_stock',
      from: 'The stock server asks',
      options: ['Main', 'East'],
      pick: 1,
      found: '14 items are below the minimum at the east site.',
      why: 'The wrong site does not help',
      when: { form: 2, old: 3 },
    },
  },
})
