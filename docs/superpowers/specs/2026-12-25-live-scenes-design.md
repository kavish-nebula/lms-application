# Live scenes and real practice: design

Date: 2026-12-25. Pilot on one module, "Prompt engineering", in all four field versions.

Update, 2026-12-28: the pilot was accepted, and the other four modules now work the same way, in all four versions. Two things were added for agents that act: a scene can name the program it shows (`app`, for example "Claude Code"), and a reply line can start with `~ ` for something the agent did or `? ` for a permission it asks for.

## Why

The worked example was about 670 words of reading, and guided practice was six quiz-style tasks. Learners never saw a prompt run and never ran one. They should watch it happen, then do it.

## Goals

1. **Worked example: watch it happen.** A mock chat acts out the example: the prompt builds, it is sent, the reply arrives, marks land on it. One idea and about 15 words of our own text per scene.
2. **Guided practice: do it for real.** Learners run a rough prompt in their own AI tool, upgrade it, run it again and compare the two replies.
3. Scenes turn like pages, with depth, in light and dark, on a phone, and as still pictures for people who switch motion off.

Not goals: live AI replies inside the app, a scene editor in the Studio.

## Approaches considered

- **Embed ready-made animated decks.** Fast, but progress, field versions, phones and screen readers all stop at the frame. Rejected.
- **A live AI chat inside the app.** Needs a key, costs money per learner, and the "bad" reply might turn out good. Rejected.
- **Scenes as part of a worked step, drawn by the app. Chosen.** One saved step is one scene, so progress, narration, questions and approval work unchanged.

## How it works

**Scene.** An optional part of a worked step: a two-line headline, the prompt in labelled pieces (how many are new), the prepared reply, marks, and optionally an earlier reply to compare with. When every step has a scene, the worked example plays as scenes; otherwise the timeline stays.

**Mission.** A new kind of practice task, `try`: sample data, a rough prompt, pieces to add, things to look for, and sample replies for anyone without an AI tool. The server records that the comparison was made and nothing else. Pasted replies stay in the browser tab. The app cannot prove the learner used a real tool, and does not claim to.

**Evidence.** In the browser, the app counts words and checks whether each quoted line really appears in the sample data.

## Pieces

| Piece | Where |
|---|---|
| Format | `lib/library/types.ts`, cleaned in `lib/server/library/clean.ts`, checked in `rules.ts` and `scripts/content/check.mjs` |
| Building a prompt, checking quotes | `lib/library/mission.ts` |
| Screens | `components/module/scenes.tsx`, `components/module/mission.tsx`, `app/styles/scenes.css` |
| Content | `scripts/content/ai/scenes/<module>.mjs`, one file for each module, with all four versions |
