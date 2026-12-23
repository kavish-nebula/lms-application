# Personalized modules: design

Date: 2026-12-22. Status: pilot on one module, "How AI agents work"; extended on 2026-12-23 to all five AI modules, with no change to the design. Approved in chat ("start writing and make the necessary changes").

## Why

A doctor and an accountant can both need to understand AI agents. Today both get the same module, set in a software team. Onboarding asks for field, role and goal, but no module uses the answers. The aim: the idea stays the same, everything built around it changes to fit the person.

## Goals

1. The same objectives, definitions, pre-check, quiz and cheat sheet for everyone, in neutral words, so a pass means the same thing.
2. The hook, the examples inside lessons, the worked example, practice, scenario and audio are set in the learner's field.
3. Lessons someone already knows shrink to a recap.
4. A mistake gets an explanation of that mistake, the exact step to look at again, and a different question on the same idea.
5. A place to ask questions, which answers only from checked content.
6. The module ends on another field (so the idea travels) and on the learner's own work.
7. Everything works with no AI key.

Not goals for the pilot: other modules, role-level versions, writing editions inside the Studio, AI-drafted editions.

## Approaches considered

- **Rewrite live for each person with AI.** Most personal, but nobody can check it first, it costs money per learner, it is slow, and it needs a key. Rejected.
- **A separate module per field.** Simple, but progress, reviews, quiz results and fixes would split eight ways. Rejected.
- **One core plus checked editions laid over it. Chosen.** One module, one progress record, one quiz. An edition replaces only the parts that need a setting.

## How it works

**Core.** The published module, written for general work. It is also what a learner sees when their field has no edition, so nobody waits and nothing is ever missing.

**Edition.** `(module, field) -> the parts that change`, stored apart from the module. It is laid over the core when a learner opens the module. Blocks keep the core's keys, so progress, reviews and statistics carry on when a learner switches.

**Same-shape rule.** An edition must match the core: the same steps, the same kinds of task, the same number of options, the right answer in the same place. This is checked when it is approved and remembered as a fingerprint. If the core later changes shape, the edition stops being served and learners get the core until someone fixes it.

**Approval.** draft -> live -> taken down. A person approves each edition after reading it next to the core. In production that cannot be the person who wrote it.

**Which edition.** The learner's own choice, else their onboarding field (typed answers such as "nursing" are matched too), else general. They can switch at any time.

**Known lessons.** The pre-check has two questions per lesson. Both right means the lesson opens as a recap with its quick check; the full lesson is one click away.

**Ask Orbi.** Matches the question against checked answers. If nothing fits it says so and points to the closest lesson. With a Claude key the model answers instead, limited to the module's text, and is labelled. Only the question, the field and the module go to the model, never a name or email. Questions that seem to hold an email or a long number are refused.

**Own task.** A short brief for the learner's own work, checked for the four parts, kept with their progress. It warns against patient or client details and refuses emails and long numbers.

## Pieces

| Piece | Where |
|---|---|
| Laying an edition over the core, shape check, side-by-side rows | `lib/library/editions.ts` |
| Fields and matching a profile to one | `lib/library/sectors.ts` |
| Matching a question to a checked answer | `lib/library/ask.ts` |
| Storing, approving and serving editions | `lib/server/library/editions.ts` |
| Learner screens | `components/module/adapt.tsx`, `stages.tsx`, `ModulePlayer.tsx` |
| Studio screen | `components/studio/Editions.tsx` |
| Content | `scripts/content/ai/ai-agents.mjs` (core), `scripts/content/ai/editions/ai-agents.*.mjs` |

## Measuring it

Events carry the edition, so Insights can compare finishing and quiz results by field. The general version is the comparison.

## Open questions for people

- Someone from healthcare and someone from finance should read their editions before real learners do.
- Which field comes next.
