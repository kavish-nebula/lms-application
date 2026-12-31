# Nebula KnowLab: everything changed, start to finish

**Dates:** 21 to 23 December 2026
**Branch:** `dinesh-changes` (folder `C:\lms-application-dinesh`)
**State:** on this computer only, not pushed to GitHub. Everything is committed. `main` has not been changed.

| Commit | What it holds | Size |
|---|---|---|
| `2348073` | `main` merged into `dinesh-changes` | merge |
| `1a99d22` | Module library, Studio, paths, capstones, login, AI drafting, eight modules | 287 files, +25,869 / -3,502 lines |
| `a314ac0` | The AI agents module adapts to each learner's field, plus fixes | 117 files, +5,914 / -779 lines |
| The commit after `a314ac0` | Field versions for the other four AI modules, two picture layout fixes, and this file | See section 9 |

## Contents

1. [Before and after](#1-before-and-after)
2. [Setting up the computer and the branch](#2-setting-up-the-computer-and-the-branch)
3. [The new learning system](#3-the-new-learning-system)
4. [Login, accounts and the free demo](#4-login-accounts-and-the-free-demo)
5. [The modules](#5-the-modules)
6. [From video to interactive lessons](#6-from-video-to-interactive-lessons)
7. [Pictures, narration and audio](#7-pictures-narration-and-audio)
8. [Simpler module creation and AI drafting](#8-simpler-module-creation-and-ai-drafting)
9. [Lessons that adapt to the learner's field](#9-lessons-that-adapt-to-the-learners-field)
10. [Problems found and fixed](#10-problems-found-and-fixed)
11. [How it was tested](#11-how-it-was-tested)
12. [What is not done yet](#12-what-is-not-done-yet)
13. [How to run it](#13-how-to-run-it)
14. [Where things are in the code](#14-where-things-are-in-the-code)

---

## 1. Before and after

| Area | Before | Now |
|---|---|---|
| Content | A catalog of 14 demo courses, mostly placeholder text | Five complete AI modules and one goal project |
| Lessons | Two separate prototype players, videos marked "coming soon" | One player with step-by-step lessons, pictures, narration and hands-on tasks |
| Writing content | Only by changing code | A Content Studio with review, publishing and version history |
| Signing in | None | Accounts for learners and admins, plus a free demo |
| Path | A ranked list of courses | A path built from the learner's goal, hours and progress |
| Personalisation | Onboarding answers only changed the course ranking | All five AI modules change their story, examples and practice to fit the learner's field |

## 2. Setting up the computer and the branch

- Git, Node.js 26, Python 3.13, FFmpeg and Blender are installed, and Blender was added to the PATH.
- Nine Claude Code plugins, 12 Remotion skills and the `make-lesson-video` skill were installed.
- `main` was merged into `dinesh-changes`. The one conflict, in `components/Onboarding.tsx`, was solved by keeping both sides.
- Work moved to its own folder, `C:\lms-application-dinesh`, so it stays apart from the unfinished login work in `C:\lms-application`.

**Rule for this project:** never change `main` directly. Work on `dinesh-changes` and merge through a pull request.

## 3. The new learning system

The main idea: instead of long courses, content is a library of small **modules**. Each learner gets a **path** of modules that leads to a **goal project** (called a capstone in the code).

### What learners get

| Page | Address | What it does |
|---|---|---|
| Home | `/` | Onboarding, then the dashboard |
| My path | `/path` | Choose a goal project; its modules are put in order and spread over the learner's weekly hours |
| Library | `/library` | Every published module |
| Module | `/module/...` | The six stages below |
| Goal project | `/capstone/...` | Milestones that open as modules are finished; hand in text, a link or a file |
| Review | `/review` | Short unscored refreshers 1, 3 and 7 days after a module |
| Certificate | `/certificate/...` | Issued when the final project is accepted |

**The six stages:** Problem hook → Concept → Worked example → Guided practice → Scenario lab (optional) → Quiz.

**The rules**
- An optional pre-check lets learners skip a module they already know. The pass mark is 80%.
- The server marks the answers and does not send correct answers to the browser early. The one exception is the live code playground, which is marked in the browser.
- When a new version of a module is published, learners who are part-way through restart that module. Finished modules stay finished.
- Onboarding has seven learning-style cards. They change how a module is shown, never what it teaches.

### What admins get (Content Studio, `/studio`)

- **Modules:** write, preview, send for review, publish, archive, and see the history.
- **Module reviews:** approve a module or send it back with comments.
- **Capstones:** build goal projects with milestones and a marking checklist.
- **Submissions:** accept learners' work or ask for changes.
- **Insights:** who started and finished, and which questions people get wrong.
- **Figure guide:** how to write the pictures used in lessons.

### Removed

The 14-course demo catalog, its in-page player, and the old `/course` and `/learn` pages.

## 4. Login, accounts and the free demo

- One login page with two tabs: **Learner** and **Admin or reviewer**.
- Learners sign up with an email and password. Passwords are stored only in scrambled (hashed) form.
- Creating an admin account needs an admin code.
- After signing in, admins go to the Studio and learners go to their home page.
- **Try the free demo** needs no account. Progress stays in that browser for a week, and is designed to move into an account if the visitor creates one.
- Learners and demo visitors cannot open the Studio.

## 5. The modules

| Module | Topic | Level | Length |
|---|---|---|---|
| Prompt engineering: get reliable results from AI | AI tools | Beginner | 50 min |
| How AI agents work: the loop, the tools and the context | AI tools | Beginner | 45 min |
| Claude Code: build software with an AI agent in your terminal | AI tools | Intermediate | 60 min |
| Google Antigravity: an introduction to agent-first development | AI tools | Intermediate | 50 min |
| Model Context Protocol: connect AI to your tools and data | AI tools | Intermediate | 50 min |

**Goal project:** "Ship a small internal tool with an AI coding agent" (AI tools).

**Removed on 28 December 2026:** the HTML, CSS and JavaScript modules, the "Build and publish your own event page" project, and the Discovery Lab.

**Worked examples and guided practice remade on 28 December 2026,** in all five modules and every field version. Before, every worked example played in the same plain chat window, and four of the five practice tasks only pasted text into a chat.

| Module | The worked example now shows | In guided practice the learner now |
|---|---|---|
| Prompt engineering | An AI chat with its data file, checks and test sheet | Tries two prompts in their own AI tool (this task was already right) |
| AI agents | The agent's loop, its tool calls and what fills its memory | Runs an agent on a small file in ChatGPT, Claude, Gemini or Copilot |
| Claude Code | The terminal: plan mode, its questions, the diff, the pull request | Builds a small script in Claude Code, from memory file to check |
| Antigravity | The app: plan, comments, permission questions, browser, walkthrough | Has an agent build one page in Antigravity, and checks it |
| MCP | Connected tools in Claude Code, the MCP Inspector, a planted note | Connects a real public server, reads the call, disconnects it |

- Who cannot use a tool follows a recorded run and answers the same question.
- The words and tasks are in `scripts/content/ai/scenes/`, the drawn screens in `components/module/screen.tsx`, the practice card in `components/module/guide.tsx`, and its answer check in `lib/library/guide.ts`.
- The drawn screens are simplified. When a tool changes its look, they need a review.
- Also fixed: the course's main buttons never showed a ring for keyboard users.
- A deploy can now bring newer modules to the live site without touching accounts, progress or Studio work. It makes a backup first. See `docs/RAILWAY.md`.

The five AI modules were written from official documentation, and their sources are listed at the end of each one.

## 6. From video to interactive lessons

One HTML lesson video was made and tried, but the quality was not good enough. Research pointed to a better option: have the learner do something every 30 to 60 seconds instead of watching. The HTML module was rebuilt this way first. The AI modules use the same approach. CSS and JavaScript still use the simpler text format.

- **First guess:** the learner answers one question before being taught.
- **Click-through steps:** one idea at a time, with "what happens next?" questions.
- **Hands-on tasks:** put in order, fill the gap, spot the line, sort cards into groups, write an answer, and a live code playground.
- **Worked example:** the learner decides the next move, then sees what an expert does and why.

Lessons no longer use video.

## 7. Pictures, narration and audio

- **Pictures** with numbered notes: block diagrams, flows, loops, terminal and browser screens, and side-by-side comparisons. They are written as short text and drawn by the app, so they work in light and dark themes.
- **Narration** for the AI modules, with captions. "Listen" plays a whole lesson and pauses at each question.
- **Audio overview** for each AI module: a conversation of about four minutes between two hosts, with a transcript.
- **Focus music**, optional, while studying.

The voices are made on this computer with a free voice model, so no paid service is used.

## 8. Simpler module creation and AI drafting

- Starting a module asks three things: what it is about, who it is for, and optional notes.
- **Draft it with AI** writes the whole module, with a progress list showing each part.
- **Write with AI** redoes a single part.
- Optional fields are folded away, and the sidebar shows how many parts are done.
- Everything AI writes is marked "not checked yet". A person must check it before it can be published.

This needs a Claude key, which has not been added. It was tested with a stand-in AI, not with Claude.

## 9. Lessons that adapt to the learner's field

It started as a pilot on **How AI agents work** and now covers all five AI modules.

**The idea:** the core stays fixed, and everything around it changes to fit the learner's work.

| Same for everyone | Changes with the field |
|---|---|
| Objectives, definitions, pre-check, quiz, cheat sheet | Story, lesson examples, pictures, worked example, practice, scenario, narration, audio overview |

**Versions available:** Healthcare, Finance, IT and software, and a general version for everyone else.

**Example:** in every version an AI agent does exactly what it was told and causes a problem, because nobody set limits.
- *Healthcare:* asked to bring a follow-up list up to date, it removes a patient it could not reach.
- *Finance:* asked to make the bank reconciliation balance, it deletes a payment that did not match.

That example is from *How AI agents work*. The other four modules each have their own story per field:

| Module | General | Healthcare | Finance | IT and software |
|---|---|---|---|---|
| Prompt engineering | Customer complaints for a director | Staff comments, with names removed | Monthly cost report | Bug reports after a release |
| Model Context Protocol (MCP) | Late orders at an events venue | Clinic supplies that ran short | Overdue supplier invoices | Customer support tickets |
| Claude Code | A room-booking page | A staff shift-swap page | An invoice export | Webhook retries in an unfamiliar codebase |
| Google Antigravity | An equipment-loan page | A staff shift-swap page | An expense-claims page | A parcel returns dashboard |

Claude Code and Antigravity are coding tools, so the tool and its commands stay the same in every version. What changes is what is being built and what can go wrong.

**What the learner sees**
1. The version for the field they chose in onboarding. The **Examples** button switches field without losing progress.
2. Lessons they already know shrink to a one-minute recap.
3. A wrong answer gets an explanation, a link to the step that covers it, and a second question.
4. **Ask Orbi** gives prepared answers, labelled as prepared. If a question is not covered, it says so.
5. The module ends with the same idea in another field, then a task on the learner's own work.

**What the admin sees:** a **Versions by field** page to read each version beside the general one, approve it or take it down. Insights shows results for each version.

**Privacy:** questions and tasks that seem to contain an email address or phone number are refused. If Claude is added later, it will receive the question, the field and the module text, never a name or email address.

The full design is in [`docs/superpowers/specs/2026-12-22-personalized-modules-design.md`](superpowers/specs/2026-12-22-personalized-modules-design.md).

## 10. Problems found and fixed

**Reported during use**

| Problem | Fix |
|---|---|
| The "Creating…" box stayed stuck on screen | It closes before the editor opens |
| "Start session" played the games but never opened any learning | It opens the next module, or My path if no goal is chosen |
| Lessons opened on slide 4 | Lessons open on slide 1 |

**Found during reviews**

| Problem | Fix |
|---|---|
| Menus on phones blocked every tap, for learners and in the Studio | Two parts of the app shared a style name; one was renamed |
| Returning learners landed on the Welcome screen | They land on their dashboard |
| Correct answers could be worked out in three ways | All three were closed |
| Text could be lost when leaving the Studio editor quickly | It saves on leaving and at least every five seconds |
| A reviewer could accept work they had not seen | The app refuses and reloads the newest hand-in |
| Orbi's hidden speech bubble blocked nearby buttons | Only Orbi and a visible bubble take clicks |
| Error messages could appear off screen | They stay at the bottom of the screen |
| Settings were cut off in the phone header | The header fits, and settings has its own phone section |
| Arrows in pictures left the frame or crossed other blocks | Arrows go around blocks and stay inside |
| The Listen button had dark text on a teal background | The text is white |
| On phones, labels in the block pictures covered each other | The blocks spread down the screen and the labels move apart |
| A flow picture inside a worked example would have been squeezed to one letter per line | The example's list style no longer reaches into pictures |

## 11. How it was tested

| Check | Latest result |
|---|---|
| Type check and code style check | No errors |
| Automated tests | 19 passed, 0 failed |
| Content check on the five AI modules | No errors |
| Server walkthrough of each adapting module | AI agents 113, MCP 110, Claude Code 109, Antigravity 109, Prompt engineering 109 passed; 0 failed |
| Layout check on all 465 lesson pictures, computer and phone width | No squeezed text. Labels still touch slightly in 2 pictures on a computer and 16 on a phone |
| Production build | Works, with one warning (see section 12) |

The AI agents module was also tried in the browser as a clinician, an accountant, a developer, a teacher and someone with no profile, including phone size and the dark theme. For the other four, the opening pages and a sample of pictures were looked at by eye. Test accounts and test activity were removed afterwards.

## 12. What is not done yet

**Before real learners use it**
- A real doctor or clinic manager and a real accountant should read their versions, now in all five AI modules. Claude wrote and checked them, and they were approved only so they could be tried.
- Someone should listen to the narration and audio overviews. The files load, but nobody has checked them by ear.
- Replace the development admin account and set a private admin code.
- Move from files to a real database. Files are fine for a demo on one computer, but not for a hosted app with many users.

**Waiting for a Claude key**
- AI drafting in the Studio, and live answers from Ask Orbi. Neither has been tried with Claude.

**Not built**
- Versions for manufacturing, marketing and sales, education, and public services.
- Writing or AI-drafting field versions inside the Studio. They are written as files for now.
- "Start session" does not use the problem the learner typed. It opens the next module on their path.

**Known warning:** the production build warns about how the app looks for a Claude sign-in folder (`lib/server/ai/index.ts`). It may make a hosted copy larger than needed.

**Kept separate:** the unfinished login work in `C:\lms-application` (branch `login-page`) was left alone and is not in these commits.

## 13. How to run it

```bash
cd C:\lms-application-dinesh
npm run dev -- --port 3001
```

Then open http://localhost:3001. For the quickest look, choose **Try the free demo**, pick **Healthcare**, and open **How AI agents work** in the Library.

**On a new computer,** the modules, accounts and progress are not included, because they are saved in the private `.data` folder. Run `npm install`, start the app, then load the content from a second terminal:

```bash
APPROVE=1 node scripts/seed-ai.mjs
```

- The script records audio, so it needs Python, FFmpeg and the voice kit that comes with the `make-lesson-video` skill (folder `lesson-video-kit` in your user folder). Without them, add `NARRATE=0`: the browser then reads the narration aloud, and the audio overviews are missing.
- Run it in Git Bash. In PowerShell, use `$env:APPROVE='1'; node scripts/seed-ai.mjs`.
- `APPROVE=1` approves the field versions so they can be tried. Leave it out if a person should approve them first.
- On your own computer the script creates a development admin account; its details are in `scripts/admin-login.mjs`. For any other address, set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` (or pass them as arguments).

**To put it online,** follow [RAILWAY.md](RAILWAY.md). The published course travels with the app in `deploy/content`, so a new installation starts with all five modules and no accounts.

**To turn on Claude:** put the key in `.env.local` as `ANTHROPIC_API_KEY=...` and restart the app. Never put a key in a chat or a commit.

## 14. Where things are in the code

| Part | Location |
|---|---|
| Learner pages | `apps/web/app/(learner)/`, `apps/web/components/learner/` |
| Module player | `apps/web/components/module/` |
| Content Studio | `apps/web/app/studio/`, `apps/web/components/studio/` |
| Login and accounts | `apps/web/app/login/`, `apps/web/components/login/`, `apps/web/lib/server/accounts.ts`, `apps/web/proxy.ts` |
| Server addresses (API) | `apps/web/app/api/` |
| Server rules and saving | `apps/web/lib/server/library/`, `apps/web/lib/server/store.ts` |
| Shared rules and types | `packages/shared/` |
| Claude connection | `apps/web/lib/server/ai/` |
| Field versions: how they work | `packages/shared/src/editions.ts`, `packages/shared/src/sectors.ts`, `apps/web/components/module/adapt.tsx` |
| Module content | `scripts/content/ai/`, `scripts/seed-ai.mjs` |
| Field versions: content | `scripts/content/ai/editions/` |
| Audio files | `apps/web/public/media/` |
| Styles | `apps/web/app/styles/`, `apps/web/app/globals.css` |
