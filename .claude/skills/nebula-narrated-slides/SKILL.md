---
name: nebula-narrated-slides
description: Make narrated HTML/CSS slide lessons for the Nebula KnowLab LMS, where a recorded voice drives every animation (two-line gradient headlines, drifting background, spring-in cards, chat windows, flows, hubs, bars, ticks and strikes, line icons, captions, a player and pause questions, in light and dark). Use this skill whenever someone wants slides, a slide narration, an animated or narrated lesson, a presentation or an explainer page for this course, a new topic, a problem hook or a field version (healthcare, finance, IT), or says "make it like the Digital Identity slides" or "like AI in the Classroom", even if they never say "narrated" or "HTML". Also use it to change, restyle or fix a deck made this way. Not for MP4 videos or PowerPoint files.
---

# Nebula narrated slides

You write a short deck file: the words and, for each slide, a scene. The builder records the voice, finds out when each sentence is spoken, and writes one HTML page that plays like a film but stays sharp, light and clickable.

**The one idea to hold on to: sentences are the beats, and the voice is the clock.** What a scene shows depends only on the position of the recording. That is why pausing, replaying, jumping and changing speed never put the picture out of step with the voice. So you never write a timer, a CSS animation or a delay. You say "this card arrives at sentence 2".

## Files

| File | What it is |
|---|---|
| `assets/example.deck.mjs` | A small complete deck. Copy it to start |
| `assets/kit.deck.mjs` | Every part once, silent. Build it with `--silent` to see them all |
| `assets/engine.js`, `assets/deck.css` | The engine and the look. A lesson does not change these |
| `assets/icons.json`, `assets/logos.json` | 42 line icons, 20 brand marks |
| `scripts/build.mjs` | Records, times and builds |
| `references/kit.md` | Every part with its options, the icon list, and how to add a scene of your own. Read it before writing scenes |

## Steps

### 1. Find the words

The words of a lesson live in `scripts/content/ai/<module>.mjs`, in each step's `say` (field versions in `scripts/content/ai/editions/`), and a hook's in `scripts/slides/decks/<module>.mjs`. If the narration already exists, do not copy it: read it from there, as `scripts/slides/decks/words.mjs` does for any module (`wordsFor('ai-agents')`). A recorded line is reused, and a line with one changed letter is recorded again. For a new topic, write the narration first and the pictures second. Animation cannot rescue a story that does not work with eyes closed.

Writing for the voice:
- One idea a slide, 3 to 6 sentences, 10 to 25 seconds. Eight slides at most for one topic; split the topic if it needs more.
- Short sentences in everyday words. Each sentence is a beat, so each one should give the picture something to do.
- Say numbers the way a person would: "two hundred and fourteen", not "214". Use full stops and commas, not dashes.
- Keep the course's running example (Sam and the 214 complaints, or the field's own version) and do not repeat what another lesson teaches.
- Use invented people only. Never put a real person's name, a customer's data or a company's logo in a lesson unless the user supplied it for that purpose.

### 2. Choose a scene for each slide

Ask what the sentence is *doing*, then pick the picture that does the same thing.

| The words are... | Use |
|---|---|
| a process, one thing leading to the next | `A.flow` |
| one thing connected to several | `A.hub` |
| a conversation with an AI | `A.chat` |
| a file, a summary, a checklist, code | `A.doc`, with `tick`, `lit`, `mono` |
| separating what matters from what does not | `A.wall` |
| building a request or a sentence from parts | `A.parts` |
| comparing amounts or chances | `A.bars` |
| one number that matters | `A.count` |
| before and after, good and bad | `A.versus` |
| steps that go further each time | `A.ladder` |
| a time limit | `A.dial` |
| one object to look at closely | `A.slab` |
| a turn in the story | `A.statement`, after dimming what is there |
| something to try | `A.turn`, or `ask` for a question with an answer |

Vary them: the same scene twice in a row feels like a template. Let one thing move at a time. When a sentence only adds a thought, let the picture rest.

### 3. Write the deck

```js
export default {
  title: ['Light line,', 'heavy line'],              // the cover
  kicker: 'Prompt engineering · Lesson 2',
  icon: 'chat',                                       // the line icon on the cover: what the lesson is about
  recap: ['Two to four things', 'to remember'],       // the last slide
  slides: [
    {
      chapter: 'The situation',                        // small label at the top left
      hue: 'teal',                                     // background wash: teal plum rust sage slate
      head: ['One question,', '214 complaints'],       // two short lines; the second carries the weight
      say: 'First sentence. Second sentence. Third.',  // the narration: sentences 0, 1, 2
      scene(A) {
        A.card({ x: 140, y: 360, w: 780, h: 200, icon: 'mail', title: 'Inbox', text: '214 complaints', at: 1 })
        A.badge('Only <b>one</b> gets fixed', { at: 2.5 })
      },
      ask: { at: 2, prompt: '…', options: [{ text: '…', correct: true, why: '…' }, { text: '…', why: '…' }] }, // optional
    },
  ],
}
```

**Times (`at`, `out`, `dim`...)** count sentences from 0. `2` is the start of the third sentence, `2.5` is half-way through it, `[2, 0.4]` is 0.4 seconds after it starts. Put a thing on screen as its word is spoken or just before, never after. The builder prints the sentence numbers and their seconds.

**The headline** has the screen to itself for up to 2.6 seconds, then settles top left. Nothing can arrive before it is out of the way: the kit holds earlier things back. So `at: 0` means "as soon as the headline has moved", and is the right choice for the first thing on a slide.

**Places** are pixels on a 1920 by 1080 stage: x 140 to 1780, y 310 to 900. The headline lives above 298, the captions below 925.

**A scene is self-contained.** It is sent to the page as source text, so it can use only `A` and what it declares inside itself, not imports or variables from the top of the deck file. If it needs words from outside, give the slide a `data` object (plain values only) and take it as the second argument: `scene(A, d)`.

**A question** pauses the lesson after the voice finishes, and in the course page it cannot be skipped. It sits at `x` 960, `y` 310, `w` 820 unless you say otherwise. Long answers need `w` 900 or more; its height is kept for the longest `why`. Write a `why` for every answer, since a wrong answer is where the learning happens.

### 4. Build

```bash
B=.claude/skills/nebula-narrated-slides/scripts/build.mjs
node $B my.deck.mjs --out <page.html> --single --silent   # pictures first; times are guessed, nothing is recorded
node $B my.deck.mjs --out <page.html> --single            # with the voice, in one file that works anywhere
node scripts/slides/build.mjs <module>                    # the course's own pages, in apps/web/public/slides
```

**Always the course's own narrator.** Every deck speaks with the voice of the slides already in the app: `VOICES.narrator` (`af_heart`) at speed 0.96, set in `scripts/narrate.mjs`. The user asked for this. The builder has no voice option on purpose: do not add one, do not record with another tool, and do not use the browser's built-in speech. A learner should hear one teacher through the whole course.

Get the scenes right with `--silent`, then record once. Recording is the slow step and needs the local voice kit that `scripts/narrate.mjs` uses. The builder says for each slide whether its recording was reused or is new; new ones appear in `apps/web/public/media/narration/`. A "new" you did not expect means a word was changed by accident.

A lesson's deck goes in `scripts/slides/decks/<module>/<page>.mjs`. Pages for review go outside `apps/web/public/`, always with `--single`: a linked page cannot reach its fonts from there.

### 5. Look at it

A build that finishes proves only that the file exists. Open the page in a browser through a local server and:

1. Run `deck.check()` in the page. It looks at every slide at the end of every sentence and lists overlaps, words that spill out, text too small, and anything outside the safe area. Fix until it returns `[]`.
2. Take a picture of each slide in the *middle* of its story as well as at the end (`deck.show(3, 's2.5')` holds slide 3 still half-way through sentence 2; `deck.show(3, 7)` at 7 seconds; slide 0 is the cover). Wait a second for the camera to arrive. Look for a scene that sits empty while the voice talks, or gives away its ending early.
3. Look at one slide in dark (`?theme=dark`) and one at 900 by 573, the size of the course page.
4. Press Start once and listen to a whole slide with the sound on, if you can. If you cannot hear it, say so to the user.

## What makes it look like Nebula

- **Headline:** Ubuntu, light teal line over a heavier plum-to-rust line. Keep each line under about 18 letters. Two short lines that lean on each other ("Sam asks the AI, / in four words") beat one label ("Using the AI").
- **No logo:** the course's slides carry no Nebula logo, on the cover, in the corner or anywhere else. The user asked for this. The cover shows the lesson's own icon.
- **Colour has meaning:** green or teal for right, rust for wrong or urgent, plum for people and choices. One `fill` card and one `badge` a slide at most; they are how you say "this is the point".
- **Two entrances:** cards *rise* out of a slight blur, small things *pop* on a spring. The kit chooses. Exits are quicker than entrances.
- **Icons, not emoji:** emoji look different on every computer. Use the line icons, in the tile a card gives them.
- **Few words on screen.** The voice has the sentence; the picture has the three words worth remembering. If a card repeats the narration, the learner reads instead of listening.
- **24 pixels is the smallest text.** The course page shows slides at about half size.

## Traps

These were real faults in the slides this skill grew out of, or in building it:

- `transition: all`, or any CSS animation on something the kit moves. The browser and the timeline fight, and things linger from the slide before.
- Two motions on one element. The kit writes its transform, so put a wrapper round it, or a child inside it, for a second motion.
- Setting `innerHTML` from anything a learner typed. `text`, `badge`, `turn` and `html` accept markup so you can write `<b>`; they are for the deck author's words only.
- Colours written as hex in a scene. They will be wrong in dark. Use `var(--teal)`, `var(--ink)`, `var(--surface)` or a `tone`.

## Putting a deck into the course

Save the deck as `scripts/slides/decks/<module>/<page>.mjs`, named after the page it replaces (`hook`, `lesson-1`, ..., or `lesson-1-health` for a field version), and run `node scripts/slides/build.mjs <module>`. The page keeps its address, so the course shows the new design at once. The build stops if the deck does not use exactly the lesson's recordings, in order, because that is how the app finds a lesson's slides (`apps/web/lib/library/slides.json`). Pages without such a file keep the older design. Work on a branch, not on `main`.

All five modules in `scripts/slides/decks/` are made this way (start with `prompt-engineering/`): a hook that ends on the learner's decision (`end`, `close`) and its lessons. A new module starts with a two-line `words.mjs` like theirs.

**Field versions** (healthcare, finance, IT) share the general scenes. In the general deck, put the words that belong to the example in each slide's `data`; then `lesson-1-health.mjs` is `inField('health', general, { 4: { data: { … } } })` from `words.mjs`, listing only what differs. Narration, questions and recap come from the field's own version of the module. Compare the sentences first: a field's narration can have a sentence more or less than the general one, and then its times (`at`) differ too. Where the story itself differs (in finance the travel costs are looked up, not counted), give the slide its own `scene`. If a field's hook has more parts than the general one, number the extra slides after the last and give each a whole `scene` (`mcp/hook-health.mjs`).

The page already speaks the course's language: `?embed`, `&answered`, `&cc=0`, `&theme=dark`; it tells the course when it is playing and which answer was chosen, and it obeys "pause" and theme changes. Answers are reported by slide position, so for a lesson keep one slide for each of the lesson's steps, in the same order, with the same option wording.

## When you report back

Say how many slides and how long, which narration is new and which was reused, what you checked and what you could not, and where the page is. If it is not in the course yet, say that plainly.
