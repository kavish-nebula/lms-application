// MCP for healthcare: the same slides as mcp.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Monday. The supplier calls at ten.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'What ran short last week, by ten o’clock',
        say: 'It is Monday, at the clinic where you work. The clinic lead wants a list of what ran short last week by ten o’clock, before the supplier calls. The answers are in three places. There is the stock system, the delivery emails, and a shared page of known supply problems.',
        notes: [1, 2],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'What you have been asked for',
          body: 'Stock system | what ran short | database | slate @0,0\nDeliveries | supplier emails | mail | plum @0,1 {2}\nShared notes | known problems | book | sand @0,2\nShortage list | due at ten | doc | teal @2,1 {1}\nStock system -> Shortage list\nDeliveries -> Shortage list\nShared notes -> Shortage list',
          notes: ['The clinic lead needs it before the supplier calls.', 'The answers are in three separate places.'],
        },
      },
      {
        kick: 'The situation',
        title: 'So you copy and paste, as always',
        say: 'So you do what you always do. You export the stock list, and paste it into the AI assistant your clinic allows. You copy two emails across, and hope that nothing important was cut off. Every piece of information passes through you, by hand. And the assistant only knows what you remembered to paste.',
        notes: [3, 4],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'You are the connection',
          body: 'Stock system | what ran short | database | slate @0,0\nDeliveries | supplier emails | mail | plum @0,1\nShared notes | known problems | book | sand @0,2\nYou | copy and paste | person | rust @1,1 {1}\nAI assistant | sees only pastes | agent | teal @3,1 {2}\nStock system -> You\nDeliveries -> You\nShared notes -> You\nYou -> AI assistant : pasted context',
          notes: ['Everything passes through you, by hand.', 'It only knows what you remembered to paste.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Then a colleague offers a shortcut',
        say: 'Then a colleague offers a shortcut. Just give the assistant the admin login, so it can look things up itself. It would save you an hour every week. That is very tempting.',
        notes: [1, 2],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Message from a colleague',
          body: 'Just give the assistant the admin login, so it can look things up itself. {1}\n# Saves you an hour every week {2}',
          notes: ['One password, and no more copying.', 'A real saving, so it is tempting.'],
        },
      },
      {
        kick: 'The problem',
        title: 'That login does not stop at the supply cupboard',
        say: 'Here is the problem. You only need the assistant to read the stock list. But the admin login also opens the rota and the staff files. And it opens every patient record in the clinic. One misunderstanding, and an AI tool could read or change something it should never have touched.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the admin login opens',
          body: '= The stock list {1}\n! The rota and the staff files {2}\n! Every patient record in the clinic {3}',
          notes: ['The only part you need.', 'Nothing to do with supplies.', 'No stock question should ever reach these.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Put a small server in between',
        say: 'The solution is to put something small in between. It is called a server, and it offers only what you choose, such as looking up supplies. The assistant asks the server, and the server asks the stock system. The assistant never sees the password. There is a shared standard for this, called the Model Context Protocol, or MCP.',
        notes: [2, 1, 3],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'A server in between',
          body: 'AI assistant | asks a question | agent | teal @0,0 {1}\nStock server | set up by you | server | plum @1,0 {2}\nStock system | your real stock list | database | slate @2,0 {3}\nAI assistant -> Stock server : asks\nStock server -> Stock system : looks up',
          notes: ['It asks the server, not the stock system.', 'A small program that offers only what you choose.', 'The assistant never sees the password.'],
        },
      },
      {
        kick: 'The solution',
        title: 'You decide what it may do',
        say: 'And you decide what the assistant may do. Looking up a supply is fine, so you allow it. If it ever wants to change a stock count, it has to ask you first. Deleting an item is never allowed. And patient records are not behind this door at all. These limits sit outside the AI, so they hold even when the AI gets something wrong.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What you allow',
          body: '= Look up a supply: allowed {1}\n? Change a stock count: ask me first {2}\n! Delete an item: never {3}\n\n# Patient records: not connected at all',
          notes: ['Safe, and you need it every week.', 'You say yes or no each time.', 'Blocked, whatever the AI decides.'],
        },
      },
      {
        kick: 'The solution',
        title: 'You save the hour, and stay in control',
        say: 'Look at the difference. With the admin login, the assistant could reach everything in the clinic. With a server, it reads the stock list, and nothing more. The copying and pasting is gone, and you are still in control. In this module, you will learn how MCP works, connect a server to an assistant, and give it only the access that it needs.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: The admin login {1}\nThe assistant can open everything.\n! The rota and the staff files\n! Every patient record\n! No limit you can set\n---\ngood: An MCP server {2}\nThe assistant can look up supplies.\n= Reads only the stock list\n= Asks you before any change\n= Never sees the password',
          notes: ['Fast, and far too much access.', 'Just as fast, with limits you set.'],
        },
      },
    ],
  },
  lessons: {
    '1.6': { notes: [4, 5, 2] },
    '2.2': { file: 'search_stock' },
    '3.2': { focus: [[1, 7, 7, 'No password in the shared file'], [2, 7, 7, 'Filled in on each person’s own computer'], [4, 2, 13, 'Each person approves these servers first']] },
    '3.7': { notes: [1, 2, 2.6] },
  },
}
export default deck
