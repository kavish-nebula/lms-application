import { module, lesson, step, q, write, fig, answer } from '../helpers.mjs'
import { hookFor } from './hooks.mjs'
import { missionFor, workedFor } from './scenes/prompt-engineering.mjs'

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
    'Learn to write clear requests, called prompts, so that AI gives you answers you can trust and check. You will explain the job to the AI as you would to a new colleague. You will organise the prompt with tags and examples. Then you will test it on real data before you use it.',
  objectives: [
    'Choose a small, safe first tool and describe it on one page',
    'Write a prompt that gives the goal, the reader, the context, the limits and the format',
    'Organise a prompt with tags, a good order and different examples',
    'Get fewer made-up facts: ask for quotes, and let the AI say "not enough evidence"',
    'Test a prompt on unusual cases, change one thing at a time, and know when to stop',
  ],
  topic: 'AI tools',
  level: 'beginner',
  minutes: 60,
  teaches: ['Writing clear prompts', 'Few-shot examples', 'Avoiding made-up answers', 'Testing prompts'],

  hook: hookFor('prompt-engineering'),

  lessons: [
    lesson({
      title: 'Choose a small first tool',
      goal: 'Choose a first AI tool that is small, safe and easy to check, and describe it on one page',
      concepts: ['language model', 'four checks', 'who does what', 'one-page description'],
      minutes: 5,
      transcript: `By the end of this course, you will have built a small AI tool for your own work. This module gives you its most important part: the prompt. A prompt is what you type to the AI: your request and the facts it needs. Our example is a week of customer complaints. The AI turns them into a short summary for the director, with the most common problem first.

First, what is a language model? It is the program that reads your words and writes the answer. In this course we often just call it "the AI". It has learned patterns from a huge amount of text. It writes its answer in small pieces, and each piece is one that is likely to come next. So it is good at reading, sorting and writing. But likely does not mean true. It can say something false and still sound sure. It can also count a long list wrongly.

A good first tool passes four checks. You do the job often. The job is small: one thing goes in, and one result comes out. You can check the result. And a mistake does little harm, because a person reads the result before anyone uses it.

Next, decide who does what. Counting must be exact, so software should do it. The AI reads and explains. A person checks and decides. While you practise in a chat, the AI also does the counting, so check its numbers by hand.

Then decide what the AI may see. Use an AI tool that your workplace has approved for this kind of data. Leave out every private detail that the job does not need. For this job, the AI needs the words, the date and the area. It does not need a customer's name, address or phone number, so take them out first.

Last, describe the tool on one page. Write what it is, who uses it and which problem it solves. Write what goes in and what comes out. Say which decision it helps with, how you will check it, and what it must never do. In the next lesson, this page becomes your prompt. Later, you give it to an agent, and the agent builds the tool. An agent is an AI that can take steps by itself.`,
      recap: [
        'A language model writes what is likely, and likely is not always true. Use it for reading and writing, and check its facts and numbers.',
        'A good first tool passes four checks. You do the job often, it is small, you can check the result, and a mistake does little harm.',
        'Software does the counting, the AI reads and writes, and a person checks and decides.',
        'Use an approved AI tool and leave out private details. Describe your idea on one page before you write the prompt.',
      ],
      steps: [
        step(
          'This module is the first step to a small AI tool of your own. You start with one job and one good prompt.',
          'Here is where the course is going. By the end, you will have built a small tool for your work, where AI reads and writes. This module gives you the prompt: what you type to the AI, with the facts it needs. Next, you tell an AI agent what to do, it builds the tool, and you check that it works. Last, you connect the tool to real data, safely. Our example is a week of customer complaints, and the AI turns them into a short summary for the director.',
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
          { figure: fig("window", "editor", "Ideas for a first tool", `1. List the week's top complaints for the director

2. Reply to every customer, and nobody checks the replies

3. Predict which customers will leave next year {1}`, ["All three sound useful. Use the four checks."]),
            predict: q(
              'Which idea should come first?',
              ["List the week's top complaints for the director", 'It passes all four checks. You do it every Monday, and it is small. You can compare the result with the complaints. And a person reads it before anything happens.'],
              [
                ['Reply to every customer, and nobody checks the replies', 'A real customer could get a wrong reply before anyone has read it. That is too much harm for a first tool.'],
                ["Predict which customers will leave next year", 'You would wait a year to find out if it was right. So you could not check it or improve it now.'],
              ],
            ) },
        ),
        step(
          'Now decide who does what. Software counts, the AI reads and writes, and a person checks and decides.',
          'The summary for the director is the one to build. Now decide who does what. Counting must be exact, so software should do it. The AI does what normal software cannot do: it reads what people wrote, and explains it in simple words. Then a person checks the result and decides. While you practise in a chat, the AI also does the counting, so check its numbers by hand. When you build the tool, software will do the counting.',
          { figure: fig("flow", "line", "Who does what", `Software | counts every row | gear | slate {1}
The AI | reads and explains | brain | teal {2}
A person | checks and decides | person | plum {3}`, ['Software gives the same count every time.', 'The AI is useful here, but it can be wrong.', 'The tool never makes the decision. A person does.']) },
        ),
        step(
          'Decide what the AI may see. Use an AI tool that your workplace has approved. Leave out every private detail that the job does not need.',
          "Before you paste anything, ask two questions. Has your workplace approved this AI tool for this kind of data? And does the job need every detail? For this job, the AI needs the words, the date and the area. It does not need a customer's name, address or phone number, so take them out first. If you never paste a private detail, the AI tool cannot leak it.",
          { figure: fig("window", "editor", 'What to paste, and what to leave out', `# Paste this: the job needs it
= the text of each complaint
= its date and area {1}

# Leave this out: the job does not need it
! customers' names and addresses
! phone numbers and account details {2}`, ['This is enough to do the job.', "Take these out before you paste."]) },
        ),
        step(
          'Describe the tool on one page before you write the prompt. If you cannot fill in a line, think about the idea a little more.',
          'One page is enough. Start with the tool, who uses it, and the problem it solves. Then write what goes in and what comes out. Write which decision it helps with, and how you will check the result. And write what it must never do. Keep this page. In the next lesson you turn it into a prompt, and later you give it to your agent.',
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
        ['Turn the weekly meeting notes into a list of actions that you check', 'You do it every week and it is small. You were in the meeting, so you can check the list. And nothing happens until you agree.'],
        [
          ['Approve or refuse holiday requests, so that nobody has to read them', 'A mistake could hurt a real person before anyone has checked it. A person should make this decision.'],
          ['Answer any question that anyone in the company might ever ask', 'This job is not small, and nobody could check every answer. Start with one thing in and one result out.'],
        ],
        { see: [1, 3] },
      ),
      again: q(
        'You want AI to help with a monthly report that is full of totals. Who should do what?',
        ['A spreadsheet adds up the totals, and the AI writes the explanation', 'Software does the exact work, and the AI does the writing. Then a person checks the result.'],
        [
          ['The AI adds up the totals, and a spreadsheet stores its answer', 'The AI writes numbers that look likely. It does not really calculate them. If you store a wrong number, it is still wrong.'],
          ['The AI does everything, and the prompt tells it to be exact', 'A language model is not a calculator. Asking for exact numbers does not change that.'],
        ],
        { see: [1, 5] },
      ),
    }),

    lesson({
      title: 'Write a clear request: goal, reader, context, limits and format',
      goal: 'Turn your one-page idea into a request that a good new colleague could work from',
      concepts: ['context', 'reader', 'limits', 'format'],
      minutes: 5,
      transcript: `A language model knows a lot about the world, but it knows nothing about your situation. It does not know your customers, your deadline or who will read its answer. If your prompt leaves out a fact, the AI has to guess. It usually chooses the most common guess. So an unclear prompt gets an answer that is too general.

Here is a useful test from Anthropic, the company that makes Claude. Imagine a very good colleague on their first day. If they would need to ask you questions before they start, your prompt is missing something. The AI may not ask those questions. Often it just guesses.

A clear description of a job is called a brief. A good brief has five parts. The goal is what the work is for. What will someone decide or do with the result? The reader is the person who will use the answer. The context is the background facts that only you know, such as the product, the dates and what is important. The limits are rules, such as the length or which sources to use. The format is how the answer should look.

Two habits make your instructions work better. First, give the reason for a rule. For example: "Keep it under 150 words because the director reads it on a phone". Now the AI knows the limit. The reason also helps it make other choices, such as not using a wide table. Second, tell the AI what to do, not only what to avoid. "Write in short paragraphs" is easier to follow than "no bullet points". It says what you want. "No bullet points" only says one thing you do not want.`,
      recap: [
        'The AI knows a lot about the world, but nothing about your situation. It rarely asks you questions. If a fact is missing, it guesses.',
        'A clear brief has five parts. They are the goal, the reader, the context that only you know, the limits and the format.',
        'Give the reason for a rule. The reason helps the AI with cases that the rule does not mention.',
        'Tell the AI what to do, not only what to avoid. Describe exactly how the answer should look, for example "three problems, one sentence each".',
      ],
      steps: [
        step(
          'Sam typed four words and got five points that are too general. Many facts were missing, so the AI had to guess them.',
          'Look at what Sam gave the AI: four words, and a lot of pasted text. The AI did not know who would read the summary, what decision it was for, or what was important. So it wrote a safe summary that could be about almost any company. A very general answer usually means that facts are missing, not that the AI is bad. These background facts are called the context.',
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
                'The whole request is four words. It does not say who will read the answer, what it is for, or how it should look.',
                'This is true of almost any company, so it does not help the director decide.',
                'No complaint says this. The prompt never told the AI that it could say "not sure".',
              ],
            ),
          },
        ),
        step(
          'Think of the AI as a very good new colleague on their first day. They are quick and clever, but they know nothing about your team.',
          'Here is a useful test from Anthropic, the company that makes Claude. Imagine that you give your prompt to a very good colleague who started this morning. Would they know who the summary is for? Would they know what to count? Would they know what to do if there is very little data? If they would need to ask you, then the AI is missing the same facts. But the AI rarely asks. More often it guesses, and it does not tell you.',
          {
            figure: fig(
              'iso',
              'blocks',
              'The new colleague test',
              `Deadline | Thursday meeting | calendar | slate @0,0
You | know the goal | person | sand @0,1
Director | chooses one fix | team | slate @0,2
Prompt | what you wrote | doc | teal @1,1 {1}
New colleague | clever, but new here | agent | plum @2,1 {2}
Result | missing facts are guessed | warning | rust @3,1 {3}
Deadline -> You
Director -> You
You -> Prompt : only what you write
Prompt -> New colleague : all they know
New colleague -> Result`,
              [
                'The AI sees only what you write. You know about the deadline and the director, but the AI does not.',
                'They are clever and fast, but they know nothing about your team, your customers or the meeting.',
                'The AI guesses every missing fact, and it does not tell you which facts are guesses.',
              ],
            ),
          },
        ),
        step(
          'A brief is a clear description of a job. A good brief has five parts: the goal, the reader, the context, the limits and the format.',
          'You would tell these five things to a person who came to help you for one day. The goal says what the work is for. The reader is the person who will use the answer, so the AI can choose the right words. The context is what only you know: the product, the dates and the decision. The limits are rules, such as the length or which sources to use. And the format says how the answer should look, so you do not have to change it later.',
          {
            figure: fig(
              'flow',
              'line',
              'Five parts of a clear brief',
              `Goal | what it is for | bolt | teal {1}
Reader | who reads it | person | plum
Context | what only you know | book | sand {2}
Limits | length and sources | lock | slate
Format | how it should look | list | green {3}`,
              [
                'Start with the goal: what will someone decide or do with the result?',
                'These are facts in your head, such as the product, the dates and what is important.',
                'Say exactly how the answer should look: the order, the counts and the length.',
              ],
            ),
          },
        ),
        step(
          'Now add one sentence about the goal. The summary goes to our director, who will pay to fix one problem next quarter.',
          'You can try this yourself. Keep the same prompt, and add just one sentence that says who reads the summary and what they will decide. Before you see the new answer, make a guess. What do you think will change?',
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `summarise these customer complaints
+ This goes to our director, who will choose one {1}
+ problem to pay to fix next quarter.`,
              ['One new sentence. It says who reads the summary and what they will decide.'],
            ),
            predict: q(
              'You add only that sentence. What do you think happens to the summary?',
              ['It puts the problems in order of importance and drops the general points', 'Now the AI knows what "important" means for this reader. So it can choose what comes first.'],
              [
                ['Almost nothing, because AI follows the instruction and ignores the background', 'The AI uses the background to decide what is important. If you explain the goal, the answer fits it better.'],
                ['It mostly gets longer and more formal, because a director will read it', 'The style may change a little. The bigger change is which problems it chooses, and in what order.'],
              ],
            ),
          },
        ),
        step(
          'The goal changes what the AI chooses. Rules work the same way. Give the reason too, and the AI can handle cases that the rule does not mention.',
          'Now the AI knows the goal, so it puts the most important problem first. You can do the same with rules. If you only write "keep it short", the AI has to guess how short. "Under a hundred and fifty words, because the director reads it on a phone" gives a limit and a reason. The reason also helps with other choices: a wide table would be hard to read on a phone.',
          {
            figure: fig(
              'compare',
              'cards',
              'A rule with and without its reason',
              `bad: A rule with no reason {1}
Keep it short.
! How short? Why?
! Says nothing about tables or links
---
good: A rule with a reason {2}
The director reads this on a phone between
meetings, so keep it under 150 words.
= A clear limit
= The reason also says: no wide tables`,
              ['The AI has to guess how short, and why.', 'One reason also answers questions that you did not think of.'],
            ),
          },
        ),
        step(
          'Tell the AI what to do, not only what to avoid. Describe exactly how the answer should look. Here is the prompt so far. "Ranked" means in order, with the most common problem first.',
          `Look at what is new. The prompt says where the complaints come from, and the dates. It says what the director will decide. It says who the reader is, and why the length matters. It says how the answer should look: three problems, in order, with counts. "Don't be vague" only tells the AI what to avoid. "Give the count for each" tells the AI exactly what to do. This prompt is much better, but the AI can still make up a problem. We will fix that in lesson four.`,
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
        ['Who will read it, what they will do with it, and how it should look', 'These are the reader, the goal and the format. If they are missing, the AI has to guess them.'],
        [
          ['"You are a world-class project manager" at the top', 'A role can help a little. But it says nothing about this project, this reader or this deadline.'],
          ['"Be detailed and thorough" at the end of the prompt', 'The AI still does not know who the reader is. So the update usually gets longer, but not more useful.'],
        ],
        { see: [2, 3] },
      ),
      again: q(
        'You ask an AI for "a short invitation to the team lunch". The style is right, but the AI makes up a date. What happened?',
        ['You did not give the date, and the AI guessed one instead of asking', 'A new colleague would ask you for the date. The AI is missing the same fact, but it often guesses and does not tell you.'],
        [
          ['It read the date wrongly, because your request was so short', 'The request had no date in it, so the AI could not read it wrongly.'],
          ['It needed a role first, such as "You are an event organiser"', 'A role changes the style. The AI would still not know which day the lunch is.'],
        ],
        { see: [2, 2] },
      ),
    }),

    lesson({
      title: 'Organise a prompt with tags, order and examples',
      goal: 'Organise a prompt so the AI reads it correctly, and make a template that a tool can use every week',
      concepts: ['tags', 'few-shot examples', 'prompt chaining', 'system prompt', 'prompt template'],
      minutes: 7,
      transcript: `Your brief is clear now. The next step is to organise the prompt, so that the AI reads it correctly.

First, keep your instructions and the data apart. The data is the text you paste for the AI to work on, such as the complaints. Put a tag before it and a tag after it. A tag is a name in angle brackets, such as <complaints>. The tags show the AI where the data starts and ends. A sentence in the data may sound like an order. With tags, the AI is more likely to treat it as data. A clear heading above the data can do the same job.

The order matters when you paste a lot of text. Put long documents at the top. Then give the context and the examples. Put your request at the end. Anthropic tested this with difficult jobs that used several documents. With the question at the end, the answers were up to 30 percent better.

You can also show the AI a few finished examples of the answer you want. This is called few-shot prompting. It is one of the best ways to get the right format, style and length. Put the examples in their own tags. Choose examples that are close to the real job. Give them different topics and sizes, but the same layout, because the AI copies everything that the examples share. Three to five examples is a good start. With too many, the AI may only copy them.

You can split a big job into several prompts, one for each step: extract, then group, then write. This is called a prompt chain. You can check the result of each step. Many tools also have a system prompt: instructions that apply to the whole conversation. You can put a short role there, such as "you analyse customer feedback". A role helps with the style, but it never replaces the brief.

To use a prompt in a tool, turn it into a template. A template is a prompt you use again and again, with an empty place for the new data. Name the fields you want back, always in the same order. A field is one piece of the answer, such as the count. Also say what the AI should return when there is nothing to report.`,
      recap: [
        'Put tags around the text you paste, so the AI can tell it apart from your instructions.',
        'When you paste a lot of text, put the text first and your request last.',
        'A few finished examples are the best way to show the format. Use different topics, but keep the layout the same. The AI copies everything the examples share.',
        'Split a big job into several prompts when you want to check each step. A role can help, but it never replaces the brief.',
      ],
      steps: [
        step(
          'Keep your instructions and the data apart. Put a tag before the text you paste and a tag after it. Then the AI knows where the data starts and ends.',
          'You paste two hundred complaints after your instructions, and now the AI may not see where your words end. One complaint even says "please pass this to your manager", and that sounds like an order. Tags solve this problem. A tag is a name in angle brackets, once before the data and once after it. Choose a name, such as complaints, and use it when you talk about the data. A clear heading works too. The important thing is to show clearly where the data starts and ends.',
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
                'The two tags show exactly where the data starts and where it ends.',
                'Data can contain sentences that sound like orders. The tags show that this is a complaint, not an order for the AI.',
                'Use the name of the tag. Then "the complaints" can only mean this text.',
              ],
            ),
          },
        ),
        step(
          'When you paste a lot of text, put the documents at the top and your question at the end.',
          "This surprises many people. When you paste a lot of text, put the documents first, then the context and examples, and your request last. In Anthropic's tests with several long documents, a question at the end made the answers up to thirty percent better. Your request is then the last thing the AI reads before it starts to write.",
          {
            figure: fig(
              'iso',
              'stack',
              'A long prompt, top first',
              `Documents | 214 complaints, in tags | doc | slate {1}
Context | product, dates, decision | book | sand
Examples | in their own tags | list | plum {2}
Instructions | rules and format | gear | teal
Request | what you want, last | chat | green {3}`,
              [
                'Long documents go first, inside tags.',
                'The examples have their own tags, so the AI does not mix them with the real data.',
                'End with your request, so it is the last thing the AI reads.',
              ],
            ),
          },
        ),
        step(
          'Show the AI a finished example. This is one of the best ways to get the right format, style and length.',
          'If you only describe the format in words, the AI can understand it in different ways. If you show one finished answer, the AI can see exactly what you want. This is called few-shot prompting: you give the AI a few finished examples. Put them in example tags, so the AI does not count them, and use exactly the layout you want.',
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
                'The example tags keep this apart from the real complaints. This example is from an older week.',
                'This is the exact layout you want: number, problem, count.',
                'A short real quote. It shows the AI that you want one for each problem.',
              ],
            ),
          },
        ),
        step(
          'Your three examples are all about engineer visits, and each one is exactly two lines long.',
          'The AI copies examples closely, sometimes more closely than you want. So look at these three examples, and think about what they teach the AI, on purpose and by accident. Then make your guess.',
          {
            figure: fig(
              'flow',
              'line',
              'What the examples have in common',
              `Example 1 | visits, two lines | doc | plum {1}
Example 2 | visits, two lines | doc | plum
Example 3 | visits, two lines | doc | plum
The AI | learns the pattern | brain | teal {2}`,
              ['All three have the same topic and the same length.', 'The AI learns everything that the examples share, even the things you did not want.'],
            ),
            predict: q(
              "What do you think the AI does with this week's complaints?",
              ['It writes too much about visits, and makes every answer two lines long', 'The AI copies everything the examples share. Here they share the layout, but also the topic and the length.'],
              [
                ['It learns only the layout and ignores the topic of the examples', 'That is what you want. But the three examples share the topic too, so the AI cannot know that only the layout matters.'],
                ['It ignores the examples, because written instructions are always stronger', 'Examples have a very strong effect on the answer. The AI rarely ignores them.'],
              ],
            ),
          },
        ),
        step(
          'So use different examples, but keep the layout the same. Choose examples that are close to your real job. Three to five is a good start.',
          'The answer is to use examples that are different from each other. Show different problems, different counts, a busy week and a quiet week, but keep the layout the same. Anthropic suggests three to five examples. Google adds a warning: with too many examples, the AI may only copy them. Start with a few, and check that the answer does not copy things you did not want.',
          {
            figure: fig(
              'compare',
              'cards',
              'Examples that are the same, and examples that are different',
              `bad: Three that are the same {1}
All about engineer visits
All exactly two lines
! The AI copies the topic and length
---
good: Different, same layout {2}
Visits, wifi drops, phone waits
A busy week and a quiet week
= Only the layout is the same
= Unusual cases are included`,
              ['The AI treats everything the examples share as a rule.', 'Change the content, but keep the layout.'],
            ),
          },
        ),
        step(
          'Split a big job into several prompts: extract, then group, then write. This is called a prompt chain. You can check the result of each step.',
          'If you ask for everything in one prompt, you cannot see how the AI got its answer. So first, ask it to extract, or take out, the main problem in each complaint. Then ask it to group the same problems and count them. Then ask it to write the summary from those counts. Each step has its own prompt, so you can find a wrong count before the director sees it. One prompt can often do all of this, so use a chain when you want to check the steps.',
          {
            figure: fig(
              'flow',
              'line',
              'A prompt chain for the weekly summary',
              `Extract | one problem per complaint | search | slate {1}
Group | same problems, with counts | list | sand
Check | counts against the data | test | plum {2}
Write | 150 words for the director | doc | green {3}`,
              [
                'Each complaint becomes one line with a quote. You can check a few of them quickly.',
                'In this step, you compare the counts with the lines from step one.',
                'The last prompt only writes. The facts are already checked.',
              ],
            ),
          },
        ),
        step(
          'A role tells the AI who to be, in one line. It can help, but it never replaces the brief.',
          'Many tools have a system prompt: instructions that apply to the whole conversation. A short role there, such as "you analyse customer feedback for a broadband provider", helps the AI choose fitting words. But a role is not a brief. "You are a world-class analyst" says nothing about your customers, your deadline or your director. Use the role for the style, and put the important facts in the brief.',
          {
            figure: fig(
              'compare',
              'cards',
              'Only a role, or a role and a brief',
              `bad: Only a role {1}
You are a world-class analyst.
Summarise these complaints.
! Sounds good, but gives no new facts
---
good: A role and a brief {2}
You analyse customer feedback for a
broadband provider's support team.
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
          { figure: fig("window", "editor", "Your prompt, as a template", `<complaints>
{{THIS_WEEK}} {1}
</complaints>

Return one line for each problem, with these fields: {2}
problem | count | quote

If there is nothing to report, return only: none {3}`, ['The tool puts the new data here. The rest of the prompt stays the same.', 'A field is one piece of the answer. Keep the fields in the same order, so software can read them.', 'You also decide what the tool gets when there is no data.']) },
        ),
      ],
      check: q(
        'You paste a 60-page contract and want answers to three questions about it. In what order should you write the prompt?',
        ['The contract first, inside tags, then your three questions at the end', 'With a long text, answers are usually better when the request comes last. The tags show where the contract ends.'],
        [
          ['Your questions first, so the AI knows what to look for', 'This sounds sensible. But with a long text, the request works better at the end.'],
          ['The contract in small parts, each sent with all three questions', 'One part of a contract often depends on another part. If your tool can read the whole contract, keep it together.'],
        ],
        { see: [3, 2] },
      ),
      again: q(
        'Your prompt starts with one question. After it come 30 pages of meeting notes. Some answers are good and some are bad. What should you change first?',
        ['Put the notes first, inside tags, and the question after them', 'Now the AI can see where the notes end. And your question is the last thing it reads before it writes.'],
        [
          ['Write the question in capital letters so that the AI notices it', 'The question is still thirty pages away from the end. And nothing shows where the notes stop.'],
          ['Ask the same question several times until the answer is better', 'The order is the same each time, so the problem is the same each time.'],
        ],
        { see: [3, 2] },
      ),
    }),

    lesson({
      title: 'Test a prompt and reduce made-up answers',
      goal: 'Decide what a good answer looks like, test the prompt on unusual cases, and fix one thing at a time',
      concepts: ['success criteria', 'test set', 'unusual cases', 'quotes as proof', 'proof first'],
      minutes: 7,
      transcript: `A prompt is not ready when it works once. It is ready when it works on the real data you will give it.

First, write down what a good answer looks like. Write it so that you can check each line. For example: three problems, in order, every count correct, one real quote for each problem, under 150 words. This list is called your success criteria. You cannot test a goal like "a good summary", because it is not clear enough.

Then collect a small test set. A test set is a few real inputs that you keep and use again. An input is the data you give the AI, such as one week of complaints. Five to ten inputs are enough to start, but some must be unusual. Use a quiet week, an empty page or a very long text. Also use a complaint with sarcasm, where a customer writes the opposite of what they mean, such as "Brilliant. Again."

Now run every test and compare each answer with your list. Ask why the bad answers are bad. Then change one thing in the prompt, and run every test again. Do not run only the test you wanted to fix, because one fix can break another test.

Most problems have a usual first fix. If the answer is too general, add more context. If the format is wrong, show an example and say what to do. If the answer is too long, give a limit and a reason.

If the AI makes up facts, do two things. Tell it that it may say "not enough evidence". And ask for an exact quote for each problem, copied word for word. Evidence means proof: something that shows a statement is true. A quote is good proof. If there is no quote, the AI must leave the problem out. You will get fewer made-up facts, but not zero. So check anything important.

For a difficult question, ask for the proof first and the answer last. Then you can follow each step and check it.

Stop when the prompt passes your tests and is good enough for the job. Keep the tests. You will need them when the AI or the data changes.`,
      recap: [
        'Before you change the prompt, write a short list of what a good answer must have. You must be able to check each line.',
        'Test on five to ten real inputs, and make some of them unusual. Change one thing at a time, and run every test again after each change.',
        'You want fewer made-up facts. So ask for an exact quote for each point, and let the AI say "not enough evidence". Still check anything important.',
        'Stop when the prompt passes your tests and is good enough for the job. Keep the tests with the prompt.',
      ],
      steps: [
        step(
          'Before you change the prompt, write down what a good answer looks like. Write it so that you can check each line.',
          'You cannot test "a good summary", because it is not clear enough. You can test this: three problems, in order, correct counts, one real quote each, under one hundred and fifty words. This list is called your success criteria, and Anthropic says to write it first, before you change the prompt. Without the list, you judge each answer by your feeling, and your feeling can change from day to day.',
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
One real quote per problem
Under 150 words
= Each line is a pass or a fail`,
              ['Two people could read the same answer and disagree about it.', 'You can check each line quickly: yes or no.'],
            ),
          },
        ),
        step(
          'Collect a small test set: a few normal inputs and some unusual ones. An input is the data you give the AI. Examples of unusual ones are a quiet week, a very long text or an empty page.',
          'You do not need hundreds of tests to start. Five to ten real inputs are enough, if some of them are unusual, such as a very quiet week. Also try an empty page, a long text, and sarcasm, where people say the opposite of what they mean. Save all of them, because you will run them again after every change.',
          {
            figure: fig(
              'iso',
              'blocks',
              'Your first test set',
              `Busy week | 214 complaints | doc | slate @0,0
Quiet week | only 12 complaints | doc | sand @1,0 {1}
Sarcasm | "Brilliant. Again." | chat | plum @2,0 {2}
Empty page | nothing there | warning | rust @3,0 {3}
Test set | saved, to run again | test | teal @1,2
Busy week -> Test set
Quiet week -> Test set
Sarcasm -> Test set
Empty page -> Test set`,
              [
                'What does the AI do if there are not three real problems?',
                'The customer writes "Brilliant" but means the opposite. This is called sarcasm.',
                'What should the AI answer when there is no data at all?',
              ],
            ),
          },
        ),
        step(
          'Now repeat these four steps. Run every test, compare the answers with your list, find out why some fail, and change one thing.',
          'Change only one thing at a time. If you add an example, change the format and rewrite the goal together, you cannot tell what made it worse. After each change, run every test again, not only the one you fixed, because one fix can break another test.',
          {
            figure: fig(
              'flow',
              'loop',
              'How to improve a prompt',
              `Run all tests | every test, every time | test | teal {1}
Compare | with your list | check | sand
Find the cause | why did it fail? | search | slate {2}
Change one thing | then run again | tool | plum {3}`,
              [
                'Run every test each time. A fix often breaks a test that passed before.',
                'Find the cause first. When several tests fail in the same way, one fix often helps all of them.',
                'Make one change each time, so you know what helped.',
              ],
            ),
          },
        ),
        step(
          'You run your tests and see the old problem again. The AI reports a billing error, but no complaint mentions one.',
          'Here is a test that failed. The AI made up a problem that is not in the data, and it sounds sure about it. You can make one change before you run the test again. Which change do you think will work best?',
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy week',
              `1. Missed engineer visits: 61
2. Evening wifi drops: 44
3. Billing error: many customers {1}
# Searching the 214 complaints for "bill": 0 results {2}`,
              ['This line sounds sure, but it has no count and no quote.', 'Not one complaint mentions a bill.'],
            ),
            predict: q(
              'Which one change is most likely to stop the made-up problem?',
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
          'Two instructions solve this problem. First, tell the AI that it may say "not enough evidence". Anthropic says that this alone can greatly reduce false information. Second, ask for an exact quote for each problem, and say that a problem without one must be left out. Now the billing line needs a quote that you can check, or the AI must leave it out. You will get fewer made-up facts, but not zero, so still check anything important.',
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
              ['Every problem now has a quote. You can search for that quote in the complaints.', 'The AI does not guess now. It says what it left out, and why.'],
            ),
          },
        ),
        step(
          'Most bad answers have one of a few causes. Each cause has a usual first fix.',
          'If the answer is too general, some context is missing, so add the goal and the reader. If the format is wrong, you probably only described it, so show an example and say what to do. If the answer is too long, give a limit and the reason for it. If the AI makes up facts, ask for quotes, and let it say "not enough evidence". So first find out what went wrong, and then choose the fix for it.',
          {
            figure: fig(
              'iso',
              'blocks',
              'The problem and its first fix',
              `Too general | fits any company | warning | rust @0,0 {1}
Wrong format | the layout changes | warning | rust @0,1 {2}
Made-up facts | no proof | warning | rust @0,2 {3}
Add context | goal and reader | book | green @2,0
Show an example | exact layout | list | green @2,1
Ask for quotes | or "not enough evidence" | search | green @2,2
Too general -> Add context
Wrong format -> Show an example
Made-up facts -> Ask for quotes`,
              [
                'Missing context is the most common reason for a very general answer.',
                'Show the layout. If you only describe it, the AI may change it.',
                'Ask for proof, and let the AI say "not enough evidence".',
              ],
            ),
          },
        ),
        step(
          'For a difficult question, ask for the proof first and the answer last. Then you can see how the AI got its answer.',
          'Some questions need several steps of thinking, such as which problem hurts customers most. If the AI gives its answer first, it may then write reasons that only support that answer. So change the order. Ask it to list the proof, then compare it, and only then give the answer. Now you can see each step, and a weak step is easy to find. But the AI wrote these steps too, so check the proof against the data.',
          { figure: fig("compare", "cards", 'Answer first, or proof first', `bad: Answer first {1}
Which problem is worst for customers?
Explain why.
! Reasons may only support the answer
---
good: Proof first {2}
List the quotes for each problem.
Compare how badly customers are hit.
Then name the worst one.
= You can check each step`, ['The AI gives its answer before it looks at any proof.', 'The answer now comes from the proof.']) },
        ),
        step(
          'Stop when the prompt passes your tests and is good enough for the job. Keep the tests. You will need them when the AI or the data changes.',
          'After some time, each new change to a prompt helps less and less. When the prompt passes the normal tests and the unusual ones, stop changing it and start using it. Keep the tests with the prompt, because a new version of the AI, or new data, can change the answers. And if the AI is too slow or costs too much, a different AI model may help more.',
          {
            code: `Weekly summary: test results
  Busy week     PASS  3 problems, counts match, quotes found
  Quiet week    PASS  lists 2 problems, says the week was quiet
  Sarcasm       PASS  "Brilliant. Again." read as a complaint
  Empty page    PASS  "No complaints were provided."
  Long text     PASS  quote kept to one sentence`,
          },
        ),
      ],
      check: q(
        'You changed the format instruction, and the quiet-week test now passes. What should you do next?',
        ['Run all the tests again, to check that nothing else broke', 'A fix often breaks a test that passed before. So run every test after every change.'],
        [
          ['Start using the prompt, because the failed test now passes', 'You checked only one test. Another test may fail now, and you would not know.'],
          ['Make two more changes now, while the prompt is getting better', 'If you make several changes together, you cannot tell which one helped and which one did harm.'],
        ],
        { see: [4, 3] },
      ),
      again: q(
        'You add an example, lower the word limit and rewrite the goal. Then you run your tests, and the results are worse. What should you do?',
        ['Undo the changes, make only one of them, and run every test again', 'If you make one change at a time and the results get worse, you know the cause.'],
        [
          ['Keep all three changes and add a fourth one to fix the problem', 'You still do not know which change did the harm. And now you have four changes to check.'],
          ['Test only the input that got worse, until it passes again', 'You might fix that one and break another, and you would not see it. Run every test after every change.'],
        ],
        { see: [4, 3] },
      ),
    }),
  ],

  worked: workedFor('general'),

  /* ───────── Guided practice: first in a real AI tool, then a prompt written from scratch ───────── */
  practice: [
    missionFor('general'),
    write(
      'A colleague uses this prompt every week. The summaries are too general. Sometimes they give a task to a person that nobody named in the meeting. Rewrite the prompt, so that an AI with no context can write a summary you could send to others. The pasted text of a meeting is called a transcript. Write {{TRANSCRIPT}} in the place where it goes.',
      'Summarise this meeting transcript.',
      [
        ['Says who will read it', ['for my', 'for our', 'for the ', 'for a ', 'for two', 'reader', 'audience', 'manager', 'director', 'stakeholder', 'colleague', 'who missed', 'client', 'executive', 'team lead', 'engineers']],
        ['Says what the summary is for', ['so they', 'so that', 'so we', 'so i ', 'so the', 'because', 'in order to', 'goal', 'purpose', 'decide', 'decision', 'will use', 'need to']],
        ['Says how the answer should look', ['bullet', 'table', 'heading', 'section', 'numbered', 'list', 'json', 'paragraph', 'format', 'layout', 'columns']],
        ['Sets a limit', ['words', 'sentences', 'under ', 'no more than', 'at most', 'maximum', 'max ', 'limit', 'one page']],
        ['Uses only the transcript, and says what to do if a fact is missing', ['not stated', "don't know", 'do not know', 'not mentioned', 'only use', 'only what', 'only from', 'if unsure', 'not in the transcript', 'quote', 'say so', 'do not guess', "don't guess", 'rather than guessing']],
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
          'A good rewrite keeps the transcript apart from the instructions. It names the reader and the goal. It says how the answer should look, and sets a limit. It also says what to do when the transcript does not give a fact. So the AI writes "not stated" and does not make up a name or a date.',
        hints: ['Start with who will read the summary and what they will do with it.', 'Then say how the answer should look (sections or bullets) and set a limit (words). Add a rule for facts that are not in the transcript.'],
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
        'How can you quickly check that a prompt has enough context?',
        ['Ask if a good new colleague could do the job with only this prompt', 'If a new colleague would need to ask you questions, the AI will probably guess the answers to them.'],
        [
          ['Check that it has at least a hundred words', 'Length does not tell you enough. A long prompt can still leave out the reader or the goal.'],
          ['Check that it starts with a role, such as "You are an expert"', 'A role can help the style. But it gives no facts about your situation.'],
          ['Ask the AI if it understood you, and trust its answer', 'The AI will usually say yes. It cannot know which facts you left out.'],
        ],
        { review: 'Lesson 2: the new colleague test', see: [2, 2] },
      ),
      q(
        'Both instructions ask for a short summary. Why is the second one better?',
        ['The reason also helps the AI with cases that the rule does not mention', 'The AI knows that the manager reads it on a phone. So it can also avoid wide tables and long links.'],
        [
          ['It is longer, and the AI always follows longer instructions better', 'A longer instruction is not always better. This one is better because it gives a reason.'],
          ['It sounds more polite, so the AI tries harder', 'It is fine to be polite, but that is not why the second one works better.'],
        ],
        {
          review: 'Lesson 2: give the reason for a rule',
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
            ['A rule with no exact limit and no reason.', 'A clear limit, and the reason for it.'],
          ),
        },
      ),
      q(
        'This prompt asks about a 40-page report. Some of the answers are good and some are bad. What would you change first?',
        ['Move the report to the top, inside tags, and put the questions at the end', 'With a long text, answers are usually better when the request comes last. The tags show where the report ends.'],
        [
          ['Write the questions three times so that the AI does not forget them', 'This does not solve the problem. The questions are in the wrong place, and nothing shows where the report starts and ends.'],
          ['Add "read carefully" before the report', 'This sounds helpful, but the prompt still has the same order and no tags.'],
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
            ['The questions come before the report that they are about.', 'Forty pages with no tags. Nothing shows where the report ends.'],
          ),
        },
      ),
      q(
        'You give the AI three examples. All three are complaints about late deliveries, and each summary is exactly two sentences long. What could go wrong?',
        ['The AI copies their topic and their length, not only their layout', 'The AI copies everything the examples share. Use different topics and lengths, and keep only the layout the same.'],
        [
          ['The AI ignores the examples because they are too similar', 'Examples have a very strong effect. The AI copies similar examples more, not less.'],
          ['Nothing, because three examples is the right number', 'Three is a good number, but the examples must also be different from each other.'],
        ],
        { review: 'Lesson 3: use different examples', see: [3, 5] },
      ),
      q(
        'Here is a list of test results. What mistake did this person make when they changed the prompt?',
        ['They changed several things together, so they cannot tell what helped', 'Make one change before each run. Then, if the results get worse, you know the cause.'],
        [
          ['They used so few tests that the results mean nothing', 'Ten tests are enough to start. The mistake is making three changes together.'],
          ['They ran every test, not only the ones that failed', 'It is right to run every test. That is how they saw that the results got worse.'],
        ],
        {
          review: 'Lesson 4: change one thing at a time',
          see: [4, 3],
          figure: fig(
            'window',
            'editor',
            'Test results',
            `# Run 4: 7 of 10 tests pass
# Changes before run 5: {1}
#   new example, new word limit, reworded goal
! Run 5: 6 of 10 tests pass {2}`,
            ['Three changes before one run.', 'The result is worse. But which change caused it?'],
          ),
        },
      ),
    ],
    [
      q(
        'Which instruction will probably work best?',
        ['Write in short paragraphs that a busy manager can read quickly', 'It says what you want, so the AI knows what to do.'],
        [
          ['Do not use bullet points, jargon or long sentences', 'This says only what to avoid. The AI still does not know what you want.'],
          ['NEVER write anything a manager would not like', 'Capital letters do not make the rule clear. The AI cannot know what this manager likes.'],
        ],
        { review: 'Lesson 2: say what to do, not what to avoid', see: [2, 6] },
      ),
      q(
        'Why should you put pasted data inside tags?',
        ['So the AI can tell your instructions apart from the data', 'Tags show where the data starts and ends. So the AI is more likely to treat the text inside as data, not as orders.'],
        [
          ['Because the AI cannot read text that is not inside tags', 'The AI reads everything. Tags only show where each part starts and ends.'],
          ['Because tags make the prompt shorter, and so it costs less', 'Tags add a few words. They make the prompt clearer, not shorter.'],
        ],
        { review: 'Lesson 3: keep instructions and data apart', see: [3, 1] },
      ),
      q(
        'When is it most useful to split a job into several prompts?',
        ['When you want to check the result of each step', 'With a prompt chain, you can check the counts before the AI writes the final answer.'],
        [
          ['Always, because one prompt can only do one thing well', "Today's AI can often do several steps in one prompt."],
          ["Never, because today's AI does all the steps by itself", 'The AI can often do this. But separate prompts still help when you need to see and check each step.'],
        ],
        { review: 'Lesson 3: split a big job into several prompts', see: [3, 6] },
      ),
      q(
        'An AI wrote this line in a summary of supplier contracts. Which change is the best way to get fewer mistakes like this?',
        ['Ask for a quote for each point, and let the AI say "not found in the documents"', 'Now each point needs a quote that you can check. And the AI does not have to guess when it finds nothing.'],
        [
          ['Ask the AI to check its own work before it answers', 'This can help a little. But without a quote to check, a wrong guess can stay in the answer.'],
          ['Tell the AI to sound less sure in the whole summary', 'Softer words only hide the problem. The point is still made up.'],
        ],
        {
          review: 'Lesson 4: ask for quotes, and let the AI say "not enough evidence"',
          see: [4, 5],
          figure: fig(
            'window',
            'chat',
            'Contract summary',
            `All three suppliers offer a 90-day payment term. {1}
# Searching the contracts for "90 days": 1 of 3 found {2}`,
            ['The AI sounds sure, and it talks about all three contracts.', 'Only one contract says this.'],
          ),
        },
      ),
      q(
        'When should you stop improving a prompt?',
        ['When it passes your tests, including the unusual ones, and is good enough for the job', 'After that, each new change helps less. Keep the tests for the day when the AI or the data changes.'],
        [
          ['When it has worked well once on real data', 'One good answer does not tell you what happens with an empty page or a very long text.'],
          ['Never, because you can always make a prompt a little better', 'You often can. But when the prompt passes your tests, more work on it usually helps very little.'],
        ],
        { review: 'Lesson 4: when to stop', see: [4, 8] },
      ),
    ],
  ],

  /* ───────── Pre-check: two questions about each lesson ───────── */
  precheck: [
    q(
      'You want to build your first AI tool at work. Which job should you pick?',
      ['A small job you do every week, with a result you can check', 'It saves you time again and again. And you will see when the result is wrong.'],
      [
        ['The biggest job you have, because it saves the most time', 'In a big job, many things can go wrong, and the result is hard to check. Start small.'],
        ['A job where the AI makes the final decision, not a person', 'A person should make the decisions, and this is most important in your first tool.'],
      ],
      { see: [1] },
    ),
    q(
      'A language model can say something false and still sound sure. Why?',
      ['It writes what is likely to come next, and likely is not always true', 'It chooses likely words. It does not look up facts. That is why you must check.'],
      [
        ['It searches a list of facts, and some of them are old', 'A language model alone does not look in a list of facts. It writes from patterns that it has learned.'],
        ['It knows the answer is wrong, but it has been told to sound sure', 'It does not hide a correct answer. It sounds sure when it is right and when it is wrong.'],
      ],
      { see: [1] },
    ),
    q(
      'An AI tool gives you an answer that is too general. It could be for anyone. What is the most likely reason?',
      ['The prompt did not say who will read it and what it is for', 'If these facts are missing, the AI has to guess. So it writes an answer that is not really useful to anyone.'],
      [
        ['The prompt did not start with the right special words', 'There are no special words. The AI needs more facts about the job.'],
        ['The AI is not good enough to give an exact answer', 'The same AI usually gives a better answer when it knows the reader and the goal.'],
      ],
      { see: [2] },
    ),
    q(
      'You want a short answer. Which instruction will probably work best?',
      ['Keep it under 100 words, because it will be read on a phone', 'It gives a clear limit. The reason also helps the AI make other choices.'],
      [
        ['Keep it short and do not write too much', 'How short? The AI has to guess the limit and the reason.'],
        ['DO NOT write a long answer', 'Capital letters give the AI no new facts. It still does not know how long the answer should be.'],
      ],
      { see: [2] },
    ),
    q(
      'You paste a long report and ask one question about it. Where should you put the question?',
      ['After the report, at the end of the prompt', 'With a long text, answers are usually better when the request comes last.'],
      [
        ['Before the report, so the AI knows the question while it reads', 'This sounds sensible. But with a long text, the request works better at the end.'],
        ['Anywhere, because the place makes no difference', 'With a long text, the order can make the answer better or worse.'],
      ],
      { see: [3] },
    ),
    q(
      'You give the AI three finished examples. What will it copy from them?',
      ['Everything they share, even things you did not want', 'It also copies the topic and the length. So make the examples different, and keep only the layout the same.'],
      [
        ['Only the layout, because examples are there to show the layout', 'The AI cannot know that you only wanted it to copy the layout.'],
        ['Very little, because it follows the written rules first', 'Examples have a very strong effect on the answer.'],
      ],
      { see: [3] },
    ),
    q(
      'You want a summary of some documents. Which instruction will give you the fewest made-up facts?',
      ['Give a quote for each point, and say so if you cannot find one', 'You can check each quote. And the AI does not have to guess when it finds nothing.'],
      [
        ['Be correct at all times and do not make any mistakes', 'This says what you want, but not how to do it. The AI still has no way to check its answer.'],
        ['You are a very careful fact-checker with many years of experience', 'A role changes the style. It does not make the AI show where each fact comes from.'],
      ],
      { see: [4] },
    ),
    q(
      'You want to improve an important prompt. What should you have first?',
      ['A list of what a good answer must have, and a few real tests', 'Without them, you cannot tell if a change made the answers better or worse.'],
      [
        ['A longer version of the same prompt, with more detail', 'A longer prompt is not always better. You need a way to check if it is better.'],
        ['A list of special words that make prompts work', 'There are no special words. Your tests show you what works for your job.'],
      ],
      { see: [4] },
    ),
  ],

  cheatSheet: [
    'Start with a small job that you do often and can check, and where a mistake does little harm.',
    'Write for a very good new colleague who has no context. If they would need to ask questions, the AI will probably guess.',
    'A clear brief has five parts. They are the goal, the reader, the context that only you know, the limits and the format.',
    'Give the reason for a rule. It helps the AI with cases that the rule does not mention.',
    'Tell the AI what to do, not only what to avoid. "Write in short paragraphs" is better than "no bullet points".',
    'Put pasted data inside tags. Put long documents first and your request last.',
    'Show the format with a few finished examples, inside example tags. Use different topics, but keep the layout the same.',
    'To get fewer made-up facts, ask for a quote for each point, and let the AI say "not enough evidence".',
    'First, list what a good answer must have, and collect a few tests, some unusual. Then change one thing at a time and run every test again.',
  ],

  overview: {
    title: 'Why AI answers are often too general, and how to fix it',
    lines: [
      ['A', 'Most people start with a prompt of one line. Why is that not enough? AI is very clever now.'],
      ['B', 'It is clever, and that is why people expect too much. The AI knows a lot about the world, but it knows nothing about your situation. It does not know your customers, your deadline, or who will read the answer. So if you leave out a fact, the AI has to guess it.'],
      ['A', 'And that is why so many answers sound the same. They could be about any company.'],
      ['B', `Yes. Imagine that a friend looks after your cat for a week. You leave a note that says "feed the cat". Your friend will feed the cat, but how much, and when? A better note says "half a packet at seven o'clock, and no more, because she is on a diet". Now your friend can do it right.`],
      ['A', 'So the reason is important too, not just the rule.'],
      ['B', 'Yes, the reason helps a lot. If you write "keep it short", the AI has to guess how short. Now write "my director reads this on a phone, so keep it under a hundred and fifty words". The AI knows the limit. It can also see that a wide table is a bad idea, and you did not have to say that.'],
      ['A', "Okay, now let's talk about how to organise a prompt. People talk about tags a lot. What are they?"],
      ['B', 'A tag is just a name in angle brackets. You put one before the data and one after it. Say you paste two hundred complaints, and one of them says "please pass this to your manager". The AI should see that this is a complaint, not an order. The tags show where the complaints start and end. A clear heading can do that too.'],
      ['A', 'And what about examples?'],
      ['B', 'Examples have a very strong effect, and that can be good or bad. Once I gave the AI three examples, and all three were about late deliveries. After that, every summary had a delivery problem in it. Even in a week when nobody complained about deliveries.'],
      ['A', `Oh no.`],
      ['B', 'Yes. The AI copied the topic, not only the layout. So now I use different examples: different problems, busy weeks and quiet weeks. Only the layout stays the same.'],
      ['A', 'Now the problem that worries me most. Someone pastes two hundred complaints, and the summary reports a billing error that nobody mentioned. How do you stop that?'],
      ['B', 'You do two things. First, tell the AI that it may say "not enough evidence". This helps a lot, because the AI does not have to guess any more. Second, ask for an exact quote for each problem, copied word for word. If there is no quote, the AI must leave the problem out. Then you can search for every quote and check it.'],
      ['A', 'Is the answer always right after that?'],
      ['B', "No, and please don't believe anyone who says it is. You get fewer mistakes, and they are easier to find. But if something is important, you still check it."],
      ['A', 'Testing sounds like a job for software people. Is it?'],
      ['B', 'Not at all. You only need about five real examples. First, write a short list of what a good answer must have. Then take five real inputs, and make two of them unusual. Use a very quiet week, or an empty page. Run your prompt on all five.'],
      ['A', 'And then you change things until it works?'],
      ['B', 'Yes, but change only one thing at a time. If you change three things and the answers get worse, you do not know why. And run every test again after each change. A fix for one test can easily break another one.'],
      ['A', `So when do you stop?`],
      ['B', 'Stop when the prompt passes your tests and is good enough for the job. Save the tests with the prompt. Run them again when the AI changes, or when your data changes.'],
      ['A', 'So let me repeat the main ideas. Explain the job as you would to a new colleague, and give your reasons. Keep the data and the instructions apart. Show the format with different examples. Ask for proof. And test the prompt on a few unusual cases before you trust it.'],
      ['B', "That's it. And there are no special magic words in any of this. You just explain a job clearly, in writing."],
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
      'Someone at a broadband company asked an AI to "summarise these customer complaints". The AI reported a billing error that nobody had mentioned. Which line in the prompt would be most likely to stop this?',
      ['Give a quote from a complaint for each problem, and leave out any problem without a quote.', 'The AI must now show a quote for each problem, and it is allowed to leave a problem out. A made-up problem has no quote.'],
      [
        ['Please be correct, and do not make anything up at all.', 'This says what you want, but not how to do it. The AI cannot check itself, and it does not know what to do instead of guessing.'],
        ['You are an expert in customer complaints with twenty years of experience.', 'A role changes the style, but it does not ask for proof. The made-up line would only sound more like an expert.'],
        ['Give me as much detail as you can on every problem.', 'If you ask for more detail, the AI may make up more. The answer needed proof, not more words.'],
      ],
    ),
    same: 'A fact was missing, so the AI guessed, and it sounded sure. Nothing in the prompt said that it could leave something out. You can fix this in the same way in every field. Write a brief that a new colleague could work from. Ask for proof for each point. Then test the prompt on a few unusual cases before you trust it.',
    own: write(
      'Think of one thing that you ask an AI to do at work, or would like to ask. Write the prompt as a brief. Say who reads the result and what it is for. Say what the AI needs to know and how the answer should look. Also say what to do when a fact is missing. Leave out names and private details.',
      `Reader:
Goal:
Context:
Format and limits:
When a fact is missing:`,
      [
        ['Says who will read it', ['manager', 'director', 'team', 'customer', 'client', 'colleague', 'supplier', 'staff', 'board', 'new starter', 'everyone', 'people', 'lead', 'guest', 'visitor', 'for my', 'for our', 'volunteer', 'committee', 'student', 'parent']],
        ['Says what it is for', ['so they', 'so that', 'so we', 'so i', 'so he', 'so she', 'decide', 'decision', 'choose', 'in order to', 'because', 'to help', 'will use', 'they need to', 'approve', 'to plan', 'agree on']],
        ['Says how it should look, or sets a limit', ['words', 'sentence', 'bullet', 'table', 'heading', 'section', 'paragraph', 'numbered', 'column', 'one page', 'no more than', 'at most', 'under ', 'list of', 'a list']],
        ['Says what to do when a fact is missing', ['not stated', 'say so', 'do not guess', "don't guess", 'leave it out', 'leave it blank', 'not enough', 'tell me', 'only use', 'use only', 'quote', 'not sure', 'rather than guess', 'instead of guessing', 'ask me', 'write "', 'mark it']],
      ],
      `Reader: our two team leads, who were away last week.
Goal: they need to decide who covers the front desk in January.
Context: my notes from the planning meeting are pasted below, in notes tags. We are a team of nine and the desk is open six days a week.
Format and limits: three short bullet points, then a table with day and name. Under 150 words.
When a fact is missing: write "not stated" next to it. Do not guess a name.`,
      { explain: 'Each line gives the AI a fact that it would otherwise guess. The last line says what to do when a fact is missing, so the AI does not have to guess.' },
    ),
    ask: [
      answer('What is a prompt?', 'A prompt is what you type to the AI: your request and the facts it needs. It also includes any text you paste. The AI knows nothing else about your situation. If you leave out a fact, the AI has to guess it.', ['prompt', 'what is prompt', 'prompt engineering', 'prompting'], [2, 2]),
      answer('What should I build first?', 'Choose a small job that you do often. One thing goes in, and one result comes out that you can check. A mistake should do little harm, because a person reads the result before anyone uses it. Describe the tool on one page before you write the prompt.', ['build first', 'first tool', 'what to build', 'which tool to build', 'choose tool', 'pick tool', 'tool idea', 'good first tool'], [1, 3]),
      answer('How does a language model work?', 'It has learned patterns from a huge amount of text. It writes its answer in small pieces, and each piece is one that is likely to come next. So it is good at reading and writing. But likely does not mean true, so check its facts and its numbers.', ['language model', 'how ai works', 'llm', 'predicts', 'next word'], [1, 2]),
      answer('Why are the answers so generic?', '"Generic" means too general: the answer could be for anyone. Usually some context is missing. If the AI does not know who will read the answer or what it is for, it has to guess. So tell it the goal, the reader and what is important to you.', ['generic', 'bland', 'vague', 'boring', 'general answers', 'average', 'sounds like brochure', 'too general', 'not useful', 'bad answers', 'poor answers'], [2, 1]),
      answer('How do I write a good prompt?', 'Give the AI the five things that a new colleague would need. They are the goal, the reader, the context that only you know, the limits and the format. Then read your prompt once. Could a new colleague do the job with only this text? If not, add what is missing.', ['good prompt', 'better prompt', 'write prompt', 'what should i type', 'where start', 'get started', 'five parts', 'five questions', 'brief', 'audience', 'constraint', 'context', 'clear prompt', 'improve prompt', 'include in prompt'], [2, 3]),
      answer('How long should a prompt be?', 'As long as the job needs. A long prompt is not always better, because it can still leave out the reader or the goal. Ask yourself: could a good new colleague do the job with only this text, and without asking you questions?', ['how long', 'long should prompt', 'length prompt', 'prompt length', 'too long prompt', 'short prompt', 'longer prompt'], [2, 2]),
      answer('Why give the reason behind a rule?', 'The reason helps the AI with cases that the rule does not mention. For example: "Under 150 words, because the director reads this on a phone". This gives a limit. It also tells the AI that a wide table is a bad idea.', ['reason', 'reasons', 'give reason', 'explain why', 'reason behind rule', 'why rule'], [2, 5]),
      answer('Should I tell it what not to do?', 'It is better to say what the AI should do. "Write in short paragraphs" tells the AI exactly what you want. "No bullet points" only says one thing you do not want, so the AI has to guess the rest.', ['not to do', 'what to avoid', 'avoid', 'tell it not', 'negative', 'dont do'], [2, 6]),
      answer('Does "act as an expert" help?', 'A little. A role helps the AI choose fitting words. But it says nothing about your readers, your deadline or your data. You can use a short role, but put the important facts in the brief.', ['act as', 'act as expert', 'expert', 'role', 'persona', 'pretend', 'you are a', 'magic words', 'magic phrase', 'secret phrase', 'best phrases'], [3, 7]),
      answer('What are tags?', 'A tag is a name in angle brackets, such as <complaints>. You type it once before the text you paste and once after it. The tags show the AI where the data starts and ends. So the AI is less likely to read a sentence in the data as an instruction. A clear heading can do the same job.', ['tag', 'tags', 'angle brackets', 'xml', 'delimiter', 'delimiters', 'separate data', 'brackets', 'prompt injection', 'injection', 'hidden instructions'], [3, 1]),
      answer('Where do I put my question when I paste a long document?', 'Put it at the end. First paste the document, inside tags. Then add any context and examples, and then your request. Anthropic tested this with difficult jobs that used several documents. With the question at the end, the answers were up to 30 percent better.', ['long document', 'long documents', 'where question', 'put question', 'question first', 'order prompt', 'long report', 'question go', 'long text', 'pdf', 'order put', 'big document', 'document big', 'document huge', 'huge document'], [3, 2]),
      answer('What is few-shot prompting?', 'You show the AI a few finished examples of the answer you want. You do not only describe it. This is one of the best ways to get the right format, style and length. Put the examples in their own tags.', ['few shot', 'few shot prompting', 'examples', 'give example', 'show example', 'finished example'], [3, 3]),
      answer('How many examples should I give?', 'Three to five is a good start. For a simple format, one example can be enough. If you give too many, the AI may only copy them.', ['how many examples', 'many examples', 'number examples', 'enough examples', 'one example'], [3, 5]),
      answer('Why does it copy my example too closely?', 'The AI copies everything that your examples share, not only the layout. If they all have the same topic or the same length, it copies that too. So use different examples, and keep only the layout the same.', ['copy example', 'copies example', 'copying example', 'copied', 'copies too closely', 'same as example', 'copy examples'], [3, 5]),
      answer('What is a prompt chain?', 'You split a big job into several prompts, such as extract, then group, then write. You can check the result of each step before the next one starts. Use a chain when you want to check the steps. For a smaller job, one prompt is often enough.', ['chain', 'chaining', 'prompt chain', 'prompt chaining', 'split job', 'split up', 'several prompts', 'multiple prompts', 'big job', 'stages'], [3, 6]),
      answer('What is a system prompt?', 'A system prompt is a set of instructions that apply to the whole conversation. Many tools let you write one. You can put a short role there. But you still need a brief for each job.', ['system prompt', 'standing instructions', 'custom instructions'], [3, 7]),
      answer('How do I stop it making things up?', 'Do two things. Ask for an exact quote for each point, copied word for word. And tell the AI that it may say "not enough evidence". You will get fewer made-up facts, and they are easier to find. But you will not get zero, so still check anything important.', ['making things up', 'make things up', 'makes things up', 'making stuff', 'make stuff', 'makes stuff', 'made up facts', 'made up numbers', 'made something', 'invent', 'invents', 'quote', 'quotes', 'why quotes', 'invented', 'hallucinate', 'hallucination', 'hallucinations', 'false information', 'lying', 'lies', 'fake facts', 'wrong facts', 'stop guessing'], [4, 5]),
      answer('Can I trust the answer now?', 'Trust only what you have checked. Quotes and tests give you fewer mistakes, and the mistakes are easier to find. But the AI can still be wrong. If something is important, search for the quote in the original text and check the numbers yourself.', ['trust', 'trust answer', 'reliable', 'accurate', 'is it correct', 'answer correct', 'sure it is right', 'wrong', 'gets wrong', 'still wrong', 'check answer', 'double check', 'confident'], [4, 5]),
      answer('What are success criteria?', 'Success criteria are a short list of what a good answer must have. You can check each line: pass or fail. You cannot check "a good summary". You can check "three problems, every count correct, under 150 words".', ['success criteria', 'criteria', 'what good looks like', 'good answer', 'measure', 'know if better'], [4, 1]),
      answer('What is a test set?', 'A test set is a few real inputs that you keep and run again after every change. An input is the data you give the AI. Five to ten are enough to start. Some must be unusual, such as a quiet week, sarcasm or an empty page.', ['test set', 'tests', 'test prompt', 'testing', 'edge case', 'edge cases', 'awkward', 'how many tests', 'test inputs'], [4, 2]),
      answer('Why change only one thing at a time?', 'Then you know what helped. If you change three things and the results get worse, you cannot tell which change did it. After each change, run every test again, because a fix often breaks a test that passed before.', ['one thing', 'one change', 'change one thing', 'several changes', 'at once', 'rerun', 'run again'], [4, 3]),
      answer('When is a prompt good enough?', 'When it passes your tests, including the unusual ones, and is good enough for the job. After that, each new change helps less. Keep the tests, and run them again when the AI or the data changes.', ['good enough', 'when stop', 'stop improving', 'finished', 'perfect', 'keep improving', 'when done'], [4, 8]),
      answer('It ignores the format I asked for. What do I do?', 'Show the AI what you want. If you only describe the format, the AI may change it. So add one finished example with the exact layout. Also tell the AI what to do, not only what to avoid.', ['format', 'ignores format', 'wrong format', 'layout', 'ignores instructions', 'ignoring instructions', 'not following', 'does not listen', 'keeps changing'], [4, 6]),
      answer('How do I get shorter answers?', 'Give a limit and a reason, such as "under 150 words, because it will be read on a phone". If you only write "keep it short", the AI has to guess how short.', ['shorter', 'shorter answers', 'answers too long', 'answer too long', 'word limit', 'too much text', 'rambles'], [4, 6]),
      answer('Does it help to shout at it?', 'Not much. Capital letters give the AI no new facts. "NEVER INVENT ANYTHING" does not help it check its answer, and does not say what to do instead. Say what to do, give the reason, and show an example.', ['capital letters', 'all capitals', 'write capitals', 'type capitals', 'capitals help', 'capitals work', 'shouting', 'shout', 'caps', 'caps lock', 'say please', 'threaten'], [4, 4]),
      answer('Is it safe to paste my work into it?', 'It depends on the tool and on your organisation. Ask which AI tools are approved before you paste anything private. With every tool, paste only what the job needs, and take out names you do not need.', ['safe paste', 'paste work', 'private', 'privacy', 'confidential', 'work data', 'personal data', 'sensitive', 'company data', 'data safe', 'is it safe', 'gdpr', 'security'], [3, 1]),
      answer('Does this work in every AI tool?', 'Yes, the main ideas do: a clear brief, tags around your data, examples, proof and tests. But one AI may follow a prompt better than another. So run your tests again when you change to a new tool, or when the AI model changes.', ['every ai tool', 'chatgpt', 'claude', 'gemini', 'copilot', 'other tools', 'different model', 'which model', 'which tool', 'new model', 'best ai', 'ai best', 'ai better'], [4, 8]),
      answer('Do I need to know how to code?', 'No. You write a prompt in normal words. Tags look a little technical, but they are only names that show where your pasted text starts and ends.', ['code', 'coding', 'programming', 'technical', 'developer', 'not technical', 'engineer'], [3, 1]),
    ],
  },
})
