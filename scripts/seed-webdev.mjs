// Loads the first real content into a running Nebula KnowLab: three web development
// modules (HTML, CSS, JavaScript) and one goal project, all published.
//
//   node scripts/seed-webdev.mjs [baseUrl] [adminEmail] [adminPassword] [adminCode]
//
// It signs in as the admin (creating the account on first run), then goes through the
// same Studio APIs an author uses: create, save, send for review, publish. Running it
// twice does nothing the second time.

import { adminLogin } from './admin-login.mjs'

const BASE = process.argv[2] || 'http://localhost:3001'
const { EMAIL, PASSWORD } = adminLogin(BASE)
const CODE = process.argv[5] || 'admin'
// set UPDATE=1 to publish a new version of modules that are already live
const UPDATE = process.env.UPDATE === '1'

/* ───────── helpers to write questions briefly ───────── */

let n = 0
/** q(prompt, [right, why], [[wrong, why], ...], { hints, review }) */
const q = (prompt, right, wrongs, extra = {}) => ({
  key: `i${++n}`,
  prompt,
  options: [{ key: 'r', text: right[0], correct: true, rationale: right[1] }, ...wrongs.map((w, i) => ({ key: `w${i + 1}`, text: w[0], correct: false, rationale: w[1] }))],
  hints: extra.hints ?? [],
  review: extra.review ?? '',
})
/** `media` is the folder under public/media that holds this lesson's video.mp4 and captions.vtt (made with the lesson video kit); leave it out for a text lesson. */
const lesson = (key, title, goal, concepts, transcript, check, media = '') => ({ key, title, goal, concepts, minutes: 2, transcript, src: media ? `/media/${media}/video.mp4` : '', captions: media ? `/media/${media}/captions.vtt` : '', check: { ...check, key: 'check' } })
const steps = (...xs) => xs.map(([title, body], i) => ({ key: `s${i + 1}`, title, body }))

/* ───────── Module 1: HTML ───────── */

const html = {
  title: 'HTML: build the structure of a web page',
  summary: 'Write a real web page from an empty file: headings, paragraphs, links, images and lists, using tags that say what each part means.',
  objectives: ['Write a complete HTML page that a browser shows correctly', 'Choose the right tag for headings, text, links, images and lists', 'Explain why meaningful tags help people and search engines'],
  labels: { topic: 'Web development', level: 'beginner', minutes: 45, teaches: ['HTML structure', 'Semantic HTML', 'Links and images'], requires: [], prerequisites: [], jobs: [] },
  hook: {
    scenario:
      'Your team lead sends a message at 4 pm: "The event page has to be live tomorrow. The designer is away. Can you put the text, the photo and the sign-up link on a page?" You open the file you were given. It is empty.\n\nA web page is not a picture and not a Word document. It is a text file that tells the browser what each piece of content is. Once you can write that file, you can put anything on the web.',
    question: 'If you only had a text editor, how would you tell a browser "this line is the title, this is a paragraph, and this is a link"?',
    objective: 'By the end you will have written that page yourself.',
  },
  concept: {
    videos: [
      lesson(
        'l1',
        'Tags, elements and the page skeleton',
        'Write the skeleton every HTML page starts from',
        ['tag', 'element', 'doctype', 'head and body'],
        'HTML describes content with tags. A tag is a word in angle brackets, like <p>. Most content sits between an opening tag and a closing tag: <p>Hello</p>. The opening tag, the content and the closing tag together are called an element.\n\nEvery page has the same skeleton. The first line, <!DOCTYPE html>, tells the browser this is a modern HTML page. Then comes the <html> element, which wraps everything. Inside it are two parts. The <head> holds information about the page that is not shown in the page itself, such as the <title> that appears on the browser tab. The <body> holds everything the visitor actually sees.\n\nElements can sit inside other elements, like boxes inside boxes. The rule is: close them in the opposite order you opened them. <p>Read <strong>this</strong> first</p> is correct, because <strong> opened last and closes first.',
        q('Where does the text a visitor reads on the page go?', ['Inside <body>', 'The body holds everything shown in the page itself.'], [['Inside <head>', 'The head holds information about the page, such as the tab title, not the visible content.'], ['After </html>', 'Nothing belongs after the closing html tag; everything sits inside it.']]),
     ),
      lesson(
        'l2',
        'Text: headings, paragraphs and lists',
        'Mark up text so its structure is clear',
        ['h1 to h6', 'p', 'ul, ol, li'],
        'Headings run from <h1>, the most important, down to <h6>. Use one <h1> for the main title of the page, then <h2> for sections and <h3> for parts of a section. Do not pick a heading because of its size. Pick it because of its level in the outline; size is changed later with CSS.\n\nA paragraph goes in <p>. Browsers ignore extra spaces and line breaks in your file, so you must use a new <p> for each paragraph.\n\nLists come in two kinds. Use <ul>, an unordered list, when the order does not matter, such as a list of features. Use <ol>, an ordered list, when it does, such as the steps of a recipe. Each item goes in <li>, inside the list.',
        q('You are writing the steps to reset a password, in order. Which list fits?', ['<ol> with an <li> for each step', 'The order matters, so an ordered list tells the browser and screen readers to number the steps.'], [['<ul> with an <li> for each step', 'An unordered list says the order does not matter, which is not true for steps.'], ['Several <p> elements starting with numbers', 'It looks similar, but the browser no longer knows this is a list, so screen readers cannot announce it as one.']]),
      ),
      lesson(
        'l3',
        'Links, images and meaning',
        'Add links and images that work for everyone',
        ['a and href', 'img, src and alt', 'semantic tags'],
        'A link is an <a> element. The address goes in an attribute called href: <a href="https://example.com/signup">Sign up</a>. An attribute is extra information written inside the opening tag, as name="value".\n\nAn image is an <img> element. It has no closing tag, because it has no content of its own. It needs two attributes: src, the address of the image file, and alt, a short description of what the image shows. The alt text is read aloud by screen readers and shown if the image fails to load, so write what a person would need to know: alt="Team at the 2026 launch event".\n\nFinally, some tags describe the role of a whole area: <header>, <nav>, <main>, <footer>. They are called semantic tags, because they carry meaning. They look like nothing on their own, but they let screen readers jump to the main content and help search engines understand the page.',
        q('What is the job of the alt attribute on an image?', ['It describes the image for people who cannot see it', 'Screen readers read it aloud, and browsers show it if the image does not load.'], [['It sets the size of the image', 'Size is set with width and height or with CSS, not with alt.'], ['It is the address of the image file', 'That is src. Alt is the description.']]),
      ),
    ],
  },
  worked: {
    problem: 'Build the event page from the hook: a title, a short description, a photo, three things to bring, and a sign-up link.',
    steps: steps(
      ['Start with the skeleton', 'Type the doctype, then <html>, with a <head> and a <body> inside. In the head, add <title>Spring Team Day</title>. Nothing shows in the page yet, but the browser tab now has a name. We start here because every other tag needs a place to live.'],
      ['Add the main heading and description', 'Inside <body>, add <h1>Spring Team Day</h1> and under it <p>Join us on 14 May for a day of talks and food.</p>. One h1, because the page has one main subject.'],
      ['Add the photo', 'Add <img src="team.jpg" alt="Colleagues talking at last year\'s team day">. The alt text says what the photo shows, not "photo" or the file name, because that is what someone who cannot see it needs.'],
      ['Add the list and the link', 'The things to bring have no order, so use <h2>What to bring</h2> then <ul> with three <li> items. Finish with <p><a href="https://example.com/signup">Sign up here</a></p>. The link text says where it goes, which is clearer than "click here".'],
    ),
    takeaway: 'Choose each tag for what the content is, not for how it looks. Looks come later, with CSS.',
    yourTurn: 'Add a second section to the page: an <h2> called "Schedule" with an ordered list of three time slots.',
  },
  practice: [
    q('Which line is a correct paragraph with one bold word?', ['<p>Bring <strong>ID</strong> with you</p>', 'The strong element opens and closes inside the paragraph.'], [['<p>Bring <strong>ID</p></strong> with you', 'The tags overlap. An element opened inside another must close before the outer one closes.'], ['<p>Bring <strong>ID with you', 'Both elements are left open. Most elements need a closing tag.']], { hints: ['Look at the order in which the tags close.', 'The tag opened last must be closed first.'] }),
    q('A page has a main title and three sections. Which heading plan is right?', ['One <h1> for the title and an <h2> for each section', 'Headings form an outline: one top level, then the sections one level down.'], [['An <h1> for the title and for each section', 'Four top-level headings hide which one is the page title.'], ['An <h3> for the title because it looks the right size', 'Heading level is about structure. Change the size with CSS instead.']], { hints: ['Think of the table of contents of a book.', 'How many book titles does one book have?'] }),
    q('Which link is written correctly?', ['<a href="https://example.com/help">Get help</a>', 'The address is in href and the visible text is between the tags.'], [['<a src="https://example.com/help">Get help</a>', 'src is for images and scripts. Links use href.'], ['<link>https://example.com/help</link>', 'The link element is for the head (for example to attach a stylesheet). Clickable links are <a> elements.']], { hints: ['Which attribute holds the address of a link?', 'It starts with h.'] }),
  ],
  scenario: {
    enabled: false,
    title: 'The page that screen readers skip',
    context: 'A colleague built the company news page entirely from <div> elements with large bold text for titles. It looks fine. Then a customer who uses a screen reader writes in: she cannot find the news items, because her software reports no headings on the page at all.',
    decision: 'You have one hour before the next release. What do you change?',
    options: [
      { key: 'c1', text: 'Replace the styled divs with real headings (h1, h2) and wrap the news in <main>', expert: true, consequence: 'The page looks the same after a small CSS tweak. The customer can now jump from headline to headline, and the page starts to appear in search results for its headlines.' },
      { key: 'c2', text: 'Make the titles even bigger and bolder so they stand out more', expert: false, consequence: 'Nothing changes for the customer. Size is visual only; her screen reader still finds no headings.' },
      { key: 'c3', text: 'Add a note at the top saying "For best results use a mouse"', expert: false, consequence: 'The customer still cannot read the news, and now the page tells her it was not built for her.' },
    ],
    debrief: 'Tags carry meaning that software relies on. A div says nothing about its content; an h2 says "this is a section title". Using the right tag is usually the whole fix.',
  },
  quiz: {
    passPct: 80,
    variants: [
      [
        q('What does <!DOCTYPE html> do?', ['Tells the browser this is a modern HTML page', 'It is the first line of every page and switches the browser to standard behaviour.'], [['Creates the visible title of the page', 'Visible titles are headings; the tab title is the title element.'], ['Links the page to its stylesheet', 'Stylesheets are attached with a link element in the head.']], { review: 'Lesson 1: the page skeleton' }),
        q('Which element holds the text shown on the browser tab?', ['<title>, inside <head>', 'The title element names the page for the tab, bookmarks and search results.'], [['<h1>, inside <body>', 'The h1 is the main heading in the page, not the tab text.'], ['<header>', 'Header marks the top area of the page content.']], { review: 'Lesson 1: head and body' }),
        q('Which tag fits a list of features in no particular order?', ['<ul>', 'Unordered list: the order carries no meaning.'], [['<ol>', 'Ordered lists are for steps or rankings.'], ['<li> on its own', 'List items must sit inside a ul or ol.']], { review: 'Lesson 2: lists' }),
        q('An image fails to load. What does the visitor see in its place?', ['The alt text', 'Browsers show the alt description when the file is missing.'], [['The file name', 'Only if no alt text was written, and that helps nobody.'], ['Nothing at all, always', 'The alt text is shown, which is one reason to write a useful one.']], { review: 'Lesson 3: images' }),
        q('Why use <main> and <nav> instead of plain <div> elements?', ['They tell software what each area is for', 'Screen readers and search engines use that meaning; divs carry none.'], [['They make the page load faster', 'They have no effect on speed.'], ['They add default colours and spacing', 'They look like nothing on their own. Their value is meaning.']], { review: 'Lesson 3: semantic tags' }),
      ],
      [
        q('Which pair is nested correctly?', ['<li><a href="/a">A</a></li>', 'The link opens and closes inside the list item.'], [['<li><a href="/a">A</li></a>', 'The tags overlap: the item closes before the link inside it.'], ['<a><li href="/a">A</li></a>', 'href belongs on the a element, and the link should be inside the list item.']], { review: 'Lesson 1: nesting' }),
        q('How many <h1> elements should a normal page have?', ['One', 'One main heading states the subject of the page.'], [['One per section', 'Sections use h2.'], ['None; h1 is outdated', 'h1 is current and important.']], { review: 'Lesson 2: headings' }),
        q('You press Enter twice in your HTML file between two sentences. What does the browser show?', ['The sentences run together in one paragraph', 'Browsers ignore extra line breaks; separate paragraphs need separate p elements.'], [['Two paragraphs with a gap', 'Only separate p elements create paragraphs.'], ['An error message', 'HTML is forgiving; it just ignores the extra space.']], { review: 'Lesson 2: paragraphs' }),
        q('What is "href" in <a href="/contact">Contact</a>?', ['An attribute that holds the address', 'Attributes add information inside the opening tag.'], [['A tag', 'The tag is a. href is an attribute of it.'], ['The text people click', 'The clickable text is "Contact", between the tags.']], { review: 'Lesson 3: links' }),
        q('Which alt text is best for a photo of a nurse checking a monitor?', ['alt="Nurse checking a patient monitor"', 'It says what the image shows, briefly.'], [['alt="image"', 'That tells the listener nothing.'], ['alt="IMG_2041.jpg"', 'A file name is not a description.']], { review: 'Lesson 3: alt text' }),
      ],
    ],
  },
  precheck: [
    q('Which is a complete, correct HTML element?', ['<p>Hello</p>', 'Opening tag, content, closing tag.'], [['<p>Hello<p>', 'The second tag is missing its slash.'], ['p(Hello)', 'HTML uses angle brackets.']]),
    q('Which attribute gives a link its destination?', ['href', 'Short for hypertext reference.'], [['src', 'Used by images and scripts.'], ['alt', 'Describes an image.']]),
    q('Which element should wrap the primary content of a page?', ['<main>', 'It marks the main content so assistive software can jump to it.'], [['<head>', 'The head is not shown in the page.'], ['<title>', 'That is the tab title.']]),
  ],
  cheatSheet: ['Skeleton: <!DOCTYPE html>, then <html> with <head> (title) and <body> (what people see).', 'Close tags in the opposite order you opened them.', 'One <h1> per page, then <h2> for sections, <h3> inside sections.', '<ul> when order does not matter, <ol> when it does; items go in <li>.', 'Link: <a href="address">clear text</a>. Image: <img src="file" alt="what it shows">.', 'Use <header>, <nav>, <main>, <footer> so software knows what each area is.'],
}

/* ── The HTML module, taught by doing ──
   Each lesson is a set of steps the learner clicks through, with a "what do you
   think?" question on some of them; the hook asks for a first guess before any
   teaching; and practice is hands-on (order, fill the gap, spot the line, a
   live playground). The transcripts above stay as the text version. */

const step = (key, caption, o = {}) => ({ key, caption, kind: o.kind ?? (o.code ? 'code' : 'text'), code: o.code ?? '', codeB: o.codeB ?? '', labelA: o.labelA ?? '', labelB: o.labelB ?? '', highlight: o.highlight ?? [], preview: !!o.preview, predict: o.predict ? { ...o.predict, key: 'predict' } : null })

html.hook.guess = {
  ...q('Before we start, take a guess. A web page is a plain text file. How does the browser know that one line is the heading?', ['That line is wrapped in a tag that says "this is a heading"', 'Exactly. HTML marks each piece of content with a tag that says what it is. That is the whole idea of this module.'], [
    ['It is the first line of the file', 'Position means nothing to a browser. Without tags it would run every line together.'],
    ['It is written in capital letters', 'Capitals are just letters to a browser. Something has to say what the line is.'],
  ]),
  key: 'guess',
}

const SKELETON = `<!DOCTYPE html>
<html>
  <head>
    <title>Spring Team Day</title>
  </head>
  <body>
    <h1>Spring Team Day</h1>
    <p>Join us on 14 May.</p>
  </body>
</html>`

html.concept.videos[0].steps = [
  step('a', 'This is a web page with no HTML in it: two lines of plain text in a file.', {
    code: 'Spring Team Day\nJoin us on 14 May.',
    predict: q('What will the browser show?', ['Both lines run together on one line', 'Right. Plain text gives the browser no clues, so it treats everything as one run of text.'], [
      ['A big title with a paragraph under it', 'Nothing in the file says which line is a title. The browser cannot guess.'],
      ['An error message', 'Browsers are forgiving: they show whatever they are given. They just cannot tell what each line is.'],
    ]),
  }),
  step('b', 'Here is what the browser makes of it. No clues, so no structure: one run of text.', { code: 'Spring Team Day\nJoin us on 14 May.', preview: true }),
  step('c', 'Now wrap each piece in a tag that says what it is: <h1> for the main heading, <p> for a paragraph. Same words, and the browser now knows what they are.', { code: '<h1>Spring Team Day</h1>\n<p>Join us on 14 May.</p>', highlight: [1, 2], preview: true }),
  step('d', 'Look closely at one of them. An opening tag, the content, and a closing tag. Together they are called an element.', {
    code: '<p>Join us on 14 May.</p>',
    predict: q('Which part is the closing tag?', ['</p>', 'Yes. The closing tag is the same word with a slash in front of it.'], [
      ['<p>', 'That is the opening tag. The closing tag has a slash.'],
      ['Join us on 14 May.', 'That is the content, the part between the two tags.'],
    ]),
  }),
  step('e', 'Every page sits inside the same skeleton. The head holds facts about the page, like the title on the browser tab. The body holds everything a visitor sees.', { code: SKELETON, highlight: [3, 4, 5, 6, 9], preview: true }),
  step('f', 'Elements can sit inside other elements, like boxes inside boxes. One rule: close them in the opposite order you opened them.', { kind: 'compare', code: '<p>Read <strong>this</strong> first</p>', codeB: '<p>Read <strong>this</p></strong> first', labelA: 'Correct: boxes inside boxes', labelB: 'Wrong: the tags overlap' }),
]

html.concept.videos[1].steps = [
  step('a', 'Headings make an outline, like the contents page of a book. One <h1> for the title of the page, <h2> for its sections, <h3> for parts of a section.', { code: '<h1>Spring Team Day</h1>\n<h2>Schedule</h2>\n<h3>Morning</h3>\n<h3>Afternoon</h3>\n<h2>What to bring</h2>', highlight: [1], preview: true }),
  step('b', 'Here are two sentences. In the file there is an empty line between them.', {
    code: '<p>\n  Doors open at nine.\n\n  Lunch is at one.\n</p>',
    predict: q('What does the browser show?', ['One paragraph, with the two sentences run together', 'Right. Browsers ignore extra spaces and line breaks in the file. It is one <p>, so it is one paragraph.'], [
      ['Two paragraphs with a gap between them', 'The empty line is only in your file. Only a separate <p> makes a separate paragraph.'],
      ['Nothing, because the paragraph is broken', 'It is valid HTML. The browser simply ignores the extra line break.'],
    ]),
  }),
  step('c', 'To get two paragraphs, write two <p> elements. The layout of your file does not matter; the tags do.', { code: '<p>Doors open at nine.</p>\n<p>Lunch is at one.</p>', highlight: [1, 2], preview: true }),
  step('d', 'Lists come in two kinds. Ask one question: does the order matter?', { kind: 'compare', code: '<ul>\n  <li>ID badge</li>\n  <li>Laptop</li>\n  <li>Water bottle</li>\n</ul>', codeB: '<ol>\n  <li>Sign in at the desk</li>\n  <li>Collect your badge</li>\n  <li>Go to room 2</li>\n</ol>', labelA: '<ul>: order does not matter', labelB: '<ol>: order matters' }),
  step('e', 'This is how the two look. The browser adds the bullets and the numbers for you, because the tags told it what kind of list each one is.', { code: '<ul>\n  <li>ID badge</li>\n  <li>Laptop</li>\n</ul>\n<ol>\n  <li>Sign in at the desk</li>\n  <li>Collect your badge</li>\n</ol>', preview: true }),
]

html.concept.videos[2].steps = [
  step('a', 'A link is an <a> element. The address goes inside the opening tag, as an attribute called href. An attribute is extra information written as name="value".', { code: '<a href="https://example.com/signup">Sign up here</a>', highlight: [1], preview: true }),
  step('b', 'An image is an <img> element. It has no closing tag, because it has no content of its own. It takes two attributes: src and alt.', {
    code: '<img src="team.jpg" alt="Colleagues talking at last year\'s team day">',
    predict: q('The file team.jpg is missing from the server. What does a visitor see?', ['The words from the alt attribute', 'Yes. The alt text stands in for the picture: it is shown when the image cannot load, and read aloud by screen readers.'], [
      ['Nothing at all', 'The browser shows the alt text in the picture\'s place, which is one reason to write a useful one.'],
      ['The file name, team.jpg', 'Only if no alt text was written. Here there is one, so that is what appears.'],
    ]),
  }),
  step('c', 'Here it is with the file missing. The alt text is doing its job. Write what a person would need to know, not "image" or the file name.', { code: '<img src="team.jpg" alt="Colleagues talking at last year\'s team day">', highlight: [1], preview: true }),
  step('d', 'Some tags describe the role of a whole area. They look like nothing on their own, but screen readers and search engines rely on them.', { kind: 'compare', code: '<div class="top">…</div>\n<div class="links">…</div>\n<div class="content">…</div>\n<div class="bottom">…</div>', codeB: '<header>…</header>\n<nav>…</nav>\n<main>…</main>\n<footer>…</footer>', labelA: 'Says nothing about the parts', labelB: 'Says what each part is' }),
]

const hands = (kind, prompt, fields, hints, explain) => ({ key: `i${++n}`, kind, prompt, options: [], hints, review: '', explain, ...fields })

html.practice = [
  hands('order', 'These five lines make a complete page, but they are shuffled. Put them back in order.', { lines: ['<!DOCTYPE html>', '<html>', '<head><title>Team Day</title></head>', '<body><h1>Team Day</h1></body>', '</html>'] }, ['Which line tells the browser what kind of document this is? It comes first.', 'The head comes before the body, and both sit inside <html>.'], 'The doctype comes first. Then <html> wraps everything: the head (facts about the page) before the body (what visitors see), and </html> closes it.'),
  hands('gap', 'Fill in the three attribute names.', { gapText: '<a [[href]]="https://example.com/signup">Sign up</a>\n<img [[src]]="team.jpg" [[alt]]="Colleagues at team day">', bank: ['link', 'title', 'name'] }, ['A link needs to know where it goes. Which attribute holds an address?', 'An image needs two things: where the file is, and a description of it.'], 'href holds a link\'s address. On an image, src is the address of the file and alt is the description shown or read aloud in its place.'),
  hands('spot', 'One line of this page has tags that overlap. Tap it.', { lines: ['<h1>Spring Team Day</h1>', '<p>Join us on <strong>14 May</p></strong>', '<ul>', '  <li>Your ID badge</li>', '</ul>'], target: 1 }, ['Look for an element that was opened inside another one.', 'Whatever opens last must close first.'], 'In line 2, <strong> opens inside <p>, so it has to close before </p> does: <p>Join us on <strong>14 May</strong></p>.'),
  hands(
    'code',
    'This page is plain text with one heading. Turn it into a proper page: make the sentence a paragraph, add a second-level heading "What to bring", list the three things as bullets, and add a sign-up link.',
    {
      starter: '<h1>Spring Team Day</h1>\n\nJoin us on 14 May for a day of talks and food.\n\nWhat to bring: ID badge, laptop, water bottle\n\nSign up here\n',
      checks: [
        { label: 'The sentence "Join us…" is a paragraph', selector: 'p', contains: 'Join us' },
        { label: 'There is a second-level heading "What to bring"', selector: 'h2', contains: 'What to bring' },
        { label: 'The three things are items in a bulleted list', selector: 'ul li:nth-child(3)', contains: '' },
        { label: 'There is a link that has an address', selector: 'a[href]', contains: '' },
      ],
      solution: '<h1>Spring Team Day</h1>\n\n<p>Join us on 14 May for a day of talks and food.</p>\n\n<h2>What to bring</h2>\n<ul>\n  <li>ID badge</li>\n  <li>Laptop</li>\n  <li>Water bottle</li>\n</ul>\n\n<p><a href="https://example.com/signup">Sign up here</a></p>\n',
    },
    ['Work down the list under the page: each line turns green when your page has that part.', 'A bulleted list is a <ul> with one <li> for each thing.', 'A link is <a href="address">text</a>.'],
    'Each piece of content got the tag that says what it is: <p> for the sentence, <h2> for the section title, <ul> and <li> for the things to bring, and <a href> for the link.',
  ),
]

/* ───────── Module 2: CSS ───────── */

const css = {
  title: 'CSS: style and lay out a page',
  summary: 'Give a plain HTML page colour, spacing and layout: write CSS rules, target the right elements, and line things up with the box model and flexbox.',
  objectives: ['Write CSS rules that change colour, type and spacing', 'Target elements with tag, class and id selectors', 'Explain the box model and use flexbox to place items side by side'],
  labels: { topic: 'Web development', level: 'beginner', minutes: 50, teaches: ['CSS selectors', 'Box model', 'Flexbox layout'], requires: ['HTML structure'], prerequisites: [], jobs: [] },
  hook: {
    scenario: 'Your event page works, but it looks like a document from 1995: black text, blue links, everything stuck to the left edge. Your team lead replies: "Great, the content is right. Can it look like the rest of our site by tomorrow? Brand green, some breathing room, and the three info cards next to each other."\n\nYou do not need to touch the content again. Looks live in a different language, CSS, that sits beside the HTML.',
    question: 'How do you tell the browser "make every card green with space around it" without repeating yourself on every card?',
    objective: 'By the end you will have restyled the page with a handful of rules.',
  },
  concept: {
    videos: [
      lesson(
        'l1',
        'Rules, selectors and classes',
        'Write a CSS rule and aim it at the right elements',
        ['rule', 'property and value', 'class selector'],
        'CSS is made of rules. A rule has a selector, which says what to style, and a block of declarations, which say how. For example: p { color: darkgreen; font-size: 18px; }. Here p is the selector. color and font-size are properties, and each has a value. Every declaration ends with a semicolon.\n\nA tag selector like p styles every paragraph. Often you want only some elements. Give them a class in the HTML, <div class="card">, and select it in CSS with a dot: .card { ... }. A class can be reused on as many elements as you like, and one element can have several classes.\n\nAn id, written with a hash as #signup, targets one single element. Use classes for styling; they are more flexible.\n\nCSS usually lives in its own file, attached in the head: <link rel="stylesheet" href="styles.css">. One file can then style every page of a site.',
        q('Which selector styles every element that has class="card"?', ['.card', 'A dot selects by class.'], [['#card', 'A hash selects one element by id.'], ['card', 'Without a dot this looks for a <card> tag, which does not exist.']]),
      ),
      lesson(
        'l2',
        'The box model',
        'Control the space inside and around an element',
        ['content', 'padding', 'border', 'margin'],
        'The browser treats every element as a rectangular box. From the inside out, the box has four parts. The content is the text or image itself. Padding is space between the content and the edge of the box; the background colour fills it. The border is a line around the padding. Margin is space outside the border, which pushes other elements away.\n\nSo if a card feels cramped, add padding. If two cards are too close to each other, add margin.\n\nOne setting saves a lot of confusion: box-sizing: border-box. With it, the width you set includes the padding and border, so a box that is 300px wide stays 300px wide when you add padding. Most sites apply it to everything.',
        q('Text is touching the inside edge of its coloured card. What do you add?', ['Padding', 'Padding is the space between the content and the edge of its own box.'], [['Margin', 'Margin adds space outside the box, between it and its neighbours.'], ['A bigger font size', 'That makes the text larger, not further from the edge.']]),
      ),
      lesson(
        'l3',
        'Layout with flexbox',
        'Place items in a row and space them out',
        ['display: flex', 'gap', 'justify-content', 'wrapping'],
        'By default, boxes like div and p stack on top of each other. To put items side by side, use flexbox. You set it on the parent: .cards { display: flex; }. The children line up in a row.\n\nThree more properties do most of the work. gap: 16px puts equal space between the items. justify-content controls where they sit along the row: at the start, in the centre, or spread out with space-between. flex-wrap: wrap lets items move to a new line when the screen is too narrow, which is what makes a layout work on a phone.\n\nTo make the children share the width equally, give each one flex: 1.\n\nNotice the pattern: layout is set on the container, not on each item.',
        q('Three cards should sit in a row. Where do you write display: flex?', ['On the element that contains the three cards', 'Flexbox is switched on at the parent, and its children become the row.'], [['On each of the three cards', 'That would turn each card into a container for its own contents.'], ['On the body element only', 'That would lay out the direct children of body, not the cards inside their wrapper.']]),
      ),
    ],
  },
  worked: {
    problem: 'Restyle the event page: brand colours, readable text, padded cards, and the three info cards in a row that wraps on a phone.',
    steps: steps(
      ['Attach a stylesheet and set the basics', 'Add <link rel="stylesheet" href="styles.css"> in the head. In styles.css write: * { box-sizing: border-box; } and body { font-family: system-ui, sans-serif; line-height: 1.5; margin: 0; padding: 24px; color: #1c2b2a; }. Setting these once on body means every element inherits them.'],
      ['Colour the heading and the link', 'h1 { color: #0f5c4d; } and a { color: #0f5c4d; font-weight: 600; }. Tag selectors are fine here because we want every h1 and every link to match.'],
      ['Turn the info blocks into cards', 'Each block has class="card" in the HTML. Write .card { background: #e8f4f1; padding: 20px; border-radius: 12px; }. Padding gives the text room inside; the class means all three cards get it from one rule.'],
      ['Line the cards up', 'The cards sit in <div class="cards">. Write .cards { display: flex; gap: 16px; flex-wrap: wrap; } and .card { flex: 1; min-width: 220px; }. On a wide screen they share a row; on a phone each drops to its own line. We used gap rather than margins so the spacing stays even when they wrap.'],
    ),
    takeaway: 'Style by class, space with padding and gap, and set layout on the container.',
    yourTurn: 'Add a .button class for the sign-up link: a green background, white text, 12px by 20px of padding and rounded corners.',
  },
  practice: [
    q('Which rule is written correctly?', ['.note { color: navy; padding: 8px; }', 'Selector, braces, and declarations that each end with a semicolon.'], [['.note ( color = navy, padding = 8px )', 'CSS uses braces and colons, not parentheses and equals signs.'], ['.note { color: navy padding: 8px }', 'Each declaration must end with a semicolon, or the browser reads them as one broken value.']], { hints: ['Look at the punctuation between a property and its value.', 'And at what separates one declaration from the next.'] }),
    q('Two cards are touching each other. Which change separates them without changing their insides?', ['Add gap on their flex container (or margin on the cards)', 'Space between boxes is margin or, in a flex row, gap.'], [['Add padding to each card', 'Padding grows the inside of each card; they would still touch.'], ['Add a border to each card', 'A border draws a line at the edge; the cards still touch.']], { hints: ['Is the space you want inside the boxes or between them?', 'Padding is inside. What is outside?'] }),
    q('A box has width: 300px and padding: 20px, with box-sizing: border-box. How wide is it on screen?', ['300px', 'With border-box the padding is included in the width you set.'], [['340px', 'That is the result without border-box, when padding is added on top.'], ['260px', 'The box stays 300px; it is the content area inside that becomes 260px.']], { hints: ['What does border-box include in the width?', 'The width you set is the full visible width.'] }),
  ],
  scenario: {
    enabled: false,
    title: 'Forty pages, one new brand colour',
    context: 'Marketing changes the brand green. Your site has forty pages. An earlier developer wrote the colour directly on elements, like <h2 style="color: #0f5c4d">, in hundreds of places. The new colour must be live by Friday.',
    decision: 'How do you make the change?',
    options: [
      { key: 'c1', text: 'Move the colour into the shared stylesheet as one rule (or one variable) and remove the inline styles', expert: true, consequence: 'It takes a day of careful find-and-replace, but the change itself is then one line. The next rebrand takes a minute.' },
      { key: 'c2', text: 'Search and replace the old colour code with the new one in every file', expert: false, consequence: 'It works this time, apart from three places where the colour was written differently. Next rebrand, you do it all again.' },
      { key: 'c3', text: 'Add a new stylesheet with !important on everything to force the new colour', expert: false, consequence: 'The colour changes, but now nothing can override those rules, and every later style fix turns into a fight.' },
    ],
    debrief: 'The point of CSS is to say a thing once. Styles written on individual elements cannot be changed in one place, which is exactly what a shared stylesheet is for.',
  },
  quiz: {
    passPct: 80,
    variants: [
      [
        q('In h2 { color: teal; }, what is "color"?', ['A property', 'The property names what is being set; teal is its value.'], [['A selector', 'The selector is h2.'], ['A class', 'Classes are written with a dot and defined in the HTML.']], { review: 'Lesson 1: rules' }),
        q('How do you attach styles.css to a page?', ['<link rel="stylesheet" href="styles.css"> in the head', 'The link element in the head loads the stylesheet.'], [['<a href="styles.css"> in the body', 'That makes a clickable link to the file.'], ['<img src="styles.css">', 'img is for pictures.']], { review: 'Lesson 1: stylesheets' }),
        q('Which part of the box model does the background colour fill, as well as the content?', ['Padding', 'The background covers the content and the padding around it.'], [['Margin', 'Margin is outside the box and always transparent.'], ['Neither; only the content', 'Padding is filled too.']], { review: 'Lesson 2: the box model' }),
        q('Which property puts equal space between items in a flex row?', ['gap', 'gap sets the space between flex items.'], [['padding on the container', 'That adds space around the whole group, inside the container.'], ['line-height', 'That sets the height of lines of text.']], { review: 'Lesson 3: flexbox' }),
        q('What does flex-wrap: wrap do?', ['Lets items move to the next line when they run out of room', 'This is what keeps a row usable on a narrow screen.'], [['Wraps text around an image', 'That is a different feature (float).'], ['Puts a border around each item', 'Borders are set with border.']], { review: 'Lesson 3: wrapping' }),
      ],
      [
        q('Which is better for styling ten similar cards?', ['One class used on all ten', 'A class can be reused, so one rule styles them all.'], [['Ten different ids', 'Ids are for single elements; you would need ten rules.'], ['A style attribute on each card', 'It repeats the same styles ten times and is hard to change later.']], { review: 'Lesson 1: classes' }),
        q('What does margin do?', ['Adds space outside an element, between it and its neighbours', 'Margin pushes other boxes away.'], [['Adds space between the content and its border', 'That is padding.'], ['Sets the thickness of the border', 'That is border-width.']], { review: 'Lesson 2: margin' }),
        q('Why set box-sizing: border-box?', ['So the width you set includes padding and border', 'Boxes then stay the width you asked for.'], [['So boxes get a visible border', 'It changes how width is counted, not what is drawn.'], ['So boxes sit side by side', 'That is layout, done with flexbox.']], { review: 'Lesson 2: box-sizing' }),
        q('By default, how do two <div> elements sit?', ['One above the other', 'Block elements stack vertically until you change the layout.'], [['Side by side', 'Only with a layout such as flexbox.'], ['On top of each other, overlapping', 'They stack without overlapping.']], { review: 'Lesson 3: default layout' }),
        q('Which declaration centres flex items along the row?', ['justify-content: center', 'justify-content places items along the main direction.'], [['text-align: middle', 'Not a valid value, and text-align is for text inside a box.'], ['gap: center', 'gap takes a size, not a position.']], { review: 'Lesson 3: justify-content' }),
      ],
    ],
  },
  precheck: [
    q('Which CSS selects elements with class="alert"?', ['.alert', 'The dot means class.'], [['#alert', 'The hash means id.'], ['<alert>', 'Angle brackets are HTML, not CSS.']]),
    q('Which is inside the border of a box?', ['Padding', 'Padding sits between content and border.'], [['Margin', 'Margin is outside the border.'], ['Gap', 'Gap is the space between flex or grid items.']]),
    q('What turns a container\'s children into a row?', ['display: flex on the container', 'Flexbox is set on the parent.'], [['float: row on each child', 'Not a valid value.'], ['position: row', 'Not a valid value.']]),
  ],
  cheatSheet: ['A rule: selector { property: value; }. End every declaration with a semicolon.', 'Tag selector: p. Class: .card (reusable). Id: #signup (one element).', 'Box model, inside out: content, padding, border, margin.', 'Cramped inside? Padding. Too close to neighbours? Margin or gap.', '* { box-sizing: border-box; } makes widths behave.', 'Row layout: display: flex on the parent, plus gap and flex-wrap: wrap.'],
}

/* ───────── Module 3: JavaScript ───────── */

const js = {
  title: 'JavaScript: make a page respond',
  summary: 'Make a page react to people: store values, write functions, respond to clicks and change what is on the page.',
  objectives: ['Store and change values with variables', 'Write a function and run it when someone clicks', 'Change text and styles on the page from JavaScript'],
  labels: { topic: 'Web development', level: 'beginner', minutes: 55, teaches: ['JavaScript basics', 'DOM events', 'Functions'], requires: ['HTML structure', 'CSS selectors'], prerequisites: [], jobs: [] },
  hook: {
    scenario: 'The event page looks good. Then the organiser asks: "Can the Sign up button show how many places are left, and say Full when they are gone?" HTML can show a number and CSS can colour it, but neither can count.\n\nAnything that changes after the page has loaded, because of something a person does, is the job of the third language of the web: JavaScript.',
    question: 'What would the page need to remember, and what would it need to do, each time someone presses the button?',
    objective: 'By the end you will have built that counter.',
  },
  concept: {
    videos: [
      lesson(
        'l1',
        'Values and variables',
        'Store a value and change it',
        ['let and const', 'numbers and strings', 'console.log'],
        'A program needs to remember things. A variable is a named place to keep a value. You create one with let: let places = 20;. Later you can change it: places = places - 1;. If the value should never change, use const instead: const eventName = "Team Day";. Trying to change a const is an error, which protects you from mistakes.\n\nValues have types. 20 is a number. "Team Day", in quotes, is a string, which means text. true and false are booleans, used for yes-or-no facts.\n\nYou can join strings and values with a plus sign, or more readably with a template string in backticks: `${places} places left`.\n\nTo see what your code is doing, print values with console.log(places). The output appears in the browser\'s developer tools, under Console.',
        q('The number of places left will go down during the day. How should you declare it?', ['let places = 20;', 'let allows the value to change later.'], [['const places = 20;', 'A const cannot be reassigned, so the first sign-up would cause an error.'], ['places == 20;', 'Double equals compares two values; it does not create a variable.']]),
      ),
      lesson(
        'l2',
        'Functions and decisions',
        'Group steps into a function and choose between paths',
        ['function', 'parameters and return', 'if and else'],
        'A function is a named set of steps you can run whenever you need it. You define it once: function takePlace() { places = places - 1; }. Nothing happens yet. It runs when you call it by name with parentheses: takePlace();.\n\nFunctions can take inputs, called parameters, and give back a result with return: function label(n) { return `${n} places left`; }.\n\nPrograms also need to decide. An if statement runs code only when a condition is true: if (places > 0) { takePlace(); } else { showFull(); }. Conditions use comparisons such as >, <, and ===, which means "exactly equal". Use three equals signs, not one: a single = assigns a value instead of comparing.',
        q('What is wrong with: if (places = 0) { showFull(); }', ['A single = assigns 0 to places instead of comparing', 'Use === to compare. As written, it sets places to 0 every time.'], [['if cannot be used with numbers', 'Comparing numbers is exactly what if is used for.'], ['showFull needs a return value', 'A function does not have to return anything.']]),
      ),
      lesson(
        'l3',
        'The page as objects: finding, listening, changing',
        'React to a click and update the page',
        ['querySelector', 'addEventListener', 'textContent'],
        'When the browser loads your HTML it builds a live model of the page, called the DOM. JavaScript can find any element in it, listen for things that happen to it, and change it.\n\nFind an element with document.querySelector, using the same selectors as CSS: const button = document.querySelector("#signup");.\n\nListen for an event with addEventListener: button.addEventListener("click", takePlace);. Note that you pass the function\'s name without parentheses. You are handing the function over to be run later, on each click, not running it now.\n\nChange the page by setting properties. element.textContent = "3 places left" replaces the text. element.classList.add("full") adds a CSS class, so the look changes through your stylesheet. button.disabled = true switches a button off.\n\nPut your <script src="app.js"></script> just before </body>, so the elements exist before the script looks for them.',
        q('Which line runs takePlace each time the button is clicked?', ['button.addEventListener("click", takePlace);', 'The function is passed by name so the browser can call it on every click.'], [['button.addEventListener("click", takePlace());', 'The parentheses run takePlace once, immediately, and pass its result instead of the function.'], ['button.click = takePlace();', 'This also runs it at once, and click is not how listeners are attached.']]),
      ),
    ],
  },
  worked: {
    problem: 'Build the counter from the hook: a button that takes one place per click, shows how many are left, and switches off at zero.',
    steps: steps(
      ['Set up the HTML hooks', 'In the page: <p id="left">20 places left</p> and <button id="signup">Sign up</button>, with <script src="app.js"></script> before </body>. The ids give JavaScript a way to find these two elements.'],
      ['Store the state and find the elements', 'In app.js: let places = 20; const left = document.querySelector("#left"); const button = document.querySelector("#signup");. places uses let because it changes; the two elements use const because we always mean the same ones.'],
      ['Write what a click does', 'function takePlace() { places = places - 1; left.textContent = `${places} places left`; if (places === 0) { left.textContent = "Full"; button.disabled = true; } }. First change the data, then update the page from the data. Keeping that order means the page can never show something the program does not believe.'],
      ['Connect the click', 'button.addEventListener("click", takePlace);. No parentheses after takePlace: we are giving the browser the function to call later. Open the page, click, and watch the number fall. If nothing happens, open the Console: a red message will name the line.'],
    ),
    takeaway: 'Keep the truth in a variable, change it in a function, then update the page from it.',
    yourTurn: 'Add a "Cancel" button that gives one place back, and never lets the count go above 20.',
  },
  practice: [
    q('What does this print?  let a = 5; a = a + 2; console.log(a);', ['7', 'a starts at 5, then is reassigned to 5 + 2.'], [['5', 'The second line changes a.'], ['"a + 2"', 'That would be a string; here the sum is calculated.']], { hints: ['Read the lines in order.', 'What is stored in a after the second line?'] }),
    q('You want the heading to read "Welcome, Sam". Which line does it?', ['document.querySelector("h1").textContent = "Welcome, Sam";', 'Find the element, then set its text.'], [['document.querySelector("h1") = "Welcome, Sam";', 'This tries to replace the element itself with a string, which is an error.'], ['h1.textContent("Welcome, Sam");', 'textContent is a property you assign to, not a function, and h1 was never found.']], { hints: ['Two steps: find the element, then change one of its properties.', 'Which property holds the text?'] }),
    q('A button should show an alert when clicked, but the alert appears as soon as the page loads. Which line caused it?', ['button.addEventListener("click", showAlert());', 'The parentheses call the function immediately instead of handing it over.'], [['button.addEventListener("click", showAlert);', 'This is the correct form.'], ['function showAlert() { alert("Hi"); }', 'Defining a function does not run it.']], { hints: ['Look for something that runs now rather than later.', 'What do parentheses after a function name do?'] }),
  ],
  scenario: {
    enabled: false,
    title: 'The button that does nothing',
    context: 'You ship the counter. A colleague reports that on the live site the button does nothing. In the Console there is one red line: "Cannot read properties of null (reading \'addEventListener\')". On your machine it works.',
    decision: 'What do you check first?',
    options: [
      { key: 'c1', text: 'Whether the script runs before the button exists, or the id in the HTML differs from the one in the code', expert: true, consequence: 'You find the script tag was moved into the head on the live page, so it ran before the button was created and querySelector found nothing. Moving it back to the end of the body fixes it.' },
      { key: 'c2', text: 'Rewrite takePlace in case the logic is wrong', expert: false, consequence: 'You spend an hour on a function that was never called. The error is about finding the button, not about what happens after a click.' },
      { key: 'c3', text: 'Ask users to refresh the page a few times', expert: false, consequence: 'The same error appears every time, because the cause is the order of the code, not a bad load.' },
    ],
    debrief: 'Read the error message literally. "null" means querySelector found no element, so the question is why: wrong selector, or the script ran too early.',
  },
  quiz: {
    passPct: 80,
    variants: [
      [
        q('Which keyword declares a value that must not be reassigned?', ['const', 'A const keeps the same value for its whole life.'], [['let', 'let allows reassignment.'], ['var', 'An older keyword that also allows reassignment.']], { review: 'Lesson 1: let and const' }),
        q('What type of value is "42" (with quotes)?', ['A string', 'Anything in quotes is text.'], [['A number', 'Without quotes it would be.'], ['A boolean', 'Booleans are true or false.']], { review: 'Lesson 1: types' }),
        q('When does the code inside a function run?', ['When the function is called', 'Defining it only stores the steps.'], [['As soon as it is defined', 'Definition does not run it.'], ['Once per second', 'Only if you set up a timer to call it.']], { review: 'Lesson 2: functions' }),
        q('Which comparison checks that two values are exactly equal?', ['===', 'Three equals signs compare value and type.'], [['=', 'One equals sign assigns.'], ['=>', 'That is the arrow used in arrow functions.']], { review: 'Lesson 2: comparisons' }),
        q('What does document.querySelector(".card") return?', ['The first element on the page with class "card"', 'It takes a CSS selector and returns the first match, or null.'], [['Every element with class "card"', 'That is querySelectorAll.'], ['The CSS rule for .card', 'It returns an element, not a rule.']], { review: 'Lesson 3: querySelector' }),
      ],
      [
        q('What does console.log do?', ['Prints a value in the browser\'s developer console', 'It is the simplest way to see what your code is doing.'], [['Shows a message on the page', 'Nothing appears in the page itself.'], ['Saves the value to a file', 'It only prints.']], { review: 'Lesson 1: console.log' }),
        q('What does `${n} left` produce when n is 3?', ['"3 left"', 'A template string inserts the value of n.'], [['"${n} left"', 'Only with ordinary quotes; backticks fill in the value.'], ['An error', 'It is valid.']], { review: 'Lesson 1: template strings' }),
        q('In if (places > 0) { a(); } else { b(); }, when does b run?', ['When places is 0 or less', 'else covers every case where the condition is false.'], [['When places is more than 0', 'Then a runs.'], ['Always, after a', 'Only one branch runs.']], { review: 'Lesson 2: if and else' }),
        q('Which line switches a button off?', ['button.disabled = true;', 'Setting the disabled property stops clicks and greys it out.'], [['button.off();', 'There is no such method.'], ['button.textContent = "disabled";', 'That only changes the label.']], { review: 'Lesson 3: changing the page' }),
        q('Why place the script tag just before </body>?', ['So the elements exist before the script looks for them', 'A script that runs too early finds nothing and gets null.'], [['Because scripts in the head are not allowed', 'They are allowed, but they run before the body is built unless told otherwise.'], ['So the page looks better', 'Position does not change appearance.']], { review: 'Lesson 3: script placement' }),
      ],
    ],
  },
  precheck: [
    q('Which line creates a variable that can change later?', ['let count = 0;', 'let allows reassignment.'], [['const count = 0;', 'const cannot be reassigned.'], ['count === 0;', 'That compares; it creates nothing.']]),
    q('How do you run a function named save?', ['save();', 'Name plus parentheses calls it.'], [['save;', 'That only refers to the function.'], ['function save;', 'Not valid.']]),
    q('Which method makes code run when a button is clicked?', ['addEventListener', 'It attaches a function to an event.'], [['querySelector', 'That finds an element.'], ['console.log', 'That prints a value.']]),
  ],
  cheatSheet: ['let for values that change, const for values that do not.', 'Numbers: 20. Strings: "text". Booleans: true / false. Template string: `${x} left`.', 'Define: function name() { ... }. Run: name();', 'Compare with ===. A single = assigns.', 'Find: document.querySelector("#id"). Listen: el.addEventListener("click", fn). Change: el.textContent = "..."', 'Pass the function name without (), and load the script before </body>.', 'Red line in the Console? Read it literally: it names the problem and the line.'],
}

/* ───────── The goal project ───────── */

const capstone = (ids) => ({
  title: 'Build and publish your own event page',
  summary: 'Plan, build and style a real one-page site for an event at your workplace, with a working sign-up counter.',
  brief: 'Pick a real or realistic event at your workplace: a training day, a product launch, an open evening. Build a one-page website for it from an empty folder.\n\nThe page must tell a visitor what the event is, when and where it happens, and what to bring, and it must let them sign up. It should look like it belongs to your organisation and work on a phone.\n\nYou will hand in your work in three stages, one after each module, and then the finished page.',
  topic: 'Web development',
  level: 'beginner',
  fields: ['it'],
  estimateHours: 6,
  milestones: [
    { key: 'structure', title: 'The page structure', detail: 'Hand in the HTML for your page: a title, a description, one image with alt text, a list, and a sign-up link. No styling yet.', moduleIds: [ids.html] },
    { key: 'style', title: 'The styled page', detail: 'Hand in the page with your stylesheet: brand colours, readable spacing, and at least three items laid out in a row that wraps on a phone.', moduleIds: [ids.css] },
    { key: 'behaviour', title: 'The working sign-up', detail: 'Hand in the page with a sign-up button that counts places down and switches off when the event is full.', moduleIds: [ids.js] },
  ],
  deliverables: [
    { key: 'd1', title: 'The finished page', detail: 'A link to the live page, or a ZIP of the folder (HTML, CSS, JavaScript, images).' },
    { key: 'd2', title: 'A short note', detail: 'Three or four sentences: who the page is for, and one thing you would improve with more time.' },
  ],
  rubric: [
    { key: 'r1', criterion: 'Structure', meets: 'One h1, sections with h2, lists and links marked up with the right tags, and every image has useful alt text.' },
    { key: 'r2', criterion: 'Style and layout', meets: 'Styles live in a stylesheet and use classes; the page is readable and the row of items wraps without breaking on a phone-width screen.' },
    { key: 'r3', criterion: 'Behaviour', meets: 'The sign-up button updates the number of places, stops at zero and shows that the event is full; no errors in the Console.' },
    { key: 'r4', criterion: 'Fit for purpose', meets: 'A visitor can find what, when, where and how to sign up within a few seconds.' },
  ],
  submission: 'Hand in a link to the live page (for example on GitHub Pages or Netlify), or upload a ZIP of your project folder.',
})

/* ───────── talking to the app ───────── */

const jar = {}
async function call(method, url, body, form) {
  const headers = { cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join('; ') }
  let payload
  if (form) payload = form
  else if (body !== undefined) {
    headers['content-type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  const r = await fetch(BASE + url, { method, headers, body: payload, redirect: 'manual' })
  for (const c of r.headers.getSetCookie?.() ?? []) {
    const [kv] = c.split(';')
    const i = kv.indexOf('=')
    if (kv.slice(i + 1)) jar[kv.slice(0, i)] = kv.slice(i + 1)
    else delete jar[kv.slice(0, i)]
  }
  const text = await r.text()
  let json = null
  try {
    json = JSON.parse(text)
  } catch {}
  return { status: r.status, json, text }
}
const must = (r, what) => {
  if (r.status >= 400) throw new Error(`${what} failed (${r.status}): ${r.json?.error ?? r.text.slice(0, 200)}`)
  return r.json
}

/** Sign in through the same form the login page posts (a Next.js server action is not callable from a script, so this uses the JSON twin). */
async function signIn() {
  let r = await call('POST', '/api/auth', { mode: 'signin', email: EMAIL, password: PASSWORD })
  if (r.status >= 400) r = await call('POST', '/api/auth', { mode: 'signup', name: 'Content Admin', email: EMAIL, password: PASSWORD, code: CODE })
  must(r, 'Admin sign-in')
  if (r.json.user.role !== 'admin') throw new Error(`${EMAIL} is not an admin account.`)
}

async function publishModule(doc) {
  const list = must(await call('GET', '/api/studio/modules'), 'List modules').modules
  const found = list.find((m) => m.title === doc.title)
  if (found?.live && !UPDATE) return console.log(`  already published: ${doc.title}`), found.id
  const id = found?.id ?? must(await call('POST', '/api/studio/modules', { title: doc.title }), 'Create module').id
  const cur = must(await call('GET', `/api/studio/modules/${id}`), 'Open module')
  const saved = must(await call('PUT', `/api/studio/modules/${id}`, { draft: doc, base: cur.module.updatedAt }), 'Save module')
  const errors = saved.issues.filter((i) => i.level === 'error')
  if (errors.length) throw new Error(`"${doc.title}" has problems:\n  ${errors.map((e) => e.text).join('\n  ')}`)
  // the same words as the live version: publishing them again would only restart the module for its learners
  if (saved.module.status === 'published') return console.log(`  no changes: ${doc.title}`), id
  const sent = must(await call('POST', `/api/studio/modules/${id}/action`, { type: 'submit', note: 'First content: web development basics.' }), 'Send for review')
  must(await call('POST', `/api/studio/modules/${id}/action`, { type: 'publish', base: sent.module.updatedAt }), 'Publish')
  console.log(`  published: ${doc.title}`)
  return id
}

async function publishCapstone(doc) {
  const list = must(await call('GET', '/api/studio/capstones'), 'List capstones').capstones
  const found = list.find((c) => c.title === doc.title)
  if (found?.version) return console.log(`  already published: ${doc.title}`)
  const id = found?.id ?? must(await call('POST', '/api/studio/capstones', { title: doc.title }), 'Create capstone').id
  const cur = must(await call('GET', `/api/studio/capstones/${id}`), 'Open capstone')
  const saved = must(await call('PUT', `/api/studio/capstones/${id}`, { draft: doc, base: cur.capstone.updatedAt }), 'Save capstone')
  const errors = saved.issues.filter((i) => i.level === 'error')
  if (errors.length) throw new Error(`"${doc.title}" has problems:\n  ${errors.map((e) => e.text).join('\n  ')}`)
  if (saved.capstone.status === 'published') return console.log(`  no changes: ${doc.title}`)
  must(await call('POST', `/api/studio/capstones/${id}/action`, { type: 'publish' }), 'Publish capstone')
  console.log(`  published: ${doc.title}`)
}

console.log(`Loading web development content into ${BASE} as ${EMAIL}`)
await signIn()
const ids = {}
ids.html = await publishModule(html)
css.labels.prerequisites = [ids.html]
ids.css = await publishModule(css)
js.labels.prerequisites = [ids.css]
ids.js = await publishModule(js)
await publishCapstone(capstone(ids))
console.log('Done.')
