import { edition, step, wstep, q, order, gap, spot, sort, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'

/* ───────── Prompt engineering, set in finance ─────────
   Laid over ../prompt-engineering.mjs. Same steps, same kinds of task, right answer in the same place.
   The setting is a monthly cost report with comments from budget holders. Amounts carry no currency,
   every rule is that company's own, and a person agrees each figure back to the report.

   The November figures used throughout: 41,200 over budget in total. Agency staff 18,400 (lines 1, 17
   and 52: 9,200 + 5,600 + 3,600), freight 11,250 (line 88: three deliveries at 3,750), software 6,900
   (line 214: 15 extra users at 460). Travel, line 2: budget 8,000, actual 7,600, so 400 under. */

export default edition({
  sector: 'finance',
  summary:
    'Turn vague requests into prompts that give reliable, checkable results, through everyday finance jobs such as cost reports, commentary and supplier emails: brief the model like a new colleague, structure the prompt with tags and examples, and test it on real inputs before you trust a figure.',

  hook: hookFor('prompt-engineering', 'finance'),

  lessons: [
    {
      transcript: `By the end of this course you will have built a small AI tool for your own work. This module gives you its most important part: the prompt, the words that tell the AI what to do. The example here is a monthly cost report, turned into a short ranked summary for the finance director.

It helps to know what a language model does. It has learned patterns from a huge amount of text, and it writes its answer piece by piece, each piece a likely one. That makes it good at reading, sorting and writing. But likely is not the same as true, so it can state something false with confidence, and it can miscount a long list.

A good first tool passes four checks. The job comes round often. It is small, with one input and one result. You can check the result. And a mistake does little harm, because a person reads it before anyone acts on it.

Then share out the work. Adding up is exact work, so software should do it. The AI reads and explains. A person checks and decides. While you practise in a chat, the AI does the numbers too, so check them by hand.

Decide what the AI may see. Use a tool your workplace has approved for this kind of data, and leave out every private detail the job does not need. To explain an overspend, the AI needs the areas, the amounts and the comments. It does not need bank details or one person's salary, so take them out first.

Last, describe the tool on one page: what it is, who uses it, the problem, what goes in, what comes out, the decision it helps with, how you will check it, and what it must never do. That page becomes your prompt in the next lesson, and later the brief for your agent.`,
      steps: [
        step(
          "This module is the first step towards a small AI tool of your own. It starts with one job and one good prompt.",
          `Here is where the course is going. By the end, you will have built a small tool for your own work, with AI doing the reading and writing. This module gives you the prompt, the words that tell the AI what to do. Then you direct an agent, build the tool, and prove that it works. Last, you connect it to real data, safely. We follow one example here: a monthly cost report, turned into a short ranked summary for the finance director.`,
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
          { figure: fig("window", "editor", "Ideas for a first tool", `1. Explain the month's overspend to the finance director

2. Pay supplier invoices, with nobody checking

3. Predict next year's profit to the last pound {1}`, ["All three sound useful. Use the four checks."]),
            predict: q(
              'Which idea should come first?',
              ["Explain the month's overspend to the finance director", "It passes all four checks: it comes round every month end, it is small, you can compare it with the cost lines, and a person reads it before anything happens."],
              [
                ["Pay supplier invoices, with nobody checking", "A wrong payment leaves the company before anyone has seen it. That is too much harm for a first tool."],
                ["Predict next year's profit to the last pound", "You would wait a year to find out whether it was right, so you could not check it or improve it."],
              ],
            ) },
        ),
        step(
          "Now share out the work. Software does the exact part, the AI does the reading and writing, and a person decides.",
          `The summary for the finance director is the one to build. Now share out the work. Adding up is exact work, so software should do it. The AI does what software cannot: it reads what people wrote, and explains it in plain words. And a person checks the result and decides. While you practise in a chat, the AI does the numbers too, so you check them by hand. When you build the tool, you hand that part to software.`,
          { figure: fig("flow", "line", "Who does what", `Software | adds up every line | gear | slate {1}
AI model | reads and explains | brain | teal {2}
Person | checks and decides | person | plum {3}`, ["The same answer every time.", "Useful, but it can be wrong.", "Never handed over to the tool."]) },
        ),
        step(
          "Decide what the AI may see. Use a tool your workplace has approved, and leave out every private detail the job does not need.",
          `Before you paste anything, ask two questions. Has your workplace approved this AI tool for this kind of data? And does the job need every detail? To explain an overspend, the AI needs the areas, the amounts and the comments. It does not need bank details or one person's salary, so take them out first. What you never paste can never leak.`,
          { figure: fig("window", "editor", "What goes in, and what stays out", `# Goes in: the job needs it
= area, budget and actual
= the budget holder's comment {1}

# Stays out: the job does not need it
! bank details and salaries
! names of single employees {2}`, ["Enough to do the job.", "Take these out before you paste."]) },
        ),
        step(
          "Describe the tool on one page before you write the prompt. If you cannot fill in a line, the idea is not ready yet.",
          `One page is enough. Start with the tool, who uses it, and the problem it takes away. Then say what goes in and what comes out. Name the decision it helps with, and how you will check the result. And write down what it must never do. Keep this page. The next lesson turns it into a prompt, and later it becomes the brief for your agent.`,
          { code: `Tool:       Monthly overspend summary
Who for:    the finance team, every month end
Problem:    reading 214 cost lines takes all morning
Goes in:    one cost report, private details removed
Comes out:  the top three areas, with amounts and lines
Decision:   the finance director picks one area to look into
Check:      every amount matches the report
Never:      post an entry, or make a payment` },
        ),
      ],
    },

    {
      transcript: `A language model starts every conversation knowing a great deal about the world and nothing about your situation. It does not know your budgets, your deadline or who will read its answer. When a prompt leaves a gap, the model fills it with the most likely, most average guess. That is why vague prompts give generic answers, and sometimes a figure nobody can find.

A useful test, from Anthropic's guidance, is to picture a brilliant colleague on their first day. If they would need to ask questions before starting, your prompt is missing something. The model may not ask. It will often just guess.

A clear brief answers five questions. What is the goal: what decision or action does the result feed? Who is the audience? What context that only you know matters, such as the month, the total and what counts as a large difference? What are the constraints, such as length or which figures may be used? And what format do you want back?

Two habits make instructions stronger. First, give the reason behind a rule. "Give each figure exactly as the report shows it, because the finance director compares it with the ledger" sets the rule and lets the model make related choices, such as leaving out percentages it worked out itself. Second, say what to do rather than what to avoid. "Write in short paragraphs" is easier to follow than "no bullet points", because it describes the target instead of one thing to miss.`,
      steps: [
        step(
          'Four words in, five generic bullets out. The model filled every gap with the most average guess.',
          `Look at what the model was actually given: four words and a wall of pasted lines. It didn't know who would read the summary, what decision it fed, or what counted as a large difference. So it did the sensible thing for an unknown reader and wrote something that could describe any company in any month. Generic answers are usually a sign of missing context, not a weak model.`,
          {
            figure: fig(
              'window',
              'chat',
              'November cost summary',
              `> summarise this cost report {1}
# [214 lines pasted below]
Here is a summary of the cost report:
• Costs rose in several areas.
• Some suppliers charged more than expected. {2}
• Travel is 12 percent over budget. {3}
• Staffing remains a challenge.
• Overall spending is above plan.`,
              ['Four words carry the whole request: no reader, no purpose, no format.', 'True of almost any company, so no help for a decision.', 'Not in the report at all. Nothing told the model it could say "not sure".'],
            ),
          },
        ),
        step(
          'Treat the model like a brilliant new colleague on their first day: quick and capable, but with no context about your books.',
          `Anthropic's own guidance uses this picture, and it makes a good test. Imagine handing your prompt to someone sharp who joined the finance team this morning. Would they know who the summary is for? Whether to rank by amount or by percentage? What to do if a budget holder left the comment blank? If they would come back with questions, the model has the same questions. It just rarely asks them. More often it guesses, quietly.`,
          {
            figure: fig(
              'iso',
              'blocks',
              'The new colleague test',
              `Deadline | Thursday review | calendar | slate @0,0
You | know the goal | person | sand @0,1
Finance director | picks one area | team | slate @0,2
Prompt | what you wrote | doc | teal @1,1 {1}
New colleague | capable, no context | agent | plum @2,1 {2}
Result | gaps become guesses | warning | rust @3,1 {3}
Deadline -> You
Finance director -> You
You -> Prompt : only what you write
Prompt -> New colleague : the whole brief
New colleague -> Result`,
              ['Only what you write reaches the model. The deadline and the finance director stop with you.', 'Clever and fast, but it knows nothing about your budgets or your review.', 'Every missing fact becomes a guess, and you are not told which.'],
            ),
          },
        ),
        step(
          'A clear brief answers five questions: what is the goal, who is it for, what context matters, what are the limits, and what should the result look like?',
          `These are the same five things you would tell someone covering your job at month end. The goal says what the work is for. The audience sets the level and the tone. Context is what only you know: the month, the total, the decision. Constraints are limits, such as length, or using only the figures in the report. And the format tells it the shape you want back, so you don't have to rework it.`,
          {
            figure: fig(
              'flow',
              'line',
              'Five parts of a clear brief',
              `Goal | what it is for | bolt | teal {1}
Audience | who reads it | person | plum
Context | what only you know | book | sand {2}
Constraints | length, allowed figures | lock | slate
Format | the shape you want | list | green {3}`,
              ['Start with the purpose: the decision or action the result feeds.', 'The facts in your head: month, total, what counts as a large difference.', 'Describe the shape exactly: ranking, amounts, length.'],
            ),
          },
        ),
        step(
          'Now add one sentence of purpose: the summary goes to our finance director, who will pick one area to look into next month.',
          `Here's an experiment you can run yourself. Keep the prompt exactly the same, and add just that one line about who reads it and what decision it feeds. Before you see the new output, make a call. What do you think changes?`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `summarise this cost report
+ This goes to our finance director, who will pick {1}
+ one area to look into next month.`,
              ['One added sentence: who reads it, and what decision it feeds.'],
            ),
            predict: q(
              'You add only that sentence of purpose. What do you think happens to the summary?',
              ['It starts ranking areas by how much they matter and drops vague filler', 'The purpose tells the model what "important" means, so it can prioritise instead of listing.'],
              [
                ['Almost nothing, because models follow the instruction and ignore background', 'Background is exactly what the model uses to decide what matters. Explaining the purpose leads to more targeted answers.'],
                ['It mainly becomes longer and more formal, because a director is reading', 'The tone may shift a little, but the bigger change is in what gets selected and ranked.'],
              ],
            ),
          },
        ),
        step(
          'The purpose changes what gets picked. Do the same for rules: add the reason, so the model can handle cases the rule never mentioned.',
          `With a purpose, the model ranks by size instead of listing everything. The same trick works on rules. "Be exact" leaves the model guessing. "The finance director compares this with the ledger, so give every figure exactly as the report shows it" is a rule with a reason, and the reason quietly answers other questions too, such as whether to round, or whether a percentage it worked out itself is welcome. It isn't.`,
          {
            figure: fig(
              'compare',
              'cards',
              'A rule with and without its reason',
              `bad: A bare rule {1}
Be exact with the figures.
! How exact? Why?
! Silent on rounding and percentages
---
good: A rule with a reason {2}
The finance director compares this with the
ledger, so give each figure as the report shows it.
= A clear standard
= Also rules out rounding and new percentages`,
              ['The model has to guess the standard and the purpose behind it.', 'One reason answers questions you never thought to ask.'],
            ),
          },
        ),
        step(
          'Say what to do, not what to avoid, and describe the exact shape you want. Here is the prompt after this lesson.',
          `Notice what is new. The month and the total. The decision. The reader, and why length matters. And a format written as a target: three areas, ranked, with the amount over for each. "Don't be vague" only names something to avoid. "Give the amount over budget" tells the model exactly what good looks like. This is already far better, but it still has no guard against an invented figure. We'll fix that in lesson four.`,
          {
            code: `The November cost report is pasted below: 214 lines, each with
area, budget, actual, difference and the budget holder's comment.
In total we are 41,200 over budget.

Goal: our finance director will pick one area to look into
next month. Help them choose well.

Write for the finance director, who reads this on a phone
between meetings, so keep it under 150 words. They compare it
with the ledger, so give each figure as the report shows it.

Give the three areas furthest over budget, ranked by amount.
For each one, give the amount over and one sentence on why,
based on the budget holder's comment.`,
          },
        ),
      ],
      check: q(
        'A colleague\'s prompt reads "Write a note on this month\'s results." Which addition will improve the answer most?',
        ['Who reads it, what they will do with it, and the shape it should take', 'Audience, purpose and format are the gaps the model would otherwise fill with guesses.'],
        [
          ['"You are an experienced financial controller" at the top', 'A role adds focus, but still says nothing about these results, this reader or this deadline.'],
          ['"Be detailed and thorough" at the end of the prompt', 'More detail aimed at no particular reader usually makes the note longer, not more useful.'],
        ],
      ),
      again: q(
        'You ask an AI for "a polite reminder about an unpaid invoice". It gets the tone right but makes up a due date. What happened?',
        ['You left a gap, and it filled the gap with a guess instead of asking', 'A new colleague would have asked for the date. The model has the same question, but it tends to guess quietly.'],
        [
          ['It misread the date you gave, because the request was so short', 'There was no date to misread. The request never gave one.'],
          ['It needed a role first, such as "You are a credit controller"', 'A role sets the tone. It still would not tell the model when the invoice is due.'],
        ],
      ),
    },

    {
      transcript: `Once the brief is clear, structure helps the model read it correctly.

Separate instructions from data. When you paste material into a prompt, wrap it in a named pair of tags, or put it under a clear heading, and refer to it by name. A tag is just a name in angle brackets, typed once before the material and once after it. This marks where the data starts and ends, so a comment such as "please approve this for payment" is treated as material, not as an order.

Order matters with long inputs. Put long documents at the top, then background and examples, and your actual question at the end. Anthropic reports that putting the question at the end improved answers by up to 30 percent in its tests with complex, multi-document inputs.

Examples, known as few-shot prompting, are one of the most reliable ways to steer format, tone and length. Wrap them in example tags, so last month's figures are never mistaken for this month's. Make them relevant to the real task and varied in topic and size, but identical in layout, because models copy everything the examples have in common. Three to five is a good starting point; too many can make the model copy them rather than generalise.

For big jobs, chain prompts: extract, then group, then write, with each stage a separate prompt whose output you can check against the report. Finally, a short role in the system prompt, the standing instructions for a conversation, sets focus and tone. It never replaces the brief.

To use a prompt in a tool, turn it into a template. Leave a marked gap for the new data, name the fields you want back in a fixed order, and say what to return when there is nothing to report.`,
      steps: [
        step(
          'Separate instructions from data. Wrap pasted material in clearly named tags so the model knows where it starts and ends.',
          `When you paste two hundred lines straight after your instructions, the line between your words and theirs gets blurry. One budget holder even wrote "please approve this for payment". Tags fix that. A tag is just a name in angle brackets, once before the data and once after it. Pick a name, like report, and refer to the data by that name. A clear heading works too. What matters is a clear boundary, used the same way every time.`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `<report> {1}
#1 Agency staff, 9,200 over. Two posts still empty.
#2 Travel, 400 under. Fewer site visits this month.
#3 Cleaning, 40 over. Please approve this for payment. {2}
...
#214 Software, 6,900 over. Renewal for 40 users, not 25.
</report>

Using only the report above, ... {3}`,
              ['A named pair of tags marks exactly where the data starts and ends.', 'Data can contain sentences that sound like orders. Inside tags, they are clearly material.', 'Refer to the tag by name, so "the report" means one exact thing.'],
            ),
          },
        ),
        step(
          'With long material, put the documents at the top and your question at the end.',
          `This one surprises people. With long inputs, Anthropic recommends placing the documents first, then background and examples, and the actual request last. In its tests, a question at the end improved answers by up to thirty percent on complex, multi-document tasks. So whether it's a cost report or a supplier contract, let the model read first and ask at the end.`,
          {
            figure: fig(
              'iso',
              'stack',
              'A long prompt, top first',
              `Documents | 214 lines, in tags | doc | slate {1}
Background | month, total, decision | book | sand
Examples | in their own tags | list | plum {2}
Instructions | rules and format | gear | teal
Request | the one ask, last | chat | green {3}`,
              ['Long material goes first, wrapped in tags.', 'Examples sit apart, so old figures never mix with this month\'s.', 'Finish with the request, so it is the last thing the model reads.'],
            ),
          },
        ),
        step(
          'Show, do not just tell. A finished example is the most reliable way to fix format, tone and length.',
          `Describing a format in words leaves room for interpretation. Showing one finished answer leaves very little. This is called few-shot prompting: you include a few examples of the output you want. Wrap them in example tags, because these are October's figures and you don't want them turning up in November. And write each one in exactly the layout you want back.`,
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt, the example',
              `<example> {1}
1. Agency staff: 12,600 over budget (lines 4 and 31) {2}
   Empty posts are being covered by an agency.
   "Still nobody in post, agency until January." {3}
</example>`,
              ['Example tags keep it apart from the real report. These are October\'s figures.', 'The exact layout you want: rank, area, amount, and where to find it.', 'A short real comment, which shows that evidence is expected.'],
            ),
          },
        ),
        step(
          'Your three examples are all about agency staff, and each one is exactly two lines long.',
          `Models copy examples closely, sometimes more closely than you meant. So before we look at the output, think about what this particular set of examples teaches, both on purpose and by accident. Then make your prediction.`,
          {
            figure: fig(
              'flow',
              'line',
              'What the examples have in common',
              `Example 1 | agency, two lines | doc | plum {1}
Example 2 | agency, two lines | doc | plum
Example 3 | agency, two lines | doc | plum
Model | learns the pattern | brain | teal {2}`,
              ['Same topic and same length, three times over.', 'It learns everything the examples share, wanted or not.'],
            ),
            predict: q(
              'What do you think the model does with this month\'s report?',
              ['Leans towards staffing costs and squeezes every answer into two lines', 'Examples teach their surface as well as their point. The same topic and length in every example becomes a pattern to copy.'],
              [
                ['Learns the layout and ignores the topic of the examples completely', 'That is the hope, but with no variety the model cannot tell the layout from the topic.'],
                ['Ignores the examples, because written instructions always outrank them', 'Examples are one of the strongest steers you have. They are rarely ignored.'],
              ],
            ),
          },
        ),
        step(
          'So vary everything except the layout. Make examples relevant, different from each other, and identical in shape. Three to five is a good start.',
          `The fix is variety. Cover staffing, freight and software, a month that ran over and one that came in under, while keeping the layout identical, because the layout is the part you do want copied. Anthropic suggests three to five examples. Google's guidance adds a warning: too many can make the model copy them instead of generalising. Start small, and watch the output for copied quirks, old figures above all.`,
          {
            figure: fig(
              'compare',
              'cards',
              'One-note examples versus varied ones',
              `bad: Three of a kind {1}
All about agency staff
All exactly two lines
! Topic and length get copied
---
good: Varied, same layout {2}
Agency, freight, software
A month over and a month under
= Only the layout repeats
= Awkward cases are covered`,
              ['Everything the examples share becomes a rule.', 'Vary the content, keep the shape.'],
            ),
          },
        ),
        step(
          'For big jobs, chain prompts: extract, then group, then write. Each stage gives you something you can check.',
          `Asking for everything at once hides the working, so split it. First, pull out each line that is over budget, with its line number. Then group the lines by area. Then stop and agree the totals to the report, and let the spreadsheet do the adding. Only then write from the agreed figures. A wrong total gets caught before it reaches the finance director. Current models reason well inside one prompt, so chain when you want to inspect the stages.`,
          {
            figure: fig(
              'flow',
              'line',
              'A prompt chain for the monthly summary',
              `Extract | lines over, with numbers | search | slate {1}
Group | by area, with amounts | list | sand
Check | totals against the report | test | plum {2}
Write | 150 words, ranked | doc | green {3}`,
              ['Each item keeps its line number: easy to spot-check.', 'The totals are agreed to the report before anyone writes a word.', 'The last prompt only writes. The figures are already settled.'],
            ),
          },
        ),
        step(
          'A role in the system prompt sets focus in one line. It helps, but it never replaces the brief.',
          `Many tools let you set a system prompt: standing instructions that apply to the whole conversation. A short role there, such as "you write short cost commentary for a finance team", focuses tone and vocabulary. But a role is not a brief. "You are a senior accountant" says nothing about your report, deadline or reader, and it doesn't make the figures any more right. Use the role for focus, and do the real work in the brief.`,
          {
            figure: fig(
              'compare',
              'cards',
              'Role as a magic phrase, or role plus a brief',
              `bad: Role as a magic phrase {1}
You are a senior accountant.
Summarise this report.
! Sounds expert, knows nothing new
---
good: Role plus the brief {2}
You write short cost commentary for a
company's finance team.
Then: data in tags, goal, reader, format.
= Focus from the role, facts from the brief`,
              ['Impressive words, but no new information about the task.', 'The role sets the lens; the brief supplies the facts.'],
            ),
          },
        ),
        step(
          "To use a prompt in a tool, turn it into a template: a gap for the new data, and a result with the same named fields every time.",
          `So far you have typed into a chat. A tool needs two more things. First, a gap it can fill, so the rest of the prompt never changes. Here the gap is marked with double brackets. Second, a result that software can read. Name the fields, and ask for them in the same order every time. Then say what to return when there is nothing to report, so an empty month does not break the tool.`,
          { figure: fig("window", "editor", "Your prompt, as a template", `<cost_report>
{{THIS_MONTH}} {1}
</cost_report>

Return one line for each area, with these fields: {2}
area | amount over | line number

If there is nothing to report, return only: none {3}`, ["The tool puts the new data here. Nothing else changes.", "The same fields in the same order, so software can read them.", "An empty input has a planned answer too."]) },
        ),
      ],
      check: q(
        'You paste a 60-page supplier contract and want answers to three questions about it. How should you lay out the prompt?',
        ['The contract first, inside tags, then your three questions at the end', 'Long material at the top and the request last tends to give better answers, and the tags mark where the contract ends.'],
        [
          ['Your questions first, so the model knows what to look for while reading', 'It sounds logical, but with long inputs the request works better at the end, after the material.'],
          ['The contract cut into pieces, each sent with all three questions', 'Splitting can lose links between clauses. If your tool takes the whole contract in one prompt, keep it together.'],
        ],
      ),
      again: q(
        'Your prompt starts with one question, followed by 30 pages of budget notes. The answers are patchy. What is the best first change?',
        ['Put the notes first, in named tags, and the question after them', 'The boundary becomes clear, and the question is the last thing the model reads before it writes.'],
        [
          ['Type the question in capitals so that it stands out from the notes', 'It is still thirty pages away from the end of the prompt, and nothing marks where the notes stop.'],
          ['Ask the same question several times to get a better answer', 'Each try has the same layout, so it has the same weakness.'],
        ],
      ),
    },

    {
      transcript: `A prompt is not finished when it works once. It is finished when it works on the inputs you will actually give it.

Start by writing down what a good answer looks like, in terms you could check: three areas, ranked by amount over budget, every figure agreeing with the report, a line number and a real comment for each, under 150 words. A vague goal such as "a good summary" cannot be tested.

Then build a small test set. Five to ten real inputs are enough to start, as long as some are awkward: a quiet month, a month full of credits shown in brackets, an empty paste, one very long comment. Save them so you can run them again.

Now loop. Run every test, score the outputs against your criteria, look for the pattern behind the failures, and change one thing. Then rerun every test, not just the one you were fixing, because fixes often break something that used to work.

Most failures have a usual first fix. Generic answers need more context. Ignored formats need an example and an instruction that says what to do. Answers that run long need a limit with a reason. Made-up figures need two things: permission to say "not enough evidence", and a request for the line number and a word-for-word quote behind each claim, dropping anything it cannot support. These steps reduce errors; they do not remove them, so a person still agrees every figure to the report before it goes anywhere.

For a hard judgement, ask for the evidence first and the answer last. You can then follow each step and check it against the data.

Stop when the criteria pass at the level the job needs, and keep the tests for when the model or the report changes.`,
      steps: [
        step(
          'Before changing a word, write down what a good answer looks like, in terms you could check.',
          `"A good summary" can't be tested. "Three areas, ranked by amount, every figure agreeing with the report, a line number and a comment for each" can. Anthropic's guidance puts this first, before any prompt tweaking: specific, measurable success criteria. You already work this way with a reconciliation: it agrees or it doesn't. Hold a paragraph of commentary to the same standard, and gut feel stops deciding.`,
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
Top 3 areas, ranked by amount over
Every figure agrees with the report
Line number and a real comment each
Under 150 words
= Each line is a pass or a fail`,
              ['Two people would judge the same output differently.', 'Each criterion can be ticked off with the report open beside you.'],
            ),
          },
        ),
        step(
          'Build a small test set: a few ordinary inputs plus awkward ones, such as a quiet month, a month full of credits or an empty paste.',
          `You don't need hundreds of cases to start. Five to ten real inputs will teach you a lot, as long as some are awkward. Anthropic's list of edge cases includes missing or irrelevant input, very long input, and cases where even people would disagree. In finance, add the classic: a figure in brackets, which your team reads as a minus and a model may not. Save them, because you'll rerun them after every change.`,
          {
            figure: fig(
              'iso',
              'blocks',
              'A starter test set',
              `Busy month | 214 lines | doc | slate @0,0
Quiet month | only 12 lines | doc | sand @1,0 {1}
Credits | (1,200) is a minus | book | plum @2,0 {2}
Empty paste | nothing there | warning | rust @3,0 {3}
Test set | saved, run again | test | teal @1,2
Busy month -> Test set
Quiet month -> Test set
Credits -> Test set
Empty paste -> Test set`,
              ['Can the prompt cope when there are not three real overspends?', 'Brackets that turn a cost into a credit. Read wrongly, they flip the story.', 'What should happen when there is no report at all?'],
            ),
          },
        ),
        null,
        step(
          'Your test run shows the old problem again: a travel overspend that is not in the report.',
          `Here is a failure from the test set. The model invented a figure that is not in the report, and stated it confidently. If this went out, the person who runs travel would be asked to explain an overspend they don't have. You get one change before the next run. Which one do you think will stop it most reliably?`,
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy month',
              `1. Agency staff: 18,400 over
2. Freight: 11,250 over
3. Travel: 12 percent over {1}
# Report, line 2, travel: budget 8,000, actual 7,600 {2}`,
              ['A confident figure with no line number and no evidence.', 'Travel is 400 under budget. The report says the opposite.'],
            ),
            predict: q(
              'Which single change most likely stops the invented figure?',
              ['Ask for a line number and a quote for each area, and allow "not enough evidence"', 'Tying each claim to a line in the report, and making "not enough evidence" an acceptable answer, removes the pressure to fill gaps.'],
              [
                ['Add "FIGURES MUST BE 100 PERCENT CORRECT" in capitals at the very top', 'Shouting gives the model neither a way to check itself nor an acceptable alternative to guessing.'],
                ['Run the same prompt again until the invented figure disappears', 'A rerun may hide the problem once, but the next run can invent a different figure.'],
                ['Ask for a longer summary so there is more room for detail', 'More words give more room for invented detail, not less.'],
              ],
            ),
          },
        ),
        step(
          'Ask for evidence behind every figure, and make "not enough evidence" an acceptable answer. Invented figures then have nowhere to hide.',
          `Two instructions do the work. First, give permission to admit uncertainty. Anthropic says this alone can sharply reduce false information. Second, ask for the line numbers and a word for word comment behind each area, and to leave out anything it cannot support. Now the travel line either comes with evidence you can check, or it disappears. These steps reduce made-up figures but don't eliminate them, so you still agree each one to the report.`,
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy month, after the change',
              `1. Agency staff: 18,400 over (lines 1, 17 and 52) {1}
   "Two posts still empty."
2. Freight: 11,250 over (line 88)
   "Three rush deliveries after the late order."
3. Software: 6,900 over (line 214)
   "Renewal for 40 users, not 25."
# Left out: travel. Line 2 shows it 400 under budget. {2}`,
              ['Each figure now points to the lines it came from.', 'The model says what it left out and why, instead of guessing.'],
            ),
          },
        ),
        step(
          'Most failures fall into a few families, and each family has a usual first fix.',
          `Generic answers usually mean missing context, so add the goal and the reader. An ignored format usually means it was described but not shown, so add an example and say what to do rather than what to avoid. Answers that run long need a limit with a reason. And made-up figures need a line number, a quote and permission to say "not in the report". Diagnose first, then reach for the matching fix.`,
          {
            figure: fig(
              'iso',
              'blocks',
              'Failure and first fix',
              `Generic | any company, any month | warning | rust @0,0 {1}
Wrong format | layout drifts | warning | rust @0,1 {2}
Made-up figures | not in the report | warning | rust @0,2 {3}
Add context | goal and reader | book | green @2,0
Show an example | exact layout | list | green @2,1
Ask for evidence | line number and quote | search | green @2,2
Generic -> Add context
Wrong format -> Show an example
Made-up figures -> Ask for evidence`,
              ['Missing context is the most common cause of bland commentary.', 'Show the layout. Describing it leaves room to drift.', 'Ask where each figure came from, and allow "not in the report" as an answer.'],
            ),
          },
        ),
        step(
          "For a hard judgement, ask for the evidence first and the answer last. Then you can follow how it got there.",
          `Some questions need a few steps of thought, such as which overspend needs attention first. If the model gives its verdict first, the reasons that follow may be written to fit it. So turn the order round. Ask it to list the evidence, compare it, and only then give the answer. Now a weak step is easy to see. It is still the model's own account, though, so check the evidence against the data.`,
          { figure: fig("compare", "cards", "Answer first, or evidence first", `bad: Answer first {1}
Which overspend matters most?
Explain why.
! The reasons may be written to fit
---
good: Evidence first {2}
List the lines behind each overspend.
Compare the amounts and the reasons.
Then name the first one to look into.
= Each step can be checked`, ["The verdict comes before any evidence.", "The verdict has to follow from the list."]) },
        ),
        step(
          'Stop when it passes your tests at the level the job needs. Keep the tests: you will need them when the model or the data changes.',
          `Prompt work has diminishing returns. Once your criteria pass on ordinary and awkward cases, start using it and move on. Keep the test set next to the prompt, because a new model version, or a new layout for the cost report, can change behaviour overnight. And not every problem is a prompt problem: if you need lower cost or faster answers, choosing a different model may be the simpler fix.`,
          {
            code: `Monthly cost summary: test results
  Busy month     PASS  3 areas, every figure agrees, lines correct
  Quiet month    PASS  lists 2 areas, says the rest is small
  Credits        PASS  (1,200) read as a minus
  Empty paste    PASS  "No report was provided."
  Long comment   PASS  quote kept to one sentence`,
          },
        ),
      ],
      check: q(
        'You changed the format instruction, and the quiet-month test now passes. What should you do next?',
        ['Rerun the whole test set to check that nothing else broke', 'Fixes often break cases that used to pass, so every change is followed by a full rerun.'],
        [
          ['Use it for this month\'s report, since the failing case now passes', 'You have only checked one case. Another may have broken without you knowing.'],
          ['Make two more changes while the prompt is going well', 'Several changes at once make it impossible to tell which one helped or hurt.'],
        ],
      ),
      again: q(
        'You add an example, shorten the word limit and add a rule about credits, then run your tests. The results are worse. What should you do?',
        ['Go back, then make one of the changes and run every test again', 'With one change per run, a drop in the results points straight at its cause.'],
        [
          ['Keep all three and add a fourth change to make up for them', 'You still do not know which change did the harm, and now there are four to untangle.'],
          ['Test only the month that got worse until it passes again', 'You might fix that one and break another without noticing. Every change needs the full set.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: {
    problem: `Sam is a management accountant. Every month they paste the cost report, with the budget holders' comments, into the company's approved AI chat with the words "summarise this cost report" and forward the result to the finance director, who picks one area to look into. Last month the summary said travel was 12 percent over budget. The report showed it under. Turn that four-word prompt into one Sam can rely on every month, and prove it on three test inputs before the review.`,
    steps: [
      wstep(
        'Read the failure before fixing it',
        `Do not start by rewriting. Start by naming what went wrong, because each failure points to its own fix. The old output had three problems. Its lines were generic: "costs rose in several areas" is true of almost any company. One figure was invented: travel is 400 under budget, and 12 percent appears nowhere in the 214 lines. And it had no shape: five bullets, no ranking, no amounts, when the finance director needs a top three by amount. Three failures, three missing pieces: purpose and reader, permission to be unsure, and a format.`,
        {
          figure: fig(
            'window',
            'editor',
            'What went wrong',
            `# Prompt v0: "summarise this cost report"
! "Costs rose in several areas." {1}
#   true of any company; no amount, no reader in mind
! "Travel is 12 percent over budget." {2}
#   line 2: budget 8,000, actual 7,600
! Five bullets, no ranking, no amounts {3}
#   the finance director needs a top three by amount`,
            ['Generic: the model had no goal or reader to aim at.', 'Invented: nothing allowed it to say "not enough evidence".', 'No shape: the reader needs a ranking with amounts.'],
          ),
          say: `Resist the urge to start typing a better prompt. First, name what went wrong, because each kind of failure has its own fix. Here there are three: lines that could describe any company, a figure with no basis in the report, and no ranking or amounts. Three failures, three missing pieces. Now we know what to add.`,
        },
      ),
      wstep(
        'Add the brief: goal, reader, context and limits',
        `Version 1 answers the questions a new colleague would ask. Which report and which month. What decision it feeds: the finance director will pick one area to look into. Who reads it and why length matters: on a phone between meetings, so under 150 words. And the shape: the three areas furthest over budget, ranked by amount. This makes the output specific and ranked. It does not yet stop invented figures; nothing in it says what to do when the evidence is thin.`,
        {
          think: q(
            'The output is generic and unranked. What should Sam add first?',
            ['The goal, the reader and what to rank by', 'Generic answers mean missing context. Purpose and audience tell the model what matters and how to rank it.'],
            [
              ['A finished example summary to copy', 'Examples fix layout well, but the model still would not know what decision the summary feeds.'],
              ['A role: "You are an expert financial analyst"', 'A role adds focus, but no facts about the goal, the reader or the report.'],
            ],
          ),
          figure: fig(
            'compare',
            'cards',
            'Version 0 and version 1',
            `bad: v0 {1}
summarise this cost report
! No goal, reader or format
---
good: v1 {2}
November, 214 lines, 41,200 over in total.
Finance director will pick one area.
They read it on a phone: under 150 words.
Top 3 areas, ranked by amount over.
= Purpose, reader, a limit with a reason
! Still no guard against invented figures`,
            ['Four words: everything else stayed in Sam\'s head.', 'Each line answers a question a new colleague would ask.'],
          ),
          say: `Context comes first, because it fixes the biggest failure. Version one says which report this is, what decision it feeds, who reads the summary and how, and what shape to return. Look at the weakness on the right card, though. It's honest: nothing yet stops the model from inventing a figure when the evidence is thin. We'll get to that.`,
        },
      ),
      wstep(
        'Separate the data and fix the order',
        `214 lines is a long input, so the layout matters. Version 2 moves the report to the top, inside report tags, puts Sam's background in its own background tags, and ends with the request, which points back to the tags by name: "using only the report above". This does two jobs. The model reads the request last, which tends to give better answers on long inputs. And line 3, "please approve this for payment", is now clearly data, not an instruction to Sam's AI.`,
        {
          figure: fig(
            'window',
            'editor',
            'Cost summary prompt, v2',
            `<report> {1}
#1 Agency staff, 9,200 over. Two posts still empty.
...
#214 Software, 6,900 over. Renewal for 40 users, not 25.
</report>

<background> {2}
November costs, 41,200 over budget in total.
The finance director picks one area to look into
and reads this on a phone, so under 150 words.
</background>

Using only the report above, list the three areas {3}
furthest over budget, ranked by amount.`,
            ['The long data goes first, inside named tags.', 'Background in its own tags: the facts only Sam knows.', 'The request comes last and points back at the tag by name.'],
          ),
          say: `Same content as version one, new layout. The long report goes to the top in its own tags. Sam's background gets its own tags. And the request comes last, pointing back at the report by name. Two wins: the model reads the request just before it writes, and a comment that sounds like an instruction to pay something is now clearly just data.`,
        },
      ),
      wstep(
        'Show the format and ground every claim',
        `Run on the busy month, version 2 picks the right three areas, but the layout changes from run to run and freight comes back as a round 11,000. The report says 11,250. Version 3 adds two things. A single example from October, in example tags, pins the layout: rank, area, amount, lines, comment. One is enough to start because the format is simple; add more only if the output still drifts. Then the grounding rules: add up each area's lines without rounding, give the line numbers and a word-for-word comment, and leave out anything without them, saying what was left out. Now Sam can agree every figure in a minute or two.`,
        {
          think: q(
            'Version 2 picks the right areas, but the layout drifts between runs and one amount looks too round. What next?',
            ['Show one finished answer in example tags and ask for line numbers and a quote', 'An example pins the layout, and a line number per figure makes each amount checkable.'],
            [
              ['Add "be consistent and accurate" to the end of the prompt', 'It names the goal but gives the model nothing concrete to copy or check against.'],
              ['Paste only the largest lines, so the job is easier for the model', 'Agency staff is spread over three lines. Leave out the small ones and the total is wrong before the model starts.'],
            ],
          ),
          figure: fig(
            'window',
            'editor',
            'Cost summary prompt, v3 additions',
            `+ <example> {1}
+ 1. Agency staff: 12,600 over (lines 4 and 31)
+    "Still nobody in post, agency until January."
+ </example>
+ Match the layout of the example exactly.
+ Add up each area's lines without rounding. Give the
+ line numbers and a word-for-word comment. {2}
+ If you cannot find them, leave the area out
+ and say what you left out. {3}`,
            ['One example from October pins the layout.', 'Every amount now says where it came from.', 'Leaving something out is now an allowed, visible answer.'],
          ),
          say: `Two additions, each aimed at a named failure. The example fixes the drifting layout, because showing beats describing. The evidence rule fixes trust: every amount now arrives with the lines it came from, so Sam can agree it to the report. And the last line matters most. It gives the model an honest way out, so it reports a gap instead of filling it with a figure.`,
        },
      ),
      wstep(
        'Test on three inputs and fix the one that fails',
        `Sam saves three inputs: the busy month (214 lines), a month full of credits (57 lines, with minus figures shown in brackets), and a quiet month (12 lines). Run 1 on version 3: the busy month and the credits month pass every criterion. The quiet month fails. Only two areas are more than 1,000 over budget, but the prompt asked for three, so the model promoted a difference of 40 into a "top overspend". Sam makes one change, a minimum of 1,000 per area with permission to list fewer, which is the level this company uses, and reruns all three. All pass.`,
        {
          figure: fig(
            'window',
            'editor',
            'Test log',
            `# Run 1, prompt v3
= Busy month (214): 3 areas, every figure agrees {1}
= Credits month (57): (1,200) read as a minus
! Quiet month (12): third "overspend" is only 40 {2}
# Change one thing: at least 1,000 over per area
# Run 2, prompt v4, all three inputs
= Busy month: pass
= Credits month: pass
= Quiet month: lists 2 areas, says the rest is small {3}`,
            ['The ordinary input passes, with figures agreed to the report.', 'The awkward input exposes a hidden rule: "always give three".', 'One change, all three rerun, all three pass.'],
          ),
          say: `This is where testing pays for itself. The busy month passes, so it would be tempting to stop. But the quiet month shows a hidden rule in the prompt: always give three. With only two real overspends, the model put a difference of forty in front of the finance director. One change, a minimum of one thousand, then all three inputs again. All pass.`,
        },
      ),
      wstep(
        'Save the final prompt and its tests together',
        `Version 4 becomes a template with a placeholder for each month's report. Sam saves it next to the three test inputs and their expected results, and reruns them whenever the AI tool changes its model or the report changes its layout. Each month Sam still agrees every amount to the report before the summary goes out, adding up the lines in the spreadsheet where an area has more than one. For November that is 18,400, 11,250 and 6,900: together 36,550 of the 41,200. The prompt went from four words to about fifteen lines, and every line is there because a specific failure needed it.`,
        {
          figure: fig(
            'window',
            'editor',
            'Cost summary prompt, v4',
            `<report>
{{THIS_MONTH}} {1}
</report>
<background>
Monthly cost report. The finance director picks one area
to look into and reads this on a phone.
</background>
<example>
1. Agency staff: 12,600 over (lines 4 and 31)
   "Still nobody in post, agency until January."
</example>
List the areas furthest over budget, by amount, at most 3.
Only include areas 1,000 or more over budget. {2}
Add up each area's lines without rounding. Give the line
numbers and a word-for-word comment; leave out any area
without them and say what you left out.
Under 150 words, in the layout of the example. {3}`,
            ['A placeholder: paste each month\'s report here.', 'The rule the quiet-month test taught Sam. The level is this company\'s own.', 'Length and layout stated once, at the end.'],
          ),
          say: `Here's the finished prompt. Notice that nothing in it is a magic phrase. Every line earns its place by fixing a failure you saw: the tags, the background, the example, the minimum amount, the line numbers, the length. And it isn't saved alone. The three tests go with it, ready for the day the model or the report changes. Agreeing the figures is still a job for a person.`,
        },
      ),
    ],
    yourTurn:
      'Pick one prompt you reuse every month, and a tool your company has approved for that data. Write three checkable criteria, one of them about figures agreeing with the source. Collect three real inputs (one of them awkward, such as a month with credits), run your current prompt on all three, and make one change at a time until all three pass. Save the prompt and the tests together.',
  },

  /* ───────── Guided practice ───────── */
  practice: [
    q(
      'Read this prompt and the reply. What single addition would most improve the next reply?',
      ['Who reads the commentary and what they need from it', 'The reply is generic because the reader is unknown. The board, a budget holder and the bank need very different commentary.'],
      [
        ['A line asking it to sound less enthusiastic', 'That fixes the tone, but the content stays vague because the model still does not know who it is for.'],
        ['A role: "You are a chief financial officer"', 'A role adds focus, but still says nothing about the reader or what they need.'],
        ['A request to use more of the wording in the report', 'Closer, but with no reader in mind it may copy account names that mean nothing outside the finance team.'],
      ],
      {
        hints: ['Imagine handing this prompt to a new colleague. What would they ask first?', 'A board member, a budget holder and a bank would each want different commentary.'],
        figure: fig(
          'window',
          'chat',
          'Results commentary',
          `> Write a commentary on November from this report. {1}
# [6 pages of results pasted]
November was another solid month. The business showed
resilience in a changing environment, and costs were
managed carefully across all areas. {2}`,
          ['Nothing says who reads the commentary or what they need from it.', 'Upbeat, and not one figure: the safe guess for an unknown reader.'],
        ),
      },
    ),
    sort(
      'Sort each line of a brief by the job it does.',
      ['Goal or context', 'Constraint', 'Output format'],
      [
        ['The finance director will pick one area to look into next month.', 0],
        ['This is the November cost report for our two warehouses.', 0],
        ['Figures in brackets are credits, so they bring the cost down.', 0],
        ['Keep it under 150 words.', 1],
        ['Use only figures that appear in the report.', 1],
        ['Only include areas 1,000 or more over budget.', 1],
        ['Give each area as: rank, name, amount over, line numbers.', 2],
        ['Use three short sections, each with a heading.', 2],
      ],
      {
        explain:
          'Goal and context tell the model why, and about what, including how to read a bracket. Constraints limit what it may say or how much. Format sets the shape of the answer. A strong brief usually has all three, and each line does one clear job.',
        hints: ['Ask of each line: does it explain the situation, limit the answer, or shape it?', 'Word limits and "use only" rules are limits. Layouts and sections are shapes.'],
      },
    ),
    order(
      'You want a prompt that drafts monthly commentary from the cost report. Put the steps of getting it right in a sensible order.',
      [
        'Write down what good commentary looks like: every figure agrees',
        'Collect a few past reports, including a month full of credits',
        'Write a simple first prompt',
        'Run it on every report and score the drafts',
        'Change one thing in the prompt',
        'Run every report again, not just the one that failed',
        'Stop when they all pass, and save the reports with the prompt',
      ],
      {
        explain:
          'Criteria and test inputs come first, because they are how you will judge every version. Then you loop: run, score, change one thing, rerun everything. You stop when the criteria pass, and keep the tests for the next model or report change.',
        hints: ['How would you know a draft got better without a definition of better?', 'The criteria and the past reports come before the first prompt.'],
      },
    ),
    spot(
      'This prompt keeps producing summaries with figures that are not in the report. Tap the line most likely to cause it.',
      [
        '<report> ... 214 lines ... </report>',
        'This is the November cost report, 41,200 over in total.',
        'The finance director will pick one area to look into.',
        'List the areas furthest over budget, ranked by amount.',
        'If a figure seems to be missing, use a reasonable estimate.',
        'Give each area an amount and a short reason.',
        'Keep it under 150 words.',
      ],
      4,
      {
        explain:
          'That line invites the model to fill gaps with figures of its own, and nothing in the answer would show which ones. Replace it with permission to report the gap: "If a figure is not in the report, write not in the report and do not estimate it." Asking for a line number next to each amount would help too.',
        hints: ['Look for a line that gives the model permission to go beyond the report.', 'Which line tells it to guess when something is missing?'],
      },
    ),
    gap(
      'Complete the rules for a prompt that answers a question about payment terms in a long supplier contract.',
      'Put the long contract at the [[top|start|beginning]] of the prompt, wrapped in [[tags|xml tags|delimiters]]. Put your question at the [[end|bottom]]. Add [[three to five|3 to 5|3-5|a few]] varied examples in the same layout, and tell the model it may answer "[[not enough evidence|i don\'t know|not enough information]]".',
      ['middle', 'one', 'capitals', 'ten', 'summary'],
      {
        explain:
          'Long material first and the question last tends to give better answers on long inputs. Tags mark where the contract starts and ends. A few varied examples steer the format without being copied too closely, and permission to admit uncertainty cuts down invented terms.',
        hints: ['Think about what the model should read last, just before it writes.', 'Anthropic suggests a small handful of examples, and an honest way out when the contract does not say.'],
      },
    ),
    write(
      'A colleague uses this prompt after every month-end meeting. The summaries are bland, and sometimes they give amounts nobody mentioned. Rewrite it so a model with no context gives a summary you could forward. Use a placeholder for the pasted notes.',
      'Summarise these month-end notes.',
      [
        ['Says who will read it', ['for my', 'for our', 'for the ', 'for a ', 'for two', 'reader', 'audience', 'manager', 'director', 'budget holder', 'colleague', 'who missed', 'controller', 'board', 'team lead', 'accountant', 'auditor']],
        ['Says what the summary is for', ['so they', 'so that', 'so we', 'so i ', 'so the', 'because', 'in order to', 'goal', 'purpose', 'decide', 'decision', 'will use', 'need to']],
        ['Sets the shape of the answer', ['bullet', 'table', 'heading', 'section', 'numbered', 'list', 'paragraph', 'format', 'layout', 'columns']],
        ['Sets a limit', ['words', 'sentences', 'under ', 'no more than', 'at most', 'maximum', 'max ', 'limit', 'one page']],
        ['Keeps it to the notes, with an honest way out', ['not stated', "don't know", 'do not know', 'not mentioned', 'only use', 'only what', 'only from', 'if unsure', 'not in the notes', 'quote', 'say so', 'do not guess', "don't guess", 'rather than guessing', 'do not estimate', "don't estimate"]],
      ],
      `<notes>
{{NOTES}}
</notes>

These are the notes of our month-end meeting. The summary is for two budget holders who missed it, so they can send us their missing invoices by Friday.

Write three sections with headings: Decisions, Open questions, and Actions (each with an owner, an amount and a due date). Use bullet points and keep the whole summary under 200 words.

Use only what is in the notes, and give each amount exactly as it is written there. If an owner, an amount or a date is missing, write "not stated" rather than guessing or working one out.`,
      {
        explain:
          'A strong rewrite separates the notes from the instructions, names the reader and the purpose, sets a clear shape and a limit, and says what to do when the notes are silent, so the model writes "not stated" instead of supplying an amount.',
        hints: ['Start with who will read the summary and what they will do with it.', 'Then add a shape (sections or bullets), a limit (words), and a rule for any amount the notes do not give.'],
      },
    ),
  ],

  /* ───────── Scenario lab ───────── */
  scenario: {
    title: 'One bad label, two hours to go',
    context: `Your accounts payable team uses a prompt that sorts about 400 supplier emails a day into groups such as Invoice, Payment problem and Thanks. Last month it passed all 12 cases in your test set. This morning a colleague spots email 4471: "Thank you so much for paying invoice 3082. Twice. We do feel spoiled. Shall we send one back?" The prompt labelled it Thanks, so the double payment sat untouched for two days. Your colleague wants to add "IMPORTANT: NEVER MISS A PAYMENT PROBLEM" in capitals at the top of the prompt and switch it on before the daily run in two hours.`,
    decision: 'What do you do before the daily run?',
    figure: fig(
      'window',
      'chat',
      'Supplier emails, daily run',
      `> Email 4471: "Thank you so much for paying invoice {1}
> 3082. Twice. We do feel spoiled. Shall we send one back?"
Group: Thanks {2}
# Colleague's proposed fix, at the top of the prompt:
! IMPORTANT: NEVER MISS A PAYMENT PROBLEM {3}`,
      ['Warm words around a serious message: the joke hides a double payment.', 'The label followed the tone, not the facts.', 'A shouted rule names the symptom, not the cause.'],
    ),
    options: [
      [
        'Add the capitalised rule as suggested and use it, since it targets the exact failure',
        false,
        'Within a week, emails that mention a payment in passing ("no problem with the payment, just our new address") are labelled Payment problem. You did not rerun the tests, so nobody notices until the person who handles real payment problems is buried in them.',
      ],
      [
        'Add email 4471 to the test set, add one line about jokes and sarcasm with its reason and an example, rerun all 13 tests, then use it',
        true,
        'You pass the double payment to a person straight away, then fix the prompt. The new line says suppliers often joke about mistakes, so classify by what happened rather than by tone, and the example shows one such email. All 13 tests pass in about forty minutes. Next month, when the tool moves to a new model version, the saved case shows that it has started to slip again before another double payment is missed.',
      ],
      [
        'Rewrite the whole prompt from scratch with detailed rules for every group',
        false,
        'The new prompt labels email 4471 correctly but fails three old tests that used to pass. With twenty changes at once you cannot tell which one broke them, and the deadline passes with neither version trusted.',
      ],
      [
        'Move the sorting job to the largest, most expensive model available',
        false,
        'It labels this email correctly, but costs more per email and runs slower. You still do not know why the old setup failed, and with no new test case, the same kind of email could slip through again.',
      ],
    ],
    debrief:
      'A single failure is a new test case, not an emergency rewrite. Capture it, find the cause (here, a joke wrapped around a real problem), make one targeted change that gives the model a reason and an example, and rerun the whole set before you use it. Capital letters feel decisive but tend to over-correct, big rewrites hide which change did what, and a bigger model is the right call only once you know the problem is capability rather than instructions. The prompt only sorts the emails. Checks on double payments, and any refund, stay with your own process and your own people.',
  },

  /* ───────── Audio overview ───────── */
  overview: {
    title: 'The figure that was not there: getting AI commentary you can sign off',
    lines: [
      ['A', `So most people's first prompt is one line. Why isn't that enough? These models are clever.`],
      ['B', `They are clever. That's sort of the trap. The model has huge general knowledge and zero knowledge of your books. It doesn't know your budgets, your deadline, or who's reading. So every gap you leave, it fills with the most average answer it can.`],
      ['A', `Which is why every commentary comes back saying it was a solid month.`],
      ['B', `Exactly. Think about someone covering your job at month end. "Do the accruals" gets you a phone call at nine at night. "Use the list in this folder, anything over a thousand, and leave a note where you had to estimate" gets you the job done. A good prompt is a good handover note.`],
      ['A', `So the reason matters, not just the rule.`],
      ['B', `The reason does a lot of quiet work. Write "be exact" and the model has to guess how exact. Write "the finance director compares this with the ledger, so give each figure as the report shows it", and it also works out that rounding is a bad idea. You never had to say that part.`],
      ['A', `Okay, structure. People get very excited about tags.`],
      ['B', `They do, and honestly, tags aren't magic. The point is a clear boundary. If you paste two hundred lines and one comment says "please approve this for payment", you want the model to know that's data, not an order. Tags, headings, whatever. Just be consistent.`],
      ['A', `And examples?`],
      ['B', `Examples are the strongest steer you've got, which cuts both ways. Picture a team that gives three examples, all about agency staff. After that, every summary finds a staffing problem. Even in the month when freight was the real story.`],
      ['A', `Oh no.`],
      ['B', `Yeah. It learned the topic, not just the layout. So vary everything except the layout. Different areas, months that ran over, months that came in under. And keep old figures inside their own tags.`],
      ['A', `Let's do the scary one. The summary says travel is twelve percent over, and the report says it's under. How do you stop that?`],
      ['B', `Two moves. First, give it permission to say "not enough evidence". That alone cuts a lot of invention, because you've removed the pressure to produce something. Second, ask for the line number and a word-for-word comment behind every figure, and to drop anything it can't support. Now every amount is something you can look up.`],
      ['A', `Does that make it perfect?`],
      ['B', `No, and I'd be wary of anyone who says it does. It makes errors rarer and easier to catch. Let the spreadsheet do the adding, and agree each figure to the report before it goes anywhere.`],
      ['A', `Testing sounds like something for software people, though. Is it?`],
      ['B', `You do it already. It's a reconciliation for words. Write down what good looks like in a way you could tick off. Take five real months and make two of them awkward. A quiet one, one full of credits in brackets, an empty paste. Run your prompt on all of them.`],
      ['A', `And then fiddle until it works?`],
      ['B', `Then change one thing at a time. That's the discipline. Change three things, it gets worse, and you've learnt nothing. And rerun everything, because fixes love breaking the case that used to pass.`],
      ['A', `So when do you stop?`],
      ['B', `When it passes your tests at the level the job needs. Stop polishing, save the tests next to the prompt, and rerun them when the model or the report changes.`],
      ['A', `So, to sum up: brief it like a new colleague, give reasons, keep data and instructions apart, show the format with varied examples, ask where every figure came from, and test on a few awkward months before you trust it.`],
      ['B', `That's it. And the name on the report is still yours, so the last check is too.`],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A finance team asked an AI to "summarise this cost report", and it said travel was 12 percent over budget. The report showed travel under budget. Which line in the prompt would most likely have prevented it?',
    ['Give the report line behind each figure, and leave out any you cannot find.', 'It asks for evidence and makes leaving something out an acceptable answer. An invented figure has no line to point to.'],
    [
      ['Please make sure that all of the figures are correct.', 'A wish, not a method. The model has no way to check itself and nothing to do instead of guessing.'],
      ['You are a senior accountant with twenty years behind you.', 'A role changes the tone. It adds no evidence, so the invented figure would only sound more expert.'],
      ['Give me as much detail as you can on every area.', 'More detail gives more room for invention. The problem was missing evidence, not missing length.'],
    ],
  ),
  own: write(
    'Think of one thing you could ask an AI to help with at work, such as commentary, a reminder to a customer or notes from a meeting. Write the prompt as a brief: who reads the result, what it is for, what the model needs to know, the shape you want, and what to do when a figure is not there. Leave out names, account numbers and real client figures.',
    'Reader:\nPurpose:\nBackground:\nShape and length:\nWhen something is not there:',
    [
      ['Says who will read it', ['manager', 'director', 'team', 'budget holder', 'customer', 'client', 'colleague', 'supplier', 'staff', 'board', 'auditor', 'new starter', 'everyone', 'people', 'lead', 'controller', 'for my', 'for our', 'bank']],
      ['Says what it is for', ['so they', 'so that', 'so we', 'so i', 'so he', 'so she', 'decide', 'decision', 'choose', 'in order to', 'because', 'to help', 'will use', 'they need to', 'approve', 'to plan', 'agree on']],
      ['Sets a shape or a limit', ['words', 'sentence', 'bullet', 'table', 'heading', 'section', 'paragraph', 'numbered', 'column', 'one page', 'no more than', 'at most', 'under ', 'list of', 'a list']],
      ['Says what to do when something is missing', ['not stated', 'not in the', 'say so', 'do not guess', "don't guess", 'do not estimate', "don't estimate", 'leave it out', 'leave it blank', 'not enough', 'tell me', 'only use', 'use only', 'quote', 'not sure', 'rather than guess', 'instead of guessing', 'ask me', 'write "', 'mark it']],
    ],
    'Reader: our three budget holders, who are not accountants.\nPurpose: they need to decide what to cut before the next forecast.\nBackground: the cost report for their area is pasted below, in report tags. Figures in brackets are credits.\nShape and length: three short bullet points, largest amount first. Under 120 words.\nWhen something is not there: write "not in the report" next to it. Do not estimate a figure.',
    { explain: 'Each line fills a gap the model would otherwise fill with a guess. The last one matters most in finance: it gives the model something honest to do instead of supplying a figure.' },
  ),
  ask: [
    answer('Can I let it do the sums?', 'Let the spreadsheet or the ledger do the adding. Ask the model to point to the lines and explain them, then agree each amount to the report yourself. A total can look right and still be rounded or invented, and nothing in the wording will tell you.', ['sums', 'do sums', 'add up totals', 'add up figures', 'totals', 'total', 'arithmetic', 'calculate', 'calculation', 'calculations', 'maths', 'math', 'figures right', 'numbers right', 'wrong figure', 'wrong number'], [3, 6]),
    answer('Can I paste our accounts or client data into it?', 'Only into a tool your company has approved for that data, and only the lines the task needs. This module cannot tell you which tools those are, so ask whoever is responsible for data where you work. To practise, use made-up figures.', ['client data', 'client accounts', 'paste accounts', 'our accounts', 'client information', 'customer data', 'bank details', 'account numbers', 'payroll', 'salaries', 'confidential', 'paste client', 'financial data'], [3, 1]),
    answer('Can it write our monthly commentary?', 'It can draft it. Give it the report in tags, the reader, the level that counts as a large difference, and one example of the layout, and ask for a line number behind every figure. A person then agrees the figures and decides what the commentary says.', ['commentary', 'month end commentary', 'monthly commentary', 'variance', 'variances', 'management report', 'board report', 'board paper', 'month end', 'narrative'], [4, 5]),
    answer('Can it give tax, legal or investment advice?', 'This module does not cover that, and nothing here should be read as saying yes. It is about writing prompts for jobs such as commentary, summaries and sorting emails. Take questions like that to someone qualified to answer them.', ['tax', 'tax advice', 'legal advice', 'investment', 'investment advice', 'invest', 'accounting standard', 'vat', 'advice'], [4, 5]),
    answer('How should it read credits in brackets?', 'Tell it. Your team knows that a figure in brackets is a minus, but a prompt that does not say so leaves it to a guess. Put one line in the background, and keep a month full of credits in your test set.', ['credits', 'credit', 'credit notes', 'credit note', 'brackets', 'in brackets', 'negative', 'negatives', 'minus', 'refunds'], [4, 2]),
  ],
})
