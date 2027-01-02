// A small, complete deck: copy it and change the words. It tells the start of the Prompt engineering hook,
// whose recordings the app already has. Sentences are counted from 0; see SKILL.md for how `at` works.
export default {
  title: ['Monday, 9.10.', 'The director wants an answer.'],
  kicker: 'Prompt engineering · Problem hook',
  icon: 'mail',
  recap: [
    'A vague request gets a neat answer that may not be true.',
    'Search the source for one claim before you trust the rest.',
    'A summary people act on needs a request that says exactly what to do.',
  ],
  slides: [
    {
      chapter: 'The situation', hue: 'teal', head: ['One question,', '214 complaints'],
      say: "Sam leads customer support at a broadband company. It is Monday morning, and the director wants to know the top three problems customers have. The answers are somewhere in last week's complaints, all two hundred and fourteen of them. On Thursday there is a planning meeting, and one of those problems will get the money to be fixed.",
      scene(A) {
        A.flow({ y: 380, h: 320, nodes: [
          { icon: 'chat', title: 'The director', text: 'wants the top 3 problems', tone: 'plum', at: 1 },
          { icon: 'mail', title: 'Sam’s inbox', text: '214 complaints from last week', tone: 'teal', at: 2 },
          { icon: 'calendar', title: 'Thursday', text: 'the planning meeting', tone: 'rust', at: 3 },
        ] })
        A.badge('Only <b>one problem</b> gets the money', { y: 800, at: 3.5 })
      },
    },
    {
      chapter: 'The situation', hue: 'plum', head: ['Sam asks the AI,', 'in four words'],
      say: 'So Sam copies the complaints out of the support inbox. All of them go into the AI chat the company has approved. Then Sam types four words: summarise these customer complaints. And presses enter.',
      scene(A) {
        const chat = A.chat({ x: 140, y: 370, w: 1080, h: 320, title: 'AI chat, approved by the company', at: 0.6 })
        chat.say('note', '214 complaints, pasted from the support inbox', { at: 1 })
        chat.say('user', 'summarise these customer complaints', { at: 2.35, cps: 16 })
        A.card({ x: 1290, y: 380, w: 490, h: 300, center: true, icon: 'clock', title: 'Four words', text: 'That is the whole request.', tone: 'rust', at: 3 })
      },
    },
    {
      chapter: 'The problem', hue: 'rust', head: ['Then Sam checks', 'one word'],
      say: 'But first, Sam checks. Sam searches the complaints for the word billing. Not one of them mentions it. The AI made that line up. And the rest could describe almost any company. The director will decide with this summary on Thursday, so Sam needs one that can be trusted.',
      scene(A) {
        const doc = A.doc({ x: 140, y: 340, w: 900, h: 420, title: 'The AI’s summary', at: 0.3, lines: [
          { text: 'Customers are frustrated with delays.' },
          { text: 'Some users report issues with the app.' },
          { text: 'A billing error is affecting many customers.', lit: 1.5, litTone: 'rust', tick: 3, cross: true },
        ] })
        A.strike(doc.querySelectorAll('.line span')[2], { at: 3 })
        A.card({ x: 1110, y: 340, w: 670, h: 130, icon: 'search', title: 'Search: billing', tone: 'slate', at: 1 })
        A.count({ x: 1110, y: 520, from: 214, to: 0, after: ' found', at: 2, secs: 1.4 })
        A.text('in 214 complaints', { x: 1120, y: 660, size: 32, at: 2 })
        A.badge('Neat is not the same as <b>true</b>', { y: 850, at: 5 })
      },
    },
  ],
}
