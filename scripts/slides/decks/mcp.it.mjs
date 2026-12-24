// MCP for IT and software: the same slides as mcp.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Monday. The refund summary is due at ten.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'Refund complaints, by ten o’clock',
        say: 'It is Monday, at the software company where you work. Your head of support wants a summary of last week’s refund complaints by ten o’clock. The answers are in three places. There is the ticket database, the issue tracker where engineers log bugs, and a wiki of known problems.',
        notes: [1, 2],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'What you have been asked for',
          body: 'Ticket database | refund tickets | database | slate @0,0\nIssue tracker | bug reports | list | plum @0,1 {2}\nWiki | known problems | book | sand @0,2\nSummary | due at ten | doc | teal @2,1 {1}\nTicket database -> Summary\nIssue tracker -> Summary\nWiki -> Summary',
          notes: ['Your head of support needs it by ten.', 'The answers are in three separate places.'],
        },
      },
      {
        kick: 'The situation',
        title: 'So you copy and paste, as always',
        say: 'So you do what you always do. You export the tickets, and paste them into your AI assistant. You copy two bug reports across, and hope that nothing important was cut off. Every piece of context passes through you, by hand. And the assistant only knows what you remembered to paste.',
        notes: [3, 4],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'You are the connection',
          body: 'Ticket database | refund tickets | database | slate @0,0\nIssue tracker | bug reports | list | plum @0,1\nWiki | known problems | book | sand @0,2\nYou | copy and paste | person | rust @1,1 {1}\nAI assistant | sees only pastes | agent | teal @3,1 {2}\nTicket database -> You\nIssue tracker -> You\nWiki -> You\nYou -> AI assistant : pasted context',
          notes: ['Everything passes through you, by hand.', 'It only knows what you remembered to paste.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Then a colleague offers a shortcut',
        say: 'Then a colleague offers a shortcut. Just give the assistant the production database password, so it can look things up itself. It would save you an hour every week. That is very tempting.',
        notes: [1, 2],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Message from a colleague',
          body: 'Just give the assistant the production database password, so it can look things up itself. {1}\n# Saves you an hour every week {2}',
          notes: ['One password, and no more copying.', 'A real saving, so it is tempting.'],
        },
      },
      {
        kick: 'The problem',
        title: 'One password opens production',
        say: 'Here is the problem. You only need the assistant to read last week’s refund tickets. But the production password opens every customer record you hold. And it can change or delete them too. One misunderstanding, and an AI tool could damage live data that customers depend on.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the production password opens',
          body: '= Last week’s refund tickets {1}\n! Every customer record you hold {2}\n! Changing and deleting live data {3}',
          notes: ['The only part you need.', 'Far more than the job needs.', 'Reading is one thing. Writing is another.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Put a small server in between',
        say: 'The solution is to put something small in between. It is called a server, and it offers only what you choose, such as searching tickets. The assistant asks the server, and the server asks the database. The assistant never sees the password. There is a shared standard for this, called the Model Context Protocol, or MCP.',
        notes: [2, 1, 3],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'A server in between',
          body: 'AI assistant | asks a question | agent | teal @0,0 {1}\nTickets server | set up by you | server | plum @1,0 {2}\nTicket database | your live data | database | slate @2,0 {3}\nAI assistant -> Tickets server : asks\nTickets server -> Ticket database : looks up',
          notes: ['It asks the server, not the database.', 'A small program that offers only what you choose.', 'The assistant never sees the password.'],
        },
      },
      {
        kick: 'The solution',
        title: 'You decide what it may do',
        say: 'And you decide what the assistant may do. Searching tickets is fine, so you allow it. If it ever wants to create an issue in the tracker, it has to ask you first. Deleting an issue is never allowed. These limits sit outside the AI, so they hold even when the AI gets something wrong.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What you allow',
          body: '= Search tickets: allowed {1}\n? Create an issue: ask me first {2}\n! Delete an issue: never {3}',
          notes: ['Safe, and you need it every week.', 'You say yes or no each time.', 'Blocked, whatever the AI decides.'],
        },
      },
      {
        kick: 'The solution',
        title: 'You save the hour, and stay in control',
        say: 'Look at the difference. With the production password, the assistant could read and change everything. With a server, it searches the tickets, and nothing more. The copying and pasting is gone, and you are still in control. In this module, you will learn how MCP works, connect a server to an assistant, and give it only the access that it needs.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: The production password {1}\nThe assistant can open everything.\n! Every customer record\n! Can change and delete live data\n! No limit you can set\n---\ngood: An MCP server {2}\nThe assistant can search tickets.\n= Reads only what it needs\n= Asks you before it writes\n= Never sees the password',
          notes: ['Fast, and far too much access.', 'Just as fast, with limits you set.'],
        },
      },
    ],
  },
  lessons: {
    '1.5': { notes: [0, 1, 1.5] },
    '2.2': { file: 'search_tickets' },
    '2.3': { notes: [0, 0.5, 0.8] },
    '3.3': { notes: [0, 3, 2] },
  },
}
export default deck
