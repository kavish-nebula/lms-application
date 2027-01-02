import { edition, step, q, write, fig, answer } from '../../helpers.mjs'
import { hookFor } from '../hooks.mjs'
import { missionFor, workedFor } from '../scenes/prompt-engineering.mjs'

/* ───────── Prompt engineering, set in healthcare ─────────
   Laid over ../prompt-engineering.mjs. Same steps, same kinds of task, right answer in the same place.
   The setting is staff feedback in a hospital outpatient department: rotas, rooms and supplies. No
   patient details appear anywhere, names are taken out before anything is pasted, the AI chat is one
   the hospital has approved, and nothing here asks a model for a clinical answer. */

export default edition({
  sector: 'health',
  summary:
    'Learn to write clear requests, called prompts, so that AI gives you answers you can trust and check. You will practise with everyday hospital office jobs, such as staff comments, meeting notes and messages. You will explain the job to the AI as you would to a new colleague. You will organise the prompt with tags and examples. Then you will test it on real data before you use it.',

  hook: hookFor('prompt-engineering', 'health'),

  lessons: [
    {
      transcript: `By the end of this course, you will have built a small AI tool for your own work. This module gives you its most important part: the prompt. A prompt is what you type to the AI: your request and the facts it needs. Our example is a week of staff comments. The AI turns them into a short summary for the head of nursing, with the most common problem first.

First, what is a language model? It is the program that reads your words and writes the answer. In this course we often just call it "the AI". It has learned patterns from a huge amount of text. It writes its answer in small pieces, and each piece is one that is likely to come next. So it is good at reading, sorting and writing. But likely does not mean true. It can say something false and still sound sure. It can also count a long list wrongly.

A good first tool passes four checks. You do the job often. The job is small: one thing goes in, and one result comes out. You can check the result. And a mistake does little harm, because a person reads the result before anyone uses it.

Next, decide who does what. Counting must be exact, so software should do it. The AI reads and explains. A person checks and decides. While you practise in a chat, the AI also does the counting, so check its numbers by hand.

Then decide what the AI may see. Use an AI tool that your workplace has approved for this kind of data. Leave out every private detail that the job does not need. For this job, the AI needs the words, the date and the area. It never needs patient details. A job title can point to one person. So take these out first.

Last, describe the tool on one page. Write what it is, who uses it and which problem it solves. Write what goes in and what comes out. Say which decision it helps with, how you will check it, and what it must never do. In the next lesson, this page becomes your prompt. Later, you give it to an agent, and the agent builds the tool. An agent is an AI that can take steps by itself.`,
      steps: [
        step(
          'This module is the first step to a small AI tool of your own. You start with one job and one good prompt.',
          'Here is where the course is going. By the end, you will have built a small tool for your work, where AI reads and writes. This module gives you the prompt: what you type to the AI, with the facts it needs. Next, you tell an AI agent what to do, it builds the tool, and you check it. Last, you connect it to real data, safely. Our example is a week of staff comments, and the AI writes a short summary for the head of nursing.',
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
          { figure: fig("window", "editor", "Ideas for a first tool", `1. List the week's top staff problems for the head of nursing

2. Answer patients' medical questions, and nobody checks

3. Predict which staff will leave next year {1}`, ["All three sound useful. Use the four checks."]),
            predict: q(
              'Which idea should come first?',
              ["List the week's top staff problems for the head of nursing", 'It passes all four checks. You do it every Monday, and it is small. You can compare the result with the comments. And a person reads it before anything happens.'],
              [
                ["Answer patients' medical questions, and nobody checks", 'A wrong answer could hurt a patient before anyone has read it. That is too much harm for a first tool.'],
                ["Predict which staff will leave next year", 'You would wait a year to find out if it was right. And it would be a guess about your colleagues.'],
              ],
            ) },
        ),
        step(
          'Now decide who does what. Software counts, the AI reads and writes, and a person checks and decides.',
          'The summary for the head of nursing is the one to build. Now decide who does what. Counting must be exact, so software should do it. The AI does what normal software cannot do: it reads what people wrote, and explains it in simple words. Then a person checks the result and decides. While you practise in a chat, the AI also does the counting, so check its numbers by hand. When you build the tool, software will do the counting.',
          { figure: fig("flow", "line", "Who does what", `Software | counts every comment | gear | slate {1}
The AI | reads and explains | brain | teal {2}
A person | checks and decides | person | plum {3}`, ['Software gives the same count every time.', 'The AI is useful here, but it can be wrong.', 'The tool never makes the decision. A person does.']) },
        ),
        step(
          'Decide what the AI may see. Use an AI tool that your workplace has approved. Leave out every private detail that the job does not need.',
          'Before you paste anything, ask two questions. Has your workplace approved this AI tool for this kind of data? And does the job need every detail? For this job, the AI needs the words, the date and the area. It never needs patient details, and a job title can point to one person, so take these out first. If you never paste a private detail, the AI tool cannot leak it.',
          { figure: fig("window", "editor", 'What to paste, and what to leave out', `# Paste this: the job needs it
= the text of each comment
= its date and area {1}

# Leave this out: the job does not need it
! patient details of any kind
! names or job titles of staff {2}`, ['This is enough to do the job.', "Take these out before you paste."]) },
        ),
        step(
          'Describe the tool on one page before you write the prompt. If you cannot fill in a line, think about the idea a little more.',
          'One page is enough. Start with the tool, who uses it, and the problem it solves. Then write what goes in and what comes out. Write which decision it helps with, and how you will check the result. And write what it must never do. Keep this page. In the next lesson you turn it into a prompt, and later you give it to your agent.',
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
      transcript: `A language model knows a lot about the world, but it knows nothing about your situation. It does not know your department, your deadline or who will read its answer. If your prompt leaves out a fact, the AI has to guess. It usually chooses the most common guess. So an unclear prompt gets an answer that is too general.

Here is a useful test from Anthropic, the company that makes Claude. Imagine a very good colleague on their first day. If they would need to ask you questions before they start, your prompt is missing something. The AI may not ask those questions. Often it just guesses.

A clear description of a job is called a brief. A good brief has five parts. The goal is what the work is for. What will someone decide or do with the result? The reader is the person who will use the answer. The context is the background facts that only you know. Examples are the department, the week and what is important. The limits are rules, such as the length, or leaving out anything that shows who wrote a comment. The format is how the answer should look.

Two habits make your instructions work better. First, give the reason for a rule. For example: "Keep it under 150 words because the head of nursing reads it on a phone". Now the AI knows the limit. The reason also helps it make other choices, such as not using a wide table. Second, tell the AI what to do, not only what to avoid. "Write in short paragraphs" is easier to follow than "no bullet points". It says what you want. "No bullet points" only says one thing you do not want.`,
      steps: [
        step(
          'You typed four words and got five points that are too general. Many facts were missing, so the AI had to guess them.',
          'Look at what you gave the AI: four words, and a lot of pasted text. The AI did not know who would read the summary, what decision it was for, or what was important. So it wrote a safe summary that could be about almost any hospital. A very general answer usually means that facts are missing, not that the AI is bad. These background facts are called the context.',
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
              ['The whole request is four words. It does not say who will read the answer, what it is for, or how it should look.', 'This is true of almost any hospital, so it does not help the head of nursing decide.', 'No comment says this. The prompt never told the AI that it could say "not sure".'],
            ),
          },
        ),
        step(
          'Think of the AI as a very good new colleague on their first day. They are quick and clever, but they know nothing about your department.',
          'Here is a useful test from Anthropic, the company that makes Claude. Imagine that you give your prompt to a very good colleague who started this morning. Would they know who the summary is for? Would they know what to count? Would they know what to do if only a few people wrote a comment? If they would need to ask you, then the AI is missing the same facts. But the AI rarely asks. More often it guesses, and it does not tell you.',
          {
            figure: fig(
              'iso',
              'blocks',
              'The new colleague test',
              `Deadline | Thursday meeting | calendar | slate @0,0
You | know the goal | person | sand @0,1
Head of nursing | chooses one fix | team | slate @0,2
Prompt | what you wrote | doc | teal @1,1 {1}
New colleague | clever, but new here | agent | plum @2,1 {2}
Result | missing facts are guessed | warning | rust @3,1 {3}
Deadline -> You
Head of nursing -> You
You -> Prompt : only what you write
Prompt -> New colleague : all they know
New colleague -> Result`,
              ['The AI sees only what you write. You know about the deadline and the head of nursing, but the AI does not.', 'They are clever and fast, but they know nothing about your rooms, your rotas or the meeting.', 'The AI guesses every missing fact, and it does not tell you which facts are guesses.'],
            ),
          },
        ),
        step(
          'A brief is a clear description of a job. A good brief has five parts: the goal, the reader, the context, the limits and the format.',
          'You would tell these five things to a colleague who came to help you for one shift. The goal says what the work is for. The reader is the person who will use the answer, so the AI can choose the right words. The context is what only you know: the department, the week and the decision. The limits are rules, such as the length, or leaving out names. And the format says how the answer should look, so you do not have to change it later.',
          {
            figure: fig(
              'flow',
              'line',
              'Five parts of a clear brief',
              `Goal | what it is for | bolt | teal {1}
Reader | who reads it | person | plum
Context | what only you know | book | sand {2}
Limits | length, no names | lock | slate
Format | how it should look | list | green {3}`,
              ['Start with the goal: what will someone decide or do with the result?', 'These are facts in your head, such as the department, the week and what is important.', 'Say exactly how the answer should look: the order, the counts and the length.'],
            ),
          },
        ),
        step(
          'Now add one sentence about the goal. The summary goes to our head of nursing, who will pay to fix one problem next quarter.',
          'You can try this yourself. Keep the same prompt, and add just one sentence that says who reads the summary and what they will decide. Before you see the new answer, make a guess. What do you think will change?',
          {
            figure: fig(
              'window',
              'editor',
              'Your prompt',
              `summarise these staff comments
+ This goes to our head of nursing, who will choose {1}
+ one problem to pay to fix next quarter.`,
              ['One new sentence. It says who reads the summary and what they will decide.'],
            ),
            predict: q(
              'You add only that sentence. What do you think happens to the summary?',
              ['It puts the problems in order of importance and drops the general points', 'Now the AI knows what "important" means for this reader. So it can choose what comes first.'],
              [
                ['Almost nothing, because AI follows the instruction and ignores the background', 'The AI uses the background to decide what is important. If you explain the goal, the answer fits it better.'],
                ['It mostly gets longer and more formal, because a senior person will read it', 'The style may change a little. The bigger change is which problems it chooses, and in what order.'],
              ],
            ),
          },
        ),
        step(
          'The goal changes what the AI chooses. Rules work the same way. Give the reason too, and the AI can handle cases that the rule does not mention.',
          'Now the AI knows the goal, so it puts the most important problem first. You can do the same with rules. "Leave out names" is clear, but also give the reason: nobody should see who wrote a comment. Now the AI can also avoid a quote from the only person who works on the Sunday desk.',
          {
            figure: fig(
              'compare',
              'cards',
              'A rule with and without its reason',
              `bad: A rule with no reason {1}
Leave out names.
! Says nothing about job titles or shifts
! Why? The AI has to guess
---
good: A rule with a reason {2}
Staff wrote these in confidence, so leave out
anything that shows who wrote a comment.
= Covers names, roles and shifts
= The reason helps the AI choose quotes`,
              ['The AI follows the exact words. But a job title can also point to one person.', 'One reason also answers questions that you did not think of.'],
            ),
          },
        ),
        step(
          'Tell the AI what to do, not only what to avoid. Describe exactly how the answer should look. Here is the prompt so far. "Ranked" means in order, with the most common problem first.',
          `Look at what is new. It says where the comments come from, and the dates. It says what the head of nursing will decide. It says who reads it, and why the length matters. It says how the answer should look: three problems, in order, with counts. "Don't be vague" only tells the AI what to avoid. "Give the count for each" tells the AI exactly what to do. This prompt is much better, but the AI can still make up a problem. We will fix that in lesson four.`,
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
        ['Who will read it, what they will do with it, and how it should look', 'These are the reader, the goal and the format. If they are missing, the AI has to guess them.'],
        [
          ['"You are an experienced ward manager" at the top', 'A role can help a little. But it says nothing about this rota, these readers or the start date.'],
          ['"Be detailed and thorough" at the end of the prompt', 'The AI still does not know who the reader is. So the note usually gets longer, but not more useful.'],
        ],
      ),
      again: q(
        'You ask an AI for "a short invitation to the staff training morning". The style is right, but the AI makes up a room. What happened?',
        ['You did not give the room, and the AI guessed one instead of asking', 'A new colleague would ask you for the room. The AI is missing the same fact, but it often guesses and does not tell you.'],
        [
          ['It read the room wrongly, because your request was so short', 'The request had no room in it, so the AI could not read it wrongly.'],
          ['It needed a role first, such as "You are a training coordinator"', 'A role changes the style. The AI would still not know which room is booked.'],
        ],
      ),
    },

    {
      transcript: `Your brief is clear now. The next step is to organise the prompt, so that the AI reads it correctly.

First, keep your instructions and the data apart. The data is the text you paste for the AI to work on, such as the comments. Put a tag before it and a tag after it. A tag is a name in angle brackets, such as <comments>. The tags show the AI where the data starts and ends. A sentence in the data may sound like an order. With tags, the AI is more likely to treat it as data. A clear heading above the data can do the same job.

The order matters when you paste a lot of text. Put long documents at the top. Then give the context and the examples. Put your request at the end. Anthropic tested this with difficult jobs that used several documents. With the question at the end, the answers were up to 30 percent better.

You can also show the AI a few finished examples of the answer you want. This is called few-shot prompting. It is one of the best ways to get the right format, style and length. Put the examples in their own tags. Choose examples that are close to the real job. Give them different topics and sizes, but the same layout, because the AI copies everything that the examples share. If every example is about rotas, the AI may write about rotas everywhere. Three to five examples is a good start. With too many, the AI may only copy them.

You can split a big job into several prompts, one for each step: extract, then group, then write. This is called a prompt chain. You can check the result of each step. Many tools also have a system prompt: instructions that apply to the whole conversation. You can put a short role there, such as "you sort staff comments". A role helps with the style, but it never replaces the brief.

To use a prompt in a tool, turn it into a template. A template is a prompt you use again and again, with an empty place for the new data. Name the fields you want back, always in the same order. A field is one piece of the answer, such as the count. Also say what the AI should return when there is nothing to report.`,
      steps: [
        step(
          'Keep your instructions and the data apart. Put a tag before the text you paste and a tag after it. Then the AI knows where the data starts and ends.',
          'You paste two hundred comments after your instructions, and now the AI may not see where your words end. One comment even says "please pass this to your manager", and that sounds like an order. Tags solve this problem. A tag is a name in angle brackets, once before the data and once after it. Choose a name, such as comments, and use it when you talk about the data. A clear heading works too. The important thing is to show clearly where the data starts and ends.',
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
              ['The two tags show exactly where the data starts and where it ends.', 'Data can contain sentences that sound like orders. The tags show that this is a comment, not an order for the AI.', 'Use the name of the tag. Then "the comments" can only mean this text.'],
            ),
          },
        ),
        step(
          'When you paste a lot of text, put the documents at the top and your question at the end.',
          "This surprises many people. When you paste a lot of text, put the documents first, then the context and examples, and your request last. In Anthropic's tests with several long documents, a question at the end made the answers up to thirty percent better. So paste the week of comments or the long hospital policy first, and ask your question at the end.",
          {
            figure: fig(
              'iso',
              'stack',
              'A long prompt, top first',
              `Documents | 214 comments, in tags | doc | slate {1}
Context | department, week, decision | book | sand
Examples | in their own tags | list | plum {2}
Instructions | rules and format | gear | teal
Request | what you want, last | chat | green {3}`,
              ['Long documents go first, inside tags.', 'The examples have their own tags, so the AI does not mix them with the real comments.', 'End with your request, so it is the last thing the AI reads.'],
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
1. Late rota changes: 38 comments {2}
   Staff find out too late to plan their week.
   "My Friday shift moved and no one said." {3}
</example>`,
              ['The example tags keep this apart from the real comments. This example is from an older week.', 'This is the exact layout you want: number, problem, count.', 'A short real quote. It does not show who wrote it.'],
            ),
          },
        ),
        step(
          'Your three examples are all about the rota, and each one is exactly two lines long.',
          'The AI copies examples closely, sometimes more closely than you want. So look at these three examples, and think about what they teach the AI, on purpose and by accident. Then make your guess.',
          {
            figure: fig(
              'flow',
              'line',
              'What the examples have in common',
              `Example 1 | rota, two lines | doc | plum {1}
Example 2 | rota, two lines | doc | plum
Example 3 | rota, two lines | doc | plum
The AI | learns the pattern | brain | teal {2}`,
              ['All three have the same topic and the same length.', 'The AI learns everything that the examples share, even the things you did not want.'],
            ),
            predict: q(
              "What do you think the AI does with this week's comments?",
              ['It writes too much about the rota, and makes every answer two lines long', 'The AI copies everything the examples share. Here they share the layout, but also the topic and the length.'],
              [
                ['It learns only the layout and ignores the topic of the examples', 'That is what you want. But the three examples share the topic too, so the AI cannot know that only the layout matters.'],
                ['It ignores the examples, because written instructions are always stronger', 'Examples have a very strong effect on the answer. The AI rarely ignores them.'],
              ],
            ),
          },
        ),
        step(
          'So use different examples, but keep the layout the same. Choose examples that are close to your real job. Three to five is a good start.',
          'The answer is to use examples that are different from each other. Show rotas, rooms and supplies, a busy week and a quiet week, but keep the layout the same. If you show only rotas, the AI may not report the gloves that nobody can find. Anthropic suggests three to five examples. Google adds a warning: with too many examples, the AI may only copy them. Start with a few, and check that the answer does not copy things you did not want.',
          {
            figure: fig(
              'compare',
              'cards',
              'Examples that are the same, and examples that are different',
              `bad: Three that are the same {1}
All about the rota
All exactly two lines
! The AI copies the topic and length
---
good: Different, same layout {2}
Rota, rooms, supplies
A busy week and a quiet week
= Only the layout is the same
= Unusual cases are included`,
              ['The AI treats everything the examples share as a rule.', 'Change the content, but keep the layout.'],
            ),
          },
        ),
        step(
          'Split a big job into several prompts: extract, then group, then write. This is called a prompt chain. You can check the result of each step.',
          'If you ask for everything in one prompt, you cannot see how the AI got its answer. So first, ask it to extract, or take out, the main problem in each comment, with a quote. Then it groups the same problems and counts them. Then it writes the summary from those counts. Each step has its own prompt, so you find a wrong count, or a quote that shows who wrote it. One prompt can often do this, so use a chain when you want to check the steps.',
          {
            figure: fig(
              'flow',
              'line',
              'A prompt chain for the weekly summary',
              `Extract | one problem per comment | search | slate {1}
Group | same problems, with counts | list | sand
Check | counts against the comments | test | plum {2}
Write | 150 words, in order | doc | green {3}`,
              ['Each comment becomes one line with a quote. You can check a few of them quickly.', 'In this step, you compare the counts with the lines from step one.', 'The last prompt only writes. The facts are already checked.'],
            ),
          },
        ),
        step(
          'A role tells the AI who to be, in one line. It can help, but it never replaces the brief.',
          'Many tools have a system prompt: instructions that apply to the whole conversation. A short role there, such as "you sort staff comments for a hospital outpatient department", helps with the style. But a role is not a brief. "You are a senior nurse manager" says nothing about your rooms, your deadline or your reader. Use the role for the style, and put the important facts in the brief.',
          {
            figure: fig(
              'compare',
              'cards',
              'Only a role, or a role and a brief',
              `bad: Only a role {1}
You are a senior nurse manager.
Summarise these comments.
! Sounds good, but gives no new facts
---
good: A role and a brief {2}
You sort staff comments for a hospital
outpatient department.
Then: data in tags, goal, reader, format.
= The role helps the style
= The brief gives the facts`,
              ["These words sound important, but they tell the AI nothing about the job. And they do not give it a nurse manager's judgement.", 'The role says what kind of work this is. The brief gives the facts.'],
            ),
          },
        ),
        step(
          'To use a prompt in a tool, turn it into a template. A template has an empty place for the new data, and it always asks for the same fields.',
          'Until now, you have used a chat. A tool needs two more things. First, it needs an empty place for the new data, so the rest of the prompt can stay the same. Here, double brackets show the empty place. Second, it needs an answer that software can read. So name the fields, such as problem, count and quote, and always ask for them in the same order. Also say what to return when there is nothing to report, so an empty week does not break the tool.',
          { figure: fig("window", "editor", "Your prompt, as a template", `<comments>
{{THIS_WEEK}} {1}
</comments>

Return one line for each problem, with these fields: {2}
problem | count | quote

If there is nothing to report, return only: none {3}`, ['The tool puts the new data here. The rest of the prompt stays the same.', 'A field is one piece of the answer. Keep the fields in the same order, so software can read them.', 'You also decide what the tool gets when there is no data.']) },
        ),
      ],
      check: q(
        'You paste a 60-page cleaning contract and want answers to three questions about it. In what order should you write the prompt?',
        ['The contract first, inside tags, then your three questions at the end', 'With a long text, answers are usually better when the request comes last. The tags show where the contract ends.'],
        [
          ['Your questions first, so the AI knows what to look for', 'This sounds sensible. But with a long text, the request works better at the end.'],
          ['The contract in small parts, each sent with all three questions', 'One part of a contract often depends on another part. If your tool can read the whole contract, keep it together.'],
        ],
      ),
      again: q(
        'Your prompt starts with one question. After it come 30 pages of notes from department meetings. Some answers are good and some are bad. What should you change first?',
        ['Put the notes first, inside tags, and the question after them', 'Now the AI can see where the notes end. And your question is the last thing it reads before it writes.'],
        [
          ['Write the question in capital letters so that the AI notices it', 'The question is still thirty pages away from the end. And nothing shows where the notes stop.'],
          ['Ask the same question several times until the answer is better', 'The order is the same each time, so the problem is the same each time.'],
        ],
      ),
    },

    {
      transcript: `A prompt is not ready when it works once. It is ready when it works on the real data you will give it.

First, write down what a good answer looks like. Write it so that you can check each line. For example: three problems, in order, every count correct, one real quote for each problem, under 150 words. And no quote shows who wrote it. This list is called your success criteria. You cannot test a goal like "a good summary", because it is not clear enough.

Then collect a small test set. A test set is a few real inputs that you keep and use again. An input is the data you give the AI, such as one week of comments. Five to ten inputs are enough to start, but some must be unusual. Use a quiet week, an empty page or one very long comment. Also use a comment with sarcasm, where a person writes the opposite of what they mean, such as "Lovely. Another Sunday." Take out the names before you save the tests.

Now run every test and compare each answer with your list. Ask why the bad answers are bad. Then change one thing in the prompt, and run every test again. Do not run only the test you wanted to fix, because one fix can break another test.

Most problems have a usual first fix. If the answer is too general, add more context. If the format is wrong, show an example and say what to do. If the answer is too long, give a limit and a reason.

If the AI makes up facts, do two things. Tell it that it may say "not enough evidence". And ask for an exact quote for each problem, copied word for word. Evidence means proof: something that shows a statement is true. A quote is good proof. If there is no quote, the AI must leave the problem out. You will get fewer made-up facts, but not zero. So check anything important. In a hospital, look carefully for two mistakes. One is a problem that nobody reported. The other is a job reported as done, but nobody did it.

For a difficult question, ask for the proof first and the answer last. Then you can follow each step and check it.

Stop when the prompt passes your tests and is good enough for the job. Keep the tests. You will need them when the AI or the comment form changes.`,
      steps: [
        step(
          'Before you change the prompt, write down what a good answer looks like. Write it so that you can check each line.',
          'You cannot test "a good summary", because it is not clear enough. You can test this: three problems, in order, correct counts, one real quote each, and nobody can be recognised. This list is called your success criteria, and Anthropic says to write it first, before you change the prompt. Without the list, you judge by your feeling, and your feeling can change between a long shift and Monday morning.',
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
Every count matches the comments
One real quote each, nobody recognised
Under 150 words
= Each line is a pass or a fail`,
              ['Two people could read the same answer and disagree about it.', 'You can check each line quickly: yes or no.'],
            ),
          },
        ),
        step(
          'Collect a small test set: a few normal inputs and some unusual ones. An input is the data you give the AI. Examples of unusual ones are a quiet week, a sarcastic comment or an empty page.',
          'You do not need hundreds of tests to start. Five to ten real inputs are enough, if some of them are unusual, such as a very quiet week. Also try an empty page and one very long comment. Add sarcasm too, because tired staff sometimes write the opposite of what they mean. Save all of them without names, because you will run them again after every change.',
          {
            figure: fig(
              'iso',
              'blocks',
              'Your first test set',
              `Busy week | 214 comments | doc | slate @0,0
Quiet week | only 12 comments | doc | sand @1,0 {1}
Sarcasm | "Lovely. Another Sunday." | chat | plum @2,0 {2}
Empty page | nothing there | warning | rust @3,0 {3}
Test set | saved, names removed | test | teal @1,2
Busy week -> Test set
Quiet week -> Test set
Sarcasm -> Test set
Empty page -> Test set`,
              ['What does the AI do if there are not three real problems?', 'The person writes "Lovely" but means the opposite. This is called sarcasm.', 'What should the AI answer when there are no comments at all?'],
            ),
          },
        ),
        null,
        step(
          'You run your tests and see the old problem again. The AI reports missed equipment checks, but no comment mentions them.',
          'Here is a test that failed. The AI made up a problem that is not in the comments, and it sounds sure about it. In a hospital, this line could make people suspect colleagues who did nothing wrong. You can make one change before you run the test again. Which change do you think will work best?',
          {
            figure: fig(
              'window',
              'chat',
              'Test: busy week',
              `1. Late rota changes: 61
2. Rooms booked twice: 44
3. Missed equipment checks: several staff {1}
# Searching the 214 comments for "equipment": 0 results {2}`,
              ['This line sounds sure, but it has no count and no quote.', 'Not one comment mentions equipment.'],
            ),
            predict: q(
              'Which one change is most likely to stop the made-up problem?',
              ['Ask for a quote for each problem, and let the AI say "not enough evidence"', 'The AI must now show a quote for each problem. And it does not have to guess, because "not enough evidence" is an accepted answer.'],
              [
                ['Add "THESE ARE REAL STAFF, NEVER INVENT ANYTHING" at the very top', 'Capital letters do not help the AI check its answer. They also do not tell it what to do instead of guessing.'],
                ['Run the same prompt again until the made-up line is gone', 'The line may disappear once. But the next time, the AI can make up something new.'],
                ['Ask for a longer summary with more detail', 'A longer answer gives the AI more space to make things up.'],
              ],
            ),
          },
        ),
        step(
          'Ask for an exact quote for each problem, and let the AI say "not enough evidence". Then a made-up problem is easy to find. "Evidence" means proof.',
          'Two instructions solve this problem. First, tell the AI that it may say "not enough evidence". Anthropic says that this alone can greatly reduce false information. Second, ask for an exact quote for each problem, and say that a problem without one must be left out. Now the equipment line needs a quote that you can check, or the AI must leave it out. You will get fewer made-up facts, but not zero, so still search for each quote before you send the summary.',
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
              ['Every problem now has a quote. You can search for that quote in the comments.', 'The AI does not guess now. It says what it left out, and why.'],
            ),
          },
        ),
        null,
        step(
          'For a difficult question, ask for the proof first and the answer last. Then you can see how the AI got its answer.',
          'Some questions need several steps of thinking, such as which problem makes shifts hardest. If the AI gives its answer first, it may then write reasons that only support that answer. So change the order. Ask it to list the proof, then compare it, and only then give the answer. Now you can see each step, and a weak step is easy to find. But the AI wrote these steps too, so check the proof against the data.',
          { figure: fig("compare", "cards", 'Answer first, or proof first', `bad: Answer first {1}
Which problem is worst for staff?
Explain why.
! Reasons may only support the answer
---
good: Proof first {2}
List the quotes for each problem.
Compare how badly shifts are hit.
Then name the worst one.
= You can check each step`, ['The AI gives its answer before it looks at any proof.', 'The answer now comes from the proof.']) },
        ),
        step(
          'Stop when the prompt passes your tests and is good enough for the job. Keep the tests. You will need them when the AI or the data changes.',
          'After some time, each new change to a prompt helps less and less. When the prompt passes the normal tests and the unusual ones, stop changing it and start using it. Keep the tests with the prompt, because a new AI version, or a new end-of-shift form, can change the answers. And if the AI is too slow or costs too much, a different AI model may help more.',
          {
            code: `Weekly staff comments: test results
  Busy week      PASS  3 problems, counts match, quotes found
  Quiet week     PASS  lists 2 problems, says the week was quiet
  Sarcasm        PASS  "Lovely. Another Sunday." read as a complaint
  Empty page     PASS  "No comments were provided."
  Long comment   PASS  quote kept to one sentence`,
          },
        ),
      ],
      check: q(
        'You changed the format instruction, and the quiet-week test now passes. What should you do next?',
        ['Run all the tests again, to check that nothing else broke', 'A fix often breaks a test that passed before. So run every test after every change.'],
        [
          ["Send this week's summary, because the failed test now passes", 'You checked only one test. Another test may fail now, and you would not know.'],
          ['Make two more changes now, while the prompt is getting better', 'If you make several changes together, you cannot tell which one helped and which one did harm.'],
        ],
      ),
      again: q(
        'You add an example, lower the word limit and add a rule about names. Then you run your tests, and the results are worse. What should you do?',
        ['Undo the changes, make only one of them, and run every test again', 'If you make one change at a time and the results get worse, you know the cause.'],
        [
          ['Keep all three changes and add a fourth one to fix the problem', 'You still do not know which change did the harm. And now you have four changes to check.'],
          ['Test only the week that got worse, until it passes again', 'You might fix that one and break another, and you would not see it. Run every test after every change.'],
        ],
      ),
    },
  ],

  /* ───────── Worked example ───────── */
  worked: workedFor('health'),

  /* ───────── Guided practice: first in a real AI tool, then a prompt written from scratch ───────── */
  practice: [
    missionFor('health'),
    write(
      'A colleague uses this prompt after every department meeting. The summaries are too general. Sometimes they say that a job is done, but nobody said so. Rewrite the prompt, so that an AI with no context can write a summary you could send to others. Write {{NOTES}} in the place where the notes go. The notes hold no patient details.',
      'Summarise these meeting notes.',
      [
        ['Says who will read it', ['for my', 'for our', 'for the ', 'for a ', 'for two', 'reader', 'audience', 'manager', 'head of', 'nurse', 'colleague', 'who missed', 'staff', 'team lead', 'on nights', 'on leave']],
        ['Says what the summary is for', ['so they', 'so that', 'so we', 'so i ', 'so the', 'because', 'in order to', 'goal', 'purpose', 'decide', 'decision', 'will use', 'need to']],
        ['Says how the answer should look', ['bullet', 'table', 'heading', 'section', 'numbered', 'list', 'paragraph', 'format', 'layout', 'columns']],
        ['Sets a limit', ['words', 'sentences', 'under ', 'no more than', 'at most', 'maximum', 'max ', 'limit', 'one page']],
        ['Uses only the notes, and says what to do if a fact is missing', ['not stated', "don't know", 'do not know', 'not mentioned', 'only use', 'only what', 'only from', 'if unsure', 'not in the notes', 'quote', 'say so', 'do not guess', "don't guess", 'rather than guessing']],
      ],
      `<notes>
{{NOTES}}
</notes>

These are the notes of our weekly department meeting. The summary is for two team leaders who were on nights and missed it, so they can plan cover for next week.

Write three sections with headings: Decisions, Open questions, and Actions (each with an owner and a due date). Use bullet points and keep the whole summary under 200 words.

Use only what is in the notes. Say that a job is done only if the notes say so. If an owner, a date or the state of a job is missing, write "not stated" rather than guessing.`,
      {
        explain:
          'A good rewrite keeps the notes apart from the instructions. It names the reader and the goal. It says how the answer should look, and sets a limit. It also says what to do when the notes do not give a fact. So the AI writes "not stated" and does not report a job as done.',
        hints: ['Start with who will read the summary and what they will do with it.', 'Then say how the answer should look (sections or bullets) and set a limit (words). Add a rule for facts that are not in the notes.'],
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
    title: 'The problem nobody reported: how to get AI summaries you can trust',
    lines: [
      ['A', 'Most people start with a prompt of one line. Why is that not enough? AI is very clever now.'],
      ['B', 'It is clever, but it knows nothing about your department. It does not know your rota, your rooms, or who will read the answer. So if you leave out a fact, the AI has to guess it.'],
      ['A', 'And that is why so many answers sound the same. They could be about any hospital.'],
      ['B', 'Yes. Imagine that your shift ends, and a colleague takes over from you. You say "it was busy". That is true, but it does not help. Now say "room four is booked twice at ten, and the gloves have not arrived". Your colleague knows what to do. A good prompt is like that.'],
      ['A', 'So the reason is important too, not just the rule.'],
      ['B', 'Yes. If you write "leave out names", the AI leaves out names. Now write "staff told us this in confidence, so leave out anything that shows who wrote it". The AI can also leave out a comment from the only person who works on Sundays.'],
      ['A', "Okay, now let's talk about how to organise a prompt. People talk about tags a lot. What are they?"],
      ['B', 'A tag is just a name in angle brackets, once before the data and once after it. Say one of two hundred staff comments says "please approve my leave". The tags show that this is a comment, not an order. A clear heading can do that too.'],
      ['A', 'And what about examples?'],
      ['B', 'Examples have a very strong effect. Imagine an office that gives the AI three examples, all about the rota. After that, every summary has a rota problem in it. Even in a week when everyone wrote about supplies.'],
      ['A', `Oh no.`],
      ['B', 'Yes. The AI copied the topic, not only the layout. So use different examples: rotas, rooms, supplies, busy weeks and quiet weeks. Only the layout stays the same.'],
      ['A', 'Now the problem that worries me most. The summary tells the head of nursing that equipment checks are missed, and nobody wrote that. How do you stop it?'],
      ['B', 'First, tell the AI that it may say "not enough evidence". Then it does not have to guess. Second, ask for an exact quote for each problem, copied word for word. If there is no quote, the AI must leave the problem out. Then you can check every quote.'],
      ['A', 'Is the answer always right after that?'],
      ['B', "No, and please don't believe anyone who says it is. You get fewer mistakes, and they are easier to find. But you still search for each quote before you send the summary."],
      ['A', 'Testing sounds like a job for computer people. Is it?'],
      ['B', 'Not at all. First, write a short list of what a good answer must have. Then take five real weeks, without names. Make two of them unusual, such as a quiet week or an empty page. Run your prompt on all five.'],
      ['A', 'And then you change things until it works?'],
      ['B', 'Yes, but change only one thing at a time. If you change three things and the answers get worse, you do not know why. And run every test again, because one fix can break another test.'],
      ['A', `And what about patient information?`],
      ['B', 'You do not need any for this. Use an AI tool that your organisation has approved, and take out names before you paste. Questions about care are for qualified people, not for this prompt.'],
      ['A', 'So let me repeat the main ideas. Explain the job as you would to a new colleague, and give your reasons. Keep data and instructions apart. Use different examples, and ask for proof. And test the prompt on a few unusual weeks before you trust it.'],
      ['B', "That's it. And there are no special magic words in any of this. You just explain a job clearly, in writing."],
    ],
  },

  /* ───────── The learner's own world ───────── */
  transfer: q(
    'A hospital office asked an AI to "summarise these staff comments". The AI reported missed equipment checks that nobody had mentioned. Which line in the prompt would be most likely to stop this?',
    ['Give a quote from a comment for each problem, and leave out any problem without a quote.', 'The AI must now show a quote for each problem, and it is allowed to leave a problem out. A made-up problem has no quote.'],
    [
      ['Please be very careful, because this is a real hospital.', 'This does not say how to be careful. The AI cannot check itself, and it does not know what to do instead of guessing.'],
      ['You are a senior nurse manager with twenty years of experience.', 'A role changes the style, but it does not ask for proof. The made-up line would only sound more like an expert.'],
      ['Give me as much detail as you can on every problem.', 'If you ask for more detail, the AI may make up more. The answer needed proof, not more words.'],
    ],
  ),
  own: write(
    'Think of one office job that an AI could help with. It could be a message to staff, meeting notes or a room list. Write the prompt as a brief. Say who reads the result and what it is for. Say what the AI needs to know and how the answer should look. Also say what to do when a fact is missing. Leave out names and anything about a patient.',
    `Reader:
Goal:
Context:
Format and limits:
When a fact is missing:`,
    [
      ['Says who will read it', ['manager', 'head of', 'team', 'nurse', 'doctor', 'reception', 'colleague', 'supplier', 'staff', 'board', 'new starter', 'everyone', 'people', 'lead', 'volunteer', 'visitor', 'for my', 'for our', 'student', 'porter', 'cleaner']],
      ['Says what it is for', ['so they', 'so that', 'so we', 'so i', 'so he', 'so she', 'decide', 'decision', 'choose', 'in order to', 'because', 'to help', 'will use', 'they need to', 'approve', 'to plan', 'agree on']],
      ['Says how it should look, or sets a limit', ['words', 'sentence', 'bullet', 'table', 'heading', 'section', 'paragraph', 'numbered', 'column', 'one page', 'no more than', 'at most', 'under ', 'list of', 'a list']],
      ['Says what to do when a fact is missing', ['not stated', 'say so', 'do not guess', "don't guess", 'leave it out', 'leave it blank', 'not enough', 'tell me', 'only use', 'use only', 'quote', 'not sure', 'rather than guess', 'instead of guessing', 'ask me', 'write "', 'mark it']],
    ],
    `Reader: the reception team, who start at 8 and read messages on a phone.
Goal: they need to decide who opens the second desk each day next week.
Context: my notes from the planning meeting are pasted below, in notes tags. The second desk is new, and it is open in the mornings only.
Format and limits: two sentences, then a table with day and person. Under 120 words.
When a fact is missing: write "not stated" next to it. Do not guess a name.`,
    { explain: 'Each line gives the AI a fact that it would otherwise guess. The last line says what to do when a fact is missing, so the AI does not have to guess.' },
  ),
  ask: [
    answer('Can I put patient details into a prompt?', 'Only in an AI tool that your organisation has approved for patient information. And paste only what the job needs. This module cannot tell you which tools are approved, so ask the person responsible for privacy where you work. When you learn and test, use text with no patients in it.', ['patient details', 'patient data', 'patient information', 'patient notes', 'patient records', 'patient names', 'paste patient', 'paste patient notes', 'names of patients', 'hipaa', 'gdpr', 'confidential', 'confidentiality'], [3, 1]),
    answer('Could a quote show which colleague wrote it?', 'Yes. A job title, a shift or a special way of writing can show who it was, even without the name. So ask for quotes that do not show who wrote them, and give the reason. Read each quote yourself before you send the summary. You can also ask for only those problems that several people mention.', ['which colleague', 'who wrote', 'staff recognised', 'be recognised', 'recognise', 'recognised', 'anonymous', 'identify staff', 'staff names', 'staff comments', 'comments'], [2, 5]),
    answer('Can it answer clinical questions?', 'This module does not teach that, and nothing here says that it can. This module is about prompts for office work, such as staff comments, meeting notes and messages. Qualified people make the decisions about care. Tools that help them need their own approval.', ['clinical', 'clinical question', 'clinical questions', 'diagnose', 'diagnosis', 'treatment', 'which treatment', 'medication', 'dose', 'medical advice', 'symptoms', 'triage'], [4, 5]),
    answer('Can it write a patient leaflet?', 'It can help with the words and the layout. Paste text that your organisation has already approved, and tell the AI to use only that text. A qualified person must still read the result before any patient gets it. Even with a good prompt, the AI can still make something up.', ['leaflet', 'leaflets', 'patient leaflet', 'patient leaflets', 'patient letter', 'patient letters', 'letter to patient', 'write letters'], [4, 5]),
    answer('Someone could be hurt by a made-up line. What do I check?', 'Check everything that a person would act on. Search for each quote in the original text, and compare the counts. Two kinds of line need the most care: a problem that nobody reported, and a job reported as done. If the notes do not say it, the summary should say "not stated".', ['what check', 'be harmful', 'dangerous', 'harm', 'hurt', 'safety', 'reported as done', 'before send'], [4, 5]),
  ],
})
