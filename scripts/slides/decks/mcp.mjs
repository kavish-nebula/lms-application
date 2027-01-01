// The slide plan for this module. prompt-engineering.mjs explains each field.
const deck = {
  title: 'Model Context Protocol',
  cover: { title: "One password, and no more copying." },
  hook: {
    title: "One password, and no more copying.",
    parts: [
      {
        kick: "The situation",
        title: "Every Monday, by hand",
        say: "Sam's complaints tool works well. But the complaints are in another system, and the tool cannot read them there. So every Monday, Sam copies them into the tool by hand. It takes an hour, and Sam can easily miss a row.",
        nodes: [1, 2, 3],
        notes: [1, 2, 3],
        figure: {
          kind: 'flow',
          variant: 'line',
          title: "Every Monday",
          body: "Complaints system | last week’s complaints | database | slate {1}\nSam | copies and pastes | person | rust {2}\nComplaints tool | sees only what is pasted | list | teal {3}",
          notes: ["The tool cannot reach this system.", "Everything passes through Sam, by hand.", "A missed row is a missing complaint."],
        },
      },
      {
        kick: "The situation",
        title: "Then a colleague offers a shortcut",
        say: 'Then a colleague offers a quick way to do it. Just use my admin password, so the AI can read the complaints itself. It would save an hour every week. So Sam really wants to say yes.',
        notes: [1, 2],
        figure: {
          kind: 'window',
          variant: 'chat',
          title: "Message from a colleague",
          body: "Just use my admin password, so the AI can read the complaints itself. {1}\n# Saves an hour every week {2}",
          notes: ["One password, and no more copying.", "A real saving, so it is tempting."],
        },
      },
      {
        kick: "The problem",
        title: "That password opens everything",
        say: "But there is a problem. Sam only needs the AI to read complaints. But the password also opens every customer's name, address and phone number. And it can change or delete any record. With this password, the AI could see and do all of that.",
        notes: [1, 2, 3],
        figure: 'module',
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
