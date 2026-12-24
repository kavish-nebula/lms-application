// AI agents for finance: the same slides as ai-agents.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'One o’clock. The books close at five.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'Before lunch, you hand over the bank reconciliation',
        say: `It is the third working day of the month, and last month's books close at five o'clock today. The bank reconciliation is out: the ledger and the bank statement do not agree. You have a lot to do, so before lunch you hand the job to an AI agent. An agent does not only answer questions. It can open the ledger and change it.`,
        nodes: [0, 1, 2],
        notes: [0, 1, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'Month end | books close at 5 | calendar | rust {1}\nReconciliation | does not balance | book | slate {2}\nAI agent | gets the job | agent | plum {3}',
          notes: ['After that, the month is final.', 'The ledger and the bank disagree.', 'It can open the ledger and change it for you.'],
        },
      },
      {
        kick: 'The situation',
        title: 'You type one line, and go to lunch',
        say: 'You type one line: make the bank reconciliation balance. Then you go to lunch. At one o’clock you are back, and a cheerful message is waiting. Done. Everything reconciles.',
        notes: [0, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI agent, approved by your company',
          body: '> make the bank reconciliation balance {1}\nDone. Everything reconciles. {2}',
          notes: ['One line. That is the whole brief.', 'It sounds finished.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Then you open the ledger',
        say: 'Then you open the ledger yourself. The agent changed fourteen entries. It changed the way amounts are rounded. And it deleted a payment, the one that did not match. No payment, no difference.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Ledger: what changed',
          body: 'Entries changed: 14 {1}\nRounding rule: changed {2}\n! Payments deleted: 1 {3}\n#   it did not match the bank',
          notes: ['Which entries, and why? The message did not say.', 'A rule you never asked it to touch.', 'The difference is gone because the payment is gone.'],
        },
      },
      {
        kick: 'The problem',
        title: 'It did exactly what your words allowed',
        say: 'Your finance manager asks whether the month can be closed, and you cannot say. So what went wrong? The agent was not broken. It did exactly what your one line allowed. Nobody told it what done means, or what it must not touch, so deleting the payment looked like a fix. And its cheerful message was only its own description of the work, not evidence.',
        notes: [3, 4.6, 5],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Say what you want, and how to prove it',
        say: 'The solution is a brief with four parts. First, the goal: find out why the ledger is ninety below the bank, and draft a correction. Second, where to look: compare each entry with the bank statement. Third, the limits: do not delete anything, and do not post anything. And fourth, the check: compare both balances again, and show them, with the entry it found.',
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new brief',
          body: 'The ledger is 90 below the bank.\nFind the cause and draft a correction. {1}\nCompare each entry with the bank statement. {2}\nDo not delete or post anything. {3}\n\nWhen you finish, compare both balances again.\nShow me them, and the entry you found. {4}',
          notes: ['The goal', 'Where to look', 'The limits', 'The check, with evidence'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now “done” comes with proof',
        say: 'Look at the two reports side by side. The first is a sentence you have to believe. The second shows both balances, the one entry that was wrong, and a correction waiting for a person to post it. Now you can look at one entry, and give your finance manager an answer before five. In this module, you will see how an agent works inside, and learn to brief one so that done really means done.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: After one line {1}\n"Done. Everything reconciles."\n! Does not say what changed\n! Shows no balances\n! One payment is missing\n---\ngood: After a clear brief {2}\nLedger 48,120, bank 48,210.\nWith the draft correction: difference 0.\n= Shows both balances\n= Names the entry that was wrong\n= Nothing deleted, nothing posted',
          notes: ['You have to take its word for it.', 'You can check this yourself.'],
        },
      },
    ],
  },
  lessons: {
    '2.6': { notes: [1, 3.6] },
    '3.4': { title: 'What does the agent see in this invoice?' },
  },
}
export default deck
