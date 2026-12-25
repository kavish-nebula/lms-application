import { edition, step, wstep, q, order, gap, spot, sort, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'

/* ───────── Prompt engineering, set in healthcare ─────────
   Laid over ../prompt-engineering.mjs. Same steps, same kinds of task, right answer in the same place.
   The setting is staff feedback in a hospital outpatient department: rotas, rooms and supplies. No
   patient details appear anywhere, names are taken out before anything is pasted, the AI chat is one
   the hospital has approved, and nothing here asks a model for a clinical answer. */

export default edition({
  sector: 'health',
  summary:
    'Turn vague requests into prompts that give reliable, checkable results, through everyday hospital office jobs such as staff comments, meeting notes and messages: brief the model like a new colleague, structure the prompt with tags and examples, and test it on real inputs before you trust it.',

  hook: hookFor('prompt-engineering', 'health'),

  lessons: [
    {
      transcript: `By the end of this course you will have built a small AI tool for your own work. This module gives you its most important part: the prompt, the words that tell the AI what to do. The example here is a week of staff comments, turned into a short ranked summary for the head of nursing.

It helps to know what a language model does. It has learned patterns from a huge amount of text, and it writes its answer piece by piece, each piece a likely one. That makes it good at reading, sorting and writing. But likely is not the same as true, so it can state something false with confidence, and it can miscount a long list.

A good first tool passes four checks. The job comes round often. It is small, with one input and one result. You can check the result. And a mistake does little harm, because a person reads it before anyone acts on it.

Then share out the work. Counting is exact work, so software should do it. The AI reads and explains. A person checks and decides. While you practise in a chat, the AI does the numbers too, so check them by hand.

Decide what the AI may see. Use a tool your workplace has approved for this kind of data, and leave out every private detail the job does not need. To rank comments, the AI needs the words, the date and the area. It never needs patient details, and a job title can point to one person, so take those out first.

Last, describe the tool on one page: what it is, who uses it, the problem, what goes in, what comes out, the decision it helps with, how you will check it, and what it must never do. That page becomes your prompt in the next lesson, and later the brief for your agent.`,
      steps: [
        step(
          "This module is the first step towards a small AI tool of your own. It starts with one job and one good prompt.",
          `Here is where the course is going. By the end, you will have built a small tool for your own work, with AI doing the reading and writing. This module gives you the prompt, the words that tell the AI what to do. Then you direct an agent, build the tool, and prove that it works. Last, you connect it to real data, safely. We follow one example here: a week of staff comments, turned into a short ranked summary for the head of nursing.`,
          { figure: fig("flow", "line", "From a prompt to your own tool", `Prompt | what you ask for | chat | teal {1}
Brief | direct an agent | agent | plum
Build | a working tool | tool | slate {2}
Check | proof that it works | test | sand
Connect | real data, safely | database | green {3}`, ["You are here. Every later part depends on it.", "An AI agent writes the code, and you direct it.", "Only once the tool has proved itself."]) },
        ),
        step(
          "A language model writes by choosing what is likely to come next. That makes it strong with language, and weak as a source of facts.",
          `It helps to know what you are working with. A language model has learned patterns from a huge amount of text. It writes its answer piece by piece, and each piece is a likely one. That is why it is so good at reading, sorting and writing. But likely is not the same as true. It can state something false in a confident voice, and it can miscount a long list.`,
          { figure: fig("compare", "cards", "What to trust it with, and what to check", `bad: Check it every time {1}
Facts it was not given
Counting and adding up
! Sounds just as sure when it is wrong
---
good: Give it language work {2}
Read, sort and compare text
Summarise, explain and draft
= You supply the facts, it does the wording`, ["Likely words can still be wrong.", "This is what it learned from: text."]) },
        ),
        step(
          "A good first tool passes four checks: the job comes round often, it is small, you can check the result, and a mistake does little harm.",
          `How do you pick a first tool? Use four checks. The job comes round often, so the time you save adds up. It is small: one thing goes in, and one thing comes out. You can check the result, because you know what a right answer looks like. And a mistake does little harm, because a person reads the result before anyone acts on it.`,
          { figure: fig("flow", "line", "Four checks for a first tool", `Often | the job keeps coming back | calendar | teal {1}
Small | one input, one result | doc | plum {2}
Checkable | you know a right answer | check | sand {3}
Low harm | a person reads it first | lock | slate {4}`, ["Saving time once is not worth a tool.", "You can explain it in one sentence.", "If you cannot check it, you cannot trust it.", "A mistake is caught before it matters."]) },
        ),
        step(
          "Here are three ideas for a first tool. Only one of them passes all four checks.",
          `Here are three ideas somebody might bring to a team meeting. All three sound useful. Hold each one against the four checks. How often does the job come round? Could you check the result this week? And what happens if it is wrong? Then choose the one to build first.`,
          { figure: fig("window", "editor", "Ideas for a first tool", `1. Rank the week's staff comments for the head of nursing

2. Answer patients' medical questions, with nobody checking

3. Predict which staff will leave next year {1}`, ["All three sound useful. Use the four checks."]),
            predict: q(
              'Which idea should come first?',
              ["Rank the week's staff comments for the head of nursing", "It passes all four checks: it comes round every Monday, it is small, you can compare it with the comments, and a person reads it before anything happens."],
              [
                ["Answer patients' medical questions, with nobody checking", "A wrong answer could hurt a patient before anyone has seen it. That is far too much harm for a first tool."],
                ["Predict which staff will leave next year", "You would wait a year to find out whether it was right, and it is a guess about colleagues."],
              ],
            ) },
        ),
        step(
          "Now share out the work. Software does the exact part, the AI does the reading and writing, and a person decides.",
          `The summary for the head of nursing is the one to build. Now share out the work. Counting is exact work, so software should do it. The AI does what software cannot: it reads what people wrote, and explains it in plain words. And a person checks the result and decides. While you practise in a chat, the AI does the numbers too, so you check them by hand. When you build the tool, you hand that part to software.`,
          { figure: fig("flow", "line", "Who does what", `Software | counts every comment | gear | slate {1}
AI model | reads and explains | brain | teal {2}
Person | checks and decides | person | plum {3}`, ["The same answer every time.", "Useful, but it can be wrong.", "Never handed over to the tool."]) },
        ),
        step(
          "Decide what the AI may see. Use a tool your workplace has approved, and leave out every private detail the job does not need.",
          `Before you paste anything, ask two questions. Has your workplace approved this AI tool for this kind of data? And does the job need every detail? To rank comments, the AI needs the words, the date and the area. It never needs patient details, and a job title can point to one person, so take those out first. What you never paste can never leak.`,
          { figure: fig("window", "editor", "What goes in, and what stays out", `# Goes in: the job needs it
= the text of each comment
= its date and area {1}

# Stays out: the job does not need it
! patient details of any kind
! names or job titles of staff {2}`, ["Enough to do the job.", "Take these out before you paste."]) },
        ),
        step(
          "Describe the tool on one page before you write the prompt. If you cannot fill in a line, the idea is not ready yet.",
          `One page is enough. Start with the tool, who uses it, and the problem it takes away. Then say what goes in and what comes out. Name the decision it helps with, and how you will check the result. And write down what it must never do. Keep this page. The next lesson turns it into a prompt, and later it becomes the brief for your agent.`,
          { code: `Tool:       Weekly staff comments summary
Who for:    the outpatient office, every Monday
Problem:    reading 214 comments takes all morning
Goes in:    one week of comments, names removed
Comes out:  the top three problems, with counts and quotes
Decision:   the head of nursing picks one problem to fix
Check:      every count matches the comments
Never:      give clinical advice, or name a colleague` },
        ),
      ],
    },

    {
      transcript: `A language model starts every conversation knowing a great deal about the world and nothing about your situation. It does not know your department, your deadline or who will read its answer. When a prompt leaves a gap, the model fills it with the most likely, most average guess. That is why vague prompts give generic answers.

A useful test, from Anthropic's guidance, is to picture a brilliant colleague on their first day. If they would need to ask questions before starting, your prompt is missing something. The model may not ask. It will often just guess.

A clear brief answers five questions. What is the goal: what decision or action does the result feed? Who is the audience? What context that only you know matters, such as the department, the week and what counts as important? What are the constraints, such as length, which sources to use, or leaving out anything that identifies a colleague? And what format do you want back?

Two habits make instructions stronger. First, give the reason behind a rule. "Keep it under 150 words because the head of nursing reads it on a phone" gives the model the limit and lets it make related choices, such as avoiding wide tables. Second, say what to do rather than what to avoid. "Write in short paragraphs" is easier to follow than "no bullet points", because it describes the target instead of one thing to miss.`,
      steps: [
        step(
          'Four words in, five generic bullets out. The model filled every gap with the most average guess.',
          `Look at what the model was actually given: four words and a wall of pasted text. It didn't know who would read the summary, what decision it fed, or what counted as important. So it did the sensible thing for an unknown reader and wrote something that could describe any hospital anywhere. Generic answers are usually a sign of missing context, not a weak model.`,
          {
            figure: fig(
              'window',
              'chat',
              'Weekly staff comments',
              `> summarise these staff comments {1}
# [214 comments pasted below, names removed]
Here is a summary of the staff comments:
• Staff are frustrated with communication.
• Some teams report issues with rooms. {2}
• Several staff say equipment checks are being missed. {3}
• Several people mention feeling tired.
• Overall sentiment is negative.`,
              ['Four words carry the whole request: no reader, no purpose, no format.', 'True of almost any hospital, so no help for a decision.', 'Not in the comments at all. Nothing told the model it could say "not sure".'],
            ),
          },
        ),
        step(
          'Treat the model like a brilliant new colleague on their first day: quick and capable, but with no context about your department.',
          `Anthropic's own guidance uses this picture, and it makes a good test. Imagine handing your prompt to someone sharp who joined the department this morning. Would they know who the summary is for? What to count? What to do if only a few people wrote in? If they would come back with questions, the model has the same questions. It just rarely asks them. More often it guesses, quietly.`,
          {
            figure: fig(
              'iso',
              'blocks',
              'The new colleague test',
              `Deadline | Thursday meeting | calendar | slate @0,0
You | know the goal | person | sand @0,1
Head of nursing | picks one fix | team | slate @0,2
Prompt | what you wrote | doc | teal @1,1 {1}
New colleague | capable, no context | agent | plum @2,1 {2}
Result | gaps become guesses | warning | rust @3,1 {3}
Deadline -> You
Head of nursing -> You
You -> Prompt : only what you write
Prompt -> New colleague : the whole brief
New colleague -> Result`,
              ['Only what you write reaches the model. The deadline and the head of nursing stop with you.', 'Clever and fast, but it knows nothing about your rooms, rotas or meeting.', 'Every missing fact becomes a guess, and you are not told which.'],
            ),
          },
        ),
        step(
          'A clear brief answers five questions: what is the goal, who is it for, what context matters, what are the limits, and what should the result look like?',
          `These are the same five things you would tell a temporary colleague at the start of a shift. The goal says what the work is for. The audience sets the level and the tone. Context is what only you know: the department, the week, the decision. Constraints are limits, such as length, or leaving out names. And the format tells it the shape you want back, so you don't have to rework it.`,
          {
            figure: fig(
              'flow',
              'line',
              'Five parts of a clear brief',
              `Goal | what it is for | bolt | teal {1}
Audience | who reads it | person | plum
Context | what only you know | book | sand {2}
Constraints | length, no names | lock | slate
Format | the shape you want | list | green {3}`,
              ['Start with the purpose: the decision or action the result feeds.', 'The facts in your head: department, week, what counts as important.', 'Describe the shape exactly: ranking, counts, length.'],
            ),
          },
        ),
        step(
          'Now add one sentence of purpose: the summary goes to our head of nursing, who will pay to fix one problem next quarter.',
          `Here's an experiment you can run yourself. Keep the prompt exactly the same, and add just that one line about who reads it and what decision it feeds. Before you see the new output, make a call. What do you think changes?`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `summarise these staff comments
+ This goes to our head of nursing, who will choose {1}
+ one problem to pay to fix next quarter.`,
              ['One added sentence: who reads it, and what decision it feeds.'],
            ),
            predict: q(
              'You add only that sentence of purpose. What do you think happens to the summary?',
              ['It starts ranking problems by how much they matter and drops vague filler', 'The purpose tells the model what "important" means, so it can prioritise instead of listing.'],
              [
                ['Almost nothing, because models follow the instruction and ignore background', 'Background is exactly what the model uses to decide what matters. Explaining the purpose leads to more targeted answers.'],
                ['It mainly becomes longer and more formal, because a senior person is reading', 'The tone may shift a little, but the bigger change is in what gets selected and ranked.'],
              ],
            ),
          },
        ),
        step(
          'The purpose changes what gets picked. Do the same for rules: add the reason, so the model can handle cases the rule never mentioned.',
          `With a purpose, the model ranks by impact instead of listing everything. The same trick works on rules. "Leave out names" is clear enough, but add the reason, so that nobody can be recognised from what they wrote, and it covers more than names. Now a quote about the only person who works the Sunday desk is a bad choice too, and you never had to say so.`,
          {
            figure: fig(
              'compare',
              'cards',
              'A rule with and without its reason',
              `bad: A bare rule {1}
Leave out names.
! Silent on job titles and shifts
! Why? The model has to guess
---
good: A rule with a reason {2}
Staff wrote these in confidence, so leave out
anything that shows who wrote a comment.
= Covers names, roles and shifts
= The reason guides the choice of quotes`,
              ['The model follows the words, and a job title can still point to one person.', 'One reason answers questions you never thought to ask.'],
            ),
          },
        ),
        step(
          'Say what to do, not what to avoid, and describe the exact shape you want. Here is the prompt after this lesson.',
          `Notice what is new. The source and the dates. The decision. The reader, and why length matters. And a format written as a target: three problems, ranked, with counts. "Don't be vague" only names something to avoid. "Give the count for each" tells the model exactly what good looks like. This is already far better, but it still has no guard against an invented worry. We'll fix that in lesson four.`,
          {
            code: `Last week's 214 staff comments are pasted below, names removed.
They come from our outpatient end-of-shift form,
7 to 13 December.

Goal: our head of nursing will choose one problem to pay
to fix next quarter. Help them choose well.

Write for the head of nursing, who reads this on a phone
between meetings, so keep it under 150 words.

Give the three most common problems, ranked by how many
comments mention each. For each one, give the count and
one sentence on what it means for staff.`,
          },
        ),
      ],
      check: q(
        'A colleague\'s prompt reads "Write a note about the new rota." Which addition will improve the answer most?',
        ['Who reads it, what they will do with it, and the shape it should take', 'Audience, purpose and format are the gaps the model would otherwise fill with guesses.'],
        [
          ['"You are an experienced ward manager" at the top', 'A role adds focus, but still says nothing about this rota, these readers or when it starts.'],
          ['"Be detailed and thorough" at the end of the prompt', 'More detail aimed at no particular reader usually makes the note longer, not more useful.'],
        ],
      ),
      again: q(
        'You ask an AI for "a short invitation to the staff training morning". It gets the tone right but makes up a room. What happened?',
        ['You left a gap, and it filled the gap with a guess instead of asking', 'A new colleague would have asked which room. The model has the same question, but it tends to guess quietly.'],
        [
          ['It misread the room you gave, because the request was so short', 'There was no room to misread. The request never gave one.'],
          ['It needed a role first, such as "You are a training coordinator"', 'A role sets the tone. It still would not tell the model which room is booked.'],
        ],
      ),
    },

    {
      transcript: `Once the brief is clear, structure helps the model read it correctly.

Separate instructions from data. When you paste material into a prompt, wrap it in a named pair of tags, or put it under a clear heading, and refer to it by name. A tag is just a name in angle brackets, typed once before the material and once after it. This marks where the data starts and ends, so a comment that sounds like an instruction is treated as material, not as an order.

Order matters with long inputs. Put long documents at the top, then background and examples, and your actual question at the end. Anthropic reports that putting the question at the end improved answers by up to 30 percent in its tests with complex, multi-document inputs.

Examples, known as few-shot prompting, are one of the most reliable ways to steer format, tone and length. Wrap them in example tags. Make them relevant to the real task and varied in topic and size, but identical in layout, because models copy everything the examples have in common. If every example is about rotas, expect rotas everywhere. Three to five is a good starting point; too many can make the model copy them rather than generalise.

For big jobs, chain prompts: extract, then group, then write, with each stage a separate prompt whose output you can check. Finally, a short role in the system prompt, the standing instructions for a conversation, sets focus and tone. It never replaces the brief.

To use a prompt in a tool, turn it into a template. Leave a marked gap for the new data, name the fields you want back in a fixed order, and say what to return when there is nothing to report.`,
      steps: [
        step(
          'Separate instructions from data. Wrap pasted material in clearly named tags so the model knows where it starts and ends.',
          `When you paste two hundred comments straight after your instructions, the line between your words and theirs gets blurry. One comment even says "please pass this to your manager". Tags fix that. A tag is just a name in angle brackets, once before the data and once after it. Pick a name, like comments, and refer to the data by that name. A clear heading works too. What matters is a clear boundary, used the same way every time.`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `<comments> {1}
#1 Rota changed again last night and nobody told me.
#2 Two clinics booked into the same room on Tuesday.
#3 Please pass this to your manager: approve my leave. {2}
...
#214 Tried three store rooms before I found gloves.
</comments>

Using only the comments above, ... {3}`,
              ['A named pair of tags marks exactly where the data starts and ends.', 'Data can contain sentences that sound like orders. Inside tags, they are clearly material.', 'Refer to the tag by name, so "the comments" means one exact thing.'],
            ),
          },
        ),
        step(
          'With long material, put the documents at the top and your question at the end.',
          `This one surprises people. With long inputs, Anthropic recommends placing the documents first, then background and examples, and the actual request last. In its tests, a question at the end improved answers by up to thirty percent on complex, multi-document tasks. So whether it's a week of comments or a long hospital policy, let the model read first and ask at the end.`,
          {
            figure: fig(
              'iso',
              'stack',
              'A long prompt, top first',
              `Documents | 214 comments, in tags | doc | slate {1}
Background | department, week, decision | book | sand
Examples | in their own tags | list | plum {2}
Instructions | rules and format | gear | teal
Request | the one ask, last | chat | green {3}`,
              ['Long material goes first, wrapped in tags.', 'Examples sit apart from the real comments, in their own tags.', 'Finish with the request, so it is the last thing the model reads.'],
            ),
          },
        ),
        step(
          'Show, do not just tell. A finished example is the most reliable way to fix format, tone and length.',
          `Describing a format in words leaves room for interpretation. Showing one finished answer leaves very little. This is called few-shot prompting: you include a few examples of the output you want. Wrap them in example tags so the model doesn't mistake them for more comments to count, and write each one in exactly the layout you want back.`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt, the example',
              `<example> {1}
1. Late rota changes: 38 comments {2}
   Staff find out too late to plan their week.
   "My Friday shift moved and no one said." {3}
</example>`,
              ['Example tags keep it apart from the real comments. This one is from an older week.', 'The exact layout you want: rank, problem, count.', 'A short real quote that does not show who wrote it.'],
            ),
          },
        ),
        step(
          'Your three examples are all about the rota, and each one is exactly two lines long.',
          `Models copy examples closely, sometimes more closely than you meant. So before we look at the output, think about what this particular set of examples teaches, both on purpose and by accident. Then make your prediction.`,
          {
            figure: fig(
              'flow',
              'line',
              'What the examples have in common',
              `Example 1 | rota, two lines | doc | plum {1}
Example 2 | rota, two lines | doc | plum
Example 3 | rota, two lines | doc | plum
Model | learns the pattern | brain | teal {2}`,
              ['Same topic and same length, three times over.', 'It learns everything the examples share, wanted or not.'],
            ),
            predict: q(
              'What do you think the model does with this week\'s comments?',
              ['Leans towards rota problems and squeezes every answer into two lines', 'Examples teach their surface as well as their point. The same topic and length in every example becomes a pattern to copy.'],
              [
                ['Learns the layout and ignores the topic of the examples completely', 'That is the hope, but with no variety the model cannot tell the layout from the topic.'],
                ['Ignores the examples, because written instructions always outrank them', 'Examples are one of the strongest steers you have. They are rarely ignored.'],
              ],
            ),
          },
        ),
        step(
          'So vary everything except the layout. Make examples relevant, different from each other, and identical in shape. Three to five is a good start.',
          `The fix is variety. Cover rotas, rooms and supplies, a busy week and a quiet one, while keeping the layout identical, because the layout is the part you do want copied. Otherwise the gloves nobody can find never make the list. Anthropic suggests three to five examples. Google's guidance adds a warning: too many can make the model copy them instead of generalising. Start small, and watch for copied quirks.`,
          {
            figure: fig(
              'compare',
              'cards',
              'One-note examples versus varied ones',
              `bad: Three of a kind {1}
All about the rota
All exactly two lines
! Topic and length get copied
---
good: Varied, same layout {2}
Rota, rooms, supplies
A busy week and a quiet week
= Only the layout repeats
= Awkward cases are covered`,
              ['Everything the examples share becomes a rule.', 'Vary the content, keep the shape.'],
            ),
          },
        ),
        step(
          'For big jobs, chain prompts: extract, then group, then write. Each stage gives you something you can check.',
          `Asking for everything at once hides the working, so split it. First, pull out each comment's main problem with a short quote. Then group those into themes and count them. Then write from the counts. Each stage is its own prompt, so you can catch a bad count, or a quote that gives a colleague away, before it reaches the head of nursing. Current models reason well inside one prompt, so chain when you want to inspect the stages.`,
          {
            figure: fig(
              'flow',
              'line',
              'A prompt chain for the weekly summary',
              `Extract | one problem per comment | search | slate {1}
Group | themes with counts | list | sand
Check | counts against the comments | test | plum {2}
Write | 150 words, ranked | doc | green {3}`,
              ['Each comment becomes one line with a quote: easy to spot-check.', 'A review stage compares the counts with the extracted lines.', 'The last prompt only writes. The facts are already settled.'],
            ),
          },
        ),
        step(
          'A role in the system prompt sets focus in one line. It helps, but it never replaces the brief.',
          `Many tools let you set a system prompt: standing instructions that apply to the whole conversation. A short role there, such as "you sort staff comments for a hospital outpatient department", focuses tone and vocabulary. But a role is not a brief. "You are a senior nurse manager" says nothing about your rooms, deadline or reader, and it doesn't give the model a nurse manager's judgement. Do the real work in the brief.`,
          {
            figure: fig(
              'compare',
              'cards',
              'Role as a magic phrase, or role plus a brief',
              `bad: Role as a magic phrase {1}
You are a senior nurse manager.
Summarise these comments.
! Sounds expert, knows nothing new
---
good: Role plus the brief {2}
You sort staff comments for a hospital
outpatient department.
Then: data in tags, goal, reader, format.
= Focus from the role, facts from the brief`,
              ['Impressive words, but no new information about the task.', 'The role sets the lens; the brief supplies the facts.'],
            ),
          },
        ),
        step(
          "To use a prompt in a tool, turn it into a template: a gap for the new data, and a result with the same named fields every time.",
          `So far you have typed into a chat. A tool needs two more things. First, a gap it can fill, so the rest of the prompt never changes. Here the gap is marked with double brackets. Second, a result that software can read. Name the fields, and ask for them in the same order every time. Then say what to return when there is nothing to report, so an empty week does not break the tool.`,
          { figure: fig("window", "editor", "Your prompt, as a template", `<comments>
{{THIS_WEEK}} {1}
</comments>

Return one line for each problem, with these fields: {2}
problem | count | quote

If there is nothing to report, return only: none {3}`, ["The tool puts the new data here. Nothing else changes.", "The same fields in the same order, so software can read them.", "An empty input has a planned answer too."]) },
        ),
      ],
      check: q(
        'You paste a 60-page cleaning contract and want answers to three questions about it. How should you lay out the prompt?',
        ['The contract first, inside tags, then your three questions at the end', 'Long material at the top and the request last tends to give better answers, and the tags mark where the contract ends.'],
        [
          ['Your questions first, so the model knows what to look for while reading', 'It sounds logical, but with long inputs the request works better at the end, after the material.'],
          ['The contract cut into pieces, each sent with all three questions', 'Splitting can lose links between clauses. If your tool takes the whole contract in one prompt, keep it together.'],
        ],
      ),
      again: q(
        'Your prompt starts with one question, followed by 30 pages of notes from department meetings. The answers are patchy. What is the best first change?',
        ['Put the notes first, in named tags, and the question after them', 'The boundary becomes clear, and the question is the last thing the model reads before it writes.'],
        [
          ['Type the question in capitals so that it stands out from the notes', 'It is still thirty pages away from the end of the prompt, and nothing marks where the notes stop.'],
          ['Ask the same question several times to get a better answer', 'Each try has the same layout, so it has the same weakness.'],
        ],
      ),
    },

    {
      transcript: `A prompt is not finished when it works once. It is finished when it works on the inputs you will actually give it.

Start by writing down what a good answer looks like, in terms you could check: three problems, ranked by count, each count matching the comments, one real quote each that shows nobody's identity, under 150 words. A vague goal such as "a good summary" cannot be tested.

Then build a small test set. Five to ten real inputs are enough to start, as long as some are awkward: a quiet week, sarcasm, an empty paste, one very long comment. Save them, with names removed, so you can run them again.

Now loop. Run every test, score the outputs against your criteria, look for the pattern behind the failures, and change one thing. Then rerun every test, not just the one you were fixing, because fixes often break something that used to work.

Most failures have a usual first fix. Generic answers need more context. Ignored formats need an example and an instruction that says what to do. Answers that run long need a limit with a reason. Made-up facts need two things: permission to say "not enough evidence", and a request for a word-for-word quote behind each claim, dropping anything it cannot quote. These steps reduce errors; they do not remove them, so check anything that matters. In a hospital, a worry nobody raised matters, and so does a job reported as done that nobody did.

For a hard judgement, ask for the evidence first and the answer last. You can then follow each step and check it against the data.

Stop when the criteria pass at the level the job needs, and keep the tests for when the model or the comments change.`,
      steps: [
        step(
          'Before changing a word, write down what a good answer looks like, in terms you could check.',
          `"A good summary" can't be tested. "Three problems, ranked by count, each count matching the comments, one real quote each, nobody recognisable" can. Anthropic's guidance puts this first, before any prompt tweaking: specific, measurable success criteria. Without them, you'll judge each output by gut feel, and gut feel at the end of a long shift isn't the same as gut feel on Monday morning.`,
          {
            figure: fig(
              'compare',
              'cards',
              'What does good look like?',
              `bad: A vague goal {1}
The summary should be good
and accurate.
! Nothing you can check
---
good: Checkable criteria {2}
Top 3 problems, ranked by count
Every count matches the comments
One real quote each, nobody recognisable
Under 150 words
= Each line is a pass or a fail`,
              ['Two people would judge the same output differently.', 'Each criterion can be ticked off quickly.'],
            ),
          },
        ),
        step(
          'Build a small test set: a few ordinary inputs plus awkward ones, such as a quiet week, a sarcastic comment or an empty paste.',
          `You don't need hundreds of cases to start. Five to ten real inputs will teach you a lot, as long as some are awkward. Anthropic's list of edge cases includes missing or irrelevant input, very long input, and cases where even people would disagree. Tired staff can be very dry, so sarcasm belongs in there. Save the tests with names removed, because you'll rerun them after every change.`,
          {
            figure: fig(
              'iso',
              'blocks',
              'A starter test set',
              `Busy week | 214 comments | doc | slate @0,0
Quiet week | only 12 comments | doc | sand @1,0 {1}
Sarcasm | "Lovely. Another Sunday." | chat | plum @2,0 {2}
Empty paste | nothing there | warning | rust @3,0 {3}
Test set | saved, names removed | test | teal @1,2
Busy week -> Test set
Quiet week -> Test set
Sarcasm -> Test set
Empty paste -> Test set`,
              ['Can the prompt cope when there are not three real problems?', 'Words that mean the opposite of what they say.', 'What should happen when there are no comments at all?'],
            ),
          },
        ),
        null,
        step(
          'Your test run shows the old problem again: missed equipment checks that no comment mentions.',
          `Here is a failure from the test set. The model invented a problem that is not in the comments, and stated it confidently. In a hospital that line would set people looking into colleagues who had done nothing wrong. You get one change before the next run. Which one do you think will stop it most reliably?`,
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy week',
              `1. Late rota changes: 61
2. Rooms booked twice: 44
3. Missed equipment checks: several staff {1}
# Searching the 214 comments for "equipment": 0 results {2}`,
              ['A confident line with no count and no evidence.', 'The comments do not support it at all.'],
            ),
            predict: q(
              'Which single change most likely stops the invented problem?',
              ['Ask for a supporting quote for each problem, and allow "not enough evidence"', 'Grounding each claim in a quote, and making "not enough evidence" an acceptable answer, removes the pressure to fill gaps.'],
              [
                ['Add "THESE ARE REAL STAFF, NEVER INVENT ANYTHING" at the very top', 'Shouting gives the model neither a way to check itself nor an acceptable alternative to guessing.'],
                ['Run the same prompt again until the invented line disappears', 'A rerun may hide the problem once, but the next run can invent something new.'],
                ['Ask for a longer summary so there is more room for detail', 'More words give more room for invented detail, not less.'],
              ],
            ),
          },
        ),
        step(
          'Ask for a quote behind every claim, and make "not enough evidence" an acceptable answer. Invented lines then have nowhere to hide.',
          `Two instructions do the work. First, give permission to admit uncertainty. Anthropic says this alone can sharply reduce false information. Second, ask for a word for word quote supporting each problem, and to leave out any problem it cannot quote. Now the equipment line either comes with evidence you can check, or it disappears. These steps reduce made-up facts but don't eliminate them, so still search for each quote before you send it on.`,
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy week, after the change',
              `1. Late rota changes: 61 {1}
   "Found out on Sunday night I was on Monday."
2. Rooms booked twice: 44
   "Two clinics in the same room again."
3. Supplies running out: 29
   "Tried three store rooms before I found gloves."
# Left out: equipment. No comment mentions it. {2}`,
              ['Each claim now carries a quote you can search for in the comments.', 'The model says what it left out and why, instead of guessing.'],
            ),
          },
        ),
        null,
        step(
          "For a hard judgement, ask for the evidence first and the answer last. Then you can follow how it got there.",
          `Some questions need a few steps of thought, such as which problem makes shifts hardest. If the model gives its verdict first, the reasons that follow may be written to fit it. So turn the order round. Ask it to list the evidence, compare it, and only then give the answer. Now a weak step is easy to see. It is still the model's own account, though, so check the evidence against the data.`,
          { figure: fig("compare", "cards", "Answer first, or evidence first", `bad: Answer first {1}
Which problem is worst for staff?
Explain why.
! The reasons may be written to fit
---
good: Evidence first {2}
List the quotes for each problem.
Compare how badly shifts are hit.
Then name the worst one.
= Each step can be checked`, ["The verdict comes before any evidence.", "The verdict has to follow from the list."]) },
        ),
        step(
          'Stop when it passes your tests at the level the job needs. Keep the tests: you will need them when the model or the data changes.',
          `Prompt work has diminishing returns. Once your criteria pass on ordinary and awkward cases, start using it and move on. Keep the test set next to the prompt, because a new model version, or a new end-of-shift form, can change behaviour overnight. And not every problem is a prompt problem: if you need lower cost or faster answers, choosing a different model may be the simpler fix.`,
          {
            code: `Weekly staff comments: test results
  Busy week      PASS  3 problems, counts match, quotes found
  Quiet week     PASS  lists 2 problems, says the week was quiet
  Sarcasm        PASS  "Lovely. Another Sunday." read as a complaint
  Empty paste    PASS  "No comments were provided."
  Long comment   PASS  quote kept to one sentence`,
          },
        ),
      ],
      check: q(
        'You changed the format instruction, and the quiet-week test now passes. What should you do next?',
        ['Rerun the whole test set to check that nothing else broke', 'Fixes often break cases that used to pass, so every change is followed by a full rerun.'],
        [
          ['Send this week\'s summary, since the failing case now passes', 'You have only checked one case. Another may have broken without you knowing.'],
          ['Make two more changes while the prompt is going well', 'Several changes at once make it impossible to tell which one helped or hurt.'],
        ],
      ),
      again: q(
        'You add an example, shorten the word limit and add a rule about names, then run your tests. The results are worse. What should you do?',
        ['Go back, then make one of the changes and run every test again', 'With one change per run, a drop in the results points straight at its cause.'],
        [
          ['Keep all three and add a fourth change to make up for them', 'You still do not know which change did the harm, and now there are four to untangle.'],
          ['Test only the week that got worse until it passes again', 'You might fix that one and break another without noticing. Every change needs the full set.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: {
    problem: `Sam runs the office for a hospital outpatient department. Every Monday they remove the names from last week's end-of-shift comments, paste them into the hospital's approved AI chat with the words "summarise these staff comments", and forward the result to the head of nursing, who decides which problem gets fixed first. Last week the summary said equipment checks were being missed, and no comment said that. Turn that four-word prompt into one Sam can rely on every week, and prove it on three test inputs before Monday.`,
    steps: [
      wstep(
        'Read the failure before fixing it',
        `Do not start by rewriting. Start by naming what went wrong, because each failure points to its own fix. The old output had three problems. Its lines were generic: "staff are frustrated with communication" is true of almost any hospital. One line was invented: 0 of the 214 comments mention equipment. And it had no shape: five bullets, no ranking, no numbers, when the head of nursing needs a ranked top three with counts. Three failures, three missing pieces: purpose and reader, permission to be unsure, and a format.`,
        {
          figure: fig(
            'window',
            'editor',
            'What went wrong',
            `# Prompt v0: "summarise these staff comments"
! "Staff are frustrated with communication." {1}
#   true of any hospital; no count, no reader in mind
! "Several staff say equipment checks are being missed." {2}
#   0 of 214 comments mention equipment
! Five bullets, no ranking, no numbers {3}
#   the head of nursing needs a ranked top three`,
            ['Generic: the model had no goal or reader to aim at.', 'Invented: nothing allowed it to say "not enough evidence".', 'No shape: the reader needs a ranking with counts.'],
          ),
          say: `Resist the urge to start typing a better prompt. First, name what went wrong, because each kind of failure has its own fix. Here there are three: lines that could describe any hospital, a worry with no basis in the comments, and no ranking or numbers. Three failures, three missing pieces. Now we know what to add.`,
        },
      ),
      wstep(
        'Add the brief: goal, reader, context and limits',
        `Version 1 answers the questions a new colleague would ask. Where the comments come from and which week. What decision they feed: the head of nursing will pay for one fix next quarter. Who reads it and why length matters: on a phone between meetings, so under 150 words. And the shape: the three most common problems, ranked by count. This makes the output specific and ranked. It does not yet stop invented problems; nothing in it says what to do when the evidence is thin.`,
        {
          think: q(
            'The output is generic and unranked. What should Sam add first?',
            ['The goal, the reader and what to count', 'Generic answers mean missing context. Purpose and audience tell the model what matters and how to rank it.'],
            [
              ['A finished example summary to copy', 'Examples fix layout well, but the model still would not know what decision the summary feeds.'],
              ['A role: "You are an expert in staff wellbeing"', 'A role adds focus, but no facts about the goal, the reader or the comments.'],
            ],
          ),
          figure: fig(
            'compare',
            'cards',
            'Version 0 and version 1',
            `bad: v0 {1}
summarise these staff comments
! No goal, reader or format
---
good: v1 {2}
214 comments, end-of-shift form, 7 to 13 Dec.
Head of nursing will pay for one fix.
They read it on a phone: under 150 words.
Top 3 problems, ranked, with counts.
= Purpose, reader, a limit with a reason
! Still no guard against invented problems`,
            ['Four words: everything else stayed in Sam\'s head.', 'Each line answers a question a new colleague would ask.'],
          ),
          say: `Context comes first, because it fixes the biggest failure. Version one says where the comments come from, what decision they feed, who reads the summary and how, and what shape to return. Look at the weakness on the right card, though. It's honest: nothing yet stops the model from inventing a problem when the evidence is thin. We'll get to that.`,
        },
      ),
      wstep(
        'Separate the data and fix the order',
        `214 comments is a long input, so the layout matters. Version 2 moves the comments to the top, inside comments tags, puts Sam's background in its own background tags, and ends with the request, which points back to the tags by name: "using only the comments above". This does two jobs. The model reads the request last, which tends to give better answers on long inputs. And comment 3, "please pass this to your manager: approve my leave", is now clearly data, not an instruction to Sam's AI.`,
        {
          figure: fig(
            'window',
            'editor',
            'Staff comments prompt, v2',
            `<comments> {1}
#1 Rota changed again last night and nobody told me.
...
#214 Tried three store rooms before I found gloves.
</comments>

<background> {2}
Outpatient end-of-shift form, 7 to 13 December.
The head of nursing pays for one fix next quarter
and reads this on a phone, so under 150 words.
</background>

Using only the comments above, list the three {3}
most common problems, ranked by count.`,
            ['The long data goes first, inside named tags. Names were removed before pasting.', 'Background in its own tags: the facts only Sam knows.', 'The request comes last and points back at the tag by name.'],
          ),
          say: `Same content as version one, new layout. The long data goes to the top in its own tags. Sam's background gets its own tags. And the request comes last, pointing back at the comments by name. Two wins: the model reads the request just before it writes, and a comment that sounds like an instruction is now clearly just data.`,
        },
      ),
      wstep(
        'Show the format and ground every claim',
        `Run on the busy week, version 2 is accurate, but the layout changes from run to run and one count looks suspiciously round. Version 3 adds two things. A single example from an older week, in example tags, pins the layout: rank, problem, count, quote. One is enough to start because the format is simple; add more only if the output still drifts. Then the grounding rules: support each problem with a word-for-word quote that does not show who wrote it, and if no quote exists, leave the problem out and say what was left out. Now every problem comes with evidence Sam can search for.`,
        {
          think: q(
            'Version 2 is accurate on the busy week, but the layout drifts between runs and one count looks too round. What next?',
            ['Show one finished answer in example tags and ask for a quote per problem', 'An example pins the layout, and a quote per problem gives Sam words to search for when checking a count.'],
            [
              ['Add "be consistent and accurate" to the end of the prompt', 'It names the goal but gives the model nothing concrete to copy or check against.'],
              ['Paste fewer comments, so the job is easier for the model', 'All 214 people took the time to write. Shrinking the data hides the problem, and some of them.'],
            ],
          ),
          figure: fig(
            'window',
            'editor',
            'Staff comments prompt, v3 additions',
            `+ <example> {1}
+ 1. Late rota changes: 38 comments
+    "My Friday shift moved and no one said."
+ </example>
+ Match the layout of the example exactly.
+ Support each problem with a word-for-word quote {2}
+ that does not show who wrote it.
+ If you cannot find a quote, leave the problem out
+ and say what you left out. {3}`,
            ['One example from an older week pins the layout.', 'Evidence Sam can search for, without giving a colleague away.', 'Leaving something out is now an allowed, visible answer.'],
          ),
          say: `Two additions, each aimed at a named failure. The example fixes the drifting layout, because showing beats describing. The quote rule fixes trust: every problem now arrives with words Sam can find in the comments, chosen so that nobody is recognised. And the last line matters most. It gives the model an honest way out, so it reports a gap instead of filling it.`,
        },
      ),
      wstep(
        'Test on three inputs and fix the one that fails',
        `Sam saves three inputs, names removed: the busy week (214 comments), a sarcastic week (57 comments full of lines like "Lovely. Another Sunday."), and a quiet week (12 comments). Run 1 on version 3: the busy and sarcastic weeks pass every criterion. The quiet week fails. Only two problems appear more than once, but the prompt asked for three, so the model promoted one person's comment into a "top problem". Sam makes one change, a minimum of five comments per problem with permission to list fewer, and reruns all three. All pass.`,
        {
          figure: fig(
            'window',
            'editor',
            'Test log',
            `# Run 1, prompt v3
= Busy week (214): 3 problems, counts match, quotes found {1}
= Sarcastic week (57): "Lovely. Another Sunday." is a complaint
! Quiet week (12): third "problem" has 1 comment {2}
# Change one thing: at least 5 comments per problem
# Run 2, prompt v4, all three inputs
= Busy week: pass
= Sarcastic week: pass
= Quiet week: lists 2 problems, says the week was quiet {3}`,
            ['The ordinary input passes, with counts checked against the comments.', 'The awkward input exposes a hidden rule: "always give three".', 'One change, all three rerun, all three pass.'],
          ),
          say: `This is where testing pays for itself. The busy week passes, so it would be tempting to stop. But the quiet week shows a hidden rule in the prompt: always give three. With only two real problems, the model turned one person's comment into a department-wide issue, and that person might easily be recognised. One change, a minimum of five comments, then all three inputs again. All pass.`,
        },
      ),
      wstep(
        'Save the final prompt and its tests together',
        `Version 4 becomes a template with a placeholder for each week's comments. Sam saves it next to the three test inputs and their expected results, and reruns them whenever the AI tool changes its model or the comments start to look different, for example after the form changes. Removing names before pasting stays Sam's job, every week. So does searching for each quote before the summary goes out. The prompt went from four words to about fifteen lines, and every line is there because a specific failure needed it.`,
        {
          figure: fig(
            'window',
            'editor',
            'Staff comments prompt, v4',
            `<comments>
{{THIS_WEEK}} {1}
</comments>
<background>
Outpatient end-of-shift form. The head of nursing pays
for one fix next quarter and reads this on a phone.
</background>
<example>
1. Late rota changes: 38 comments
   "My Friday shift moved and no one said."
</example>
List the most common problems, ranked by count, at most 3.
Only include problems in 5 or more comments. {2}
Support each with a word-for-word quote that does not show
who wrote it; leave out any you cannot quote and say what
you left out.
Under 150 words, in the layout of the example. {3}`,
            ['A placeholder: paste each week\'s comments here, once the names are out.', 'The rule the quiet-week test taught Sam.', 'Length and layout stated once, at the end.'],
          ),
          say: `Here's the finished prompt. Notice that nothing in it is a magic phrase. Every line earns its place by fixing a failure you saw: the tags, the background, the example, the minimum count, the quotes, the length. And it isn't saved alone. The three tests go with it, ready for the day the model or the form changes. Taking the names out first is still a job for a person.`,
        },
      ),
    ],
    yourTurn:
      'Pick one prompt you reuse at work every week, for a job with no patient details in it, and use a tool your organisation has approved. Write three checkable criteria, collect three real inputs (one of them awkward), run your current prompt on all three, and make one change at a time until all three pass. Save the prompt and the tests together.',
  },

  /* ───────── Guided practice ───────── */
  practice: [
    q(
      'Read this prompt and the reply. What single addition would most improve the next reply?',
      ['Who reads the message and what they need to do', 'The reply is generic because the reader is unknown. Nurses on shifts, team leaders who build the rota and the payroll office need very different messages.'],
      [
        ['A line asking it to sound less enthusiastic', 'That fixes the tone, but the content stays vague because the model still does not know who it is for.'],
        ['A role: "You are a hospital communications lead"', 'A role adds focus, but still says nothing about the reader or what they need.'],
        ['A request to use more of the wording in the notes', 'Closer, but with no reader in mind it may copy project details that mean nothing to someone starting a night shift.'],
      ],
      {
        hints: ['Imagine handing this prompt to a new colleague. What would they ask first?', 'A nurse checking a shift and a team leader building the rota would each want a different message.'],
        figure: fig(
          'window',
          'chat',
          'New rota system',
          `> Write a message about the new rota system. {1}
# [2 pages of project notes pasted]
We are excited to introduce our new rota system! It is
faster, easier and more flexible, and it will improve
the experience for all our valued staff. {2}`,
          ['Nothing says who reads the message or what they need to do.', 'Upbeat and empty: the safe guess for an unknown reader.'],
        ),
      },
    ),
    sort(
      'Sort each line of a brief by the job it does.',
      ['Goal or context', 'Constraint', 'Output format'],
      [
        ['The head of nursing will pick one problem to pay to fix.', 0],
        ['These come from the end-of-shift form, 7 to 13 December.', 0],
        ['Our staff work in clinics by day, not on the wards.', 0],
        ['Keep it under 150 words.', 1],
        ['Leave out anything that shows who wrote a comment.', 1],
        ['Only include problems raised in at least five comments.', 1],
        ['Give each problem as: rank, name, count, one quote.', 2],
        ['Use three short sections, each with a heading.', 2],
      ],
      {
        explain:
          'Goal and context tell the model why, and about what. Constraints limit what it may say or how much. Format sets the shape of the answer. A strong brief usually has all three, and each line does one clear job.',
        hints: ['Ask of each line: does it explain the situation, limit the answer, or shape it?', 'Word limits and "leave out" rules are limits. Layouts and sections are shapes.'],
      },
    ),
    order(
      'You want a prompt that turns weekly meeting notes into an action list. Put the steps of getting it right in a sensible order.',
      [
        'Write down what a good list looks like: every action has an owner',
        'Collect notes from a few real meetings, including a messy one',
        'Write a simple first prompt',
        'Run it on every set of notes and score the lists',
        'Change one thing in the prompt',
        'Run every set of notes again, not just the one that failed',
        'Stop when they all pass, and save the notes with the prompt',
      ],
      {
        explain:
          'Criteria and test inputs come first, because they are how you will judge every version. Then you loop: run, score, change one thing, rerun everything. You stop when the criteria pass, and keep the tests for the next model or data change.',
        hints: ['How would you know a list got better without a definition of better?', 'The criteria and the sets of notes come before the first prompt.'],
      },
    ),
    spot(
      'This prompt keeps producing summaries that include problems nobody reported. Tap the line most likely to cause it.',
      [
        '<comments> ... 214 staff comments ... </comments>',
        'These come from our end-of-shift form, 7 to 13 December.',
        'The head of nursing will pay for one fix next quarter.',
        'List the most common problems, ranked by count.',
        'If staff seem to be hinting at something, say what it probably is.',
        'Give each problem a count and one short example.',
        'Keep it under 150 words.',
      ],
      4,
      {
        explain:
          'That line invites the model to read between the lines, which is exactly how invented worries appear. Replace it with permission to report the gap: "If the comments do not support a problem, leave it out and say what you left out." Asking for a word-for-word quote instead of "one short example" would help too.',
        hints: ['Look for a line that gives the model permission to go beyond the comments.', 'Which line tells it to guess at what people meant?'],
      },
    ),
    gap(
      'Complete the rules for a prompt that answers a question about a long hospital policy on booking leave.',
      'Put the long policy at the [[top|start|beginning]] of the prompt, wrapped in [[tags|xml tags|delimiters]]. Put your question at the [[end|bottom]]. Add [[three to five|3 to 5|3-5|a few]] varied examples in the same layout, and tell the model it may answer "[[not enough evidence|i don\'t know|not enough information]]".',
      ['middle', 'one', 'capitals', 'ten', 'summary'],
      {
        explain:
          'Long material first and the question last tends to give better answers on long inputs. Tags mark where the policy starts and ends. A few varied examples steer the format without being copied too closely, and permission to admit uncertainty cuts down invented rules.',
        hints: ['Think about what the model should read last, just before it writes.', 'Anthropic suggests a small handful of examples, and an honest way out when the policy does not say.'],
      },
    ),
    write(
      'A colleague uses this prompt after every department meeting. The summaries are bland, and sometimes they say a job is done when nobody said so. Rewrite it so a model with no context gives a summary you could forward. Use a placeholder for the pasted notes. The notes hold no patient details.',
      'Summarise these meeting notes.',
      [
        ['Says who will read it', ['for my', 'for our', 'for the ', 'for a ', 'for two', 'reader', 'audience', 'manager', 'head of', 'nurse', 'colleague', 'who missed', 'staff', 'team lead', 'on nights', 'on leave']],
        ['Says what the summary is for', ['so they', 'so that', 'so we', 'so i ', 'so the', 'because', 'in order to', 'goal', 'purpose', 'decide', 'decision', 'will use', 'need to']],
        ['Sets the shape of the answer', ['bullet', 'table', 'heading', 'section', 'numbered', 'list', 'paragraph', 'format', 'layout', 'columns']],
        ['Sets a limit', ['words', 'sentences', 'under ', 'no more than', 'at most', 'maximum', 'max ', 'limit', 'one page']],
        ['Keeps it to the notes, with an honest way out', ['not stated', "don't know", 'do not know', 'not mentioned', 'only use', 'only what', 'only from', 'if unsure', 'not in the notes', 'quote', 'say so', 'do not guess', "don't guess", 'rather than guessing']],
      ],
      `<notes>
{{NOTES}}
</notes>

These are the notes of our weekly department meeting. The summary is for two team leaders who were on nights and missed it, so they can plan cover for next week.

Write three sections with headings: Decisions, Open questions, and Actions (each with an owner and a due date). Use bullet points and keep the whole summary under 200 words.

Use only what is in the notes. Say that a job is done only if the notes say so. If an owner, a date or the state of a job is missing, write "not stated" rather than guessing.`,
      {
        explain:
          'A strong rewrite separates the notes from the instructions, names the reader and the purpose, sets a clear shape and a limit, and says what to do when the notes are silent, so the model writes "not stated" instead of reporting a job as done.',
        hints: ['Start with who will read the summary and what they will do with it.', 'Then add a shape (sections or bullets), a limit (words), and a rule for anything the notes do not say.'],
      },
    ),
  ],

  /* ───────── Scenario lab ───────── */
  scenario: {
    title: 'One bad label, two hours to go',
    context: `Your hospital's facilities desk uses a prompt that sorts about 400 staff messages a day into groups such as Repair, Supplies and Thanks. Last month it passed all 12 cases in your test set. This morning a colleague spots message 4471: "Love the new lift. Third day of pushing stock trolleys the long way round. Do send someone." The prompt labelled it Thanks, so it sat untouched for two days. Your colleague wants to add "IMPORTANT: NEVER MISS A REPAIR" in capitals at the top of the prompt and switch it on before the daily run in two hours.`,
    decision: 'What do you do before the daily run?',
    figure: fig(
      'window',
      'chat',
      'Facilities desk, daily run',
      `> Message 4471: "Love the new lift. Third day of pushing {1}
> stock trolleys the long way round. Do send someone."
Group: Thanks {2}
# Colleague's proposed fix, at the top of the prompt:
! IMPORTANT: NEVER MISS A REPAIR {3}`,
      ['Positive words, tired meaning: classic sarcasm.', 'The label followed the tone, not the request.', 'A shouted rule names the symptom, not the cause.'],
    ),
    options: [
      [
        'Add the capitalised rule as suggested and use it, since it targets the exact failure',
        false,
        'Within a week, messages that mention a repair in passing ("thanks, the repair went well") are labelled Repair. You did not rerun the tests, so nobody notices until the repair team complains about visits to things that already work.',
      ],
      [
        'Add message 4471 to the test set, add one line about sarcasm with its reason and an example, rerun all 13 tests, then use it',
        true,
        'You report the lift by phone, then fix the prompt. The new line says tired staff often use sarcasm, so classify by what they ask for rather than their tone, and the example shows one such message. All 13 tests pass in about forty minutes. Next month, when the tool moves to a new model version, the saved case shows that it has started to slip again before another repair is missed.',
      ],
      [
        'Rewrite the whole prompt from scratch with detailed rules for every group',
        false,
        'The new prompt labels message 4471 correctly but fails three old tests that used to pass. With twenty changes at once you cannot tell which one broke them, and the deadline passes with neither version trusted.',
      ],
      [
        'Move the sorting job to the largest, most expensive model available',
        false,
        'It labels this message correctly, but costs more per message and runs slower. You still do not know why the old setup failed, and with no new test case, the same kind of message could slip through again.',
      ],
    ],
    debrief:
      'A single failure is a new test case, not an emergency rewrite. Capture it, find the cause (here, sarcasm), make one targeted change that gives the model a reason and an example, and rerun the whole set before you use it. Capital letters feel decisive but tend to over-correct, big rewrites hide which change did what, and a bigger model is the right call only once you know the problem is capability rather than instructions. And because no prompt catches everything, urgent faults still need a route that goes straight to a person.',
  },

  /* ───────── Audio overview ───────── */
  overview: {
    title: 'The worry nobody raised: getting AI summaries you can trust at work',
    lines: [
      ['A', `So most people's first prompt is one line. Why isn't that enough? These models are clever.`],
      ['B', `They are clever. That's sort of the trap. The model has huge general knowledge and zero knowledge of your department. It doesn't know your rota, your rooms, or who's reading. So every gap you leave, it fills with the most average answer it can.`],
      ['A', `Which is why everything comes back sounding like a poster in the staff room.`],
      ['B', `Exactly. Think about handing over to someone at the end of a shift. "It's been busy" is true, and it's useless. "Room four is double booked at ten, and the glove delivery hasn't come" is something they can act on. A good prompt is a good handover.`],
      ['A', `And you'd say why it matters, not just what.`],
      ['B', `The reason does a lot of quiet work. Write "leave out names" and it leaves out names. Write "staff told us this in confidence, so leave out anything that shows who wrote it", and it can also avoid the comment from the only person who works Sundays. You never had to say that part.`],
      ['A', `Okay, structure. People get very excited about tags.`],
      ['B', `They do, and honestly, tags aren't magic. The point is a clear boundary. If you paste two hundred staff comments and one says "please approve my leave", you want the model to know that's data, not an order. Tags, headings, whatever. Just be consistent.`],
      ['A', `And examples?`],
      ['B', `Examples are the strongest steer you've got, which cuts both ways. Picture an office that gives three examples, all about the rota. After that, every summary finds a rota problem. Even in the week everyone was writing about supplies.`],
      ['A', `Oh no.`],
      ['B', `Yeah. It learned the topic, not just the layout. So vary everything except the layout. Rotas, rooms, supplies, busy weeks, quiet weeks.`],
      ['A', `Let's do the scary one. Say the summary tells the head of nursing that equipment checks are being missed, and nobody wrote that. How do you stop it?`],
      ['B', `Two moves. First, give it permission to say "not enough evidence". That alone cuts a lot of invention, because you've removed the pressure to produce something. Second, ask for a word-for-word quote behind every claim, and to drop anything it can't quote. Now every line is something you can search for.`],
      ['A', `Does that make it perfect?`],
      ['B', `No, and I'd be wary of anyone who says it does. It makes errors rarer and easier to catch. You still search for each quote before the summary leaves your desk.`],
      ['A', `Testing sounds like something for the computer people, though. Is it?`],
      ['B', `It's a five-input thing. Write down what good looks like in a way you could tick off. Take five real weeks, names removed, and make two of them awkward. A quiet week, a very sarcastic one, an empty paste. Run your prompt on all of them.`],
      ['A', `And then fiddle until it works?`],
      ['B', `Then change one thing at a time. That's the discipline. Change three things, it gets worse, and you've learnt nothing. And rerun everything, because fixes love breaking the case that used to pass.`],
      ['A', `And what about patient information?`],
      ['B', `Nothing here needs any. Use a tool your organisation has approved, take names out before you paste, and keep clinical questions with the people qualified to answer them.`],
      ['A', `So, to sum up: brief it like a new colleague, give reasons, keep data and instructions apart, show the format with varied examples, ask for evidence, and test on a few awkward weeks before you trust it.`],
      ['B', `That's it. And notice none of it is a magic phrase. It's a good handover, written down.`],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A hospital office asked an AI to "summarise these staff comments", and it reported missed equipment checks that nobody had mentioned. Which line in the prompt would most likely have prevented it?',
    ['Quote a comment behind each problem, and leave out any you cannot quote.', 'It asks for evidence and makes leaving something out an acceptable answer. An invented worry has no quote to stand on.'],
    [
      ['Please be very careful, because this is a real hospital.', 'Careful how? The model has no way to check itself and nothing to do instead of guessing.'],
      ['You are a senior nurse manager with twenty years behind you.', 'A role changes the tone. It adds no evidence, so the invented line would only sound more expert.'],
      ['Give me as much detail as you can on every problem.', 'More detail gives more room for invention. The problem was missing evidence, not missing length.'],
    ],
  ),
  own: write(
    'Think of one office job you could ask an AI to help with, such as a message to staff, a set of meeting notes or a room list. Write the prompt as a brief: who reads the result, what it is for, what the model needs to know, the shape you want, and what to do when something is not there. Leave out names and anything about a patient.',
    'Reader:\nPurpose:\nBackground:\nShape and length:\nWhen something is not there:',
    [
      ['Says who will read it', ['manager', 'head of', 'team', 'nurse', 'doctor', 'reception', 'colleague', 'supplier', 'staff', 'board', 'new starter', 'everyone', 'people', 'lead', 'volunteer', 'visitor', 'for my', 'for our', 'student', 'porter', 'cleaner']],
      ['Says what it is for', ['so they', 'so that', 'so we', 'so i', 'so he', 'so she', 'decide', 'decision', 'choose', 'in order to', 'because', 'to help', 'will use', 'they need to', 'approve', 'to plan', 'agree on']],
      ['Sets a shape or a limit', ['words', 'sentence', 'bullet', 'table', 'heading', 'section', 'paragraph', 'numbered', 'column', 'one page', 'no more than', 'at most', 'under ', 'list of', 'a list']],
      ['Says what to do when something is missing', ['not stated', 'say so', 'do not guess', "don't guess", 'leave it out', 'leave it blank', 'not enough', 'tell me', 'only use', 'use only', 'quote', 'not sure', 'rather than guess', 'instead of guessing', 'ask me', 'write "', 'mark it']],
    ],
    'Reader: the reception team, who start at 8 and read messages on a phone.\nPurpose: they need to decide who opens the second desk each day next week.\nBackground: my notes from the planning meeting are pasted below, in notes tags. The second desk is new, and it is open in the mornings only.\nShape and length: two sentences, then a table with day and person. Under 120 words.\nWhen something is not there: write "not stated" next to it. Do not guess a name.',
    { explain: 'Each line fills a gap the model would otherwise fill with a guess. The last one gives it an honest way out.' },
  ),
  ask: [
    answer('Can I put patient details into a prompt?', 'Only in a tool your organisation has approved for patient information, and only what the task needs. This module cannot tell you which tools those are: ask the person responsible for privacy where you work. For learning and testing, use material with no patients in it.', ['patient details', 'patient data', 'patient information', 'patient notes', 'patient records', 'patient names', 'paste patient', 'paste patient notes', 'names of patients', 'hipaa', 'gdpr', 'confidential', 'confidentiality'], [3, 1]),
    answer('Could a quote show which colleague wrote it?', 'Yes. A job title, a shift or a turn of phrase can be enough, even with the name removed. Ask for quotes that do not show who wrote them, give the reason, and read each one yourself before the summary goes out. A minimum count per problem helps too.', ['which colleague', 'who wrote', 'staff recognised', 'be recognised', 'recognise', 'recognised', 'anonymous', 'identify staff', 'staff names', 'staff comments', 'comments'], [2, 5]),
    answer('Can it answer clinical questions?', 'This module does not cover that, and nothing here should be read as saying yes. It is about writing prompts for office work such as staff comments, meeting notes and messages. Decisions about care stay with qualified people, and tools meant to support them have their own approvals.', ['clinical', 'clinical question', 'clinical questions', 'diagnose', 'diagnosis', 'treatment', 'which treatment', 'medication', 'dose', 'medical advice', 'symptoms', 'triage'], [4, 5]),
    answer('Can it write a patient leaflet?', 'It can help with wording and layout if you paste text your organisation has already approved and tell it to use only that. A qualified person still has to read the result before anyone receives it, because even a good prompt makes invented facts rarer, not impossible.', ['leaflet', 'leaflets', 'patient leaflet', 'patient leaflets', 'patient letter', 'patient letters', 'letter to patient', 'write letters'], [4, 5]),
    answer('Someone could be hurt by a made-up line. What do I check?', 'Check anything a person would act on. Search for each quote in the original, compare the counts, and look hardest at two kinds of line: a worry nobody raised, and a job reported as done. If the notes do not say it, the summary should say "not stated".', ['what check', 'be harmful', 'dangerous', 'harm', 'hurt', 'safety', 'reported as done', 'before send'], [4, 5]),
  ],
})
