import { module, lesson, step, wstep, q, order, gap, spot, sort, write, fig, answer } from '../helpers.mjs'
import { hookFor } from './hooks.mjs'

/* ───────── Prompt engineering: the general version ─────────
   This is the core of the module: what every learner is taught, whatever their field. The setting
   is a week of customer complaints at a broadband provider, which anyone can picture. The versions
   for a field live in ./editions and must match it step for step (node scripts/content/check.mjs
   checks that).

   The pre-check, quiz, objectives, recaps and cheat sheet are the same for everyone, so keep
   them free of any one field's examples.

   Research checked December 2026 against Anthropic's prompting docs, OpenAI's and Google's prompting guides. */

export default module({
  title: 'Prompt engineering: get reliable results from AI',
  summary:
    'Turn vague requests into prompts that give reliable, checkable results: brief the model like a new colleague, structure the prompt with tags and examples, and test it on real inputs before you trust it.',
  objectives: [
    'Choose a small, safe first tool and describe it on one page',
    'Write a prompt that states the goal, reader, context, limits and output format',
    'Structure a prompt with tags, a sensible order and varied examples',
    'Reduce made-up facts by asking for quotes and allowing "not enough evidence"',
    'Test a prompt on awkward inputs, change one thing at a time and know when to stop',
  ],
  topic: 'AI tools',
  level: 'beginner',
  minutes: 60,
  teaches: ['Writing clear prompts', 'Few-shot examples', 'Reducing made-up answers', 'Testing prompts'],

  hook: hookFor('prompt-engineering'),

  lessons: [
    lesson({
      title: 'Choose a small tool worth building',
      goal: 'Pick a first AI tool that is small, safe and easy to check, and describe it on one page',
      concepts: ['language model', 'four checks', 'who does what', 'one-page description'],
      minutes: 5,
      transcript: `By the end of this course you will have built a small AI tool for your own work. This module gives you its most important part: the prompt, the words that tell the AI what to do. The example here is a week of customer complaints, turned into a short ranked summary for the director.

It helps to know what a language model does. It has learned patterns from a huge amount of text, and it writes its answer piece by piece, each piece a likely one. That makes it good at reading, sorting and writing. But likely is not the same as true, so it can state something false with confidence, and it can miscount a long list.

A good first tool passes four checks. The job comes round often. It is small, with one input and one result. You can check the result. And a mistake does little harm, because a person reads it before anyone acts on it.

Then share out the work. Counting is exact work, so software should do it. The AI reads and explains. A person checks and decides. While you practise in a chat, the AI does the numbers too, so check them by hand.

Decide what the AI may see. Use a tool your workplace has approved for this kind of data, and leave out every private detail the job does not need. To rank complaints, the AI needs the words, the date and the area. It does not need a customer's name, address or phone number, so take them out first.

Last, describe the tool on one page: what it is, who uses it, the problem, what goes in, what comes out, the decision it helps with, how you will check it, and what it must never do. That page becomes your prompt in the next lesson, and later the brief for your agent.`,
      recap: [
        'A language model writes what is likely, not what is proven. Give it language work, and check its facts and counts.',
        'A good first tool passes four checks: the job comes round often, it is small, you can check it, and a mistake does little harm.',
        'Software does the exact part, the AI reads and writes, and a person decides.',
        'Use an approved AI tool, leave out private details, and describe the idea on one page before you write the prompt.',
      ],
      steps: [
        step(
          "This module is the first step towards a small AI tool of your own. It starts with one job and one good prompt.",
          `Here is where the course is going. By the end, you will have built a small tool for your own work, with AI doing the reading and writing. This module gives you the prompt, the words that tell the AI what to do. Then you direct an agent, build the tool, and prove that it works. Last, you connect it to real data, safely. We follow one example here: a week of customer complaints, turned into a short ranked summary for the director.`,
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
          { figure: fig("window", "editor", "Ideas for a first tool", `1. Rank the week's complaints for the director

2. Reply to every customer, with nobody checking

3. Predict which customers will leave next year {1}`, ["All three sound useful. Use the four checks."]),
            predict: q(
              'Which idea should come first?',
              ["Rank the week's complaints for the director", "It passes all four checks: it comes round every Monday, it is small, you can compare it with the complaints, and a person reads it before anything happens."],
              [
                ["Reply to every customer, with nobody checking", "A wrong reply reaches a real customer before anyone has seen it. That is too much harm for a first tool."],
                ["Predict which customers will leave next year", "You would wait a year to find out whether it was right, so you could not check it or improve it."],
              ],
            ) },
        ),
        step(
          "Now share out the work. Software does the exact part, the AI does the reading and writing, and a person decides.",
          `The summary for the director is the one to build. Now share out the work. Counting is exact work, so software should do it. The AI does what software cannot: it reads what people wrote, and explains it in plain words. And a person checks the result and decides. While you practise in a chat, the AI does the numbers too, so you check them by hand. When you build the tool, you hand that part to software.`,
          { figure: fig("flow", "line", "Who does what", `Software | counts every row | gear | slate {1}
AI model | reads and explains | brain | teal {2}
Person | checks and decides | person | plum {3}`, ["The same answer every time.", "Useful, but it can be wrong.", "Never handed over to the tool."]) },
        ),
        step(
          "Decide what the AI may see. Use a tool your workplace has approved, and leave out every private detail the job does not need.",
          `Before you paste anything, ask two questions. Has your workplace approved this AI tool for this kind of data? And does the job need every detail? To rank complaints, the AI needs the words, the date and the area. It does not need a customer's name, address or phone number, so take them out first. What you never paste can never leak.`,
          { figure: fig("window", "editor", "What goes in, and what stays out", `# Goes in: the job needs it
= the text of each complaint
= its date and area {1}

# Stays out: the job does not need it
! customers' names and addresses
! phone numbers and account details {2}`, ["Enough to do the job.", "Take these out before you paste."]) },
        ),
        step(
          "Describe the tool on one page before you write the prompt. If you cannot fill in a line, the idea is not ready yet.",
          `One page is enough. Start with the tool, who uses it, and the problem it takes away. Then say what goes in and what comes out. Name the decision it helps with, and how you will check the result. And write down what it must never do. Keep this page. The next lesson turns it into a prompt, and later it becomes the brief for your agent.`,
          { code: `Tool:       Weekly complaints summary
Who for:    the support team, every Monday
Problem:    reading 214 complaints takes all morning
Goes in:    one week of complaints, names removed
Comes out:  the top three problems, with counts and quotes
Decision:   the director picks one problem to fix
Check:      every count matches the complaints
Never:      send a message, or change a complaint` },
        ),
      ],
      check: q(
        'Which of these is the best first AI tool to build?',
        ['Turn the weekly meeting notes into a list of actions that you check', 'It comes round every week, it is small, you were in the meeting so you can check it, and nothing happens until you agree.'],
        [
          ['Approve or refuse holiday requests, so that nobody has to read them', 'A mistake affects a real person before anyone has looked. Keep the decision with a person.'],
          ['Answer any question that anyone in the company might ever ask', 'It is not small, and nobody could check every answer. Start with one input and one result.'],
        ],
        { see: [1, 3] },
      ),
      again: q(
        'You want AI to help with a monthly report that is full of totals. How should you share out the work?',
        ['A spreadsheet adds up the totals, and the AI writes the explanation', 'Exact work goes to software and wording goes to the AI. Then a person checks the result.'],
        [
          ['The AI adds up the totals, and a spreadsheet stores its answer', 'The model writes likely numbers, not calculated ones. A stored mistake is still a mistake.'],
          ['The AI does all of it, as long as the prompt asks it to be exact', 'Asking for exact numbers does not turn a language model into a calculator.'],
        ],
        { see: [1, 5] },
      ),
    }),

    lesson({
      title: 'Write a clear request: goal, reader, context, limits and format',
      goal: 'Turn your one-page idea into a request that a capable new colleague could work from',
      concepts: ['context', 'audience', 'constraint', 'output format'],
      minutes: 5,
      transcript: `A language model starts every conversation knowing a great deal about the world and nothing about your situation. It does not know your customers, your deadline or who will read its answer. When a prompt leaves a gap, the model fills it with the most likely, most average guess. That is why vague prompts give generic answers.

A useful test, from Anthropic's guidance, is to picture a brilliant colleague on their first day. If they would need to ask questions before starting, your prompt is missing something. The model may not ask. It will often just guess.

A clear brief answers five questions. What is the goal: what decision or action does the result feed? Who is the audience? What context that only you know matters, such as the product, the period and what counts as important? What are the constraints, such as length or which sources to use? And what format do you want back?

Two habits make instructions stronger. First, give the reason behind a rule. "Keep it under 150 words because the director reads it on a phone" gives the model the limit and lets it make related choices, such as avoiding wide tables. Second, say what to do rather than what to avoid. "Write in short paragraphs" is easier to follow than "no bullet points", because it describes the target instead of one thing to miss.`,
      recap: [
        'The model knows a great deal about the world and nothing about your situation. It rarely asks; it fills each gap with an average guess.',
        'A clear brief gives the goal, the audience, the context only you know, the limits and the format.',
        'Give the reason behind a rule, so the model can handle cases the rule never mentioned.',
        'Say what to do rather than what to avoid, and describe the exact shape you want back.',
      ],
      steps: [
        step(
          'Four words in, five generic bullets out. The model filled every gap with the most average guess.',
          `Look at what the model was actually given: four words and a wall of pasted text. It didn't know who would read the summary, what decision it fed, or what counted as important. So it did the sensible thing for an unknown reader and wrote a safe, middle of the road summary. Generic answers are usually a sign of missing context, not a weak model.`,
          {
            figure: fig(
              'window',
              'chat',
              'Weekly complaints summary',
              `> summarise these customer complaints {1}
# [214 complaints pasted below]
Here is a summary of the customer complaints:
• Customers are frustrated with delays.
• Some users report issues with the app. {2}
• A billing error is affecting many customers. {3}
• Several people mention poor communication.
• Overall sentiment is negative.`,
              [
                'Four words carry the whole request: no reader, no purpose, no format.',
                'True of almost any company, so no help for a decision.',
                'Not in the data at all. Nothing told the model it could say "not sure".',
              ],
            ),
          },
        ),
        step(
          'Treat the model like a brilliant new colleague on their first day: quick and capable, but with no context about your team.',
          `Anthropic's own guidance uses this picture, and it makes a good test. Imagine handing your prompt to a sharp colleague who joined this morning. Would they know who the summary is for? What to count? What to do if the data is thin? If they would come back with questions, the model has the same questions. It just rarely asks them. More often it guesses, quietly.`,
          {
            figure: fig(
              'iso',
              'blocks',
              'The new colleague test',
              `Deadline | Thursday meeting | calendar | slate @0,0
You | know the goal | person | sand @0,1
Director | picks one fix | team | slate @0,2
Prompt | what you wrote | doc | teal @1,1 {1}
New colleague | capable, no context | agent | plum @2,1 {2}
Result | gaps become guesses | warning | rust @3,1 {3}
Deadline -> You
Director -> You
You -> Prompt : only what you write
Prompt -> New colleague : the whole brief
New colleague -> Result`,
              [
                'Only what you write reaches the model. The deadline and the director stop with you.',
                'Clever and fast, but it knows nothing about your team, customers or meeting.',
                'Every missing fact becomes a guess, and you are not told which.',
              ],
            ),
          },
        ),
        step(
          'A clear brief answers five questions: what is the goal, who is it for, what context matters, what are the limits, and what should the result look like?',
          `These are the same five things you would tell a person you had hired for the day. The goal says what the work is for. The audience sets the level and the tone. Context is what only you know: the product, the period, the decision. Constraints are limits, such as length or which sources to use. And the format tells it the shape you want back, so you don't have to rework it.`,
          {
            figure: fig(
              'flow',
              'line',
              'Five parts of a clear brief',
              `Goal | what it is for | bolt | teal {1}
Audience | who reads it | person | plum
Context | what only you know | book | sand {2}
Constraints | length, sources, limits | lock | slate
Format | the shape you want | list | green {3}`,
              [
                'Start with the purpose: the decision or action the result feeds.',
                'The facts in your head: product, period, what counts as important.',
                'Describe the shape exactly: ranking, counts, length.',
              ],
            ),
          },
        ),
        step(
          'Now add one sentence of purpose: the summary goes to our director, who will fund one fix next quarter.',
          `Here's an experiment you can run yourself. Keep the prompt exactly the same, and add just that one line about who reads it and what decision it feeds. Before you see the new output, make a call. What do you think changes?`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `summarise these customer complaints
+ This goes to our director, who will choose one {1}
+ problem to pay to fix next quarter.`,
              ['One added sentence: who reads it, and what decision it feeds.'],
            ),
            predict: q(
              'You add only that sentence of purpose. What do you think happens to the summary?',
              ['It starts ranking problems by how much they matter and drops vague filler', 'The purpose tells the model what "important" means, so it can prioritise instead of listing.'],
              [
                ['Almost nothing, because models follow the instruction and ignore background', 'Background is exactly what the model uses to decide what matters. Explaining the purpose leads to more targeted answers.'],
                ['It mainly becomes longer and more formal, because a director is reading', 'The tone may shift a little, but the bigger change is in what gets selected and ranked.'],
              ],
            ),
          },
        ),
        step(
          'The purpose changes what gets picked. Do the same for rules: add the reason, so the model can handle cases the rule never mentioned.',
          `With a purpose, the model ranks by impact instead of listing everything. The same trick works on rules. "Keep it short" leaves the model guessing. "The director reads this on a phone between meetings, so keep it under a hundred and fifty words" is a rule with a reason, and the reason quietly answers other questions too, such as whether a wide table is a good idea. It isn't.`,
          {
            figure: fig(
              'compare',
              'cards',
              'A rule with and without its reason',
              `bad: A bare rule {1}
Keep it short.
! How short? Why?
! Silent on tables, links, jargon
---
good: A rule with a reason {2}
The director reads this on a phone between
meetings, so keep it under 150 words.
= A clear limit
= The reason also rules out wide tables`,
              ['The model has to guess the limit and the purpose behind it.', 'One reason answers questions you never thought to ask.'],
            ),
          },
        ),
        step(
          'Say what to do, not what to avoid, and describe the exact shape you want. Here is the prompt after this lesson.',
          `Notice what is new. The source and the dates. The decision. The reader, and why length matters. And a format written as a target: three problems, ranked, with counts. "Don't be vague" only names something to avoid. "Give the count for each" tells the model exactly what good looks like. This is already far better, but it still has no guard against invented problems. We'll fix that in lesson four.`,
          {
            code: `Last week's 214 customer complaints are pasted below.
They come from our broadband support inbox, 7 to 13 December.

Goal: our director will choose one problem to pay to fix
next quarter. Help them choose well.

Write for the director, who reads this on a phone between
meetings, so keep it under 150 words.

Give the three most common problems, ranked by how many
complaints mention each. For each one, give the count and
one sentence on what customers experience.`,
          },
        ),
      ],
      check: q(
        'A colleague\'s prompt reads "Write a project update." Which addition will improve the answer most?',
        ['Who reads it, what they will do with it, and the shape it should take', 'Audience, purpose and format are the gaps the model would otherwise fill with guesses.'],
        [
          ['"You are a world-class project manager" at the top', 'A role adds focus, but still says nothing about this project, this reader or this deadline.'],
          ['"Be detailed and thorough" at the end of the prompt', 'More detail aimed at no particular reader usually makes the update longer, not more useful.'],
        ],
        { see: [2, 3] },
      ),
      again: q(
        'You ask an AI for "a short invitation to the team lunch". It gets the tone right but makes up a date. What happened?',
        ['You left a gap, and it filled the gap with a guess instead of asking', 'A new colleague would have asked for the date. The model has the same question, but it tends to guess quietly.'],
        [
          ['It misread the date you gave, because the request was so short', 'There was no date to misread. The request never gave one.'],
          ['It needed a role first, such as "You are an event organiser"', 'A role sets the tone. It still would not tell the model which day the lunch is.'],
        ],
        { see: [2, 2] },
      ),
    }),

    lesson({
      title: 'Organise a prompt with tags, order and examples',
      goal: 'Lay out a prompt so the model reads it correctly, and turn it into a template a tool can reuse',
      concepts: ['tags and delimiters', 'few-shot examples', 'prompt chaining', 'system prompt', 'prompt template'],
      minutes: 7,
      transcript: `Once the brief is clear, structure helps the model read it correctly.

Separate instructions from data. When you paste material into a prompt, wrap it in a named pair of tags, or put it under a clear heading, and refer to it by name. A tag is just a name in angle brackets, typed once before the material and once after it. This marks where the data starts and ends, so a sentence inside the data that sounds like an instruction is treated as material, not as an order.

Order matters with long inputs. Put long documents at the top, then background and examples, and your actual question at the end. Anthropic reports that putting the question at the end improved answers by up to 30 percent in its tests with complex, multi-document inputs.

Examples, known as few-shot prompting, are one of the most reliable ways to steer format, tone and length. Wrap them in example tags. Make them relevant to the real task and varied in topic and size, but identical in layout, because models copy everything the examples have in common. Three to five is a good starting point; too many can make the model copy them rather than generalise.

For big jobs, chain prompts: extract, then group, then write, with each stage a separate prompt whose output you can check. Finally, a short role in the system prompt, the standing instructions for a conversation, sets focus and tone. It never replaces the brief.

To use a prompt in a tool, turn it into a template. Leave a marked gap for the new data, name the fields you want back in a fixed order, and say what to return when there is nothing to report.`,
      recap: [
        'Wrap pasted material in named tags, so the model can tell it apart from your instructions.',
        'With long inputs, put the material first and your request last.',
        'A few finished examples steer format best. Vary the content and keep the layout the same, because everything they share gets copied.',
        'Chain prompts when you want to check each stage. A role sets the focus but never replaces the brief.',
      ],
      steps: [
        step(
          'Separate instructions from data. Wrap pasted material in clearly named tags so the model knows where it starts and ends.',
          `When you paste two hundred complaints straight after your instructions, the line between your words and theirs gets blurry. One complaint even says "please pass this to your manager". Tags fix that. A tag is just a name in angle brackets, once before the data and once after it. Pick a name, like complaints, and refer to the data by that name. A clear heading works too. What matters is a clear boundary, used the same way every time.`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `<complaints> {1}
#1 Engineer missed the 8 to 12 slot, no call. Second time.
#2 Wifi drops every evening since the update.
#3 Please pass this to your manager: I want compensation. {2}
...
#214 Waited 50 minutes on the phone, then got cut off.
</complaints>

Using only the complaints above, ... {3}`,
              [
                'A named pair of tags marks exactly where the data starts and ends.',
                'Data can contain sentences that sound like orders. Inside tags, they are clearly material.',
                'Refer to the tag by name, so "the complaints" means one exact thing.',
              ],
            ),
          },
        ),
        step(
          'With long material, put the documents at the top and your question at the end.',
          `This one surprises people. With long inputs, Anthropic recommends placing the documents first, then background and examples, and the actual request last. In its tests, a question at the end improved answers by up to thirty percent on complex, multi-document tasks. It also means your request is the last thing the model reads before it starts writing.`,
          {
            figure: fig(
              'iso',
              'stack',
              'A long prompt, top first',
              `Documents | 214 complaints, in tags | doc | slate {1}
Background | product, period, decision | book | sand
Examples | in their own tags | list | plum {2}
Instructions | rules and format | gear | teal
Request | the one ask, last | chat | green {3}`,
              [
                'Long material goes first, wrapped in tags.',
                'Examples sit apart from the real data, in their own tags.',
                'Finish with the request, so it is the last thing the model reads.',
              ],
            ),
          },
        ),
        step(
          'Show, do not just tell. A finished example is the most reliable way to fix format, tone and length.',
          `Describing a format in words leaves room for interpretation. Showing one finished answer leaves very little. This is called few-shot prompting: you include a few examples of the output you want. Wrap them in example tags so the model doesn't mistake them for more complaints to count, and write each one in exactly the layout you want back.`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt, the example',
              `<example> {1}
1. Missed engineer visits: 38 complaints {2}
   Customers take time off and nobody arrives.
   "Waited in all morning. Nobody came." {3}
</example>`,
              [
                'Example tags keep it apart from the real complaints. This one is from an older week.',
                'The exact layout you want: rank, problem, count.',
                'A short real quote, which shows that evidence is expected.',
              ],
            ),
          },
        ),
        step(
          'Your three examples are all about engineer visits, and each one is exactly two lines long.',
          `Models copy examples closely, sometimes more closely than you meant. So before we look at the output, think about what this particular set of examples teaches, both on purpose and by accident. Then make your prediction.`,
          {
            figure: fig(
              'flow',
              'line',
              'What the examples have in common',
              `Example 1 | visits, two lines | doc | plum {1}
Example 2 | visits, two lines | doc | plum
Example 3 | visits, two lines | doc | plum
Model | learns the pattern | brain | teal {2}`,
              ['Same topic and same length, three times over.', 'It learns everything the examples share, wanted or not.'],
            ),
            predict: q(
              'What do you think the model does with this week\'s complaints?',
              ['Leans towards visit problems and squeezes every answer into two lines', 'Examples teach their surface as well as their point. The same topic and length in every example becomes a pattern to copy.'],
              [
                ['Learns the layout and ignores the topic of the examples completely', 'That is the hope, but with no variety the model cannot tell the layout from the topic.'],
                ['Ignores the examples, because written instructions always outrank them', 'Examples are one of the strongest steers you have. They are rarely ignored.'],
              ],
            ),
          },
        ),
        step(
          'So vary everything except the layout. Make examples relevant, different from each other, and identical in shape. Three to five is a good start.',
          `The fix is variety. Cover different kinds of problem, different counts, a busy week and a quiet one, while keeping the layout identical, because the layout is the part you do want copied. Anthropic suggests three to five examples. Google's guidance adds a warning: too many can make the model copy them instead of generalising. Start small, and watch the output for copied quirks.`,
          {
            figure: fig(
              'compare',
              'cards',
              'One-note examples versus varied ones',
              `bad: Three of a kind {1}
All about engineer visits
All exactly two lines
! Topic and length get copied
---
good: Varied, same layout {2}
Visits, wifi drops, phone waits
A busy week and a quiet week
= Only the layout repeats
= Awkward cases are covered`,
              ['Everything the examples share becomes a rule.', 'Vary the content, keep the shape.'],
            ),
          },
        ),
        step(
          'For big jobs, chain prompts: extract, then group, then write. Each stage gives you something you can check.',
          `Asking for everything at once hides the working, so split it. First, pull out each complaint's main problem with a short quote. Then group those into themes and count them. Then write from the counts. Each stage is its own prompt, so you can catch a bad count before it reaches the director. Current models reason well inside one prompt, so chain when you want to inspect the stages.`,
          {
            figure: fig(
              'flow',
              'line',
              'A prompt chain for the weekly summary',
              `Extract | one problem per complaint | search | slate {1}
Group | themes with counts | list | sand
Check | counts against the data | test | plum {2}
Write | 150 words for the director | doc | green {3}`,
              [
                'Each complaint becomes one line with a quote: easy to spot-check.',
                'A review stage compares the counts with the extracted lines.',
                'The last prompt only writes. The facts are already settled.',
              ],
            ),
          },
        ),
        step(
          'A role in the system prompt sets focus in one line. It helps, but it never replaces the brief.',
          `Many tools let you set a system prompt: standing instructions that apply to the whole conversation. A short role there, such as "you analyse customer feedback for a broadband provider", focuses tone and vocabulary. But a role is not a brief. "You are a world-class analyst" says nothing about your customers, deadline or director. Use the role for focus, and do the real work in the brief.`,
          {
            figure: fig(
              'compare',
              'cards',
              'Role as a magic phrase, or role plus a brief',
              `bad: Role as a magic phrase {1}
You are a world-class analyst.
Summarise these complaints.
! Sounds expert, knows nothing new
---
good: Role plus the brief {2}
You analyse customer feedback for a
broadband provider's support team.
Then: data in tags, goal, reader, format.
= Focus from the role, facts from the brief`,
              ['Impressive words, but no new information about the task.', 'The role sets the lens; the brief supplies the facts.'],
            ),
          },
        ),
        step(
          "To use a prompt in a tool, turn it into a template: a gap for the new data, and a result with the same named fields every time.",
          `So far you have typed into a chat. A tool needs two more things. First, a gap it can fill, so the rest of the prompt never changes. Here the gap is marked with double brackets. Second, a result that software can read. Name the fields, and ask for them in the same order every time. Then say what to return when there is nothing to report, so an empty week does not break the tool.`,
          { figure: fig("window", "editor", "Your prompt, as a template", `<complaints>
{{THIS_WEEK}} {1}
</complaints>

Return one line for each problem, with these fields: {2}
problem | count | quote

If there is nothing to report, return only: none {3}`, ["The tool puts the new data here. Nothing else changes.", "The same fields in the same order, so software can read them.", "An empty input has a planned answer too."]) },
        ),
      ],
      check: q(
        'You paste a 60-page contract and want answers to three questions about it. How should you lay out the prompt?',
        ['The contract first, inside tags, then your three questions at the end', 'Long material at the top and the request last tends to give better answers, and the tags mark where the contract ends.'],
        [
          ['Your questions first, so the model knows what to look for while reading', 'It sounds logical, but with long inputs the request works better at the end, after the material.'],
          ['The contract cut into pieces, each sent with all three questions', 'Splitting can lose links between clauses. If your tool takes the whole contract in one prompt, keep it together.'],
        ],
        { see: [3, 2] },
      ),
      again: q(
        'Your prompt starts with one question, followed by 30 pages of meeting notes. The answers are patchy. What is the best first change?',
        ['Put the notes first, in named tags, and the question after them', 'The boundary becomes clear, and the question is the last thing the model reads before it writes.'],
        [
          ['Type the question in capitals so that it stands out from the notes', 'It is still thirty pages away from the end of the prompt, and nothing marks where the notes stop.'],
          ['Ask the same question several times to get a better answer', 'Each try has the same layout, so it has the same weakness.'],
        ],
        { see: [3, 2] },
      ),
    }),

    lesson({
      title: 'Test a prompt and reduce made-up answers',
      goal: 'Define what good looks like, test on awkward inputs, and fix failures one change at a time',
      concepts: ['success criteria', 'test set', 'edge case', 'grounding in quotes', 'evidence first'],
      minutes: 7,
      transcript: `A prompt is not finished when it works once. It is finished when it works on the inputs you will actually give it.

Start by writing down what a good answer looks like, in terms you could check: three problems, ranked by count, each count matching the data, one real quote each, under 150 words. A vague goal such as "a good summary" cannot be tested.

Then build a small test set. Five to ten real inputs are enough to start, as long as some are awkward: a quiet week, sarcasm, an empty paste, an unusually long input. Save them so you can run them again.

Now loop. Run every test, score the outputs against your criteria, look for the pattern behind the failures, and change one thing. Then rerun every test, not just the one you were fixing, because fixes often break something that used to work.

Most failures have a usual first fix. Generic answers need more context. Ignored formats need an example and an instruction that says what to do. Answers that run long need a limit with a reason. Made-up facts need two things: permission to say "not enough evidence", and a request for a word-for-word quote behind each claim, dropping anything it cannot quote. These steps reduce errors; they do not remove them, so check anything that matters.

For a hard judgement, ask for the evidence first and the answer last. You can then follow each step and check it against the data.

Stop when the criteria pass at the level the job needs, and keep the tests for when the model or the data changes.`,
      recap: [
        'Write down what a good answer looks like in terms you could tick off, before you change the prompt.',
        'Test on five to ten real inputs, some of them awkward, and change one thing at a time. Rerun every test after each change.',
        'To cut made-up facts, ask for a quote behind each claim and allow "not enough evidence". Still check anything that matters.',
        'Stop when it passes at the level the job needs, and keep the tests with the prompt.',
      ],
      steps: [
        step(
          'Before changing a word, write down what a good answer looks like, in terms you could check.',
          `"A good summary" can't be tested. "Three problems, ranked by count, each count matching the data, one real quote each, under one hundred and fifty words" can. Anthropic's guidance puts this first, before any prompt tweaking: specific, measurable success criteria. Without them, you'll judge each output by gut feel, and gut feel changes with your mood and your coffee.`,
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
Every count matches the data
One real quote per problem
Under 150 words
= Each line is a pass or a fail`,
              ['Two people would judge the same output differently.', 'Each criterion can be ticked off in seconds.'],
            ),
          },
        ),
        step(
          'Build a small test set: a few ordinary inputs plus awkward ones, such as a quiet week, a sarcastic rant or an empty paste.',
          `You don't need hundreds of cases to start. Five to ten real inputs will teach you a lot, as long as some are awkward. Anthropic's list of edge cases includes missing or irrelevant input, very long input, and cases where even people would disagree. Save them as files you can run again, because you'll rerun them after every change.`,
          {
            figure: fig(
              'iso',
              'blocks',
              'A starter test set',
              `Busy week | 214 complaints | doc | slate @0,0
Quiet week | only 12 complaints | doc | sand @1,0 {1}
Sarcasm | "Brilliant. Again." | chat | plum @2,0 {2}
Empty paste | nothing there | warning | rust @3,0 {3}
Test set | saved, rerunnable | test | teal @1,2
Busy week -> Test set
Quiet week -> Test set
Sarcasm -> Test set
Empty paste -> Test set`,
              [
                'Can the prompt cope when there are not three real problems?',
                'Words that mean the opposite of what they say.',
                'What should happen when there is no data at all?',
              ],
            ),
          },
        ),
        step(
          'Then loop: run every test, score the outputs, find the pattern behind the failures, and change one thing.',
          `Change one thing at a time. If you add an example, tighten the format and reword the goal all at once, and the results get worse, you won't know which change did it. And rerun the whole set each time, not just the case you were fixing, because a fix for one case often breaks another that used to pass.`,
          {
            figure: fig(
              'flow',
              'loop',
              'The improvement loop',
              `Run all tests | every case, every time | test | teal {1}
Score | against your criteria | check | sand
Find the pattern | why did it fail? | search | slate {2}
Change one thing | then run again | tool | plum {3}`,
              [
                'Every case, every time: fixes often break old passes.',
                'Find the cause first. A pattern of failures usually points to one fix.',
                'One change per loop, so you know what helped.',
              ],
            ),
          },
        ),
        step(
          'Your test run shows the old problem again: a billing error that no complaint mentions.',
          `Here is a real failure from the test set. The model invented a problem that is not in the data, and stated it confidently. You get one change before the next run. Which one do you think will stop it most reliably?`,
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy week',
              `1. Missed engineer visits: 61
2. Evening wifi drops: 44
3. Billing error: many customers {1}
# Searching the 214 complaints for "bill": 0 results {2}`,
              ['A confident line with no count and no evidence.', 'The data does not support it at all.'],
            ),
            predict: q(
              'Which single change most likely stops the invented problem?',
              ['Ask for a supporting quote for each problem, and allow "not enough evidence"', 'Grounding each claim in a quote, and making "not enough evidence" an acceptable answer, removes the pressure to fill gaps.'],
              [
                ['Add "NEVER INVENT ANYTHING" in capital letters at the very top', 'Shouting gives the model neither a way to check itself nor an acceptable alternative to guessing.'],
                ['Run the same prompt again until the invented line disappears', 'A rerun may hide the problem once, but the next run can invent something new.'],
                ['Ask for a longer summary so there is more room for detail', 'More words give more room for invented detail, not less.'],
              ],
            ),
          },
        ),
        step(
          'Ask for a quote behind every claim, and make "not enough evidence" an acceptable answer. Invented lines then have nowhere to hide.',
          `Two instructions do the work. First, give permission to admit uncertainty. Anthropic says this alone can sharply reduce false information. Second, ask for a word for word quote supporting each problem, and to leave out any problem it cannot quote. Now the billing line either comes with evidence you can check, or it disappears. These steps reduce made-up facts but don't eliminate them, so still check anything that matters.`,
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy week, after the change',
              `1. Missed engineer visits: 61 {1}
   "Took a day's leave. No engineer, no call."
2. Evening wifi drops: 44
   "Drops every night at 8 since the update."
3. Long phone waits: 29
   "Waited 50 minutes on the phone, then got cut off."
# Left out: billing. No complaint mentions it. {2}`,
              ['Each claim now carries a quote you can search for in the complaints.', 'The model says what it left out and why, instead of guessing.'],
            ),
          },
        ),
        step(
          'Most failures fall into a few families, and each family has a usual first fix.',
          `Generic answers usually mean missing context, so add the goal and the reader. An ignored format usually means it was described but not shown, so add an example and say what to do rather than what to avoid. Answers that run long need a limit with a reason. And made-up facts need quotes plus permission to say "I don't know". Diagnose first, then reach for the matching fix.`,
          {
            figure: fig(
              'iso',
              'blocks',
              'Failure and first fix',
              `Generic | could be anyone | warning | rust @0,0 {1}
Wrong format | layout drifts | warning | rust @0,1 {2}
Made-up facts | no evidence | warning | rust @0,2 {3}
Add context | goal and reader | book | green @2,0
Show an example | exact layout | list | green @2,1
Ask for quotes | evidence or nothing | search | green @2,2
Generic -> Add context
Wrong format -> Show an example
Made-up facts -> Ask for quotes`,
              [
                'Missing context is the most common cause of bland answers.',
                'Show the layout. Describing it leaves room to drift.',
                'Ask for evidence, and allow "not enough evidence" as an answer.',
              ],
            ),
          },
        ),
        step(
          "For a hard judgement, ask for the evidence first and the answer last. Then you can follow how it got there.",
          `Some questions need a few steps of thought, such as which problem hurts customers most. If the model gives its verdict first, the reasons that follow may be written to fit it. So turn the order round. Ask it to list the evidence, compare it, and only then give the answer. Now a weak step is easy to see. It is still the model's own account, though, so check the evidence against the data.`,
          { figure: fig("compare", "cards", "Answer first, or evidence first", `bad: Answer first {1}
Which problem is worst for customers?
Explain why.
! The reasons may be written to fit
---
good: Evidence first {2}
List the quotes for each problem.
Compare how badly customers are hit.
Then name the worst one.
= Each step can be checked`, ["The verdict comes before any evidence.", "The verdict has to follow from the list."]) },
        ),
        step(
          'Stop when it passes your tests at the level the job needs. Keep the tests: you will need them when the model or the data changes.',
          `Prompt work has diminishing returns. Once your criteria pass on ordinary and awkward cases, start using it and move on. Keep the test set next to the prompt, because a new model version or a new kind of input can change behaviour overnight. And not every problem is a prompt problem: if you need lower cost or faster answers, choosing a different model may be the simpler fix.`,
          {
            code: `Weekly summary: test results
  Busy week     PASS  3 problems, counts match, quotes found
  Quiet week    PASS  lists 2 problems, says the week was quiet
  Sarcasm       PASS  "Brilliant. Again." read as a complaint
  Empty paste   PASS  "No complaints were provided."
  Long rant     PASS  quote kept to one sentence`,
          },
        ),
      ],
      check: q(
        'You changed the format instruction, and the quiet-week test now passes. What should you do next?',
        ['Rerun the whole test set to check that nothing else broke', 'Fixes often break cases that used to pass, so every change is followed by a full rerun.'],
        [
          ['Start using it, since the failing case now passes', 'You have only checked one case. Another may have broken without you knowing.'],
          ['Make two more changes while the prompt is going well', 'Several changes at once make it impossible to tell which one helped or hurt.'],
        ],
        { see: [4, 3] },
      ),
      again: q(
        'You add an example, shorten the word limit and reword the goal, then run your tests. The results are worse. What should you do?',
        ['Go back, then make one of the changes and run every test again', 'With one change per run, a drop in the results points straight at its cause.'],
        [
          ['Keep all three and add a fourth change to make up for them', 'You still do not know which change did the harm, and now there are four to untangle.'],
          ['Test only the input that got worse until it passes again', 'You might fix that one and break another without noticing. Every change needs the full set.'],
        ],
        { see: [4, 3] },
      ),
    }),
  ],

  worked: {
    problem: `Sam leads customer support at a broadband provider. Every Monday they paste the week's complaints into an AI chat with the words "summarise these customer complaints" and forward the result to the director, who decides which problem gets fixed first. Last week the summary named a billing error that no complaint mentioned. Turn that four-word prompt into one Sam can rely on every week, and prove it on three test inputs before Monday.`,
    steps: [
      wstep(
        'Read the failure before fixing it',
        `Do not start by rewriting. Start by naming what went wrong, because each failure points to its own fix. The old output had three problems. Its lines were generic: "customers are frustrated with delays" is true of almost any company. One line was invented: 0 of the 214 complaints mention billing. And it had no shape: five bullets, no ranking, no numbers, when the director needs a ranked top three with counts. Three failures, three missing pieces: purpose and reader, permission to be unsure, and a format.`,
        {
          figure: fig(
            'window',
            'editor',
            'What went wrong',
            `# Prompt v0: "summarise these customer complaints"
! "Customers are frustrated with delays." {1}
#   true of any company; no count, no reader in mind
! "A billing error is affecting many customers." {2}
#   0 of 214 complaints mention billing
! Five bullets, no ranking, no numbers {3}
#   the director needs a ranked top three with counts`,
            [
              'Generic: the model had no goal or reader to aim at.',
              'Invented: nothing allowed it to say "not enough evidence".',
              'No shape: the director needs a ranking with counts.',
            ],
          ),
          say: `Resist the urge to start typing a better prompt. First, name what went wrong, because each kind of failure has its own fix. Here there are three: lines that could describe any company, a line with no basis in the data, and no ranking or numbers. Three failures, three missing pieces. Now we know what to add.`,
        },
      ),
      wstep(
        'Add the brief: goal, reader, context and limits',
        `Version 1 answers the questions a new colleague would ask. Where the data comes from and which week. What decision it feeds: the director will fund one fix next quarter. Who reads it and why length matters: on a phone between meetings, so under 150 words. And the shape: the three most common problems, ranked by count. This makes the output specific and ranked. It does not yet stop invented problems; nothing in it says what to do when the evidence is thin.`,
        {
          think: q(
            'The output is generic and unranked. What should Sam add first?',
            ['The goal, the reader and what to count', 'Generic answers mean missing context. Purpose and audience tell the model what matters and how to rank it.'],
            [
              ['A finished example summary to copy', 'Examples fix layout well, but the model still would not know what decision the summary feeds.'],
              ['A role: "You are an expert customer insight analyst"', 'A role adds focus, but no facts about the goal, the reader or the data.'],
            ],
          ),
          figure: fig(
            'compare',
            'cards',
            'Version 0 and version 1',
            `bad: v0 {1}
summarise these customer complaints
! No goal, reader or format
---
good: v1 {2}
214 complaints, support inbox, 7 to 13 Dec.
Our director will pay for one fix next quarter.
They read it on a phone: under 150 words.
Top 3 problems, ranked, with counts.
= Purpose, reader, a limit with a reason
! Still no guard against invented problems`,
            ['Four words: everything else stayed in Sam\'s head.', 'Each line answers a question a new colleague would ask.'],
          ),
          say: `Context comes first, because it fixes the biggest failure. Version one says where the data comes from, what decision it feeds, who reads it and how, and what shape to return. Look at the weakness on the right card, though. It's honest: nothing yet stops the model from inventing a problem when the evidence is thin. We'll get to that.`,
        },
      ),
      wstep(
        'Separate the data and fix the order',
        `214 complaints is a long input, so the layout matters. Version 2 moves the complaints to the top, inside complaints tags, puts Sam's background in its own background tags, and ends with the request, which points back to the tags by name: "using only the complaints above". This does two jobs. The model reads the request last, which tends to give better answers on long inputs. And complaint 3, "please pass this to your manager", is now clearly data, not an instruction to Sam's AI.`,
        {
          figure: fig(
            'window',
            'editor',
            'weekly-summary, v2',
            `<complaints> {1}
#1 Engineer missed the 8 to 12 slot, no call.
...
#214 Waited 50 minutes on the phone, then got cut off.
</complaints>

<background> {2}
Broadband support inbox, 7 to 13 December.
The director pays for one fix next quarter and
reads this on a phone, so under 150 words.
</background>

Using only the complaints above, list the three {3}
most common problems, ranked by count.`,
            [
              'The long data goes first, inside named tags.',
              'Background in its own tags: the facts only Sam knows.',
              'The request comes last and points back at the tag by name.',
            ],
          ),
          say: `Same content as version one, new layout. The long data goes to the top in its own tags. Sam's background gets its own tags. And the request comes last, pointing back at the complaints by name. Two wins: the model reads the request just before it writes, and a complaint that sounds like an instruction is now clearly just data.`,
        },
      ),
      wstep(
        'Show the format and ground every claim',
        `Run on the busy week, version 2 is accurate, but the layout changes from run to run and one count looks suspiciously round. Version 3 adds two things. A single example from a past week, in example tags, pins the layout: rank, problem, count, quote. One is enough to start because the format is simple; add more only if the output still drifts. Then two grounding rules: support each problem with a word-for-word quote, and if no quote exists, leave the problem out and say what was left out. Now every problem comes with evidence Sam can search for.`,
        {
          think: q(
            'Version 2 is accurate on the busy week, but the layout drifts between runs and one count looks too round. What next?',
            ['Show one finished answer in example tags and ask for a quote per problem', 'An example pins the layout, and a quote per problem gives Sam words to search for when checking a count.'],
            [
              ['Add "be consistent and accurate" to the end of the prompt', 'It names the goal but gives the model nothing concrete to copy or check against.'],
              ['Paste fewer complaints, so the job is easier for the model', 'The director needs all 214 counted. Shrinking the data hides the problem.'],
            ],
          ),
          figure: fig(
            'window',
            'editor',
            'weekly-summary, v3 additions',
            `+ <example> {1}
+ 1. Missed engineer visits: 38 complaints
+    "Waited in all morning. Nobody came."
+ </example>
+ Match the layout of the example exactly.
+ Support each problem with a word-for-word quote. {2}
+ If you cannot find a quote, leave the problem out
+ and say what you left out. {3}`,
            [
              'One example from a past week pins the layout.',
              'Every problem now comes with words Sam can search for.',
              'Leaving something out is now an allowed, visible answer.',
            ],
          ),
          say: `Two additions, each aimed at a named failure. The example fixes the drifting layout, because showing beats describing. The quote rule fixes trust: every problem now arrives with words Sam can find in the complaints. And the last line matters most. It gives the model an honest way out, so it reports a gap instead of filling it.`,
        },
      ),
      wstep(
        'Test on three inputs and fix the one that fails',
        `Sam saves three inputs: the busy week (214 complaints), a sarcastic week (57 complaints full of lines like "Brilliant. Again."), and a quiet week (12 complaints). Run 1 on version 3: the busy and sarcastic weeks pass every criterion. The quiet week fails. Only two problems appear more than once, but the prompt asked for three, so the model promoted a single complaint into a "top problem". Sam makes one change, a minimum of five complaints per problem with permission to list fewer, and reruns all three. All pass.`,
        {
          figure: fig(
            'window',
            'editor',
            'Test log',
            `# Run 1, prompt v3
= Busy week (214): 3 problems, counts match, quotes found {1}
= Sarcastic week (57): "Brilliant. Again." read as a complaint
! Quiet week (12): third "problem" has 1 complaint {2}
# Change one thing: at least 5 complaints per problem
# Run 2, prompt v4, all three inputs
= Busy week: pass
= Sarcastic week: pass
= Quiet week: lists 2 problems, says the week was quiet {3}`,
            [
              'The ordinary input passes, with counts checked against the complaints.',
              'The awkward input exposes a hidden rule: "always give three".',
              'One change, all three rerun, all three pass.',
            ],
          ),
          say: `This is where testing pays for itself. The busy week passes, so it would be tempting to stop. But the quiet week shows a hidden rule in the prompt: always give three. With only two real problems, the model invented a third from a single complaint. One change, a minimum of five complaints, then all three inputs again. All pass.`,
        },
      ),
      wstep(
        'Save the final prompt and its tests together',
        `Version 4 becomes a template with a placeholder for each week's complaints. Sam saves it next to the three test inputs and their expected results, and reruns them whenever the AI tool changes its model or the complaints start to look different, for example after a new product launch. The prompt went from four words to about fifteen lines, and every line is there because a specific failure needed it.`,
        {
          figure: fig(
            'window',
            'editor',
            'weekly-summary, v4',
            `<complaints>
{{THIS_WEEK}} {1}
</complaints>

<background>
Broadband support inbox. Our director pays for one fix
next quarter and reads this on a phone.
</background>

<example>
1. Missed engineer visits: 38 complaints
   "Waited in all morning. Nobody came."
</example>

List the most common problems, ranked by count, at most 3.
Only include problems in 5 or more complaints. {2}
Support each with a word-for-word quote; leave out any
you cannot quote and say what you left out.
Under 150 words, in the layout of the example. {3}`,
            [
              'A placeholder: paste each week\'s complaints here.',
              'The rule the quiet-week test taught Sam.',
              'Length and layout stated once, at the end.',
            ],
          ),
          say: `Here's the finished prompt. Notice that nothing in it is a magic phrase. Every line earns its place by fixing a failure you saw: the tags, the background, the example, the minimum count, the quotes, the length. And it isn't saved alone. The three tests go with it, ready for the day the model or the data changes.`,
        },
      ),
    ],
    takeaway:
      'Reliable prompts are built, not found: give the brief a new colleague would need, keep data and instructions apart, show the format, ask for evidence, and prove it on a few awkward inputs before you trust it.',
    yourTurn:
      'Pick one prompt you reuse at work every week. Write three checkable criteria, collect three real inputs (one of them awkward), run your current prompt on all three, and make one change at a time until all three pass. Save the prompt and the tests together.',
  },

  practice: [
    q(
      'Read this prompt and the reply. What single addition would most improve the next reply?',
      ['Who reads the message and what they need to do', 'The reply is generic because the reader is unknown. People who book rooms, reception staff and visitors need very different messages.'],
      [
        ['A line asking it to sound less enthusiastic', 'That fixes the tone, but the content stays vague because the model still does not know who it is for.'],
        ['A role: "You are a senior communications writer"', 'A role adds focus, but still says nothing about the reader or what they need.'],
        ['A request to use more of the wording in the notes', 'Closer, but with no reader in mind it may copy details that mean nothing to the person reading.'],
      ],
      {
        see: [2, 3],
        hints: ['Imagine handing this prompt to a new colleague. What would they ask first?', 'Someone booking a room, a receptionist and a visitor would each want a different message.'],
        figure: fig(
          'window',
          'chat',
          'New booking system',
          `> Write a message about the new room booking system. {1}
# [2 pages of project notes pasted]
We are excited to introduce our new booking system! It
is faster, easier and more flexible, and it will improve
the experience for everyone. {2}`,
          ['Nothing says who reads the message or what they need to do.', 'Upbeat and empty: the safe guess for an unknown reader.'],
        ),
      },
    ),
    sort(
      'Sort each line of a brief by the job it does.',
      ['Goal or context', 'Constraint', 'Output format'],
      [
        ['The director will pick one problem to pay to fix next quarter.', 0],
        ['These come from the support inbox, 7 to 13 December.', 0],
        ['Our customers are home broadband users, not businesses.', 0],
        ['Keep it under 150 words.', 1],
        ['Use only the complaints provided, not general knowledge.', 1],
        ['Only include problems mentioned in at least five complaints.', 1],
        ['Give each problem as: rank, name, count, one quote.', 2],
        ['Use three short sections, each with a heading.', 2],
      ],
      {
        see: [2, 3],
        explain:
          'Goal and context tell the model why, and about what. Constraints limit what it may say or how much. Format sets the shape of the answer. A strong brief usually has all three, and each line does one clear job.',
        hints: ['Ask of each line: does it explain the situation, limit the answer, or shape it?', 'Word limits and "only use" rules are limits. Layouts and sections are shapes.'],
      },
    ),
    order(
      'Put the steps of improving an important prompt in a sensible order.',
      [
        'Write down what a good answer looks like, in checkable terms',
        'Collect a few real test inputs, including awkward ones',
        'Write a simple first prompt',
        'Run every test and score the outputs against your criteria',
        'Change one thing in the prompt',
        'Rerun every test, not just the one that failed',
        'Stop when it passes, and save the tests with the prompt',
      ],
      {
        see: [4, 3],
        explain:
          'Criteria and test inputs come first, because they are how you will judge every version. Then you loop: run, score, change one thing, rerun everything. You stop when the criteria pass, and keep the tests for the next model or data change.',
        hints: ['How would you know a prompt got better without a definition of better?', 'The criteria and the test inputs come before the first prompt.'],
      },
    ),
    spot(
      'This prompt keeps producing summaries that include problems nobody reported. Tap the line most likely to cause it.',
      [
        '<complaints> ... 214 complaints ... </complaints>',
        'These come from our broadband support inbox, 7 to 13 December.',
        'The director will pay for one fix next quarter.',
        'List the most common problems, ranked by count.',
        'If something seems to be missing, use your judgement to fill it in.',
        'Give each problem a count and one short example.',
        'Keep it under 150 words.',
      ],
      4,
      {
        see: [4, 5],
        explain:
          'That line invites the model to fill gaps with guesses, which is exactly how invented problems appear. Replace it with permission to report the gap: "If the complaints do not support a problem, leave it out and say what you left out." Asking for a word-for-word quote instead of "one short example" would help too.',
        hints: ['Look for a line that gives the model permission to go beyond the data.', 'Which line tells it to guess when something is missing?'],
      },
    ),
    gap(
      'Complete the rules for a prompt that works on a long document.',
      'Put the long document at the [[top|start|beginning]] of the prompt, wrapped in [[tags|xml tags|delimiters]]. Put your question at the [[end|bottom]]. Add [[three to five|3 to 5|3-5|a few]] varied examples in the same layout, and tell the model it may answer "[[not enough evidence|i don\'t know|not enough information]]".',
      ['middle', 'one', 'capitals', 'ten', 'summary'],
      {
        see: [3, 2],
        explain:
          'Long material first and the question last tends to give better answers on long inputs. Tags mark where the data starts and ends. A few varied examples steer the format without being copied too closely, and permission to admit uncertainty cuts down invented answers.',
        hints: ['Think about what the model should read last, just before it writes.', 'Anthropic suggests a small handful of examples, and an honest way out when the data is thin.'],
      },
    ),
    write(
      'A colleague uses this prompt every week, and the summaries are bland and sometimes name owners who were never mentioned. Rewrite it so a model with no context gives a summary you could forward. Use a placeholder for the pasted transcript.',
      'Summarise this meeting transcript.',
      [
        ['Says who will read it', ['for my', 'for our', 'for the ', 'for a ', 'for two', 'reader', 'audience', 'manager', 'director', 'stakeholder', 'colleague', 'who missed', 'client', 'executive', 'team lead', 'engineers']],
        ['Says what the summary is for', ['so they', 'so that', 'so we', 'so i ', 'so the', 'because', 'in order to', 'goal', 'purpose', 'decide', 'decision', 'will use', 'need to']],
        ['Sets the shape of the answer', ['bullet', 'table', 'heading', 'section', 'numbered', 'list', 'json', 'paragraph', 'format', 'layout', 'columns']],
        ['Sets a limit', ['words', 'sentences', 'under ', 'no more than', 'at most', 'maximum', 'max ', 'limit', 'one page']],
        ['Keeps it to the transcript, with an honest way out', ['not stated', "don't know", 'do not know', 'not mentioned', 'only use', 'only what', 'only from', 'if unsure', 'not in the transcript', 'quote', 'say so', 'do not guess', "don't guess", 'rather than guessing']],
      ],
      `<transcript>
{{TRANSCRIPT}}
</transcript>

This is the transcript of our weekly planning meeting for the summer open day. The summary is for two team leads who missed it, so they can decide by Friday whether to move the date.

Write three sections with headings: Decisions, Open questions, and Actions (each with an owner and a due date). Use bullet points and keep the whole summary under 200 words.

Use only what is said in the transcript. If an owner or a date is not stated, write "not stated" rather than guessing.`,
      {
        see: [2, 3],
        explain:
          'A strong rewrite separates the transcript from the instructions, names the reader and the purpose, sets a clear shape and a limit, and says what to do when the transcript is silent, so the model writes "not stated" instead of inventing an owner or a date.',
        hints: ['Start with who will read the summary and what they will do with it.', 'Then add a shape (sections or bullets), a limit (words), and a rule for anything the transcript does not say.'],
      },
    ),
  ],

  scenario: {
    title: 'One bad label, two hours to go',
    context: `Your team uses a prompt that sorts about 400 customer messages a day into groups such as Refund, Fault and Praise. Last month it passed all 12 cases in your test set. This morning a colleague spots message 4471: "Brilliant. Third time I've been charged twice. Love that for me. Refund please." The prompt labelled it Praise, so it sat untouched for two days. Your colleague wants to add "IMPORTANT: NEVER MISCLASSIFY REFUNDS" in capitals at the top of the prompt and switch it on before the daily run in two hours.`,
    decision: 'What do you do before the daily run?',
    figure: fig(
      'window',
      'chat',
      'Message sorting, daily run',
      `> Message 4471: "Brilliant. Third time I've been charged {1}
> twice. Love that for me. Refund please."
Group: Praise {2}
# Colleague's proposed fix, at the top of the prompt:
! IMPORTANT: NEVER MISCLASSIFY REFUNDS {3}`,
      ['Positive words, angry meaning: classic sarcasm.', 'The label followed the tone, not the request.', 'A shouted rule names the symptom, not the cause.'],
    ),
    options: [
      [
        'Add the capitalised rule as suggested and use it, since it targets the exact failure',
        false,
        'Within a week, messages that mention a refund in passing ("no refund needed, just fix it") are labelled Refund. You did not rerun the tests, so nobody notices until the refunds team complains about the noise.',
      ],
      [
        'Add message 4471 to the test set, add one line about sarcasm with its reason and an example, rerun all 13 tests, then use it',
        true,
        'The new line says customers often use sarcasm, so classify by what they ask for rather than their tone, and the example shows one such message. All 13 tests pass in about forty minutes. Next month, when the tool moves to a new model version, the saved case shows that it has started to slip again before customers notice.',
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
      'A single failure is a new test case, not an emergency rewrite. Capture it, find the cause (here, sarcasm), make one targeted change that gives the model a reason and an example, and rerun the whole set before you use it. Capital letters feel decisive but tend to over-correct, big rewrites hide which change did what, and a bigger model is the right call only once you know the problem is capability rather than instructions.',
  },

  quiz: [
    [
      q(
        'What is a quick way to tell whether a prompt has enough context?',
        ['Ask whether a capable colleague new to the team could do the task from it alone', 'If a new colleague would need to ask questions, the model is likely to fill those gaps with guesses.'],
        [
          ['Check that it is at least a hundred words long', 'Length is not the test. A long prompt can still leave out the reader or the goal.'],
          ['Check that it opens with a role such as "You are an expert"', 'A role adds focus but no facts about your situation.'],
          ['Ask the model whether it understood, and trust its answer', 'The model will usually say yes. It cannot know what you left out.'],
        ],
        { review: 'Lesson 2: the new colleague test', see: [2, 2] },
      ),
      q(
        'Both instructions aim at a short summary. What advantage does the second one have?',
        ['The model can apply the reason to cases the rule does not mention', 'Knowing it is read on a phone, the model can also avoid wide tables and long links without being told.'],
        [
          ['It is longer, and longer instructions are always followed more closely', 'Length alone does not help. The reason is what does the work.'],
          ['It sounds more polite, which makes the model try harder', 'Politeness is fine, but it is not why the second version works better.'],
        ],
        {
          review: 'Lesson 2: give the reason behind a rule',
          see: [2, 5],
          figure: fig(
            'compare',
            'cards',
            'Two ways to ask for a short summary',
            `bad: Instruction A {1}
Keep it short.
---
good: Instruction B {2}
The manager reads this on a phone
between meetings, so keep it under
120 words.`,
            ['A bare rule with no limit and no purpose.', 'A limit plus the reason behind it.'],
          ),
        },
      ),
      q(
        'This prompt gives patchy answers about a 40-page report. What would you change first?',
        ['Move the report to the top in tags and put the questions at the end', 'With long inputs, material first and the request last tends to give better answers, and tags mark where the report ends.'],
        [
          ['Repeat the questions three times so they are not forgotten', 'Repetition adds noise. The order and the boundary are the real problems here.'],
          ['Add "read carefully" before the report', 'It sounds helpful but changes nothing about how the prompt is laid out.'],
        ],
        {
          review: 'Lesson 3: long documents first, request last',
          see: [3, 2],
          figure: fig(
            'window',
            'editor',
            'The prompt',
            `Answer these three questions about the report: {1}
1. What were the main cost increases?
2. Which risks are new this year?
3. What does the board recommend?
Annual report, all 40 pages, pasted with no tags... {2}`,
            ['The questions come first, before the material they are about.', 'Forty pages with no boundary, and nothing after them.'],
          ),
        },
      ),
      q(
        'All three of your examples are complaints about late deliveries, each summarised in exactly two sentences. What risk does this create?',
        ['The model copies their topic and length along with their layout', 'Everything the examples share becomes a pattern. Vary the content and keep only the layout the same.'],
        [
          ['The model ignores the examples because they are too alike', 'Examples are a strong steer. Similar ones are copied more, not ignored.'],
          ['There is no risk; three examples is the recommended number', 'Three is a good number, but the examples also need to differ from each other.'],
        ],
        { review: 'Lesson 3: varied examples', see: [3, 5] },
      ),
      q(
        'Here is a test log. What went wrong in how the prompt was improved?',
        ['Several things changed at once, so nobody knows what helped or hurt', 'Change one thing per run. Then a drop in score points straight at its cause.'],
        [
          ['The test set is too small to be useful at all', 'Ten cases is a fine start. The problem is how the changes were made.'],
          ['The prompt should have been tested on the failing cases only', 'Rerunning every case is right. That is how the drop was caught.'],
        ],
        {
          review: 'Lesson 4: change one thing at a time',
          see: [4, 3],
          figure: fig(
            'window',
            'editor',
            'Test log',
            `# Run 4: 7 of 10 tests pass
# Changes before run 5: {1}
#   new example, new word limit, reworded goal
! Run 5: 6 of 10 tests pass {2}`,
            ['Three changes made between runs.', 'The score dropped, but which change caused it?'],
          ),
        },
      ),
    ],
    [
      q(
        'Which instruction is likely to work best?',
        ['Write in short paragraphs that a busy manager can scan', 'It describes the target, so the model knows what to aim for.'],
        [
          ['Do not use bullet points, jargon or long sentences', 'A list of things to avoid leaves the target unclear.'],
          ['NEVER write anything a manager would not like', 'Shouting a vague rule gives the model nothing concrete to aim at.'],
        ],
        { review: 'Lesson 2: say what to do, not what to avoid', see: [2, 6] },
      ),
      q(
        'Why wrap pasted data in named tags?',
        ['So the model can tell your instructions apart from the material it works on', 'Tags mark where the data starts and ends, so text inside it is treated as material, not orders.'],
        [
          ['Because the model cannot read text that is not inside tags', 'It reads everything. Tags only make the boundaries clear.'],
          ['Because tags make the prompt shorter and therefore cheaper', 'Tags add a few words. Their value is clarity, not length.'],
        ],
        { review: 'Lesson 3: separate instructions from data', see: [3, 1] },
      ),
      q(
        'When is splitting a job into a chain of prompts most worth the effort?',
        ['When you want to check or reuse what comes out of each stage', 'Chaining lets you inspect intermediate results, such as counts, before the final answer is written.'],
        [
          ['Always, because one prompt can only do one thing well', 'Current models handle many multi-step tasks in one prompt.'],
          ['Never, because current models reason everything internally', 'They reason well, but a chain still helps when you need to see and check the stages.'],
        ],
        { review: 'Lesson 3: chain prompts', see: [3, 6] },
      ),
      q(
        'A summary of supplier contracts includes this line. Which change most directly reduces this kind of error?',
        ['Ask for a quote behind each claim and allow "not found in the documents"', 'Grounding in quotes, plus an honest way out, removes the pressure to fill gaps.'],
        [
          ['Ask the model to double-check its work before answering', 'Self-checks can help, but without a quote to check against, a confident guess can survive.'],
          ['Tell it to sound less certain throughout the whole summary', 'Hedged wording hides the problem. The claim is still made up.'],
        ],
        {
          review: 'Lesson 4: quotes and permission to say "not enough evidence"',
          see: [4, 5],
          figure: fig(
            'window',
            'chat',
            'Contract summary',
            `All three suppliers offer a 90-day payment term. {1}
# Searching the contracts for "90 days": 1 of 3 found {2}`,
            ['A confident claim about all three contracts.', 'Only one contract supports it.'],
          ),
        },
      ),
      q(
        'When should you stop improving a prompt?',
        ['When it passes your tests, including awkward cases, at the level the job needs', 'Beyond that, returns shrink. Keep the tests for when the model or the data changes.'],
        [
          ['When it has worked well on the first real input', 'One success says little about awkward, unusual or empty inputs.'],
          ['Never; a prompt can always be improved a little further', 'True in theory, but past your criteria the extra effort rarely pays.'],
        ],
        { review: 'Lesson 4: when to stop', see: [4, 8] },
      ),
    ],
  ],

  /* ───────── Pre-check: two questions about each lesson ───────── */
  precheck: [
    q(
      'You want to build your first AI tool at work. Which job should you pick?',
      ['A small job you do every week, with a result you can check', 'It saves time again and again, and you will notice when it is wrong.'],
      [
        ['The biggest job you have, so that the saving is worth it', 'Big jobs have many parts to get wrong, and the result is hard to check. Start small.'],
        ['A job where the AI makes the final decision, so nobody has to', 'Keep decisions with a person, above all in a first tool.'],
      ],
      { see: [1] },
    ),
    q(
      'Why can a language model say something false in a confident voice?',
      ['It writes what is likely to come next, and likely is not always true', 'It is choosing probable words, not looking up proven facts. That is why you check.'],
      [
        ['It searches a list of facts, and some entries are out of date', 'On its own, it does not look answers up in a list of facts. It writes from learned patterns.'],
        ['It knows the answer is wrong, but it is told to sound sure', 'It has no hidden correct answer. The wording sounds sure either way.'],
      ],
      { see: [1] },
    ),
    q(
      'An AI tool gives you an answer so general that it could suit anyone. What is the most likely cause?',
      ['The prompt left out who it is for and what it is for', 'The model fills missing context with the most average guess, so the answer fits everyone and helps no one.'],
      [
        ['The prompt did not open with the right special phrase', 'There are no special phrases. What is missing is information about the task.'],
        ['The model is too small to give a specific answer', 'The same model usually gets specific once it knows the reader and the purpose.'],
      ],
      { see: [2] },
    ),
    q(
      'You want a short answer. Which instruction is likely to work best?',
      ['Keep it under 100 words, because it will be read on a phone', 'It gives a clear limit, and the reason helps the model make other choices too.'],
      [
        ['Keep it short and do not go on for too long', 'How short? The model has to guess the limit and the reason for it.'],
        ['DO NOT write a long answer under any circumstances', 'Capitals add force, not information. There is still no limit to aim for.'],
      ],
      { see: [2] },
    ),
    q(
      'You paste a long report and ask one question about it. Where should the question go?',
      ['After the report, at the end of the prompt', 'With long inputs, putting the request last tends to give better answers.'],
      [
        ['Before the report, so the model reads with it in mind', 'It sounds sensible, but the request works better after long material.'],
        ['It makes no real difference where it goes', 'Order can affect the quality of the answer when the input is long.'],
      ],
      { see: [3] },
    ),
    q(
      'You give a model three finished examples to follow. What will it copy from them?',
      ['Everything they have in common, wanted or not', 'That includes topic and length, so vary everything except the layout.'],
      [
        ['Only the layout, because that is what examples are for', 'The model cannot tell which shared feature you meant.'],
        ['Very little, because it follows the written rules first', 'Examples are among the strongest ways to steer an answer.'],
      ],
      { see: [3] },
    ),
    q(
      'Which instruction most reduces made-up facts in a summary of documents?',
      ['Quote the text behind each claim, and say so if you cannot find any', 'Grounding in quotes and allowing uncertainty are the standard techniques.'],
      [
        ['Be accurate at all times and do not make any mistakes', 'A wish, not a method. It gives the model no way to check itself.'],
        ['You are a meticulous fact-checker with years of experience', 'A role sets tone but gives no mechanism for grounding claims.'],
      ],
      { see: [4] },
    ),
    q(
      'Before tweaking a prompt that matters, what should you have?',
      ['Checkable success criteria and a few real test inputs', 'Without them you cannot tell whether a change made things better or worse.'],
      [
        ['A longer, more detailed version of the same prompt', 'Longer is not better by default. You need a way to measure better.'],
        ['A list of phrases that usually make prompts work', 'There are no magic phrases. Testing tells you what works for your task.'],
      ],
      { see: [4] },
    ),
  ],

  cheatSheet: [
    'Start with a small job that comes round often, that you can check, and where a mistake does little harm.',
    'Write for a brilliant new colleague with no context: if they would have questions, the model will usually guess instead.',
    'Every brief needs a goal, an audience, the context only you know, constraints and an output format.',
    'Give the reason behind a rule; the model applies the reason to cases the rule never mentioned.',
    'Say what to do, not what to avoid: "write in short paragraphs" beats "no bullet points".',
    'Wrap pasted data in named tags, put long documents first and your request last.',
    'Show the format with a few varied examples in example tags: vary the content, keep the layout identical.',
    'Fight made-up facts with a quote behind every claim and permission to say "not enough evidence".',
    'Set checkable criteria and a few awkward tests first. Then change one thing at a time, rerun every test, and keep them.',
  ],

  overview: {
    title: 'Why your AI answers sound like brochures, and how to fix it',
    lines: [
      ['A', `So most people's first prompt is one line. Why isn't that enough? These models are clever.`],
      ['B', `They are clever. That's sort of the trap. The model has huge general knowledge and zero knowledge of your situation. It doesn't know your customers, your deadline, or who's reading. So every gap you leave, it fills with the most average answer it can.`],
      ['A', `Which is why everything comes back sounding like a brochure.`],
      ['B', `Exactly. I think of it like leaving a note for a house-sitter. "Feed the cat" gets you a fed cat. "Half a pouch at seven, she'll beg for more, ignore her, she's on a diet" gets you the cat you actually have.`],
      ['A', `So the reason matters, not just the rule.`],
      ['B', `The reason does a lot of quiet work. Write "keep it short" and the model has to guess how short. Write "my director reads this on a phone between meetings, so under a hundred and fifty words", and it gets the limit and works out that a wide table is a bad idea. You never had to say that part.`],
      ['A', `Okay, structure. People get very excited about tags.`],
      ['B', `They do, and honestly, tags aren't magic. The point is a clear boundary. If you paste two hundred complaints and one says "please pass this to your manager", you want the model to know that's data, not an order. Tags, headings, whatever. Just be consistent.`],
      ['A', `And examples?`],
      ['B', `Examples are the strongest steer you've got, which cuts both ways. I once gave three examples that all happened to be about late deliveries. Every summary after that found a delivery problem. Even in a week where there weren't any.`],
      ['A', `Oh no.`],
      ['B', `Yeah. It learned the topic, not just the layout. Now I vary everything except the layout. Different problems, busy weeks, quiet weeks.`],
      ['A', `Let's do the scary one. Say someone pastes in two hundred complaints, and the summary names a billing error that nobody mentioned. How do you stop that?`],
      ['B', `Two moves. First, give it permission to say "not enough evidence". That alone cuts a lot of invention, because you've removed the pressure to produce something. Second, ask for a word-for-word quote behind every claim, and to drop anything it can't quote. Now every line is something you can search for.`],
      ['A', `Does that make it perfect?`],
      ['B', `No, and I'd be wary of anyone who says it does. It makes errors rarer and easier to catch. For anything that matters, you still check.`],
      ['A', `Testing sounds like something for software people, though. Is it?`],
      ['B', `It's a five-input thing. Write down what good looks like in a way you could tick off. Grab five real inputs and make two of them awkward. A quiet week, a sarcastic rant, an empty paste. Run your prompt on all of them.`],
      ['A', `And then fiddle until it works?`],
      ['B', `Then change one thing at a time. That's the discipline. Change three things, it gets worse, and you've learnt nothing. And rerun everything, because fixes love breaking the case that used to pass.`],
      ['A', `So when do you stop?`],
      ['B', `When it passes your tests at the level the job needs. Stop polishing, save the tests next to the prompt, and rerun them when the model or the data changes.`],
      ['A', `So, to sum up: brief it like a new colleague, give reasons, keep data and instructions apart, show the format with varied examples, ask for evidence, and test on a few awkward cases before you trust it.`],
      ['B', `That's it. And notice none of it is a magic phrase. It's just good delegation, written down.`],
    ],
  },

  sources: [
    'Prompting best practices (Anthropic), https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices',
    'Prompt engineering overview (Anthropic), https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview',
    'Reduce hallucinations (Anthropic), https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations',
    'Define success criteria and build evaluations (Anthropic), https://platform.claude.com/docs/en/test-and-evaluate/develop-tests',
    'Best practices for prompt engineering (Claude blog), https://claude.com/blog/best-practices-for-prompt-engineering',
    'Prompt engineering (OpenAI API documentation), https://developers.openai.com/api/docs/guides/prompt-engineering',
    'Prompt design strategies (Google AI Studio documentation), https://aistudio.google.com/docs/prompting-strategies',
  ],

  /* ───────── The learner's own world ───────── */
  adapt: {
    transfer: q(
      'Someone at a broadband company asked an AI to "summarise these customer complaints", and it reported a billing error that nobody had mentioned. Which line in the prompt would most likely have prevented it?',
      ['Quote a complaint behind each problem, and leave out any you cannot quote.', 'It asks for evidence and makes leaving something out an acceptable answer. An invented problem has no quote to stand on.'],
      [
        ['Please be accurate, and do not invent anything at all.', 'A wish, not a method. The model has no way to check itself and nothing to do instead of guessing.'],
        ['You are an expert in customer complaints with twenty years behind you.', 'A role changes the tone. It adds no evidence, so the invented line would only sound more expert.'],
        ['Give me as much detail as you can on every problem.', 'More detail gives more room for invention. The problem was missing evidence, not missing length.'],
      ],
    ),
    same: 'The model filled a gap with a confident guess, and nothing in the prompt told it that a gap was allowed. Whatever the field, the same things fix it: a brief a new colleague could work from, evidence behind every claim, and a few awkward tests before you trust it.',
    own: write(
      'Think of one thing you ask an AI for at work, or would like to. Write the prompt as a brief: who reads the result, what it is for, what the model needs to know, the shape you want, and what to do when something is not there. Leave out names and private details.',
      'Reader:\nPurpose:\nBackground:\nShape and length:\nWhen something is not there:',
      [
        ['Says who will read it', ['manager', 'director', 'team', 'customer', 'client', 'colleague', 'supplier', 'staff', 'board', 'new starter', 'everyone', 'people', 'lead', 'guest', 'visitor', 'for my', 'for our', 'volunteer', 'committee', 'student', 'parent']],
        ['Says what it is for', ['so they', 'so that', 'so we', 'so i', 'so he', 'so she', 'decide', 'decision', 'choose', 'in order to', 'because', 'to help', 'will use', 'they need to', 'approve', 'to plan', 'agree on']],
        ['Sets a shape or a limit', ['words', 'sentence', 'bullet', 'table', 'heading', 'section', 'paragraph', 'numbered', 'column', 'one page', 'no more than', 'at most', 'under ', 'list of', 'a list']],
        ['Says what to do when something is missing', ['not stated', 'say so', 'do not guess', "don't guess", 'leave it out', 'leave it blank', 'not enough', 'tell me', 'only use', 'use only', 'quote', 'not sure', 'rather than guess', 'instead of guessing', 'ask me', 'write "', 'mark it']],
      ],
      'Reader: our two team leads, who were away last week.\nPurpose: they need to decide who covers the front desk in January.\nBackground: my notes from the planning meeting are pasted below, in notes tags. We are a team of nine and the desk is open six days a week.\nShape and length: three short bullet points, then a table with day and name. Under 150 words.\nWhen something is not there: write "not stated" next to it. Do not guess a name.',
      { explain: 'Each line fills a gap the model would otherwise fill with a guess. The last one gives it an honest way out.' },
    ),
    ask: [
      answer('What is a prompt?', 'What you type to an AI model: your instructions, plus any material you paste in. It is all the model has to go on, because it knows nothing about your situation. Whatever you leave out, it fills in with a guess.', ['prompt', 'what is prompt', 'prompt engineering', 'prompting'], [2, 2]),
      answer('What should I build first?', 'A small job that comes round often, with one input and one result you can check. A mistake should do little harm, because a person reads the result before anyone acts on it. Describe it on one page before you write the prompt.', ['build first', 'first tool', 'what to build', 'which tool to build', 'choose tool', 'pick tool', 'tool idea', 'good first tool'], [1, 3]),
      answer('How does a language model work?', 'It has learned patterns from a huge amount of text, and it writes its answer piece by piece, each piece a likely one. That makes it good with language, but likely is not the same as true, so check its facts and its counts.', ['language model', 'how ai works', 'llm', 'predicts', 'next word'], [1, 2]),
      answer('Why are the answers so generic?', 'Usually because context is missing, not because the model is weak. If it does not know who will read the answer or what it is for, it writes something safe that would suit anyone. Add the goal, the reader and what matters to you.', ['generic', 'bland', 'vague', 'boring', 'general answers', 'average', 'sounds like brochure', 'too general', 'not useful', 'bad answers', 'poor answers'], [2, 1]),
      answer('How do I write a good prompt?', 'Give it the five things a new colleague would need: the goal, who will read it, the context only you know, the limits, and the format you want back. Then read it once and ask whether somebody new could do the job from that alone.', ['good prompt', 'better prompt', 'write prompt', 'what should i type', 'where start', 'get started', 'five parts', 'five questions', 'brief', 'audience', 'constraint', 'context', 'clear prompt', 'improve prompt', 'include in prompt'], [2, 3]),
      answer('How long should a prompt be?', 'As long as the job needs. Length is not the test: a long prompt can still leave out the reader or the goal. Ask whether a capable new colleague could do the work from it without coming back with questions.', ['how long', 'long should prompt', 'length prompt', 'prompt length', 'too long prompt', 'short prompt', 'longer prompt'], [2, 2]),
      answer('Why give the reason behind a rule?', 'The model can use the reason in cases the rule never mentioned. "Under 150 words, because the director reads this on a phone" gives a limit, and it also tells the model that a wide table is a bad idea.', ['reason', 'reasons', 'give reason', 'explain why', 'reason behind rule', 'why rule'], [2, 5]),
      answer('Should I tell it what not to do?', 'Say what to do instead, where you can. "Write in short paragraphs" gives it a target. "No bullet points" only names one thing to miss and leaves the rest open.', ['not to do', 'what to avoid', 'avoid', 'tell it not', 'negative', 'dont do'], [2, 6]),
      answer('Does "act as an expert" help?', 'A little. A role sets the focus and the tone, but it tells the model nothing about your readers, your deadline or your data. Use a short role if you like, and put the real work into the brief.', ['act as', 'act as expert', 'expert', 'role', 'persona', 'pretend', 'you are a', 'magic words', 'magic phrase', 'secret phrase', 'best phrases'], [3, 7]),
      answer('What are tags?', 'A name in angle brackets, typed once before a piece of text and once after it. They show the model where your pasted material starts and ends, so a sentence inside it is less likely to be mistaken for an instruction. A clear heading can do the same job.', ['tag', 'tags', 'angle brackets', 'xml', 'delimiter', 'delimiters', 'separate data', 'brackets', 'prompt injection', 'injection', 'hidden instructions'], [3, 1]),
      answer('Where do I put my question when I paste a long document?', 'At the end. Put the document first, in named tags, then any background and examples, then your request. In Anthropic’s tests with complex, multi-document inputs, a question at the end improved answers by up to 30 percent.', ['long document', 'long documents', 'where question', 'put question', 'question first', 'order prompt', 'long report', 'question go', 'long text', 'pdf', 'order put', 'big document', 'document big', 'document huge', 'huge document'], [3, 2]),
      answer('What is few-shot prompting?', 'Showing the model a few finished examples of the answer you want, instead of only describing it. It is one of the most reliable ways to fix the format, tone and length. Put the examples in their own tags.', ['few shot', 'few shot prompting', 'examples', 'give example', 'show example', 'finished example'], [3, 3]),
      answer('How many examples should I give?', 'Three to five is a good starting point. For a simple format, one can be enough. Too many can make the model copy them instead of working out the pattern.', ['how many examples', 'many examples', 'number examples', 'enough examples', 'one example'], [3, 5]),
      answer('Why does it copy my example too closely?', 'It learns everything your examples have in common, not only the layout. If they share a topic or a length, that becomes a pattern too. Vary the content and keep only the layout the same.', ['copy example', 'copies example', 'copying example', 'copied', 'copies too closely', 'same as example', 'copy examples'], [3, 5]),
      answer('What is a prompt chain?', 'A big job split into separate prompts, such as extract, then group, then write. Each stage gives you something to check before the next one starts. Use it when you want to see the working; one prompt is often enough for a smaller job.', ['chain', 'chaining', 'prompt chain', 'prompt chaining', 'split job', 'split up', 'several prompts', 'multiple prompts', 'big job', 'stages'], [3, 6]),
      answer('What is a system prompt?', 'Standing instructions that apply to a whole conversation. Many tools let you set them. It is a good place for a short role, but it does not replace the brief for each task.', ['system prompt', 'standing instructions', 'custom instructions'], [3, 7]),
      answer('How do I stop it making things up?', 'Do two things. Ask for a word-for-word quote behind every claim, and tell it that "not enough evidence" is an acceptable answer. That makes invention rarer and easier to spot. It does not end it, so still check anything that matters.', ['making things up', 'make things up', 'makes things up', 'making stuff', 'make stuff', 'makes stuff', 'made up facts', 'made up numbers', 'made something', 'invent', 'invents', 'quote', 'quotes', 'why quotes', 'invented', 'hallucinate', 'hallucination', 'hallucinations', 'false information', 'lying', 'lies', 'fake facts', 'wrong facts', 'stop guessing'], [4, 5]),
      answer('Can I trust the answer now?', 'Trust it as far as you have checked it. Quotes and tests make errors rarer and easier to catch, but nothing in this module removes them. For anything that matters, search for the quote in the original and compare the numbers yourself.', ['trust', 'trust answer', 'reliable', 'accurate', 'is it correct', 'answer correct', 'sure it is right', 'wrong', 'gets wrong', 'still wrong', 'check answer', 'double check', 'confident'], [4, 5]),
      answer('What are success criteria?', 'A short list of what a good answer must have, written so that each line is a pass or a fail. "A good summary" cannot be checked. "Three problems, each count matching the data, under 150 words" can.', ['success criteria', 'criteria', 'what good looks like', 'good answer', 'measure', 'know if better'], [4, 1]),
      answer('What is a test set?', 'A few real inputs you keep and run again after every change. Five to ten are enough to start, as long as some are awkward, such as a quiet week, sarcasm or an empty paste.', ['test set', 'tests', 'test prompt', 'testing', 'edge case', 'edge cases', 'awkward', 'how many tests', 'test inputs'], [4, 2]),
      answer('Why change only one thing at a time?', 'So you know what helped. If you change three things and the results get worse, you cannot tell which one did it. After each change, run every test again, because a fix often breaks something that used to work.', ['one thing', 'one change', 'change one thing', 'several changes', 'at once', 'rerun', 'run again'], [4, 3]),
      answer('When is a prompt good enough?', 'When it passes your tests, the awkward ones included, at the level the job needs. After that, more polishing brings less and less. Keep the tests, and run them again when the model or the kind of input changes.', ['good enough', 'when stop', 'stop improving', 'finished', 'perfect', 'keep improving', 'when done'], [4, 8]),
      answer('It ignores the format I asked for. What do I do?', 'Show it. A format that is only described leaves room to drift, so add one finished example in the exact layout, and say what to do rather than what to avoid.', ['format', 'ignores format', 'wrong format', 'layout', 'ignores instructions', 'ignoring instructions', 'not following', 'does not listen', 'keeps changing'], [4, 6]),
      answer('How do I get shorter answers?', 'Give a limit with a reason, such as "under 150 words, because it will be read on a phone". "Keep it short" leaves the model to guess what short means.', ['shorter', 'shorter answers', 'answers too long', 'answer too long', 'word limit', 'too much text', 'rambles'], [4, 6]),
      answer('Does it help to shout at it?', 'Not much. Capitals add force, not information: "NEVER INVENT ANYTHING" gives the model no way to check itself and nothing to do instead. Say what to do, give the reason, and show an example.', ['capital letters', 'all capitals', 'write capitals', 'type capitals', 'capitals help', 'capitals work', 'shouting', 'shout', 'caps', 'caps lock', 'say please', 'threaten'], [4, 4]),
      answer('Is it safe to paste my work into it?', 'That depends on the tool and on your organisation, so ask which tools are approved before you paste anything private. Whatever the tool, paste only what the task needs, and take out names you do not need.', ['safe paste', 'paste work', 'private', 'privacy', 'confidential', 'work data', 'personal data', 'sensitive', 'company data', 'data safe', 'is it safe', 'gdpr', 'security'], [3, 1]),
      answer('Does this work in every AI tool?', 'The habits do: a clear brief, a clear boundary around your data, examples, evidence and tests. How closely a model follows a prompt can differ, so run your tests again when you change tool or when the model behind it changes.', ['every ai tool', 'chatgpt', 'claude', 'gemini', 'copilot', 'other tools', 'different model', 'which model', 'which tool', 'new model', 'best ai', 'ai best', 'ai better'], [4, 8]),
      answer('Do I need to know how to code?', 'No. A prompt is written in ordinary words. Tags look a little technical, but they are only labels that show where your pasted text starts and ends.', ['code', 'coding', 'programming', 'technical', 'developer', 'not technical', 'engineer'], [3, 1]),
    ],
  },
})
