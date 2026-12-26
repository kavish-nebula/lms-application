import { inField } from './words.mjs'
import general from './lesson-2.mjs'

export default await inField('it', general, {
  1: {
    data: {
      server: 'Tickets server',
      offers: ['Tool: search tickets', 'Resource: the schema', 'Prompt: weekly triage'],
    },
  },
  2: {
    data: {
      lines: [
        '{ "name": "search_tickets",',
        '  "description": "Search tickets by keyword.',
        '     Find tickets about a topic or complaint.',
        '     Read-only. At most 25, newest first.",',
        '  "inputSchema": {',
        '     "query":  words to search for  (required)',
        '     "status": open, closed or any',
        '     "since":  created on or after this date },',
        '  "annotations": { "readOnlyHint": true } }',
      ],
      first: ['doc', 'The name', 'short, and specific', 'slate', 1],
    },
  },
  3: {
    data: {
      tool: 'search_tickets',
      args: '"query": "double charge"',
      when: { args: 0.75, hello: 1, ask: 2 },
    },
  },
  4: {
    data: {
      call: ['~ get_ticket', '    id: "last Tuesday"'],
      none: 'No ticket has that id',
    },
  },
  5: {
    data: {
      lines: [
        '  "text": "No ticket ‘last Tuesday’.',
        '     Ids look like T-4471.',
        '     To find tickets by date,',
        '     use search_tickets with since.",',
      ],
    },
  },
  6: {
    data: {
      maker: 'Often run by the tool’s vendor',
    },
  },
  7: {
    data: {
      ask: 'Summarise this week’s refund tickets.',
      call: 'tickets: search_tickets',
      from: 'The tickets server asks',
      question: 'Which region?',
      options: ['EU', 'US'],
      found: 'Found 18 EU refund tickets.',
    },
  },
})
