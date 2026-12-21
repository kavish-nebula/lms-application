/**
 * Content for courses that are fully built inside Nebula KnowLab.
 *
 * Every built module follows the same five-part teaching path:
 * the problem hook → concepts → worked example → guided practice → quiz assessment.
 * The catalog (lib/data.ts) stays as-is; only the courses listed here open
 * in the course player (components/screens/CourseStep.tsx).
 */

export type PartId = 'hook' | 'concepts' | 'example' | 'practice' | 'quiz'

export interface PartMeta {
  id: PartId
  label: string
  desc: string
}

/** The five parts, in teaching order. The player renders them in this order. */
export const PARTS: PartMeta[] = [
  { id: 'hook', label: 'The problem hook', desc: 'A real situation that needs what this module teaches' },
  { id: 'concepts', label: 'Concepts', desc: 'The ideas you need, in plain words' },
  { id: 'example', label: 'Worked example', desc: 'Watch it being done, step by step' },
  { id: 'practice', label: 'Guided practice', desc: 'Your turn — with hints before the solution' },
  { id: 'quiz', label: 'Quiz assessment', desc: 'Check your understanding before moving on' },
]

export interface ProblemHook {
  /** the situation, told as a small story */
  scene: string
  /** the question that pulls the learner into the module */
  question: string
}

export interface ConceptCard {
  term: string
  body: string
}

export interface ExampleStep {
  title: string
  body: string
}

export interface GuidedPractice {
  /** the task, phrased as something to do */
  prompt: string
  hints: string[]
  solution: string
}

export interface QuizQuestion {
  q: string
  options: string[]
  /** index into options */
  answer: number
  /** shown after checking, for every question */
  why: string
}

export interface CourseModuleContent {
  title: string
  /** what the learner can do after this module */
  goal: string
  mins: number
  hook: ProblemHook
  concepts: ConceptCard[]
  example: { steps: ExampleStep[]; takeaway: string }
  practice: GuidedPractice
  quiz: QuizQuestion[]
}

export interface BuiltCourse {
  id: string
  tagline: string
  /** what the learner can honestly claim at the end */
  outcomes: string[]
  modules: CourseModuleContent[]
}

export const BUILT_COURSES: Record<string, BuiltCourse> = {
  'web-1': {
    id: 'web-1',
    tagline: 'Build real pages in the browser and understand every line you write.',
    outcomes: [
      'Structure a page with semantic HTML',
      'Lay out any design with modern CSS',
      'Add behaviour with JavaScript and events',
      'Ship a responsive personal site',
    ],
    modules: [
      {
        title: 'Pages with HTML',
        goal: 'Turn a plain-text idea into a structured, accessible page.',
        mins: 60,
        hook: {
          scene:
            'A friend sends you a flyer as a .txt file: event name, date, a paragraph about it, and a list of what to bring. It works, but nobody can skim it — everything weighs the same. Before any styling exists, the fix is structure: which line is the headline, which text is the date, which items form a list.',
          question: 'How does a browser know what a piece of text means — and how do you tell it?',
        },
        concepts: [
          { term: 'Element', body: 'A building block written as a tag pair, like <h1>…</h1>. The tag name tells the browser the meaning of what is inside.' },
          { term: 'Semantic HTML', body: 'Choosing the element for its meaning — heading, paragraph, list, button — not for how it happens to look.' },
          { term: 'Attribute', body: 'Extra settings on an element written inside the opening tag, like href="…" on a link or alt="…" on an image.' },
          { term: 'Document tree', body: 'Elements nest inside elements. This family tree is what CSS selects and JavaScript walks later.' },
        ],
        example: {
          steps: [
            { title: 'Skeleton first', body: 'Every page starts the same: <!doctype html>, then <html>, <head> (invisible settings: title, charset) and <body> (everything the learner sees).' },
            { title: 'Mark up the meaning', body: 'The flyer becomes <h1> for the event name, <time> for the date, a <p> for the description, and a <ul> with <li> items for what to bring.' },
            { title: 'Add the pointers', body: 'One <img> gets a descriptive alt, and "Directions" becomes <a href="…"> so it behaves like a link before any CSS is written.' },
          ],
          takeaway: 'Structure is done when the page makes sense with styles switched off — that is the test of semantic HTML.',
        },
        practice: {
          prompt: 'Write a small page for a study group: a heading with the group name, one paragraph about when you meet, and an unordered list of three things members should bring. Give the image of the meeting room an alt text.',
          hints: [
            'Start from the skeleton: doctype, html, head with a title, body.',
            'Three different elements carry the three kinds of content: <h1>, <p>, <ul> with three <li> children.',
            'alt text describes the image for someone who cannot see it — "Members working around one table" beats "photo".',
          ],
          solution:
            '<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><title>Web Dev Study Group</title></head>\n<body>\n  <h1>Web Dev Study Group</h1>\n  <p>We meet every Thursday at 18:00 in room 2B.</p>\n  <ul>\n    <li>Your laptop</li>\n    <li>Questions from the week</li>\n    <li>Headphones</li>\n  </ul>\n  <img src="room.jpg" alt="Members working around one table">\n</body>\n</html>',
        },
        quiz: [
          {
            q: 'What does semantic HTML give you before any CSS is applied?',
            options: ['Faster download', 'Meaning and structure', 'A colour scheme', 'Browser animations'],
            answer: 1,
            why: 'The element names carry meaning — headings, lists, links — so the page is readable and usable with styles off.',
          },
          {
            q: 'Which element fits "a list of things to bring, order does not matter"?',
            options: ['<ol>', '<ul>', '<dl>', '<table>'],
            answer: 1,
            why: '<ul> is an unordered list. <ol> would promise a meaningful order.',
          },
          {
            q: 'What is the alt attribute on an image for?',
            options: ['A tooltip on hover', 'SEO keywords', 'A description when the image cannot be seen', 'Image compression'],
            answer: 2,
            why: 'alt text is what screen readers announce and what shows when the image fails to load.',
          },
        ],
      },
      {
        title: 'CSS that behaves: layout and responsive',
        goal: 'Reproduce a design with flexbox and grid that holds up on any screen.',
        mins: 100,
        hook: {
          scene:
            'Your study-group page is done and someone opens it on a phone. The list runs off the screen, the image is enormous, everything is stacked edge to edge. On a wide monitor it is just three lonely columns floating on the left. The HTML is fine — the page simply has no layout rules yet.',
          question: 'How do you make one page that looks right at 360px and at 1440px — without two versions?',
        },
        concepts: [
          { term: 'The box model', body: 'Every element is a box: content, padding, border, margin. Sizing fights usually end with box-sizing: border-box.' },
          { term: 'Flexbox', body: 'One-dimensional layout: put a row of items in a line and decide how they grow, shrink and wrap.' },
          { term: 'Grid', body: 'Two-dimensional layout: define rows and columns once, then place items into the cells.' },
          { term: 'Media queries', body: 'Conditional CSS: "from 700px up, switch to two columns". The page adapts, the HTML never changes.' },
        ],
        example: {
          steps: [
            { title: 'Reset the defaults', body: '* { box-sizing: border-box; margin: 0 } — one line that removes most "why is this 8px off" mysteries.' },
            { title: 'Flex the header', body: 'The header becomes display: flex; justify-content: space-between — title left, navigation right, on one line.' },
            { title: 'Grid the content', body: 'The main area gets display: grid; grid-template-columns: 1fr 2fr — narrow sidebar, wide content — and a media query collapses it to one column under 700px.' },
          ],
          takeaway: 'Flexbox for lines, grid for areas, media queries for the switches between them.',
        },
        practice: {
          prompt: 'Give the study-group page a layout: a max-width of 60rem centred on the page, the image never wider than its container, and the list of items shown as three cards side by side on wide screens but stacked on a phone.',
          hints: [
            'margin-inline: auto with a max-width centres a block without any wrappers.',
            'max-width: 100% on the img stops it from overflowing its parent.',
            'grid-template-columns: repeat(3, 1fr) wide, then one media query setting repeat(1, 1fr) — or let auto-fit do it in one line.',
          ],
          solution:
            '.wrap { max-width: 60rem; margin-inline: auto; padding: 1rem; }\nimg { max-width: 100%; }\n.items {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));\n  gap: 1rem;\n}',
        },
        quiz: [
          {
            q: 'You need items in a single row that wrap when space runs out. What fits best?',
            options: ['display: flex with wrap', 'position: absolute', 'float: left', 'display: grid with 12 columns'],
            answer: 0,
            why: 'Flexbox is one-dimensional; flex-wrap: wrap handles the "not enough room" case naturally.',
          },
          {
            q: 'What does box-sizing: border-box change?',
            options: ['Borders become round', 'width now includes padding and border', 'Margins collapse', 'Boxes get shadows'],
            answer: 1,
            why: 'With border-box, the width you write is the width you get — padding and border are drawn inside it.',
          },
          {
            q: 'A media query like @media (min-width: 700px) means the rules inside apply…',
            options: ['only on screens exactly 700px', 'below 700px', 'at 700px and wider', 'only in landscape'],
            answer: 2,
            why: 'min-width is inclusive: 700px and up. That is why mobile-first styles live outside the query.',
          },
        ],
      },
      {
        title: 'JavaScript for interaction',
        goal: 'Make the page respond: read input, react to events, update the DOM.',
        mins: 120,
        hook: {
          scene:
            'The study group grows past twenty people. Signing up means messaging you, and you copy names into a list by hand. The page could do it: a text box for the name, an "Add me" button, and the list updates on screen instantly. That is interaction — the page noticing what the learner does and responding.',
          question: 'How does a page detect a click or an input, and change itself in response?',
        },
        concepts: [
          { term: 'Variable', body: 'A named box for a value — const for values that do not get reassigned, let for ones that do.' },
          { term: 'Function', body: 'A reusable recipe. It takes inputs (parameters), does work, and can hand back a result.' },
          { term: 'Event listener', body: 'A standing instruction: "when a click happens on this button, run this function". The bridge between the learner and your code.' },
          { term: 'DOM update', body: 'JavaScript can create, remove and change elements. The page redraws from the changed tree — no reload.' },
        ],
        example: {
          steps: [
            { title: 'Grab the pieces', body: 'const input = document.querySelector("#name"); const list = document.querySelector("#people") — references to the two elements the feature needs.' },
            { title: 'Listen for the click', body: 'button.addEventListener("click", addPerson) — nothing happens until the event fires, then addPerson runs.' },
            { title: 'Change the page', body: 'Inside addPerson: read input.value, create an <li> with that name, append it to the list, and clear the input so the next person can type.' },
          ],
          takeaway: 'Select the elements, listen for the event, update the DOM — every interactive feature is a variation on these three moves.',
        },
        practice: {
          prompt: 'Build the signup: an input and an "Add me" button. Clicking the button adds the typed name to the list and clears the input. If the input is empty, do nothing.',
          hints: [
            'Give the elements id attributes so querySelector has something to find.',
            'const name = input.value.trim() — trim catches the "only spaces" case.',
            'Create the item with document.createElement("li"), set its text, then list.appendChild(li).',
          ],
          solution:
            'const input = document.querySelector("#name");\nconst list = document.querySelector("#people");\nconst btn = document.querySelector("#add");\n\nbtn.addEventListener("click", () => {\n  const name = input.value.trim();\n  if (!name) return;\n  const li = document.createElement("li");\n  li.textContent = name;\n  list.appendChild(li);\n  input.value = "";\n});',
        },
        quiz: [
          {
            q: 'What is an event listener?',
            options: ['A CSS rule', 'A function waiting for a specific event to run', 'A browser plugin', 'A kind of variable'],
            answer: 1,
            why: 'addEventListener registers a function that runs when the event — click, input, keydown — happens.',
          },
          {
            q: 'After document.querySelector("#add"), the variable holds…',
            options: ['The text of #add', 'The element with id "add", or null if missing', 'A new element', 'The number of matches'],
            answer: 1,
            why: 'querySelector returns the first matching element — or null, which is why empty checks come first.',
          },
          {
            q: 'Why does the example call input.value = "" at the end?',
            options: ['To clear the field for the next name', 'To submit the form', 'To focus the button', 'To save the value'],
            answer: 0,
            why: 'Resetting the input is the small touch that makes the feature feel finished.',
          },
        ],
      },
      {
        title: 'Project: a responsive personal site',
        goal: 'Combine HTML, CSS and JavaScript into one site you can share.',
        mins: 90,
        hook: {
          scene:
            'Everything is taught. Now the ask: one page about you — name, a line about what you do, three projects, and a way to contact you — that looks right on a phone during a conversation and on a laptop in an interview. No new concepts; this module is the three previous ones working together under a deadline.',
          question: 'What does it actually take to go from three skills to one finished page?',
        },
        concepts: [
          { term: 'Page plan', body: 'Sketch the sections on paper before coding: header, about, projects, contact. Structure decisions are cheap on paper and slow mid-CSS.' },
          { term: 'Component thinking', body: 'One project card written well, then reused three times with different content — the same HTML pattern, different data.' },
          { term: 'Progressive polish', body: 'Ship the plain version first, then improve type, spacing and colour. A finished plain page beats a half-done fancy one.' },
          { term: 'Testing pass', body: 'Check the page at phone and laptop widths, tab through every link, and read it once with images switched off.' },
        ],
        example: {
          steps: [
            { title: 'Plan and skeleton', body: 'Four sections on paper become four semantic blocks: <header>, <main> with two <section>s, <footer> for contact.' },
            { title: 'One card, then three', body: 'The project card is marked up once — image, title, one-line description, link — then its markup is repeated with each project’s content.' },
            { title: 'The finishing moves', body: 'Grid for the cards, one media query, a small script that marks the active link — then the testing pass catches the image that broke on mobile.' },
          ],
          takeaway: 'A real page is not more knowledge — it is the same knowledge arranged, tested and shipped.',
        },
        practice: {
          prompt: 'Start your own page: skeleton, a header with your name, a "Projects" section with one card (image placeholder, title, one-line description, link), and a footer with an email link. Layout can be plain — structure and content first.',
          hints: [
            'Four blocks, in order: header, main (about + projects), footer. That is the whole skeleton.',
            'For the card, copy the pattern from module 1’s flyer: heading, paragraph, link — now with an image on top.',
            'Write the email as <a href="mailto:you@example.com"> so it opens a mail draft.',
          ],
          solution:
            '<body>\n  <header><h1>Your Name</h1></header>\n  <main>\n    <section>\n      <h2>Projects</h2>\n      <article class="card">\n        <img src="shot.png" alt="Screenshot of the project">\n        <h3>Study-group signup</h3>\n        <p>A page that adds people to a list without a backend.</p>\n        <a href="https://…">View it</a>\n      </article>\n    </section>\n  </main>\n  <footer><a href="mailto:you@example.com">Email me</a></footer>\n</body>',
        },
        quiz: [
          {
            q: 'You are about to build the project page. What comes first?',
            options: ['Pick a colour palette', 'Sketch the sections and their order', 'Write the JavaScript', 'Buy a domain'],
            answer: 1,
            why: 'The plan decides the markup; the markup decides what CSS and JS have to do. Start where changes are cheapest.',
          },
          {
            q: 'The three project cards should share one look. The cleanest move is…',
            options: ['Three separate designs', 'One card pattern reused with different content', 'A table', 'Three pages'],
            answer: 1,
            why: 'One repeated pattern keeps the HTML predictable and the CSS tiny.',
          },
          {
            q: 'Which check belongs in the testing pass?',
            options: ['Only check the desktop browser', 'Tab through links, check phone width, read with images off', 'Check the font size only', 'Ask no one and ship'],
            answer: 1,
            why: 'The page will meet keyboards, small screens and slow networks — test the ways it will actually be used.',
          },
        ],
      },
    ],
  },
}

/** The built course for a catalog id, if one exists. */
export const builtCourse = (id: string | null | undefined): BuiltCourse | null =>
  id ? BUILT_COURSES[id] ?? null : null
