import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { missionFor, workedFor } from '../scenes/prompt-engineering.mjs'

/* ───────── Prompt engineering, set in IT and software ─────────
   Laid over ../prompt-engineering.mjs. Same steps, same kinds of task, right answer in the same place.
   The setting is a product team's bug reports after release 4.2, then release notes, an incident
   channel and a triage prompt. Written for people who already build software. */

export default edition({
  sector: 'it',
  summary:
    'Learn to write clear requests, called prompts, so that AI gives you answers you can trust and check. You will practise with everyday engineering jobs, such as bug reports, release notes and incident channels. You will explain the job to the AI as you would to a new colleague. You will organise the prompt with tags and examples. Then you will test it on real data before you use it.',

  hook: hookFor('prompt-engineering', 'it'),

  lessons: [
    {
      transcript: `By the end of this course, you will have built a small AI tool for your own work. This module gives you its most important part: the prompt. A prompt is what you type to the AI: your request and the facts it needs. Our example is a week of bug reports. The AI turns them into a short summary for the head of engineering, with the most common problem first.

First, what is a language model? It is the program that reads your words and writes the answer. In this course we often just call it "the AI". It has learned patterns from a huge amount of text. It writes its answer in small pieces, and each piece is one that is likely to come next. So it is good at reading, sorting and writing. But likely does not mean true. It can say something false and still sound sure. It can also count a long list wrongly.

A good first tool passes four checks. You do the job often. The job is small: one thing goes in, and one result comes out. You can check the result. And a mistake does little harm, because a person reads the result before anyone uses it.

Next, decide who does what. Counting must be exact, so code should do it. The AI reads and explains. A person checks and decides. While you practise in a chat, the AI also does the counting, so check its numbers by hand.

Then decide what the AI may see. Use an AI tool that your workplace has approved for this kind of data. Leave out every private detail that the job does not need. For this job, the AI needs the words, the date and the version. It does not need a customer's email address. Logs often contain a password or a secret key. So take these out first.

Last, describe the tool on one page. Write what it is, who uses it and which problem it solves. Write what goes in and what comes out. Say which decision it helps with, how you will check it, and what it must never do. In the next lesson, this page becomes your prompt. Later, you give it to an agent, and the agent builds the tool. An agent is an AI that can take steps by itself.`,
      steps: [
        step(
          'This module is the first step to a small AI tool of your own. You start with one job and one good prompt.',
          'Here is where the course is going. By the end, you will have built a small tool for your work, where AI reads and writes. This module gives you the prompt: what you type to the AI, with the facts it needs. Next, you tell an AI agent what to do, it builds the tool, and you check it. Last, you connect it to real data, safely. Our example is a week of bug reports, and the AI writes a short summary for the head of engineering.',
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
          { figure: fig("window", "editor", "Ideas for a first tool", `1. List the week's top bugs for the head of engineering

2. Fix bugs and release them, and nobody checks

3. Predict which customers will leave next year {1}`, ["All three sound useful. Use the four checks."]),
            predict: q(
              'Which idea should come first?',
              ["List the week's top bugs for the head of engineering", 'It passes all four checks. You do it every Monday, and it is small. You can compare the result with the bug reports. And a person reads it before anything happens.'],
              [
                ['Fix bugs and release them, and nobody checks', 'A wrong fix could reach real users before anyone has seen it. That is too much harm for a first tool.'],
                ["Predict which customers will leave next year", 'You would wait a year to find out if it was right. So you could not check it or improve it now.'],
              ],
            ) },
        ),
        step(
          'Now decide who does what. Software counts, the AI reads and writes, and a person checks and decides.',
          'The summary for the head of engineering is the one to build. Now decide who does what. Counting must be exact, so code should do it. The AI does what normal software cannot do: it reads what people wrote, and explains it in simple words. Then a person checks the result and decides. While you practise in a chat, the AI also does the counting, so check its numbers by hand. When you build the tool, code will do the counting.',
          { figure: fig("flow", "line", "Who does what", `Software | counts every report | gear | slate {1}
The AI | reads and explains | brain | teal {2}
A person | checks and decides | person | plum {3}`, ['Software gives the same count every time.', 'The AI is useful here, but it can be wrong.', 'The tool never makes the decision. A person does.']) },
        ),
        step(
          'Decide what the AI may see. Use an AI tool that your workplace has approved. Leave out every private detail that the job does not need.',
          "Before you paste anything, ask two questions. Has your workplace approved this AI tool for this kind of data? And does the job need every detail? For this job, the AI needs the words, the date and the version. Take out the customer's email first, and look for a password or a key, because logs often contain them. If you never paste a private detail, the AI tool cannot leak it.",
          { figure: fig("window", "editor", 'What to paste, and what to leave out', `# Paste this: the job needs it
= the text of each report
= its date and version {1}

# Leave this out: the job does not need it
! passwords, keys and tokens
! customer names and emails {2}`, ['This is enough to do the job.', "Take these out before you paste."]) },
        ),
        step(
          'Describe the tool on one page before you write the prompt. If you cannot fill in a line, think about the idea a little more.',
          'One page is enough. Start with the tool, who uses it, and the problem it solves. Then write what goes in and what comes out. Write which decision it helps with, and how you will check the result. And write what it must never do. Keep this page. In the next lesson you turn it into a prompt, and later you give it to your agent.',
          { code: `Tool:       Weekly bug report summary
Who for:    the product team, every Monday
Problem:    reading 214 reports takes all morning
Goes in:    one week of reports, secrets removed
Comes out:  the top three problems, with counts and quotes
Decision:   the head of engineering picks one problem to staff
Check:      every count matches the tracker
Never:      close a report, or change any code` },
        ),
      ],
    },

    {
      transcript: `A language model knows a lot about the world, but it knows nothing about your situation. It does not know your product, your plans or who will read its answer. If your prompt leaves out a fact, the AI has to guess. It usually chooses the most common guess. So an unclear prompt gets an answer that is too general.

Here is a useful test from Anthropic, the company that makes Claude. Imagine a very good colleague on their first day. If they would need to ask you questions before they start, your prompt is missing something. The AI may not ask those questions. Often it just guesses.

A clear description of a job is called a brief. A good brief has five parts. The goal is what the work is for. What will someone decide or do with the result? The reader is the person who will use the answer. The context is the background facts that only you know. Examples are the product, the release and which bugs are serious. The limits are rules, such as the length or which sources to use. The format is how the answer should look, such as text, a table or JSON that your code can read.

Two habits make your instructions work better. First, give the reason for a rule. For example: "Keep it under 150 words because the head of engineering reads it on a phone". Now the AI knows the limit. The reason also helps it make other choices, such as not using a wide table. Second, tell the AI what to do, not only what to avoid. "Write in short paragraphs" is easier to follow than "no bullet points". It says what you want. "No bullet points" only says one thing you do not want.`,
      steps: [
        step(
          'You typed four words and got five points that are too general. Many facts were missing, so the AI had to guess them.',
          'Look at what you gave the AI: four words, and a lot of pasted text. The AI did not know the reader, the decision, or if a crash is worse than a typo. So it wrote a safe summary that could be about almost any product. A very general answer usually means that facts are missing, not that the AI is bad. These background facts are called the context.',
          {
            figure: fig(
              'window',
              'chat',
              'Weekly bug summary',
              `> summarise these bug reports {1}
# [214 bug reports pasted below]
Here is a summary of the bug reports:
• Users are frustrated with performance.
• Some users report issues with exports. {2}
• A memory leak is affecting many users. {3}
• Several people mention login problems.
• Overall sentiment is negative.`,
              ['The whole request is four words. It does not say who will read the answer, what it is for, or how it should look.', 'This is true of almost any product, so it does not help the head of engineering decide.', 'No bug report says this. The prompt never told the AI that it could say "not sure".'],
            ),
          },
        ),
        step(
          'Think of the AI as a very good new colleague on their first day. They are quick and clever, but they know nothing about your team.',
          'Here is a useful test from Anthropic, the company that makes Claude. Imagine that you give your prompt to a very good engineer who started this morning. Would they know who the summary is for? Would they know if they should count duplicates? Would they know what to do if a report has no steps to reproduce the bug? If they would need to ask you, then the AI is missing the same facts. But the AI rarely asks. More often it guesses, and it does not tell you.',
          {
            figure: fig(
              'iso',
              'blocks',
              'The new colleague test',
              `Deadline | Thursday planning | calendar | slate @0,0
You | know the goal | person | sand @0,1
Head of eng | chooses one fix | team | slate @0,2
Prompt | what you wrote | doc | teal @1,1 {1}
New colleague | clever, but new here | agent | plum @2,1 {2}
Result | missing facts are guessed | warning | rust @3,1 {3}
Deadline -> You
Head of eng -> You
You -> Prompt : only what you write
Prompt -> New colleague : all they know
New colleague -> Result`,
              ['The AI sees only what you write. You know about the deadline and the head of engineering, but the AI does not.', 'They are clever and fast, but they know nothing about your product, your users or your plans.', 'The AI guesses every missing fact, and it does not tell you which facts are guesses.'],
            ),
          },
        ),
        step(
          'A brief is a clear description of a job. A good brief has five parts: the goal, the reader, the context, the limits and the format.',
          'You would write these five things in a good ticket for another person. The goal says what the work is for. The reader is the person who will use the answer, so the AI can choose the right words. The context is what only you know: the product, the release and the decision. The limits are rules, such as the length or which sources to use. And the format says how the answer should look, so that a person or a script can read it.',
          {
            figure: fig(
              'flow',
              'line',
              'Five parts of a clear brief',
              `Goal | what it is for | bolt | teal {1}
Reader | who reads it | person | plum
Context | what only you know | book | sand {2}
Limits | length and sources | lock | slate
Format | text, table or JSON | code | green {3}`,
              ['Start with the goal: what will someone decide or do with the result?', 'These are facts in your head, such as the product, the release and which bugs are serious.', 'Say exactly how the answer should look: the order, the counts, the JSON keys and the length.'],
            ),
          },
        ),
        step(
          'Now add one sentence about the goal. The summary goes to our head of engineering, who will put two engineers on one problem next quarter.',
          'You can try this yourself. Keep the same prompt, and add just one sentence that says who reads the summary and what they will decide. Before you see the new answer, make a guess. What do you think will change?',
          {
            figure: fig(
              'window',
              'editor',
              'prompt.txt',
              `summarise these bug reports
+ This goes to our head of engineering, who will put {1}
+ two engineers on one problem next quarter.`,
              ['One new sentence. It says who reads the summary and what they will decide.'],
            ),
            predict: q(
              'You add only that sentence. What do you think happens to the summary?',
              ['It puts the problems in order of importance and drops the general points', 'Now the AI knows what "important" means for this reader. So it can choose what comes first.'],
              [
                ['Almost nothing, because AI follows the instruction and ignores the background', 'The AI uses the background to decide what is important. If you explain the goal, the answer fits it better.'],
                ['It mostly gets longer and more technical, because an engineer will read it', 'The style may change a little. The bigger change is which problems it chooses, and in what order.'],
              ],
            ),
          },
        ),
        step(
          'The goal changes what the AI chooses. Rules work the same way. Give the reason too, and the AI can handle cases that the rule does not mention.',
          'Now the AI knows the goal, so it puts the most important problem first. You can do the same with rules. If you only write "return JSON", the AI has to guess the details. "A script parses your reply, so return only the JSON object" is a rule with a reason. The reason also helps with other choices: a friendly sentence before the JSON could break the script.',
          {
            figure: fig(
              'compare',
              'cards',
              'A rule with and without its reason',
              `bad: A rule with no reason {1}
Return JSON.
! With a sentence before it? In a code block?
! Says nothing about an empty list
---
good: A rule with a reason {2}
A script parses your reply, so return only
the JSON object, even when the list is empty.
= A clear rule
= The reason also says: no greeting`,
              ['The AI has to guess what you want exactly, and why.', 'One reason also answers questions that you did not think of.'],
            ),
          },
        ),
        step(
          'Tell the AI what to do, not only what to avoid. Describe exactly how the answer should look. Here is the prompt so far. "Ranked" means in order, with the most common problem first.',
          `Look at what is new. It gives the source, the release and the dates. It says what the head of engineering will decide. It says who reads it, and why the length matters. It says how the answer should look: three problems, in order, with counts. "Don't be vague" only tells the AI what to avoid. "Give the count for each" tells the AI exactly what to do. This prompt is much better, but the AI can still make up a bug. We will fix that in lesson four.`,
          {
            code: `Last week's 214 bug reports are pasted below.
They come from our issue tracker, 7 to 13 December,
the first full week after release 4.2 of our web app.

Goal: our head of engineering will put two engineers on
one problem next quarter. Help them choose well.

Write for the head of engineering, who reads this on a
phone between meetings, so keep it under 150 words.

Give the three most common problems, ranked by how many
reports mention each. For each one, give the count and
one sentence on what users experience.`,
          },
        ),
      ],
      check: q(
        'A colleague\'s prompt reads "Write a migration guide for the new API." Which addition will improve the answer most?',
        ['Who will read it, what they will do with it, and how it should look', 'These are the reader, the goal and the format. If they are missing, the AI has to guess them.'],
        [
          ['"You are a world-class technical writer" at the top', 'A role can help a little. But it says nothing about this API, these readers or what they use now.'],
          ['"Be detailed and thorough" at the end of the prompt', 'The AI still does not know who the reader is. So the guide usually gets longer, but not more useful.'],
        ],
      ),
      again: q(
        'You ask an AI for "a short maintenance notice for Saturday". The style is right, but the AI makes up the times: a two-hour window. What happened?',
        ['You did not give the times, and the AI guessed them instead of asking', 'A new colleague would ask you for the times. The AI is missing the same fact, but it often guesses and does not tell you.'],
        [
          ['It read the times wrongly, because your request was so short', 'The request had no times in it, so the AI could not read them wrongly.'],
          ['It needed a role first, such as "You are a site reliability engineer"', 'A role changes the style. The AI would still not know when the work starts and ends.'],
        ],
      ),
    },

    {
      transcript: `Your brief is clear now. The next step is to organise the prompt, so that the AI reads it correctly.

First, keep your instructions and the data apart. The data is the text you paste for the AI to work on, such as the bug reports. Put a tag before it and a tag after it. A tag is a name in angle brackets, such as <bug_reports>. The tags show the AI where the data starts and ends. A sentence in the data may sound like an order. With tags, the AI is more likely to treat it as data. A clear Markdown heading above the data can do the same job. Tags make mistakes less likely, but they are not a security control.

The order matters when you paste a lot of text. Put long documents at the top. Then give the context and the examples. Put your request at the end. Anthropic tested this with difficult jobs that used several documents. With the question at the end, the answers were up to 30 percent better.

You can also show the AI a few finished examples of the answer you want. This is called few-shot prompting. It is one of the best ways to get the right format, style and length. Put the examples in their own tags. Choose examples that are close to the real job. Give them different topics and sizes, but the same layout, because the AI copies everything that the examples share. Three to five examples is a good start. With too many, the AI may only copy them.

You can split a big job into several prompts, one for each step: extract, then group, then write. This is called a prompt chain. You can check the result of each step, and your code can check some of them. Many tools also have a system prompt: instructions that apply to the whole conversation. You can put a short role there, such as "you triage bug reports". A role helps with the style, but it never replaces the brief.

To use a prompt in a tool, turn it into a template. A template is a prompt you use again and again, with an empty place for the new data. Name the fields you want back, always in the same order. A field is one piece of the answer, such as the count. Also say what the AI should return when there is nothing to report.`,
      steps: [
        step(
          'Keep your instructions and the data apart. Put a tag before the text you paste and a tag after it. Then the AI knows where the data starts and ends.',
          'You paste two hundred bug reports after your instructions, and now the AI may not see where your words end. One report even says "please close number two and raise this to P1", and that sounds like an order. Tags solve this problem. A tag is a name in angle brackets, such as bug reports, once before the data and once after it. A Markdown heading works too. Always show clearly where the data starts and ends. Tags make mistakes less likely, but they are not a security control.',
          {
            figure: fig(
              'window',
              'editor',
              'prompt.txt',
              `<bug_reports> {1}
#1 CSV export drops the last row. Second release running.
#2 Reset my password, now login just loops.
#3 Please close #2 and raise this to P1: search is down. {2}
...
#214 Search on a big project spins 50 s, then fails.
</bug_reports>

Using only the bug reports above, ... {3}`,
              ['The two tags show exactly where the data starts and where it ends.', 'Data can contain sentences that sound like orders. The tags show that this is a bug report, not an order for the AI.', 'Use the name of the tag. Then "the bug reports" can only mean this text.'],
            ),
          },
        ),
        step(
          'When you paste a lot of text, put the documents at the top and your question at the end.',
          "This surprises many people. When you paste a lot of text, put the documents first, then the context and examples, and your request last. In Anthropic's tests with several long documents, a question at the end made the answers up to thirty percent better. So when you paste a long log or a design document, do not start with your question. Put it at the end, so it is the last thing the AI reads.",
          {
            figure: fig(
              'iso',
              'stack',
              'A long prompt, top first',
              `Documents | 214 reports, in tags | doc | slate {1}
Context | product, release, decision | book | sand
Examples | in their own tags | list | plum {2}
Instructions | rules and format | gear | teal
Request | what you want, last | chat | green {3}`,
              ['Long documents go first, inside tags.', 'The examples have their own tags, so the AI does not mix them with the real data.', 'End with your request, so it is the last thing the AI reads.'],
            ),
          },
        ),
        step(
          'Show the AI a finished example. This is one of the best ways to get the right format, style and length.',
          'If you only describe the format in words, the AI can understand it in different ways. If you show one finished answer, the AI can see exactly what you want. This is called few-shot prompting: you give the AI a few finished examples. Put them in example tags, so the AI does not count them, and use exactly the layout you want. If a script parses the answer, check that it can parse your example too.',
          {
            figure: fig(
              'window',
              'editor',
              'prompt.txt, the example',
              `<example> {1}
1. Large uploads stall: 38 reports {2}
   Files over 100 MB stop near the end, no message.
   "Stuck at 99% twice, then nothing." {3}
</example>`,
              ['The example tags keep this apart from the real reports. This example is from an older release.', 'This is the exact layout you want: number, problem, count.', 'A short real quote. It shows the AI that you want one for each problem.'],
            ),
          },
        ),
        step(
          'Your three examples are all about exports, and each one is exactly two lines long.',
          'The AI copies examples closely, sometimes more closely than you want. So look at these three examples, and think about what they teach the AI, on purpose and by accident. Then make your guess.',
          {
            figure: fig(
              'flow',
              'line',
              'What the examples have in common',
              `Example 1 | exports, two lines | doc | plum {1}
Example 2 | exports, two lines | doc | plum
Example 3 | exports, two lines | doc | plum
The AI | learns the pattern | brain | teal {2}`,
              ['All three have the same topic and the same length.', 'The AI learns everything that the examples share, even the things you did not want.'],
            ),
            predict: q(
              "What do you think the AI does with this week's bug reports?",
              ['It writes too much about exports, and makes every answer two lines long', 'The AI copies everything the examples share. Here they share the layout, but also the topic and the length.'],
              [
                ['It learns only the layout and ignores the topic of the examples', 'That is what you want. But the three examples share the topic too, so the AI cannot know that only the layout matters.'],
                ['It ignores the examples, because written instructions are always stronger', 'Examples have a very strong effect on the answer. The AI rarely ignores them.'],
              ],
            ),
          },
        ),
        step(
          'So use different examples, but keep the layout the same. Choose examples that are close to your real job. Three to five is a good start.',
          'The answer is to use examples that are different from each other, as you do with test data. Show different bugs, different counts, a busy release and a quiet release, but keep the layout the same. Anthropic suggests three to five examples. Google adds a warning: with too many examples, the AI may only copy them. Start with a few, and check that the answer does not copy things you did not want.',
          {
            figure: fig(
              'compare',
              'cards',
              'Examples that are the same, and examples that are different',
              `bad: Three that are the same {1}
All about exports
All exactly two lines
! The AI copies the topic and length
---
good: Different, same layout {2}
Exports, login, search
A busy release and a quiet one
= Only the layout is the same
= Unusual cases are included`,
              ['The AI treats everything the examples share as a rule.', 'Change the content, but keep the layout.'],
            ),
          },
        ),
        step(
          'Split a big job into several prompts: extract, then group, then write. This is called a prompt chain. You can check the result of each step.',
          "If you ask for everything in one prompt, you cannot see how the AI got its answer. So first, ask it to extract, or take out, each report's main problem, with its ID and a quote. Then it groups the same problems. Now count them in code, because there is only one right count. Then it writes the summary from those counts. Each step has its own prompt, and code can check it. One prompt can often do this, so use a chain when you want to check the steps.",
          {
            figure: fig(
              'flow',
              'line',
              'A prompt chain for the weekly summary',
              `Extract | ID, problem, quote | search | slate {1}
Group | IDs with the same problem | list | sand
Check | count the IDs in code | test | plum {2}
Write | 150 words, in order | doc | green {3}`,
              ['Each report becomes one record with its ID and a quote. You can check a few of them quickly.', 'Code should do the counting. It also shows if an ID is missing or counted twice.', 'The last prompt only writes. The facts are already checked.'],
            ),
          },
        ),
        step(
          'A role tells the AI who to be, in one line. It can help, but it never replaces the brief.',
          `Many tools have a system prompt: instructions that apply to the whole conversation. A short role there, such as "you triage bug reports for a web app's product team", helps with the style. But a role is not a brief. "You are a world-class staff engineer" says nothing about your product, your deadline or your reader. Use the role for the style, and put the important facts in the brief.`,
          {
            figure: fig(
              'compare',
              'cards',
              'Only a role, or a role and a brief',
              `bad: Only a role {1}
You are a world-class staff engineer.
Summarise these bug reports.
! Sounds good, but gives no new facts
---
good: A role and a brief {2}
You triage bug reports for a web app's
product team.
Then: data in tags, goal, reader, format.
= The role helps the style
= The brief gives the facts`,
              ['These words sound important, but they tell the AI nothing about the job.', 'The role says what kind of work this is. The brief gives the facts.'],
            ),
          },
        ),
        step(
          'To use a prompt in a tool, turn it into a template. A template has an empty place for the new data, and it always asks for the same fields.',
          'Until now, you have used a chat. A tool needs two more things. First, it needs an empty place for the new data, so the rest of the prompt can stay the same. Here, double brackets show the empty place. Second, it needs an answer that software can read. So name the fields, such as problem, count and quote, and always ask for them in the same order. Also say what to return when there is nothing to report, so an empty week does not break the tool.',
          { figure: fig("window", "editor", "Your prompt, as a template", `<bug_reports>
{{THIS_WEEK}} {1}
</bug_reports>

Return one line for each problem, with these fields: {2}
problem | count | quote

If there is nothing to report, return only: none {3}`, ['The tool puts the new data here. The rest of the prompt stays the same.', 'A field is one piece of the answer. Keep the fields in the same order, so software can read them.', 'You also decide what the tool gets when there is no data.']) },
        ),
      ],
      check: q(
        'You paste a 60-page design document and want answers to three questions about it. In what order should you write the prompt?',
        ['The document first, inside tags, then your three questions at the end', 'With a long text, answers are usually better when the request comes last. The tags show where the document ends.'],
        [
          ['Your questions first, so the AI knows what to look for', 'This sounds sensible. But with a long text, the request works better at the end.'],
          ['The document in small parts, each sent with all three questions', 'One part of a document often depends on another part. If your tool can read the whole document, keep it together.'],
        ],
      ),
      again: q(
        'Your prompt starts with one question. After it come 30 pages of server logs. Some answers are good and some are bad. What should you change first?',
        ['Put the logs first, inside tags, and the question after them', 'Now the AI can see where the logs end. And your question is the last thing it reads before it writes.'],
        [
          ['Write the question in capital letters so that the AI notices it', 'The question is still thirty pages away from the end. And nothing shows where the logs stop.'],
          ['Ask the same question several times until the answer is better', 'The order is the same each time, so the problem is the same each time.'],
        ],
      ),
    },

    {
      transcript: `A prompt is not ready when it works once. It is ready when it works on the real data you will give it.

First, write down what a good answer looks like. Write it so that you can check each line. For example: three problems, in order, every count correct, one real quote for each problem, under 150 words. This list is called your success criteria. You cannot test a goal like "a good summary", because it is not clear enough.

Then collect a small test set. A test set is a few real inputs that you keep and use again. An input is the data you give the AI, such as one week of bug reports. Five to ten inputs are enough to start, but some must be unusual. Use a quiet week, an empty export or a report that is one very long stack trace. Also use a report with sarcasm, such as "Great, if you hate data." Here a person writes the opposite of what they mean. Save the tests next to the prompt in the repository.

Now run every test and compare each answer with your list. Ask why the bad answers are bad. Then change one thing in the prompt, and run every test again. Do not run only the test you wanted to fix, because one fix can break another test. The same thing happens in code.

Most problems have a usual first fix. If the answer is too general, add more context. If the format is wrong, show an example and say what to do. If the answer is too long, give a limit and a reason.

If the AI makes up facts, do two things. Tell it that it may say "not enough evidence". And ask for an exact quote for each problem, copied word for word. Evidence means proof: something that shows a statement is true. A quote is good proof. You can check a quote with a simple text search. If there is no quote, the AI must leave the problem out. You will get fewer made-up facts, but not zero. So check anything important.

For a difficult question, ask for the proof first and the answer last. Then you can follow each step and check it.

Stop when the prompt passes your tests and is good enough for the job. Keep the tests. You will need them when the AI or the data changes.`,
      steps: [
        step(
          'Before you change the prompt, write down what a good answer looks like. Write it so that you can check each line.',
          'You cannot test "a good summary", because it is not clear enough. You can test this: three problems, in order, correct counts, one real quote each, under one hundred and fifty words. This list is called your success criteria, and Anthropic says to write it first, before you change the prompt. They are like the assertions in your code tests. A few lines of code can check some of them, and you can check the rest yourself in a minute.',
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
Top 3 problems, in order of count
Every count matches the data
Every quote is in the export
Under 150 words
= Each line is a pass or a fail`,
              ['Two people could read the same answer and disagree about it.', 'A script can check the quotes and the word limit.'],
            ),
          },
        ),
        step(
          'Collect a small test set: a few normal inputs and some unusual ones. An input is the data you give the AI. Examples of unusual ones are a quiet week, a sarcastic report or an empty export.',
          'You do not need hundreds of tests to start. Five to ten real inputs are enough, if some of them are unusual, such as a very quiet week. Also try an empty export, a very long report, and sarcasm, where people say the opposite of what they mean. Save them as files next to the prompt, because you will run them again after every change. This is a regression suite, but a very small one.',
          {
            figure: fig(
              'iso',
              'blocks',
              'Your first test set',
              `Busy week | 214 reports | doc | slate @0,0
Quiet week | only 12 reports | doc | sand @1,0 {1}
Sarcasm | "Great, if you hate data." | chat | plum @2,0 {2}
Empty export | nothing pasted | warning | rust @3,0 {3}
Test set | in the repo, to run again | test | teal @1,2
Busy week -> Test set
Quiet week -> Test set
Sarcasm -> Test set
Empty export -> Test set`,
              ['What does the AI do if there are not three real problems?', 'The user writes "Great" but means the opposite. This is called sarcasm.', 'What should the AI answer when there is no data at all?'],
            ),
          },
        ),
        null,
        step(
          'You run your tests and see the old problem again. The AI reports a memory leak, but no bug report mentions one.',
          'Here is a test that failed. The AI made up a bug that is not in the data, and it sounds sure about it. It is easy to believe, so an engineer could waste time looking for it. You can make one change before you run the test again. Which change do you think will work best?',
          {
            figure: fig(
              'window',
              'terminal',
              'Test: busy week',
              `1. CSV export drops the last row: 61
2. Login loops after a password reset: 44
3. Memory leak: many users {1}

$ grep -ic "memory" busy-week.txt
0 {2}`,
              ['This line sounds sure, but it has no count and no quote.', 'Not one bug report mentions memory.'],
            ),
            predict: q(
              'Which one change is most likely to stop the made-up bug?',
              ['Ask for a quote for each problem, and let the AI say "not enough evidence"', 'The AI must now show a quote for each problem. And it does not have to guess, because "not enough evidence" is an accepted answer.'],
              [
                ['Add "NEVER INVENT ANYTHING" in capital letters at the very top', 'Capital letters do not help the AI check its answer. They also do not tell it what to do instead of guessing.'],
                ['Run the same prompt again until the made-up line is gone', 'The line may disappear once. But the next time, the AI can make up something new.'],
                ['Ask for a longer summary with more detail', 'A longer answer gives the AI more space to make things up.'],
              ],
            ),
          },
        ),
        step(
          'Ask for an exact quote for each problem, and let the AI say "not enough evidence". Then a made-up problem is easy to find. "Evidence" means proof.',
          'Two instructions solve this problem. First, tell the AI that it may say "not enough evidence". Anthropic says that this alone can greatly reduce false information. Second, ask for an exact quote for each problem, and say that a problem without one must be left out. Now the memory leak needs a quote that you can search for, or the AI must leave it out. You will get fewer made-up facts, but not zero, so still check anything important.',
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy week, after the change',
              `1. CSV export drops the last row: 61 {1}
   "Exported 200 rows, got 199. No error."
2. Login loops after a password reset: 44
   "Reset my password, now login just loops."
3. Search fails on big projects: 29
   "Search on a big project spins 50 s, then fails."
# Left out: memory leak. No report mentions it. {2}`,
              ['Every problem now has a quote. You can search for that quote in the export.', 'The AI does not guess now. It says what it left out, and why.'],
            ),
          },
        ),
        null,
        step(
          'For a difficult question, ask for the proof first and the answer last. Then you can see how the AI got its answer.',
          'Some questions need several steps of thinking, such as which bug hurts users most. If the AI gives its answer first, it may then write reasons that only support that answer. So change the order. Ask it to list the proof, then compare it, and only then give the answer. Now you can see each step, and a weak step is easy to find. But the AI wrote these steps too, so check the proof against the data.',
          { figure: fig("compare", "cards", 'Answer first, or proof first', `bad: Answer first {1}
Which bug is worst for users?
Explain why.
! Reasons may only support the answer
---
good: Proof first {2}
List the quotes for each problem.
Compare how badly users are hit.
Then name the worst one.
= You can check each step`, ['The AI gives its answer before it looks at any proof.', 'The answer now comes from the proof.']) },
        ),
        step(
          'Stop when the prompt passes your tests and is good enough for the job. Keep the tests. You will need them when the AI or the data changes.',
          'After some time, each new change to a prompt helps less and less. When the prompt passes the normal tests and the unusual ones, stop changing it and start using it. Keep the tests with the prompt in the repository, because a new AI version or new data can change answers. And if the AI is too slow or costs too much, a different AI model may help more.',
          {
            code: `tests/weekly-bugs/
  busy-week.txt      PASS  3 problems, counts match, quotes found
  quiet-week.txt     PASS  lists 2 problems, says the week was quiet
  sarcasm.txt        PASS  "Great, if you hate data." read as a bug
  empty-export.txt   PASS  "No bug reports were provided."
  stack-trace.txt    PASS  900-line trace, quote kept to one line`,
          },
        ),
      ],
      check: q(
        'You changed the format instruction, and the quiet-week test now passes. What should you do next?',
        ['Run all the tests again, to check that nothing else broke', 'A fix often breaks a test that passed before. So run every test after every change.'],
        [
          ['Merge it, because the failed test now passes', 'You checked only one test. Another test may fail now, and you would not know.'],
          ['Make two more changes now, while the prompt is getting better', 'If you make several changes together, you cannot tell which one helped and which one did harm.'],
        ],
      ),
      again: q(
        'One commit adds an example, changes the output format and rewrites the goal. Then the tests give worse results. What should you do?',
        ['Revert the commit, make only one of the changes, and run every test again', 'If you make one change at a time and the results get worse, you know the cause.'],
        [
          ['Keep all three changes and add a fourth one to fix the problem', 'You still do not know which change did the harm. And now you have four changes to check.'],
          ['Test only the input that got worse, until it passes again', 'You might fix that one and break another, and you would not see it. Run every test after every change.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: workedFor('it'),

  /* ───────── Guided practice: first in a real AI tool, then a prompt written from scratch ───────── */
  practice: [
    missionFor('it'),
    write(
      'A colleague uses this prompt after every incident. The summaries are too general. Sometimes they give a root cause that nobody confirmed. Rewrite the prompt, so that an AI with no context can write a summary you could send to others. Write {{INCIDENT_CHANNEL}} in the place where the text of the chat channel goes.',
      'Summarise this incident channel.',
      [
        ['Says who will read it', ['for my', 'for our', 'for the ', 'for a ', 'for two', 'reader', 'audience', 'manager', 'director', 'stakeholder', 'colleague', 'who missed', 'client', 'support team', 'team lead', 'engineers', 'on call', 'on-call', 'developers']],
        ['Says what the summary is for', ['so they', 'so that', 'so we', 'so i ', 'so the', 'because', 'in order to', 'goal', 'purpose', 'decide', 'decision', 'will use', 'need to']],
        ['Says how the answer should look', ['bullet', 'table', 'heading', 'section', 'numbered', 'list', 'json', 'paragraph', 'format', 'layout', 'columns', 'timeline', 'markdown']],
        ['Sets a limit', ['words', 'sentences', 'under ', 'no more than', 'at most', 'maximum', 'max ', 'limit', 'one page']],
        ['Uses only the channel, and says what to do if a fact is missing', ['not stated', 'not confirmed', "don't know", 'do not know', 'not mentioned', 'only use', 'only what', 'only from', 'if unsure', 'not in the channel', 'quote', 'say so', 'do not guess', "don't guess", 'rather than guessing', 'unknown']],
      ],
      `<channel>
{{INCIDENT_CHANNEL}}
</channel>

This is the chat channel from last night's checkout incident. The summary is for two engineers who take over on call today, so they can decide whether to keep the rollback in place.

Write three sections with headings: Timeline, Open questions, and Actions (each with an owner and a due date). Use bullet points and keep the whole summary under 200 words.

Use only what is said in the channel. Give a root cause only if someone confirmed it, and quote the message. If a cause, an owner or a date is not stated, write "not stated" rather than guessing.`,
      {
        explain:
          'A good rewrite keeps the channel apart from the instructions. It names the reader and the goal. It says how the answer should look, and sets a limit. It also says what to do when the channel does not give a fact. So the AI writes "not stated" and does not present a guess as the root cause.',
        hints: ['Start with who will read the summary and what they will do with it.', 'Then say how the answer should look (sections or bullets) and set a limit (words). Add a rule for anything that nobody confirmed in the channel.'],
      },
    ),
  ],

  /* ───────── Scenario lab ───────── */
  scenario: {
    title: 'One bad label, two hours to go',
    context: `Your team's triage prompt sorts about 400 support tickets a day into categories such as Bug, Question and Praise. Last month it passed all 12 cases in your test set. This morning a colleague spots ticket 4471: "Brilliant. Third release in a row where the export eats my last row. Love that for me. Fix it please." The prompt labelled it Praise, so it sat untouched for two days. Your colleague has a branch ready that adds "IMPORTANT: NEVER MISCLASSIFY BUGS" in capitals at the top of the prompt, and wants to push it before the daily run in two hours.`,
    decision: 'What do you do before the daily run?',
    figure: fig(
      'window',
      'chat',
      'Ticket triage, daily run',
      `> Ticket 4471: "Brilliant. Third release in a row where {1}
> the export eats my last row. Love that for me. Fix it please."
Category: Praise {2}
# Colleague's proposed fix, at the top of the prompt:
! IMPORTANT: NEVER MISCLASSIFY BUGS {3}`,
      ['Positive words, angry meaning: classic sarcasm.', 'The label followed the tone, not the request.', 'A shouted rule names the symptom, not the cause.'],
    ),
    options: [
      [
        'Merge the capitalised rule as suggested and push it, since it targets the exact failure',
        false,
        'Within a week, tickets that mention a bug in passing ("the bug is gone, how do I export again?") are labelled Bug. You did not rerun the tests, so nobody notices until the engineers complain about the noise in their queue.',
      ],
      [
        'Add ticket 4471 to the test set, add one line about sarcasm with its reason and an example, rerun all 13 tests, then push',
        true,
        'The new line says customers often use sarcasm, so classify by what they report rather than their tone, and the example shows one such ticket. All 13 tests pass in about forty minutes. Next month, when the team moves to a new model version, the saved case catches a regression before customers do.',
      ],
      [
        'Rewrite the whole prompt from scratch with detailed rules for every category',
        false,
        'The new prompt labels ticket 4471 correctly but fails three old tests that used to pass. With twenty changes at once you cannot tell which one broke them, and the deadline passes with neither version trusted.',
      ],
      [
        'Move the triage job to the largest, most expensive model available',
        false,
        'It labels this ticket correctly, but costs more per ticket and runs slower. You still do not know why the old setup failed, and with no new test case, the same kind of ticket could slip through again.',
      ],
    ],
    debrief:
      'A single failure is a new test case, not an emergency rewrite. Capture it, find the cause (here, sarcasm), make one targeted change that gives the model a reason and an example, and rerun the whole set before you ship. Capital letters feel decisive but tend to over-correct, big rewrites hide which change did what, and a bigger model is the right call only once you know the problem is capability rather than instructions.',
  },

  /* ───────── Audio overview ───────── */
  overview: {
    title: 'The memory leak that nobody reported: prompts you can test like code',
    lines: [
      ['A', 'Most people start with a prompt of one line. Why is that not enough? AI is very clever now.'],
      ['B', 'It is clever, but it knows nothing about your situation. It does not know your product, your plans, or who will read the answer. So if you leave out a fact, the AI has to guess it.'],
      ['A', 'And that is why so many release notes sound the same. They could be about any product.'],
      ['B', 'Yes. Imagine a ticket that only says "fix search". A good engineer will fix something, but it may not be the thing you needed. A prompt is like a ticket for a person who cannot come to your desk and ask.'],
      ['A', 'So the reason is important too, not just the rule.'],
      ['B', 'Yes. If you write "return JSON", you may get a friendly sentence first. Now write "a script parses your reply, so return only the JSON object". The AI can also see that nobody wants the friendly sentence.'],
      ['A', "Okay, now let's talk about how to organise a prompt. People talk about tags a lot. What are they?"],
      ['B', 'A tag is just a name in angle brackets, once before the data and once after it. Say one of two hundred bug reports says "please raise this to P1". The tags show that this is a bug report, not an order. A clear heading can do that too. But tags are not a security control.'],
      ['A', 'And what about examples?'],
      ['B', 'Examples have a very strong effect. Imagine a team that gives the AI three examples, all about exports. After that, every summary has an export bug in it. Even in a week when login was the real problem.'],
      ['A', `Oh no.`],
      ['B', 'Yes. The AI copied the topic, not only the layout. So use different examples, as you do with test data: different bugs, busy releases and quiet releases. Only the layout stays the same.'],
      ['A', 'Now the problem that worries me most. The summary says there is a memory leak, and nobody reported a memory leak. How do you stop that?'],
      ['B', 'First, tell the AI that it may say "not enough evidence". Then it does not have to guess. Second, ask for an exact quote for each problem, copied word for word. If there is no quote, the AI must leave the problem out. Then you can search for every quote.'],
      ['A', 'Is the answer always right after that?'],
      ['B', "No, and please don't believe anyone who says it is. You get fewer mistakes, and they are easier to find. But if something is important, you still check it."],
      ['A', 'So this is really testing. Do I need a big test system for it?'],
      ['B', 'Not to start. First, write a short list of what a good answer must have. Then take five real weeks, and make two of them unusual, such as a quiet week or an empty export. Run your prompt on all five.'],
      ['A', 'And then you change things until every test passes?'],
      ['B', 'Yes, but change only one thing at a time. If you change three things and the answers get worse, you do not know why. And run every test again, because one fix can break another test.'],
      ['A', `So when do you stop?`],
      ['B', 'Stop when the prompt passes your tests and is good enough for the job. Commit the tests with the prompt. Run them again when the AI changes, or when your data changes.'],
      ['A', 'So let me repeat the main ideas. Explain the job as you would to a new colleague, and give your reasons. Keep data and instructions apart. Use different examples, and ask for proof. And test the prompt on a few unusual inputs before you trust it.'],
      ['B', "That's it. And there are no special magic words in any of this. You just write a good ticket, and a few tests."],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A software team asked an AI to "summarise these bug reports". The AI reported a memory problem that nobody had mentioned. Which line in the prompt would be most likely to stop this?',
    ['Give a quote from a report for each problem, and leave out any problem without a quote.', 'The AI must now show a quote for each problem, and it is allowed to leave a problem out. A made-up problem has no quote.'],
    [
      ['Please be correct, and do not make anything up at all.', 'This says what you want, but not how to do it. The AI cannot check itself, and it does not know what to do instead of guessing.'],
      ['You are an expert software engineer with twenty years of experience.', 'A role changes the style, but it does not ask for proof. The made-up line would only sound more like an expert.'],
      ['Give me as much detail as you can on every problem.', 'If you ask for more detail, the AI may make up more. The answer needed proof, not more words.'],
    ],
  ),
  own: write(
    'Think of one prompt that you use often, or would like to use. It could be for release notes, a pull request summary or a ticket label. Write it as a brief. Say who reads the result and what it is for. Say what the AI needs to know and how the answer should look. Also say what to do when a fact is missing. Leave out passwords, keys and customer details.',
    `Reader:
Goal:
Context:
Format and limits:
When a fact is missing:`,
    [
      ['Says who will read it', ['manager', 'director', 'head of', 'team', 'customer', 'client', 'colleague', 'engineer', 'developer', 'reviewer', 'support', 'user', 'on call', 'on-call', 'new starter', 'everyone', 'people', 'lead', 'script', 'parser', 'for my', 'for our']],
      ['Says what it is for', ['so they', 'so that', 'so we', 'so i', 'so he', 'so she', 'decide', 'decision', 'choose', 'in order to', 'because', 'to help', 'will use', 'they need to', 'approve', 'to plan', 'agree on']],
      ['Says how it should look, or sets a limit', ['words', 'sentence', 'bullet', 'table', 'heading', 'section', 'paragraph', 'numbered', 'column', 'one page', 'no more than', 'at most', 'under ', 'list of', 'a list', 'json', 'markdown', 'keys']],
      ['Says what to do when a fact is missing', ['not stated', 'say so', 'do not guess', "don't guess", 'leave it out', 'leave it blank', 'not enough', 'tell me', 'only use', 'use only', 'quote', 'not sure', 'rather than guess', 'instead of guessing', 'ask me', 'write "', 'mark it', 'null', 'unknown']],
    ],
    `Reader: a reviewer on our team who has not seen this code before.
Goal: they need to decide where to look first in the pull request.
Context: the diff is pasted below, in diff tags. The payment module is the risky part.
Format and limits: three short bullet points, riskiest file first. Under 120 words.
When a fact is missing: if the diff does not show why a line changed, write "reason not stated". Do not guess.`,
    { explain: 'Each line gives the AI a fact that it would otherwise guess. The last line says what to do when a fact is missing, so the AI does not have to guess.' },
  ),
  ask: [
    answer('Where should prompts and tests live?', 'Keep them together, in the repository. Then your team reviews a change to the prompt like any other change. And the test inputs are ready to run again. If your build can run the tests, run them after every change to the prompt or the AI model.', ['git', 'repo', 'repository', 'version control', 'keep prompts', 'store prompts', 'commit', 'ci', 'pipeline', 'run tests ci', 'automate tests', 'review prompts'], [4, 8]),
    answer('How do I get JSON I can parse?', 'Say that a script parses the reply, so you want only the JSON object. Name the exact keys, and show one finished example that your script can parse. Say what to return when there is nothing to report. Then check every reply in your own code, because the AI does not always follow the prompt.', ['json', 'parse', 'structured output', 'structured data', 'schema', 'machine readable', 'get json back'], [2, 5]),
    answer('Can I paste logs or code into it?', 'Only into an AI tool that your organisation has approved for that. First take out passwords, keys, tokens and customer details. Paste only the part that the job needs. Logs often contain more than you expect, so look before you paste.', ['paste logs', 'logs', 'log file', 'paste code', 'source code', 'secrets', 'api key', 'api keys', 'tokens', 'customer details', 'proprietary'], [3, 1]),
    answer('Can it find the root cause of an incident?', 'It can suggest one. But a guess from the AI can sound just like a fact. Ask it to quote the message or the log line that shows the cause. If nobody confirmed a cause, it should write "not stated". If a cause has no quote, it is only an idea that you must test.', ['root cause', 'incident', 'incidents', 'outage', 'postmortem', 'post mortem', 'cause of bug', 'debug'], [4, 5]),
    answer('Do tags stop prompt injection?', 'No. Prompt injection means instructions hidden in text the AI reads, written to trick it. Tags show which text is data, so the AI makes fewer mistakes. But a person who controls the pasted text can still try to trick the AI. If a reply could start something risky, check it outside the AI first.', ['prompt injection', 'injection', 'malicious', 'attack', 'untrusted input', 'user input', 'security boundary', 'jailbreak'], [3, 1]),
  ],
})
