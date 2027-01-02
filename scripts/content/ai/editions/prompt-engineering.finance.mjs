import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { missionFor, workedFor } from '../scenes/prompt-engineering.mjs'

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
    'Learn to write clear requests, called prompts, so that AI gives you answers you can trust and check. You will practise with everyday finance jobs, such as cost reports, commentary and supplier emails. You will explain the job to the AI as you would to a new colleague. You will organise the prompt with tags and examples. Then you will test it on real data before you trust a figure.',

  hook: hookFor('prompt-engineering', 'finance'),

  lessons: [
    {
      transcript: `By the end of this course, you will have built a small AI tool for your own work. This module gives you its most important part: the prompt. A prompt is what you type to the AI: your request and the facts it needs. Our example is a monthly cost report. The AI turns it into a short summary for the finance director, with the largest amount first.

First, what is a language model? It is the program that reads your words and writes the answer. In this course we often just call it "the AI". It has learned patterns from a huge amount of text. It writes its answer in small pieces, and each piece is one that is likely to come next. So it is good at reading, sorting and writing. But likely does not mean true. It can say something false and still sound sure. It can also count a long list wrongly.

A good first tool passes four checks. You do the job often. The job is small: one thing goes in, and one result comes out. You can check the result. And a mistake does little harm, because a person reads the result before anyone uses it.

Next, decide who does what. Adding up must be exact, so software should do it. The AI reads and explains. A person checks and decides. While you practise in a chat, the AI also does the adding, so check its numbers by hand.

Then decide what the AI may see. Use an AI tool that your workplace has approved for this kind of data. Leave out every private detail that the job does not need. For this job, the AI needs the areas, the amounts and the comments. It does not need bank details or one person's salary, so take them out first.

Last, describe the tool on one page. Write what it is, who uses it and which problem it solves. Write what goes in and what comes out. Say which decision it helps with, how you will check it, and what it must never do. In the next lesson, this page becomes your prompt. Later, you give it to an agent, and the agent builds the tool. An agent is an AI that can take steps by itself.`,
      steps: [
        step(
          'This module is the first step to a small AI tool of your own. You start with one job and one good prompt.',
          'Here is where the course is going. By the end, you will have built a small tool for your work, where AI reads and writes. This module gives you the prompt: what you type to the AI, with the facts it needs. Next, you tell an AI agent what to do, it builds the tool, and you check it. Last, you connect it to real data, safely. Our example is a monthly cost report, and the AI turns it into a short summary for the finance director.',
          { figure: fig("flow", "line", "From a prompt to your own tool", `Prompt | what you ask for | chat | teal {1}
Brief | tell an agent the job | agent | plum
Build | a working tool | tool | slate {2}
Check | see that it works | test | sand
Connect | real data, safely | database | green {3}`, ['You are here. Every later part needs a good prompt.', 'An agent is an AI that can take steps by itself. It writes the code, and you tell it what to do.', 'Do this only after the tool has passed its checks.']) },
        ),
        step(
          'A language model is the program that reads your words and writes the answer. It is good with language, but it can get facts wrong.',
          'First, what is a language model? It is a program that has learned patterns from a huge amount of text. It writes its answer in small pieces, and each piece is one that is likely to come next. So it is very good at reading, sorting and writing. But likely does not mean true. It can say something false and still sound sure, and it can count a long list wrongly.',
          { figure: fig("compare", "cards", 'What to use it for, and what to check', `bad: Check it every time {1}
Facts you did not give it
Counting and adding up
! It sounds just as sure when it is wrong
---
good: Give it language work {2}
Read, sort and compare text
Summarise, explain and draft
= You give the facts, it finds the words`, ['An answer can sound right and still be wrong.', 'It learned from text, so it is good at working with text.']) },
        ),
        step(
          'A good first tool passes four checks. You do the job often, it is small, you can check the result, and a mistake does little harm.',
          'How do you choose a first tool? Use four checks. First, you do the job often, so the tool saves you time again and again. Second, the job is small: one thing goes in, and one result comes out. Third, you can check the result, because you know what a right answer looks like. And fourth, a mistake does little harm, because a person reads the result before anyone uses it.',
          { figure: fig("flow", "line", "Four checks for a first tool", `Often | you do the job again and again | calendar | teal {1}
Small | one thing in, one result out | doc | plum {2}
Easy to check | you know a right answer | check | sand {3}
Low harm | a person reads it first | lock | slate {4}`, ['If you do a job only once, you do not need a tool for it.', 'You can explain the job in one sentence.', 'If you cannot check the result, you cannot trust it.', 'A person finds the mistake before it does any harm.']) },
        ),
        step(
          "Here are three ideas for a first tool. Only one of them passes all four checks.",
          'Here are three ideas from a team meeting. All three sound useful. Now use the four checks on each idea. How often do you do the job? Could you check the result this week? And what happens if the result is wrong? Then choose the idea to build first.',
          { figure: fig("window", "editor", "Ideas for a first tool", `1. Explain the month's overspend to the finance director

2. Pay supplier invoices, and nobody checks

3. Predict next year's profit to the last pound {1}`, ["All three sound useful. Use the four checks."]),
            predict: q(
              'Which idea should come first?',
              ["Explain the month's overspend to the finance director", 'It passes all four checks. You do it every month end, and it is small. You can compare the result with the cost lines. And a person reads it before anything happens.'],
              [
                ['Pay supplier invoices, and nobody checks', 'A wrong payment could leave the company before anyone has seen it. That is too much harm for a first tool.'],
                ["Predict next year's profit to the last pound", 'You would wait a year to find out if it was right. So you could not check it or improve it now.'],
              ],
            ) },
        ),
        step(
          'Now decide who does what. Software adds up, the AI reads and writes, and a person checks and decides.',
          'The summary for the finance director is the one to build. Now decide who does what. Adding up must be exact, so software should do it. The AI does what normal software cannot do: it reads what people wrote, and explains it in simple words. Then a person checks the result and decides. While you practise in a chat, the AI also does the adding, so check its numbers by hand. When you build the tool, software will do the adding.',
          { figure: fig("flow", "line", "Who does what", `Software | adds up every line | gear | slate {1}
The AI | reads and explains | brain | teal {2}
A person | checks and decides | person | plum {3}`, ['Software gives the same total every time.', 'The AI is useful here, but it can be wrong.', 'The tool never makes the decision. A person does.']) },
        ),
        step(
          'Decide what the AI may see. Use an AI tool that your workplace has approved. Leave out every private detail that the job does not need.',
          "Before you paste anything, ask two questions. Has your workplace approved this AI tool for this kind of data? And does the job need every detail? For this job, the AI needs the areas, the amounts and the comments. It does not need bank details or one person's salary, so take them out first. If you never paste a private detail, the AI tool cannot leak it.",
          { figure: fig("window", "editor", 'What to paste, and what to leave out', `# Paste this: the job needs it
= area, budget and actual
= the budget holder's comment {1}

# Leave this out: the job does not need it
! bank details and salaries
! names of single employees {2}`, ['This is enough to do the job.', "Take these out before you paste."]) },
        ),
        step(
          'Describe the tool on one page before you write the prompt. If you cannot fill in a line, think about the idea a little more.',
          'One page is enough. Start with the tool, who uses it, and the problem it solves. Then write what goes in and what comes out. Write which decision it helps with, and how you will check the result. And write what it must never do. Keep this page. In the next lesson you turn it into a prompt, and later you give it to your agent.',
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
      transcript: `A language model knows a lot about the world, but it knows nothing about your situation. It does not know your budgets, your deadline or who will read its answer. If your prompt leaves out a fact, the AI has to guess. It usually chooses the most common guess. So an unclear prompt gets an answer that is too general, and sometimes a figure that nobody can find.

Here is a useful test from Anthropic, the company that makes Claude. Imagine a very good colleague on their first day. If they would need to ask you questions before they start, your prompt is missing something. The AI may not ask those questions. Often it just guesses.

A clear description of a job is called a brief. A good brief has five parts. The goal is what the work is for. What will someone decide or do with the result? The reader is the person who will use the answer. The context is the background facts that only you know. Examples are the month, the total and what counts as a large difference. The limits are rules, such as the length or which figures the AI may use. The format is how the answer should look.

Two habits make your instructions work better. First, give the reason for a rule. For example: "Give each figure exactly as the report shows it, because the finance director compares it with the ledger". Now the AI knows the rule. The reason also helps it make other choices, such as not adding percentages that it worked out itself. Second, tell the AI what to do, not only what to avoid. "Write in short paragraphs" is easier to follow than "no bullet points". It says what you want. "No bullet points" only says one thing you do not want.`,
      steps: [
        step(
          'You typed four words and got five points that are too general. Many facts were missing, so the AI had to guess them.',
          'Look at what you gave the AI: four words, and a lot of pasted lines. The AI did not know who would read the summary, what it was for, or what a large difference was. So it wrote a safe summary that could be about almost any company, in any month. A very general answer usually means that facts are missing, not that the AI is bad. These background facts are called the context.',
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
              ['The whole request is four words. It does not say who will read the answer, what it is for, or how it should look.', 'This is true of almost any company, so it does not help the director decide.', 'The report does not say this. The prompt never told the AI that it could say "not sure".'],
            ),
          },
        ),
        step(
          'Think of the AI as a very good new colleague on their first day. They are quick and clever, but they know nothing about your budgets.',
          'Here is a useful test from Anthropic, the company that makes Claude. Imagine that you give your prompt to a very good colleague who started this morning. Would they know who the summary is for? Would they know if they should sort by amount or by percentage? Would they know what to do if a comment is empty? If they would need to ask you, then the AI is missing the same facts. But the AI rarely asks. More often it guesses, and it does not tell you.',
          {
            figure: fig(
              'iso',
              'blocks',
              'The new colleague test',
              `Deadline | Thursday review | calendar | slate @0,0
You | know the goal | person | sand @0,1
Finance director | picks one area | team | slate @0,2
Prompt | what you wrote | doc | teal @1,1 {1}
New colleague | clever, but new here | agent | plum @2,1 {2}
Result | missing facts are guessed | warning | rust @3,1 {3}
Deadline -> You
Finance director -> You
You -> Prompt : only what you write
Prompt -> New colleague : all they know
New colleague -> Result`,
              ['The AI sees only what you write. You know about the deadline and the finance director, but the AI does not.', 'They are clever and fast, but they know nothing about your budgets or the review.', 'The AI guesses every missing fact, and it does not tell you which facts are guesses.'],
            ),
          },
        ),
        step(
          'A brief is a clear description of a job. A good brief has five parts: the goal, the reader, the context, the limits and the format.',
          'You would tell these five things to a colleague who did your job at month end. The goal says what the work is for. The reader is the person who will use the answer, so the AI can choose the right words. The context is what only you know: the month, the total and the decision. The limits are rules, such as the length, or using only the figures in the report. And the format says how the answer should look, so you do not have to change it later.',
          {
            figure: fig(
              'flow',
              'line',
              'Five parts of a clear brief',
              `Goal | what it is for | bolt | teal {1}
Reader | who reads it | person | plum
Context | what only you know | book | sand {2}
Limits | length, allowed figures | lock | slate
Format | how it should look | list | green {3}`,
              ['Start with the goal: what will someone decide or do with the result?', 'These are facts in your head, such as the month, the total and what counts as a large difference.', 'Say exactly how the answer should look: the order, the amounts and the length.'],
            ),
          },
        ),
        step(
          'Now add one sentence about the goal. The summary goes to our finance director, who will pick one area to look into next month.',
          'You can try this yourself. Keep the same prompt, and add just one sentence that says who reads the summary and what they will decide. Before you see the new answer, make a guess. What do you think will change?',
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `summarise this cost report
+ This goes to our finance director, who will pick {1}
+ one area to look into next month.`,
              ['One new sentence. It says who reads the summary and what they will decide.'],
            ),
            predict: q(
              'You add only that sentence. What do you think happens to the summary?',
              ['It puts the areas in order of importance and drops the general points', 'Now the AI knows what "important" means for this reader. So it can choose what comes first.'],
              [
                ['Almost nothing, because AI follows the instruction and ignores the background', 'The AI uses the background to decide what is important. If you explain the goal, the answer fits it better.'],
                ['It mostly gets longer and more formal, because a director will read it', 'The style may change a little. The bigger change is which areas it chooses, and in what order.'],
              ],
            ),
          },
        ),
        step(
          'The goal changes what the AI chooses. Rules work the same way. Give the reason too, and the AI can handle cases that the rule does not mention.',
          'Now the AI knows the goal, so it puts the largest overspend first. You can do the same with rules. If you only write "be exact", the AI has to guess how exact. "Give each figure as the report shows it, because the director checks the ledger" gives a rule and a reason. The reason also helps with other choices: do not round a figure, and do not add new percentages.',
          {
            figure: fig(
              'compare',
              'cards',
              'A rule with and without its reason',
              `bad: A rule with no reason {1}
Be exact with the figures.
! How exact? Why?
! Says nothing about rounding
---
good: A rule with a reason {2}
The finance director compares this with the
ledger, so give each figure as the report shows it.
= A clear rule
= The reason also says: no rounding`,
              ['The AI has to guess how exact, and why.', 'One reason also answers questions that you did not think of.'],
            ),
          },
        ),
        step(
          'Tell the AI what to do, not only what to avoid. Describe exactly how the answer should look. Here is the prompt so far. "Ranked" means in order, with the largest amount first.',
          `Look at what is new. It gives the month and the total. It says what the finance director will decide. It says who reads it, and why the length matters. It says how the answer should look: three areas, in order, with the amount over budget. "Don't be vague" only tells the AI what to avoid. "Give the amount over" tells the AI exactly what to do. This prompt is much better, but the AI can still make up a figure. We will fix that in lesson four.`,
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
        ['Who will read it, what they will do with it, and how it should look', 'These are the reader, the goal and the format. If they are missing, the AI has to guess them.'],
        [
          ['"You are an experienced financial controller" at the top', 'A role can help a little. But it says nothing about these results, this reader or this deadline.'],
          ['"Be detailed and thorough" at the end of the prompt', 'The AI still does not know who the reader is. So the note usually gets longer, but not more useful.'],
        ],
      ),
      again: q(
        'You ask an AI for "a polite reminder about an unpaid invoice". The style is right, but the AI makes up a due date. What happened?',
        ['You did not give the due date, and the AI guessed one instead of asking', 'A new colleague would ask you for the due date. The AI is missing the same fact, but it often guesses and does not tell you.'],
        [
          ['It read the date wrongly, because your request was so short', 'The request had no date in it, so the AI could not read it wrongly.'],
          ['It needed a role first, such as "You are a credit controller"', 'A role changes the style. The AI would still not know when the invoice is due.'],
        ],
      ),
    },

    {
      transcript: `Your brief is clear now. The next step is to organise the prompt, so that the AI reads it correctly.

First, keep your instructions and the data apart. The data is the text you paste for the AI to work on, such as the cost report. Put a tag before it and a tag after it. A tag is a name in angle brackets, such as <report>. The tags show the AI where the data starts and ends. A sentence in the data may sound like an order, such as "please approve this for payment". With tags, the AI is more likely to treat it as data. A clear heading above the data can do the same job.

The order matters when you paste a lot of text. Put long documents at the top. Then give the context and the examples. Put your request at the end. Anthropic tested this with difficult jobs that used several documents. With the question at the end, the answers were up to 30 percent better.

You can also show the AI a few finished examples of the answer you want. This is called few-shot prompting. It is one of the best ways to get the right format, style and length. Put the examples in their own tags, so that the AI does not mix last month's figures with this month's. Choose examples that are close to the real job. Give them different topics and sizes, but the same layout, because the AI copies everything that the examples share. Three to five examples is a good start. With too many, the AI may only copy them.

You can split a big job into several prompts, one for each step: extract, then group, then write. This is called a prompt chain. You can check the result of each step against the report. Many tools also have a system prompt: instructions that apply to the whole conversation. You can put a short role there, such as "you write short cost commentary". A role helps with the style, but it never replaces the brief.

To use a prompt in a tool, turn it into a template. A template is a prompt you use again and again, with an empty place for the new data. Name the fields you want back, always in the same order. A field is one piece of the answer, such as the amount. Also say what the AI should return when there is nothing to report.`,
      steps: [
        step(
          'Keep your instructions and the data apart. Put a tag before the text you paste and a tag after it. Then the AI knows where the data starts and ends.',
          'You paste two hundred lines after your instructions, and now the AI may not see where your words end. One budget holder even wrote "please approve this for payment", and that sounds like an order. Tags solve this problem. A tag is a name in angle brackets, once before the data and once after it. Choose a name, such as report, and use it when you talk about the data. A clear heading works too. The important thing is to show clearly where the data starts and ends.',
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
              ['The two tags show exactly where the data starts and where it ends.', 'Data can contain sentences that sound like orders. The tags show that this is a comment, not an order for the AI.', 'Use the name of the tag. Then "the report" can only mean this text.'],
            ),
          },
        ),
        step(
          'When you paste a lot of text, put the documents at the top and your question at the end.',
          "This surprises many people. When you paste a lot of text, put the documents first, then the context and examples, and your request last. In Anthropic's tests with several long documents, a question at the end made the answers up to thirty percent better. So paste the cost report or the supplier contract first, and ask your question at the end.",
          {
            figure: fig(
              'iso',
              'stack',
              'A long prompt, top first',
              `Documents | 214 lines, in tags | doc | slate {1}
Context | month, total, decision | book | sand
Examples | in their own tags | list | plum {2}
Instructions | rules and format | gear | teal
Request | what you want, last | chat | green {3}`,
              ['Long documents go first, inside tags.', "The examples have their own tags, so the AI does not mix old figures with this month's.", 'End with your request, so it is the last thing the AI reads.'],
            ),
          },
        ),
        step(
          'Show the AI a finished example. This is one of the best ways to get the right format, style and length.',
          "If you only describe the format in words, the AI can understand it in different ways. If you show one finished answer, the AI can see exactly what you want. This is called few-shot prompting: you give the AI a few finished examples. Put them in example tags, because these are October's figures, and you do not want them in November's summary. And use exactly the layout you want.",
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
              ["The example tags keep this apart from the real report. These are October's figures.", 'This is the exact layout you want: number, area, amount and line numbers.', 'A short real comment. It shows the AI that you want one for each area.'],
            ),
          },
        ),
        step(
          'Your three examples are all about agency staff, and each one is exactly two lines long.',
          'The AI copies examples closely, sometimes more closely than you want. So look at these three examples, and think about what they teach the AI, on purpose and by accident. Then make your guess.',
          {
            figure: fig(
              'flow',
              'line',
              'What the examples have in common',
              `Example 1 | agency, two lines | doc | plum {1}
Example 2 | agency, two lines | doc | plum
Example 3 | agency, two lines | doc | plum
The AI | learns the pattern | brain | teal {2}`,
              ['All three have the same topic and the same length.', 'The AI learns everything that the examples share, even the things you did not want.'],
            ),
            predict: q(
              "What do you think the AI does with this month's report?",
              ['It writes too much about agency staff, and makes every answer two lines long', 'The AI copies everything the examples share. Here they share the layout, but also the topic and the length.'],
              [
                ['It learns only the layout and ignores the topic of the examples', 'That is what you want. But the three examples share the topic too, so the AI cannot know that only the layout matters.'],
                ['It ignores the examples, because written instructions are always stronger', 'Examples have a very strong effect on the answer. The AI rarely ignores them.'],
              ],
            ),
          },
        ),
        step(
          'So use different examples, but keep the layout the same. Choose examples that are close to your real job. Three to five is a good start.',
          'The answer is to use examples that are different from each other. Show staffing, freight and software, a month over budget and a month under budget, but keep the layout the same. Anthropic suggests three to five examples. Google adds a warning: with too many examples, the AI may only copy them. Start with a few, and check that the answer does not copy other things, such as old figures.',
          {
            figure: fig(
              'compare',
              'cards',
              'Examples that are the same, and examples that are different',
              `bad: Three that are the same {1}
All about agency staff
All exactly two lines
! The AI copies the topic and length
---
good: Different, same layout {2}
Agency, freight, software
A month over and a month under
= Only the layout is the same
= Unusual cases are included`,
              ['The AI treats everything the examples share as a rule.', 'Change the content, but keep the layout.'],
            ),
          },
        ),
        step(
          'Split a big job into several prompts: extract, then group, then write. This is called a prompt chain. You can check the result of each step.',
          'If you ask for everything in one prompt, you cannot see how the AI got its answer. So first, ask it to extract, or take out, each line over budget, with its line number. Then it groups the lines by area. Now stop and check the totals against the report, and let the spreadsheet do the adding. Then the AI writes the summary from those totals. So you find a wrong total early. One prompt can often do this, so use a chain when you want to check the steps.',
          {
            figure: fig(
              'flow',
              'line',
              'A prompt chain for the monthly summary',
              `Extract | lines over, with numbers | search | slate {1}
Group | by area, with amounts | list | sand
Check | totals against the report | test | plum {2}
Write | 150 words, in order | doc | green {3}`,
              ['Each line keeps its line number. You can check a few of them quickly.', 'In this step, you compare the totals with the report, before the AI writes anything.', 'The last prompt only writes. The figures are already checked.'],
            ),
          },
        ),
        step(
          'A role tells the AI who to be, in one line. It can help, but it never replaces the brief.',
          `Many tools have a system prompt: instructions that apply to the whole conversation. A short role there, such as "you write short cost commentary for a company's finance team", helps with the style. But a role is not a brief. "You are a senior accountant" says nothing about your report, your deadline or your reader. Use the role for the style, and put the important facts in the brief.`,
          {
            figure: fig(
              'compare',
              'cards',
              'Only a role, or a role and a brief',
              `bad: Only a role {1}
You are a senior accountant.
Summarise this report.
! Sounds good, but gives no new facts
---
good: A role and a brief {2}
You write short cost commentary for a
company's finance team.
Then: data in tags, goal, reader, format.
= The role helps the style
= The brief gives the facts`,
              ['These words sound important, but they tell the AI nothing about the job. And they do not make the figures correct.', 'The role says what kind of work this is. The brief gives the facts.'],
            ),
          },
        ),
        step(
          'To use a prompt in a tool, turn it into a template. A template has an empty place for the new data, and it always asks for the same fields.',
          'Until now, you have used a chat. A tool needs two more things. First, it needs an empty place for the new data, so the rest of the prompt can stay the same. Here, double brackets show the empty place. Second, it needs an answer that software can read. So name the fields, such as area, amount and line number, and always ask for them in the same order. Also say what to return when there is nothing to report, so an empty month does not break the tool.',
          { figure: fig("window", "editor", "Your prompt, as a template", `<cost_report>
{{THIS_MONTH}} {1}
</cost_report>

Return one line for each area, with these fields: {2}
area | amount over | line number

If there is nothing to report, return only: none {3}`, ['The tool puts the new data here. The rest of the prompt stays the same.', 'A field is one piece of the answer. Keep the fields in the same order, so software can read them.', 'You also decide what the tool gets when there is no data.']) },
        ),
      ],
      check: q(
        'You paste a 60-page supplier contract and want answers to three questions about it. In what order should you write the prompt?',
        ['The contract first, inside tags, then your three questions at the end', 'With a long text, answers are usually better when the request comes last. The tags show where the contract ends.'],
        [
          ['Your questions first, so the AI knows what to look for', 'This sounds sensible. But with a long text, the request works better at the end.'],
          ['The contract in small parts, each sent with all three questions', 'One part of a contract often depends on another part. If your tool can read the whole contract, keep it together.'],
        ],
      ),
      again: q(
        'Your prompt starts with one question. After it come 30 pages of budget notes. Some answers are good and some are bad. What should you change first?',
        ['Put the notes first, inside tags, and the question after them', 'Now the AI can see where the notes end. And your question is the last thing it reads before it writes.'],
        [
          ['Write the question in capital letters so that the AI notices it', 'The question is still thirty pages away from the end. And nothing shows where the notes stop.'],
          ['Ask the same question several times until the answer is better', 'The order is the same each time, so the problem is the same each time.'],
        ],
      ),
    },

    {
      transcript: `A prompt is not ready when it works once. It is ready when it works on the real data you will give it.

First, write down what a good answer looks like. Write it so that you can check each line. For example: three areas, in order of the amount over budget, under 150 words. Every figure is the same as in the report. And each area has a line number and a real comment. This list is called your success criteria. You cannot test a goal like "a good summary", because it is not clear enough.

Then collect a small test set. A test set is a few real inputs that you keep and use again. An input is the data you give the AI, such as one cost report. Five to ten inputs are enough to start, but some must be unusual. Use a quiet month, an empty page or one very long comment. Also use a month with many credits, where the figures are in brackets.

Now run every test and compare each answer with your list. Ask why the bad answers are bad. Then change one thing in the prompt, and run every test again. Do not run only the test you wanted to fix, because one fix can break another test.

Most problems have a usual first fix. If the answer is too general, add more context. If the format is wrong, show an example and say what to do. If the answer is too long, give a limit and a reason.

If the AI makes up figures, do two things. Tell it that it may say "not enough evidence". And ask for the line number and an exact quote for each area, copied word for word. Evidence means proof: something that shows a statement is true. A line number is good proof. If there is no proof, the AI must leave the area out. You will get fewer made-up figures, but not zero. So a person must still check every figure against the report before anyone else sees it.

For a difficult question, ask for the proof first and the answer last. Then you can follow each step and check it.

Stop when the prompt passes your tests and is good enough for the job. Keep the tests. You will need them when the AI or the report changes.`,
      steps: [
        step(
          'Before you change the prompt, write down what a good answer looks like. Write it so that you can check each line.',
          'You cannot test "a good summary", because it is not clear enough. You can test this: three areas, in order, correct figures, and a line number and a comment for each. This list is called your success criteria, and Anthropic says to write it first, before you change the prompt. You already work like this with a reconciliation: it agrees, or it does not. Check your summary in the same way, and do not judge it by your feeling.',
          {
            figure: fig(
              'compare',
              'cards',
              'What does a good answer look like?',
              `bad: An unclear goal {1}
The summary should be good
and accurate.
! Nothing you can check
---
good: A list you can check {2}
Top 3 areas, in order of amount
Every figure matches the report
Line number and a real comment each
Under 150 words
= Each line is a pass or a fail`,
              ['Two people could read the same answer and disagree about it.', 'You can check each line with the report next to you: yes or no.'],
            ),
          },
        ),
        step(
          'Collect a small test set: a few normal inputs and some unusual ones. An input is the data you give the AI. Examples of unusual ones are a quiet month, a month with many credits or an empty page.',
          'You do not need hundreds of tests to start. Five to ten real inputs are enough, if some of them are unusual, such as a very quiet month. Also try an empty page and one very long comment. Add a figure in brackets too, because your team reads it as a minus, but the AI may not. Save all of them, because you will run them again after every change.',
          {
            figure: fig(
              'iso',
              'blocks',
              'Your first test set',
              `Busy month | 214 lines | doc | slate @0,0
Quiet month | only 12 lines | doc | sand @1,0 {1}
Credits | (1,200) is a minus | book | plum @2,0 {2}
Empty page | nothing there | warning | rust @3,0 {3}
Test set | saved, to run again | test | teal @1,2
Busy month -> Test set
Quiet month -> Test set
Credits -> Test set
Empty page -> Test set`,
              ['What does the AI do if there are not three real overspends?', 'Brackets make this a credit, not a cost. If the AI reads it wrongly, the result is wrong too.', 'What should the AI answer when there is no report at all?'],
            ),
          },
        ),
        null,
        step(
          'You run your tests and see the old problem again. The AI reports a travel overspend, but it is not in the report.',
          'Here is a test that failed. The AI made up a figure that is not in the report, and it sounds sure about it. If you sent this, the person who manages travel would have to explain an overspend that does not exist. You can make one change before you run the test again. Which change do you think will work best?',
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy month',
              `1. Agency staff: 18,400 over
2. Freight: 11,250 over
3. Travel: 12 percent over {1}
# Report, line 2, travel: budget 8,000, actual 7,600 {2}`,
              ['This line sounds sure, but it has no line number and no quote.', 'Travel is 400 under budget. The report says the opposite.'],
            ),
            predict: q(
              'Which one change is most likely to stop the made-up figure?',
              ['Ask for a line number and a quote for each area, and let the AI say "not enough evidence"', 'The AI must now show a line in the report for each area. And it does not have to guess, because "not enough evidence" is an accepted answer.'],
              [
                ['Add "FIGURES MUST BE 100 PERCENT CORRECT" in capital letters at the very top', 'Capital letters do not help the AI check its answer. They also do not tell it what to do instead of guessing.'],
                ['Run the same prompt again until the made-up figure is gone', 'The figure may disappear once. But the next time, the AI can make up a different one.'],
                ['Ask for a longer summary with more detail', 'A longer answer gives the AI more space to make things up.'],
              ],
            ),
          },
        ),
        step(
          'Ask for a line number and an exact quote for each area, and let the AI say "not enough evidence". Then a made-up figure is easy to find. "Evidence" means proof.',
          'Two instructions solve this problem. First, tell the AI that it may say "not enough evidence". Anthropic says that this alone can greatly reduce false information. Second, ask for line numbers and an exact comment for each area, or the area must be left out. Now the travel line needs proof that you can check, or the AI must leave it out. You will get fewer made-up figures, but not zero, so still check each one against the report.',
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
              ['Every figure now shows the lines it came from.', 'The AI does not guess now. It says what it left out, and why.'],
            ),
          },
        ),
        step(
          'Most bad answers have one of a few causes. Each cause has a usual first fix.',
          'If the answer is too general, some context is missing, so add the goal and the reader. If the format is wrong, you probably only described it, so show an example and say what to do. If the answer is too long, give a limit and the reason for it. If the AI makes up figures, ask for line numbers and quotes, and let it say "not in the report". So first find out what went wrong, and then choose the fix for it.',
          {
            figure: fig(
              'iso',
              'blocks',
              'The problem and its first fix',
              `Too general | any company, any month | warning | rust @0,0 {1}
Wrong format | the layout changes | warning | rust @0,1 {2}
Made-up figures | not in the report | warning | rust @0,2 {3}
Add context | goal and reader | book | green @2,0
Show an example | exact layout | list | green @2,1
Ask for proof | line number and quote | search | green @2,2
Too general -> Add context
Wrong format -> Show an example
Made-up figures -> Ask for proof`,
              ['Missing context is the most common reason for a very general answer.', 'Show the layout. If you only describe it, the AI may change it.', 'Ask where each figure comes from, and let the AI say "not in the report".'],
            ),
          },
        ),
        step(
          'For a difficult question, ask for the proof first and the answer last. Then you can see how the AI got its answer.',
          'Some questions need several steps of thinking, such as which overspend needs attention first. If the AI gives its answer first, it may then write reasons that only support that answer. So change the order. Ask it to list the proof, then compare it, and only then give the answer. Now you can see each step, and a weak step is easy to find. But the AI wrote these steps too, so check the proof against the data.',
          { figure: fig("compare", "cards", 'Answer first, or proof first', `bad: Answer first {1}
Which overspend matters most?
Explain why.
! Reasons may only support the answer
---
good: Proof first {2}
List the lines behind each overspend.
Compare the amounts and the reasons.
Then name the first one to look into.
= You can check each step`, ['The AI gives its answer before it looks at any proof.', 'The answer now comes from the proof.']) },
        ),
        step(
          'Stop when the prompt passes your tests and is good enough for the job. Keep the tests. You will need them when the AI or the data changes.',
          'After some time, each new change to a prompt helps less and less. When the prompt passes the normal tests and the unusual ones, stop changing it and start using it. Keep the tests with the prompt, because a new AI version, or a new report layout, can change the answers. And if the AI is too slow or costs too much, a different AI model may help more.',
          {
            code: `Monthly cost summary: test results
  Busy month     PASS  3 areas, every figure agrees, lines correct
  Quiet month    PASS  lists 2 areas, says the rest is small
  Credits        PASS  (1,200) read as a minus
  Empty page     PASS  "No report was provided."
  Long comment   PASS  quote kept to one sentence`,
          },
        ),
      ],
      check: q(
        'You changed the format instruction, and the quiet-month test now passes. What should you do next?',
        ['Run all the tests again, to check that nothing else broke', 'A fix often breaks a test that passed before. So run every test after every change.'],
        [
          ["Use it for this month's report, because the failed test now passes", 'You checked only one test. Another test may fail now, and you would not know.'],
          ['Make two more changes now, while the prompt is getting better', 'If you make several changes together, you cannot tell which one helped and which one did harm.'],
        ],
      ),
      again: q(
        'You add an example, lower the word limit and add a rule about credits. Then you run your tests, and the results are worse. What should you do?',
        ['Undo the changes, make only one of them, and run every test again', 'If you make one change at a time and the results get worse, you know the cause.'],
        [
          ['Keep all three changes and add a fourth one to fix the problem', 'You still do not know which change did the harm. And now you have four changes to check.'],
          ['Test only the month that got worse, until it passes again', 'You might fix that one and break another, and you would not see it. Run every test after every change.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: workedFor('finance'),

  /* ───────── Guided practice: first in a real AI tool, then a prompt written from scratch ───────── */
  practice: [
    missionFor('finance'),
    write(
      'A colleague uses this prompt after every month-end meeting. The summaries are too general. Sometimes they give an amount that nobody mentioned. Rewrite the prompt, so that an AI with no context can write a summary you could send to others. Write {{NOTES}} in the place where the notes go.',
      'Summarise these month-end notes.',
      [
        ['Says who will read it', ['for my', 'for our', 'for the ', 'for a ', 'for two', 'reader', 'audience', 'manager', 'director', 'budget holder', 'colleague', 'who missed', 'controller', 'board', 'team lead', 'accountant', 'auditor']],
        ['Says what the summary is for', ['so they', 'so that', 'so we', 'so i ', 'so the', 'because', 'in order to', 'goal', 'purpose', 'decide', 'decision', 'will use', 'need to']],
        ['Says how the answer should look', ['bullet', 'table', 'heading', 'section', 'numbered', 'list', 'paragraph', 'format', 'layout', 'columns']],
        ['Sets a limit', ['words', 'sentences', 'under ', 'no more than', 'at most', 'maximum', 'max ', 'limit', 'one page']],
        ['Uses only the notes, and says what to do if a fact is missing', ['not stated', "don't know", 'do not know', 'not mentioned', 'only use', 'only what', 'only from', 'if unsure', 'not in the notes', 'quote', 'say so', 'do not guess', "don't guess", 'rather than guessing', 'do not estimate', "don't estimate"]],
      ],
      `<notes>
{{NOTES}}
</notes>

These are the notes of our month-end meeting. The summary is for two budget holders who missed it, so they can send us their missing invoices by Friday.

Write three sections with headings: Decisions, Open questions, and Actions (each with an owner, an amount and a due date). Use bullet points and keep the whole summary under 200 words.

Use only what is in the notes, and give each amount exactly as it is written there. If an owner, an amount or a date is missing, write "not stated" rather than guessing or working one out.`,
      {
        explain:
          'A good rewrite keeps the notes apart from the instructions. It names the reader and the goal. It says how the answer should look, and sets a limit. It also says what to do when the notes do not give a fact. So the AI writes "not stated" and does not make up an amount.',
        hints: ['Start with who will read the summary and what they will do with it.', 'Then say how the answer should look (sections or bullets) and set a limit (words). Add a rule for amounts that are not in the notes.'],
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
    title: 'The figure that was not there: how to get AI commentary you can trust',
    lines: [
      ['A', 'Most people start with a prompt of one line. Why is that not enough? AI is very clever now.'],
      ['B', 'It is clever, but it knows nothing about your accounts. It does not know your budgets, your deadline, or who will read the answer. So if you leave out a fact, the AI has to guess it.'],
      ['A', 'And that is why so many answers sound the same. They could be about any company, in any month.'],
      ['B', 'Yes. Imagine that a colleague does your job at month end. You write "do the accruals", and they call you at nine at night. A better note says "use the list in this folder, only amounts over a thousand". It also says "leave a note where you had to estimate". Now your colleague can do it right.'],
      ['A', 'So the reason is important too, not just the rule.'],
      ['B', 'Yes. If you write "be exact", the AI has to guess how exact. Now write "the finance director compares this with the ledger, so give each figure as the report shows it". The AI can also see that it should not round the figures.'],
      ['A', "Okay, now let's talk about how to organise a prompt. People talk about tags a lot. What are they?"],
      ['B', 'A tag is just a name in angle brackets, once before the data and once after it. Say one of two hundred cost lines says "please approve this for payment". The tags show that this is a comment, not an order. A clear heading can do that too.'],
      ['A', 'And what about examples?'],
      ['B', 'Examples have a very strong effect. Imagine a team that gives the AI three examples, all about agency staff. After that, every summary has a staffing problem in it. Even in a month when freight was the real problem.'],
      ['A', `Oh no.`],
      ['B', 'Yes. The AI copied the topic, not only the layout. So use different examples: different areas, months over budget and months under budget. Only the layout stays the same. And keep old figures in their own tags.'],
      ['A', 'Now the problem that worries me most. The summary says travel is twelve percent over budget, and the report says it is under. How do you stop that?'],
      ['B', 'First, tell the AI that it may say "not enough evidence". Then it does not have to guess. Second, ask for the line number and an exact comment for each figure. If there is no proof, the AI must leave the figure out. Then you can look up every amount.'],
      ['A', 'Is the answer always right after that?'],
      ['B', "No, and please don't believe anyone who says it is. You get fewer mistakes, and they are easier to find. But let the spreadsheet do the adding, and check each figure against the report before you send it."],
      ['A', 'Testing sounds like a job for software people. Is it?'],
      ['B', 'Not at all. It is like a reconciliation, but for words. First, write a short list of what a good answer must have. Then take five real months. Make two of them unusual, such as a month full of credits or an empty page. Run your prompt on all five.'],
      ['A', 'And then you change things until it works?'],
      ['B', 'Yes, but change only one thing at a time. If you change three things and the answers get worse, you do not know why. And run every test again, because one fix can break another test.'],
      ['A', `So when do you stop?`],
      ['B', 'Stop when the prompt passes your tests and is good enough for the job. Save the tests with the prompt. Run them again when the AI changes, or when the report changes.'],
      ['A', 'So let me repeat the main ideas. Explain the job as you would to a new colleague, and give your reasons. Keep data and instructions apart. Use different examples, and ask where every figure comes from. And test the prompt on a few unusual months before you trust it.'],
      ['B', "That's it. And your name is still on the report, so you do the last check."],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A finance team asked an AI to "summarise this cost report". The AI said travel was 12 percent over budget, but the report showed travel under budget. Which line in the prompt would be most likely to stop this?',
    ['Give the report line for each figure, and leave out any figure without a line.', 'The AI must now show a line for each figure, and it is allowed to leave a figure out. A made-up figure has no line in the report.'],
    [
      ['Please make sure that all of the figures are correct.', 'This says what you want, but not how to do it. The AI cannot check itself, and it does not know what to do instead of guessing.'],
      ['You are a senior accountant with twenty years of experience.', 'A role changes the style, but it does not ask for proof. The made-up figure would only sound more like an expert.'],
      ['Give me as much detail as you can on every area.', 'If you ask for more detail, the AI may make up more. The answer needed proof, not more words.'],
    ],
  ),
  own: write(
    'Think of one thing at work that an AI could help with. It could be commentary, a customer reminder or meeting notes. Write the prompt as a brief. Say who reads the result and what it is for. Say what the AI needs to know and how the answer should look. Also say what to do when a figure is missing. Leave out names, account numbers and real client figures.',
    `Reader:
Goal:
Context:
Format and limits:
When a fact is missing:`,
    [
      ['Says who will read it', ['manager', 'director', 'team', 'budget holder', 'customer', 'client', 'colleague', 'supplier', 'staff', 'board', 'auditor', 'new starter', 'everyone', 'people', 'lead', 'controller', 'for my', 'for our', 'bank']],
      ['Says what it is for', ['so they', 'so that', 'so we', 'so i', 'so he', 'so she', 'decide', 'decision', 'choose', 'in order to', 'because', 'to help', 'will use', 'they need to', 'approve', 'to plan', 'agree on']],
      ['Says how it should look, or sets a limit', ['words', 'sentence', 'bullet', 'table', 'heading', 'section', 'paragraph', 'numbered', 'column', 'one page', 'no more than', 'at most', 'under ', 'list of', 'a list']],
      ['Says what to do when a fact is missing', ['not stated', 'not in the', 'say so', 'do not guess', "don't guess", 'do not estimate', "don't estimate", 'leave it out', 'leave it blank', 'not enough', 'tell me', 'only use', 'use only', 'quote', 'not sure', 'rather than guess', 'instead of guessing', 'ask me', 'write "', 'mark it']],
    ],
    `Reader: our three budget holders, who are not accountants.
Goal: they need to decide what to cut before the next forecast.
Context: the cost report for their area is pasted below, in report tags. Figures in brackets are credits.
Format and limits: three short bullet points, largest amount first. Under 120 words.
When a fact is missing: write "not in the report" next to it. Do not estimate a figure.`,
    { explain: 'Each line gives the AI a fact that it would otherwise guess. The last line is the most important one in finance. It says what to do when a figure is missing, so the AI does not have to guess one.' },
  ),
  ask: [
    answer('Can I let it do the sums?', 'Let the spreadsheet or the ledger do the adding. Ask the AI to show the lines and explain them. Then check each amount against the report yourself. A total can look right and still be rounded or made up. The words around it will not show you that.', ['sums', 'do sums', 'add up totals', 'add up figures', 'totals', 'total', 'arithmetic', 'calculate', 'calculation', 'calculations', 'maths', 'math', 'figures right', 'numbers right', 'wrong figure', 'wrong number'], [3, 6]),
    answer('Can I paste our accounts or client data into it?', 'Only into an AI tool that your company has approved for that data. And paste only the lines the job needs. This module cannot tell you which tools are approved, so ask the person responsible for data where you work. To practise, use made-up figures.', ['client data', 'client accounts', 'paste accounts', 'our accounts', 'client information', 'customer data', 'bank details', 'account numbers', 'payroll', 'salaries', 'confidential', 'paste client', 'financial data'], [3, 1]),
    answer('Can it write our monthly commentary?', 'It can write a first draft. Give it the report in tags, the reader, and the amount that counts as a large difference. Show one example of the layout, and ask for a line number for every figure. Then a person checks the figures and decides what the commentary says.', ['commentary', 'month end commentary', 'monthly commentary', 'variance', 'variances', 'management report', 'board report', 'board paper', 'month end', 'narrative'], [4, 5]),
    answer('Can it give tax, legal or investment advice?', 'This module does not teach that, and nothing here says that it can. This module is about prompts for jobs such as commentary, summaries and sorting emails. Ask a qualified person about tax, law or investments.', ['tax', 'tax advice', 'legal advice', 'investment', 'investment advice', 'invest', 'accounting standard', 'vat', 'advice'], [4, 5]),
    answer('How should it read credits in brackets?', 'Tell it. Your team knows that a figure in brackets is a minus. If your prompt does not say so, the AI has to guess. Add one line about it to the context, and keep a month with many credits in your test set.', ['credits', 'credit', 'credit notes', 'credit note', 'brackets', 'in brackets', 'negative', 'negatives', 'minus', 'refunds'], [4, 2]),
  ],
})
