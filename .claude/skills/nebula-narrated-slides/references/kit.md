# The kit

Contents: [Shared options](#shared-options) · [Words](#words) · [Cards and labels](#cards-and-labels) · [Marks](#marks) · [Structures](#structures) · [Windows](#windows) · [Numbers](#numbers) · [Depth](#depth) · [Pointer](#pointer) · [Your own scene](#your-own-scene) · [Motion values](#motion-values) · [Icons](#icons) · [Logos](#logos)

`assets/kit.deck.mjs` uses nearly all of these. Build it with `--silent` to see them.

## Shared options

| Option | Meaning |
|---|---|
| `x, y, w, h` | Place and size on the 1920 x 1080 stage |
| `at` | When it arrives. Required |
| `out` | When it leaves (blurs away in 0.4 s) |
| `dim` | When it steps back to a quarter of its strength, to make room for something in front |
| `how` | `'rise'` or `'pop'`, if you want other than the part's own |
| `tone` | `teal plum rust sand slate green`: icon, edge and title colour |
| `over: true` | It is meant to overlap something; `deck.check()` leaves it out |
| `style` | Extra CSS, as an object |

`out` and `dim` work on every part; on `flow`, `hub`, `versus`, `ladder`, `parts`, `bars`, `dial`, `wall` and `slab` they move the whole part.

Fields marked *html* accept markup such as `<b>`. All others are plain text.

## Words

```js
A.text('in 214 complaints', { x, y, size: 32, tone: 'rust', at })      // w makes it wrap
A.label('What the AI knows', { x, y, at })                             // heading over a group
A.statement(['Talented.', 'Invisible.'], { at, out, size: 140, y: 600 }) // a second headline in the middle
```

Before `statement`, dim or remove what is behind it, and give that `over: true`.

## Cards and labels

```js
A.card({ x, y, w, h, icon: 'mail', title: 'Inbox', text /* html */: '214 complaints', tone: 'teal', center: false, fill: false, at })
A.pill('Approved', { x, y, icon: 'check', tone: 'green', at })
A.badge(html, { x: 960, y: 850, at })        // the point of the slide; x and y are its centre; about 80 high; one a slide
A.turn(html, { at })                         // "Your turn" bar along the foot, y 800 to 900
```

A card needs about 130 of height for a title alone, 160 with one line of text, 290 when `center` is on. Beside an icon, a card 500 wide fits about 24 letters of text on a line, one 800 wide about 46.

## Marks

Put on the element another part returned.

```js
const c = A.card({ … })
A.mark(c, { at, kind: 'check' })             // or 'cross': draws itself on the corner
A.strike(c.querySelector('p'), { at })       // a line through words; the element needs position: relative or absolute
```

## Structures

```js
A.flow({ y: 380, h: 320, nodes: [{ icon, title, text, tone, at }, …] })                 // 2 to 5 boxes in a row
        // three boxes are 498 wide and 571 apart, so cards at x 140, 711 and 1282 line up under them
A.hub({ centre: { icon, label, at }, nodes: [{ icon, title, text, tone, at, angle, inward }], y: 610 })
        // 3 to 6 nodes; four go to the corners. inward: the dots travel to the centre
A.versus({ y: 330, h: 440, left: { title, icon, tone, at, points: [{ text /* html */, icon, at }] }, right: { … } })
        // height: about 130 and 50 for each one-line point
A.ladder({ items: [{ title, text /* html */, at }], low: 230, rise: 66, foot: 890 })    // 3 to 5
A.wall({ items: [{ icon, text, keep: true, when }], cols: 5, w, h, at, sort })          // 6 to 10 items, two rows
        // sort: when it straightens; when: the moment one item is ticked or struck, to match the voice
A.parts({ items: [{ name, hint, text, at }], at, title: 'Your request', y: 340 })       // 3 to 5 parts; labels left, the text right
```

## Windows

```js
const chat = A.chat({ x, y, w, h, title: 'AI chat', at })
chat.say('user', 'summarise these complaints', { at, cps: 16 })   // 'user' | 'ai' | 'note'; cps is typing speed
A.doc({ x, y, w, h, title, icon: 'doc', mono: false, dense: false, at, lines: [
  { text, at, tone, lit: 2 /* or [from, until] */, litTone: 'teal', tick /* when it is ticked */, cross: true },
] })
```

Height of a doc: 110 and 58 for each line (`dense`: 105 and 45). `mono` is for prompts, code and files; it keeps spaces, and fits 58 letters in 1080 of width. Every line keeps its place before it arrives.

Messages do not scroll. Allow 60 for the bar, 75 for a one-line message, 115 for two lines, 18 between. Typing should end before its sentence does: letters divided by `cps` is the time in seconds. For a line spoken aloud, 14 to 18 matches the voice.

## Numbers

```js
A.count({ x, y, from: 214, to: 0, before: '', after: ' found', secs: 1.4, size: 120, at })
A.bars({ x, y, w, rows: [['door', 38], ['book', 22]], unit: '%', hi: [[2, 0], [3, 1]], at })  // hi: at sentence 2 light row 0
A.dial({ x, y, size: 260, at, until, seconds: 30, label })
```

## Depth

```js
const top = A.slab({ x, y, w, h, html, at, tilt: [from, until] })  // tips back on slabs of brand colour; leave 150 clear all round
```

## Pointer

```js
A.cursor({ path: [{ at, x, y }, { at, x, y, click: true }] })      // arrives 0.9 s after `at`, then a ripple
```

## Your own scene

When nothing here fits, compose. `A.html` places any markup and brings it in; `A.on` runs on every frame.

```js
scene(A) {
  const box = A.html('<div class="label">Risk</div>', { x: 140, y: 380, w: 600, h: 200, at: 1, cls: 'card' })
  const bar = A.el(A.stage, 'abs', '', { left: 140, top: 640, width: 1640, height: 12, borderRadius: 6, background: 'var(--rust)', transformOrigin: 'left' })
  const from = A.t(2)                          // sentence 2, in seconds
  A.on((T, now) => A.put(bar, { sx: A.prog(T, from, 0.6), o: T >= from ? 1 : 0 }))
}
```

`A.show(element, at, { out, dim, how })` brings in an element you made yourself.

Rules that keep it working:
- **Work the look out from `T` alone.** Never count frames, add to a value or remember the last one. The learner may jump backwards at any moment.
- `now` is for endless gentle motion only (a drifting dot, a slow turn). It stops when the lesson is paused.
- `A.put(e, { x, y, z, rx, ry, rz, s, sx, o, b, c })` is the one writer of transform, opacity (`o`) and blur (`b`). `c: true` centres the element on its point. One `put` for each element.
- `A.prog(T, from, seconds, A.ease.out | io | in)` goes 0 to 1 and `A.pop(T, from)` springs. Both jump to the end for people who ask for less motion, so do not write your own.
- `A.typed(e, words, seconds, cps)`, `A.later(at, seconds)` (an `at` for something a little after), `A.link(A.svgLayer(A.stage), x1, y1, x2, y2, bend)` with `.draw(0..1)` and `.at(0..1)`.
- `deck.check()` measures what `A`'s parts and `A.html` place. For something made with `A.el`, look yourself.

If a scene proves useful in three lessons, add it to `kit()` in `assets/engine.js` and to this page.

## Motion values

Change them in `engine.js`, not in a lesson; the sameness is what makes the slides feel like one course.

| Motion | Value |
|---|---|
| Rise | 26 px up out of a 10 px blur, 0.55 s, curve .22, 1, .36, 1 |
| Pop | spring 170 / 15 / 0.9 from 70% size, about 6% overshoot, settled in 0.6 s |
| Leave | up 16 px into an 8 px blur, 0.4 s, curve .55, 0, 1, .45 |
| Headline | each line wipes on in 0.4 to 0.8 s, settles top left in 0.93 s |
| Between slides | the camera passes through: 820 px of depth, a little turn, about 1 s |
| Things that arrive together | 0.09 to 0.12 s apart |
| Background | three colour washes over 45 to 90 s, 48 specks of dust |

## Icons

Tools and files: `search` `folder` `doc` `code` `camera` `mic` `link` `gear` `scan` `calendar` `clock` `mail` `send`
People and talk: `users` `chat` `comment` `thumb` `bell` `globe` `eye`
Signs: `check` `cross` `lock` `unlock` `shield` `star` `spark` `bolt` `flame` `arrow` `play` `pulse`
Results: `trophy` `badge` `cert` `cap` `rocket` `merge` `repost`
AI: `robot` (a robot arm) `sense` `twin`

`A.icon('mail', 64)` returns the drawing for your own markup. All are 24-unit line drawings, 1.6 thick, round ends; draw a new one the same way in `icons.json`.

## Logos

`codechef` `devdotto` `discord` `geeksforgeeks` `github` `githubpages` `gmail` `google` `hackerrank` `hashnode` `kaggle` `leetcode` `linkedin` `majorleaguehacking` `medium` `netlify` `reddit` `stackoverflow` `vercel` `x`

`A.logo('github', 70)`. Use one only to point at the real product, never as decoration, and do not redraw or recolour it. Write the name in quotes in the scene, as here: the builder packs only the logos it finds that way.
