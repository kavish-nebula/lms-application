// MCP for finance: the same slides as mcp.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'Monday. The overdue list is due at ten.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'Overdue invoices, by ten o’clock',
        say: 'It is Monday, in the finance team where you work. Your finance manager wants a list of overdue supplier invoices by ten o’clock, with a reason for each one. The answers are in three places. There is the ledger, the purchase orders, and the approvals inbox.',
        notes: [1, 2],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'What you have been asked for',
          body: 'Ledger | overdue invoices | database | slate @0,0\nPurchase orders | what was agreed | list | plum @0,1 {2}\nApprovals inbox | who is waiting | mail | sand @0,2\nOverdue list | due at ten | doc | teal @2,1 {1}\nLedger -> Overdue list\nPurchase orders -> Overdue list\nApprovals inbox -> Overdue list',
          notes: ['Your finance manager needs it by ten.', 'The answers are in three separate places.'],
        },
      },
      {
        kick: 'The situation',
        title: 'So you copy and paste, as always',
        say: 'So you do what you always do. You export the ledger, and paste it into the AI assistant your company allows. You copy two emails across, and hope that no rows were cut off, because then the total is wrong too. Every figure passes through you, by hand. And the assistant only knows what you remembered to paste.',
        notes: [3, 4],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'You are the connection',
          body: 'Ledger | overdue invoices | database | slate @0,0\nPurchase orders | what was agreed | list | plum @0,1\nApprovals inbox | who is waiting | mail | sand @0,2\nYou | copy and paste | person | rust @1,1 {1}\nAI assistant | sees only pastes | agent | teal @3,1 {2}\nLedger -> You\nPurchase orders -> You\nApprovals inbox -> You\nYou -> AI assistant : pasted context',
          notes: ['Everything passes through you, by hand.', 'It only knows what you remembered to paste.'],
        },
      },
      {
        kick: 'The situation',
        title: 'Then a colleague offers a shortcut',
        say: 'Then a colleague offers a shortcut. Just give the assistant the ledger admin password, so it can look things up itself. It would save you an hour every week. That is very tempting.',
        notes: [1, 2],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'Message from a colleague',
          body: 'Just give the assistant the ledger admin password, so it can look things up itself. {1}\n# Saves you an hour every week {2}',
          notes: ['One password, and no more copying.', 'A real saving, so it is tempting.'],
        },
      },
      {
        kick: 'The problem',
        title: 'That password can also pay',
        say: 'Here is the problem. You only need the assistant to read the overdue invoices. But the admin password can also post entries, and change a supplier’s bank details. And it can release a payment. One misunderstanding, and money could leave the company.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What the ledger password opens',
          body: '= Read the overdue invoices {1}\n! Post entries, change bank details {2}\n! Release a payment {3}',
          notes: ['The only part you need.', 'Reading is one thing. Changing is another.', 'Money that has gone may not come back.'],
        },
      },
      {
        kick: 'The solution',
        title: 'Put a small server in between',
        say: 'The solution is to put something small in between. It is called a server, and it offers only what you choose, such as looking up invoices. The assistant asks the server, and the server asks the ledger. The assistant never sees the password. There is a shared standard for this, called the Model Context Protocol, or MCP.',
        notes: [2, 1, 3],
        figure: {
          kind: 'iso',
          variant: 'blocks',
          title: 'A server in between',
          body: 'AI assistant | asks a question | agent | teal @0,0 {1}\nInvoices server | set up by you | server | plum @1,0 {2}\nLedger | your real entries | database | slate @2,0 {3}\nAI assistant -> Invoices server : asks\nInvoices server -> Ledger : looks up',
          notes: ['It asks the server, not the ledger.', 'A small program that offers only what you choose.', 'The assistant never sees the password.'],
        },
      },
      {
        kick: 'The solution',
        title: 'You decide what it may do',
        say: 'And you decide what the assistant may do. Looking up an invoice is fine, so you allow it. If it ever wants to add a note to an invoice, it has to ask you first. Releasing a payment is never allowed, because that is a person’s job. These limits sit outside the AI, so they hold even when the AI gets something wrong.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'What you allow',
          body: '= Look up an invoice: allowed {1}\n? Add a note to an invoice: ask me first {2}\n! Release a payment: never {3}',
          notes: ['Safe, and you need it every week.', 'You say yes or no each time.', 'A person’s job, whatever the AI decides.'],
        },
      },
      {
        kick: 'The solution',
        title: 'You save the hour, and stay in control',
        say: 'Look at the difference. With the admin password, the assistant could post, change and pay. With a server, it reads the invoices, and nothing more. The copying and pasting is gone, and you are still in control. In this module, you will learn how MCP works, connect a server to an assistant, and give it only the access that it needs.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: The admin password {1}\nThe assistant can do everything.\n! Post entries, change bank details\n! Release a payment\n! No limit you can set\n---\ngood: An MCP server {2}\nThe assistant can look up invoices.\n= Reads only what it needs\n= Posting and paying stay with people\n= Never sees the password',
          notes: ['Fast, and far too much access.', 'Just as fast, with limits you set.'],
        },
      },
    ],
  },
  lessons: {
    '1.6': { notes: [4, 5, 2] },
    '2.2': { file: 'search_invoices', focus: [[2, 4, 4, 'What it does, when to use it, its limits'], [3, 4, 4, 'A count and total of everything that matches'], [4, 14, 14, 'A hint that it changes nothing, not a promise']] },
    '3.2': { focus: [[1, 7, 7, 'No password in the shared file'], [2, 7, 7, 'Filled in on each person’s own computer'], [4, 2, 13, 'Each person approves these servers first']] },
    '3.3': { notes: [0, 3, 1] },
    '3.5': { title: 'The name says void. The hint says read-only.' },
    '3.7': { notes: [1, 2, 2.5] },
  },
}
export default deck
