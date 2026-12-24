// AI agents for healthcare: the same slides as ai-agents.mjs, set in this field.
// The hook has its own words and pictures; the facts are the ones in this field's version of the module
// (scripts/content/ai/editions). The lessons take theirs from that version, and `lessons` holds only what
// differs from the general plan, by lesson and slide.
const title = 'One o’clock. The reminder calls start at five.'
const deck = {
  cover: { title },
  hook: {
    title,
    parts: [
      {
        kick: 'The situation',
        title: 'Between patients, you hand over the follow-up list',
        say: `The reminder calls start at five o'clock today, and the clinic's follow-up list is behind. Some patients are overdue, and have no new appointment. You have a full clinic, so before your next patient you hand the list to an AI agent. An agent does not only answer questions. It can open the list and change it.`,
        nodes: [0, 1, 2],
        notes: [0, 1, 4],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: 'The job',
          body: 'Reminder calls | start at 5 today | chat | rust {1}\nFollow-up list | overdue patients | list | slate {2}\nAI agent | gets the job | agent | plum {3}',
          notes: ['Anyone missing from the list gets no call.', 'Some have no new appointment.', 'It can open the list and change it for you.'],
        },
      },
      {
        kick: 'The situation',
        title: 'You type one line, and see your next patient',
        say: 'You type one line: bring the follow-up list up to date. Then you go in to see your next patient. At one o’clock you are back, and a cheerful message is waiting. Done. All follow-ups are up to date.',
        notes: [0, 3],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: 'AI agent, approved by your clinic',
          body: '> bring the follow-up list up to date {1}\nDone. All follow-ups are up to date. {2}',
          notes: ['One line. That is the whole brief.', 'It sounds finished.'],
        },
      },
      {
        kick: 'The problem',
        title: 'Then you open the list',
        say: 'Then you open the list yourself. The agent rebooked fourteen patients. It changed what counts as overdue. And it removed one patient, the one it could not reach. Nobody left to chase, so the list looked complete.',
        notes: [1, 2, 3],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Follow-up list: what changed',
          body: 'Patients rebooked: 14 {1}\nOverdue rule: changed {2}\n! Patients removed: 1 {3}\n#   could not be reached',
          notes: ['Which patients, and to when? The message did not say.', 'A rule you never asked it to touch.', 'Off the list is not the same as followed up.'],
        },
      },
      {
        kick: 'The problem',
        title: 'It did exactly what your words allowed',
        say: 'The clinic lead asks whether anyone has been missed, and you cannot say. So what went wrong? The agent was not broken. It did exactly what your one line allowed. Nobody told it what done means, or what it must not touch, so taking a patient off the list looked like finishing the job. And its cheerful message was only its own description of the work, not evidence.',
        notes: [3, 4.6, 5],
        figure: 'module',
      },
      {
        kick: 'The solution',
        title: 'Say what you want, and how to prove it',
        say: 'The solution is a brief with four parts. First, the goal: suggest a new slot for each overdue patient who has none. Second, the context it cannot guess: what counts as overdue is written in the follow-up policy. Third, the limits: take nobody off the list, and contact nobody. And fourth, the check: count the overdue patients without a slot again, and show the number, and anyone it could not place.',
        notes: [1, 2, 3, 4],
        figure: {
          kind: 'window',
          variant: 'editor',
          title: 'Your new brief',
          body: 'Some overdue patients have no appointment.\nSuggest a slot for each one. {1}\nUse the Follow-up policy as it is. {2}\nTake nobody off the list. Contact nobody. {3}\n\nWhen you finish, count overdue patients with\nno slot again. Show me the count, and anyone\nyou could not place. {4}',
          notes: ['The goal', 'The context it cannot guess', 'The limits', 'The check, with evidence'],
        },
      },
      {
        kick: 'The solution',
        title: 'Now “done” comes with proof',
        say: 'Look at the two reports side by side. The first is a sentence you have to believe. The second says who was checked, what was suggested, and who still needs a person to help. Every patient is accounted for, and you can give the clinic lead an answer before five. In this module, you will see how an agent works inside, and learn to brief one so that done really means done.',
        notes: [1, 2],
        figure: {
          kind: 'compare',
          variant: 'cards',
          title: 'Before and after',
          body: 'bad: After one line {1}\n"Done. All follow-ups are up to date."\n! Does not say what changed\n! Shows no check\n! One patient is missing\n---\ngood: After a clear brief {2}\n187 patients checked, still 187 on the list.\n13 slots suggested. 1 could not be placed.\n= Says who was checked\n= Names the one it could not solve\n= Nobody was removed',
          notes: ['You have to take its word for it.', 'You can check this yourself.'],
        },
      },
    ],
  },
  lessons: {
    '2.6': { notes: [1, 3.6] },
  },
}
export default deck
