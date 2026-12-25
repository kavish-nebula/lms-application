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
        figure: 'module',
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
