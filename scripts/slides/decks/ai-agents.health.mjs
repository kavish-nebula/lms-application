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
        say: "The reminder calls start at five o'clock today, and the clinic's follow-up list is not up to date. Some patients are overdue and have no new appointment. You have many patients today, so before the next one you give the list to an AI agent. An agent does not only answer questions. It can open the list and change it by itself.",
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
        kick: "The problem",
        title: "It will do whatever your words allow",
        say: 'But the agent can do anything that you do not forbid. It needs to read the list. It could also move appointments, change what counts as overdue, or remove a patient from the list. And you will be with your next patient, so nobody is watching. The clinic lead will ask you if anyone was missed.',
        notes: [1, 2.6, 3],
        figure: 'module',
      },
    ],
  },
  lessons: {
    '2.6': { notes: [1, 3.6] },
  },
}
export default deck
