// The slide plan for this module. prompt-engineering.mjs explains each field.
const deck = {
  title: 'Model Context Protocol',
  cover: { title: 'Monday. The summary is due at ten.' },
  hook: {
    title: 'Monday. The summary is due at ten.',
    parts: [
      {
        kick: 'The situation',
        title: 'Late orders, by ten o’clock',
        say: "It is Monday, at the events venue where you work. Your manager wants a summary of last week's late orders by ten o'clock. The answers are in three places. There is the order system, the room bookings, and a shared page of known problems.",
        notes: [1, 2],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'What you have been asked for',
          body: 'Order system | late orders | database | slate @0,0\nRoom bookings | changed rooms | calendar | plum @0,1 {2}\nShared notes | known problems | book | sand @0,2\nSummary | due at ten | doc | teal @2,1 {1}\nOrder system -> Summary\nRoom bookings -> Summary\nShared notes -> Summary',
          notes: [
            'Your manager needs it by ten.',
            'The answers are in three separate places.',
          ],
        },
      },
      {
        kick: 'The situation',
        title: 'So you copy and paste, as always',
        say: 'So you do what you always do. You export a spreadsheet, and paste it into your AI assistant. You copy two room changes across, and hope that nothing important was cut off. Every piece of information passes through you, by hand. And the assistant only knows what you remembered to paste.',
        notes: [3, 4],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'You are the connection',
          body: 'Order system | late orders | database | slate @0,0\nRoom bookings | changed rooms | calendar | plum @0,1\nShared notes | known problems | book | sand @0,2\nYou | copy and paste | person | rust @1,1 {1}\nAI assistant | sees only pastes | agent | teal @3,1 {2}\nOrder system -> You\nRoom bookings -> You\nShared notes -> You\nYou -> AI assistant : pasted context',
          notes: [
            'Everything passes through you, by hand.',
            'It only knows what you remembered to paste.',
          ],
        },
      },
      {
        kick: 'The situation',
        title: 'Then a colleague offers a shortcut',
        say: 'Then a colleague offers a shortcut. Just give the assistant the main password to the order system, so it can look things up itself. It would save you an hour every week. That is very tempting.',
        notes: [1, 2],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Message from a colleague',
          body: 'Just give the assistant the main password to the order system, so it can look things up itself. {1}\n# Saves you an hour every week {2}',
          notes: [
            'One password, and no more copying.',
            'A real saving, so it is tempting.',
          ],
        },
      },
      {
        kick: 'The problem',
        title: 'One password opens everything',
        say: "Here is the problem. You only need the assistant to read last week's late orders. But the main password opens every customer record you hold. It also opens every button that changes one. One misunderstanding, and an AI tool could change records it should never have touched.",
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the main password opens',
          body: '= Last week\'s late orders {1}\n! Every customer record you hold {2}\n! Every button that changes a record {3}',
          notes: [
            'The only part you need.',
            'Far more than the job needs.',
            'Reading is one thing. Changing is another.',
          ],
        },
      },
      {
        kick: 'The solution',
        title: 'Put a small server in between',
        say: 'The solution is to put something small in between. It is called a server, and it offers only what you choose, such as looking up orders. The assistant asks the server, and the server asks the order system. The assistant never sees the password. There is a shared standard for this, called the Model Context Protocol, or MCP.',
        notes: [2, 1, 3],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'A server in between',
          body: 'AI assistant | asks a question | agent | teal @0,0 {1}\nOrders server | set up by you | server | plum @1,0 {2}\nOrder system | your real records | database | slate @2,0 {3}\nAI assistant -> Orders server : asks\nOrders server -> Order system : looks up',
          notes: [
            'It asks the server, not the order system.',
            'A small program that offers only what you choose.',
            'The assistant never sees the password.',
          ],
        },
      },
      {
        kick: 'The solution',
        title: 'You decide what it may do',
        say: 'And you decide what the assistant may do. Looking up an order is fine, so you allow it. If it ever wants to change something, it has to ask you first. Deleting a record is never allowed. These limits sit outside the AI, so they hold even when the AI gets something wrong.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What you allow',
          body: '= Look up an order: allowed {1}\n? Change an order: ask me first {2}\n! Delete a record: never {3}',
          notes: [
            'Safe, and you need it every week.',
            'You say yes or no each time.',
            'Blocked, whatever the AI decides.',
          ],
        },
      },
      {
        kick: 'The solution',
        title: 'You save the hour, and stay in control',
        say: 'Look at the difference. With the password, the assistant could see and change everything. With a server, it reads what it needs, and nothing more. The copying and pasting is gone, and you are still in control. In this module, you will learn how MCP works, connect a server to an assistant, and give it only the access that it needs.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: The main password {1}\nThe assistant can open everything.\n! Every customer record\n! Every button that changes one\n! No limit you can set\n---\ngood: An MCP server {2}\nThe assistant can look up orders.\n= Reads only what it needs\n= Asks you before any change\n= Never sees the password',
          notes: [
            'Fast, and far too much access.',
            'Just as fast, with limits you set.',
          ],
        },
      },
    ],
  },
  lessons: [
    [
      { title: 'Three apps, three systems, nine connectors', notes: [1, 2] },
      { title: 'Count the connectors', question: 2 },
      { title: 'Build each side once', notes: [1, 2], at: { MCP: [1.5, 1] } },
      {
        title: 'An open protocol anyone can build on',
        points: [
          [1, 'A public rulebook', 'Anyone can read the specification and build a client or a server.'],
          [1.6, 'Decided in the open', 'Changes go through a public proposal process.'],
          [2, 'Widely supported', 'Found in many hosts, and in servers from the companies whose products they wrap.'],
        ],
      },
      { title: 'One host, and one client for each server', notes: [0, 2, 2.5] },
      { title: 'MCP is plumbing, not intelligence', notes: [2, 5, 4] },
    ],
    [
      { title: 'Tools, resources and prompts', notes: [1, 2, 3] },
      {
        title: 'The description is the model’s manual',
        file: 'search_orders',
        focus: [
          [2, 4, 4, 'What it does, when to use it, its limits'],
          [3, 5, 13, 'What it accepts, and what is required'],
          [4, 14, 14, 'A hint that it changes nothing, not a promise'],
        ],
      },
      { title: 'One tool call, message by message', notes: [0, 1, 1.6] },
      { title: 'The model sends an id that does not exist', question: 2 },
      { title: 'Write errors the model can act on', notes: [1, 2] },
      { title: 'Two delivery routes, the same messages', notes: [1, 2] },
      { title: 'A server can ask you one more thing', notes: [0, 1] },
    ],
    [
      { title: 'Adding a server takes one command', notes: [1, 2, 5] },
      {
        title: 'Share the setup, never the secret',
        file: '.mcp.json',
        focus: [
          [1, 7, 7, 'No password in the shared file'],
          [2, 7, 7, 'Filled in on each person’s own computer'],
          [3, 2, 13, 'Each person approves these servers first'],
        ],
      },
      { title: 'Sign in as yourself, not as the admin', notes: [0, 4, 1] },
      { title: 'Where trouble gets in', notes: [0, 1, 3] },
      { title: 'The name says delete. The hint says read-only.', notes: [0, 0.5], question: 2 },
      { title: 'Put the limits where text cannot reach them', notes: [1, 2] },
      { title: 'Turn good habits into rules', notes: [1, 1.4, 1.8] },
    ],
  ],
}
export default deck
