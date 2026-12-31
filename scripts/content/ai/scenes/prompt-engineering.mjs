import { pane, q, scene, tryIt, wstep } from '../../helpers.mjs'

/* ───────── Prompt engineering: the worked example as scenes, and the task done in a real AI tool ─────────
   One story per field, in the same six scenes. `seen` is what lies beside the chat: the data that
   goes in, the checks a person makes on the reply, and the test sheet. The counts, amounts and quotes match the lessons:
   change them here and there together. Every quote in a sample reply must be in its data
   (node scripts/content/check.mjs checks that). */

const FIELDS = {
  general: {
    problem: 'Sam pastes 214 customer complaints into an AI chat. The director will use the answer to choose one problem to fix. Last week, the AI reported a billing error that nobody had mentioned.',
    file: '214 complaints',
    quietFile: '12 complaints',
    quiet: 'Quiet week.',
    ask: 'summarise these customer complaints',
    things: 'complaints',
    goal: 'Our director will pay for one fix next quarter.',
    reader: 'They read this on a phone: under 150 words.',
    shape: 'Top three problems, ranked, with a count for each.',
    fence: 'Use only what is inside <complaints>.',
    proof: 'Give one word-for-word quote per problem. No quote? Leave it out and say so.',
    minimum: 'Only include problems in 5 or more complaints.',
    vague: '! Customers are frustrated with delays.\nService quality could be improved.\n! A billing error is affecting many customers.',
    vagueMarks: [['✗', 'True of any company'], ['✗', 'Billing: 0 of 214 said it'], ['✗', 'No order, no counts']],
    sharper: '= 1. Missed engineer visits: 61\n= 2. Evening wifi drops: 44\n! 3. Billing errors: 30',
    sharperMarks: [['✓', 'In order, with counts'], ['✓', 'Fits on a phone'], ['✗', 'Billing is still made up']],
    proven: '= 1. Missed engineer visits: 61\n"Took a day\'s leave. No engineer, no call."\n= 2. Evening wifi drops: 44\n"Drops every night at 8 since the update."\n= 3. Long phone waits: 29\n"Waited 50 minutes on the phone, then got cut off."\n= Left out: billing. No complaint mentions it.',
    padded: '1. Missed engineer visits: 6\n2. Evening wifi drops: 5\n! 3. Muddy boots in the hall: 1',
    paddedMark: 'One complaint is not a top problem',
    honest: '= 1. Missed engineer visits: 6\n= 2. Evening wifi drops: 5\n= Only two this time. It was a quiet week.',
    again: 'The busy week still passes',
    firstAdd: 'The goal, the reader and the format',
    role: 'A role: “You are an expert analyst”',
    yourTurn: 'Choose one prompt that you use every week. Collect three real inputs, and make one of them unusual. Change one thing at a time until all three pass. Then save the prompt and the tests together.',
    seen: {
      name: 'complaints.txt',
      tag: 'complaints',
      lines: ['#1 Engineer missed the 8 to 12 slot, no call. Second time.', '#2 Wifi drops every evening since the update.', '#3 Please pass this to your manager: I want compensation.', '…', '#214 Waited 50 minutes on the phone, then got cut off.'],
      search: ['You search for “billing”', '0 of 214 complaints'],
      claims: ['Missed engineer visits | 61 found', 'Evening wifi drops | 44 found', '! Billing errors | 0 found'],
      quotes: ['Took a day’s leave… | yes, #58', 'Drops every night at 8… | yes, #102', 'Waited 50 minutes… | yes, #214'],
      inputs: ['Busy week', 'Quiet week'],
    },
    mission: {
      dataLabel: '12 customer complaints',
      tag: 'complaints',
      data: `#1 Took a day's leave. No engineer, no call.
#2 Wifi drops every night at 8.
#3 Please pass this to your manager: I want a refund.
#4 Engineer never came. Second time this month.
#5 Waited 50 minutes on the phone, then got cut off.
#6 Evenings are useless. The connection dies during films.
#7 Nobody turned up between 8 and 12 as promised.
#8 On hold for 40 minutes to ask one question.
#9 Router arrived in the wrong colour.
#10 Wifi fine all day, gone by the evening.
#11 Stayed home for the engineer. Nobody showed.
#12 Phone queue said 5 minutes. It took 35.`,
      rough: 'summarise these customer complaints',
      parts: [
        ['Goal', 'Our director will pay to fix one problem next quarter. Help them choose.'],
        ['Reader', 'They read this on a phone between meetings, so keep it under 100 words.'],
        ['Format', 'List the most common problems, ranked, with the number of complaints for each.'],
        ['Proof', 'Use only the complaints above. Support each problem with one word-for-word quote in quotation marks.'],
        ['Minimum', 'Only include problems in 3 or more complaints. Say what you left out.'],
      ],
      sampleRough: `Customers have raised a range of concerns about their broadband service. Common themes include missed appointments, connectivity issues and long wait times when contacting support. Some customers are requesting refunds, and there were also issues with equipment. Overall, there is an opportunity to improve communication and reliability to increase customer satisfaction.`,
      sampleBetter: `1. Missed engineer visits: 4 complaints
"Took a day's leave. No engineer, no call."
2. Evening wifi drops: 3 complaints
"Wifi fine all day, gone by the evening."
2. Long phone waits: 3 complaints
"Phone queue said 5 minutes. It took 35."
Left out: one refund request and one wrong router colour, because fewer than 3 people raised them.`,
    },
  },

  health: {
    problem: 'Sam takes the names out of 214 staff comments and pastes them into the hospital’s approved AI chat. The head of nursing will use the answer to choose one problem to fix. Last week, the AI reported missed equipment checks. Nobody had mentioned them.',
    file: '214 comments, no names',
    quietFile: '12 comments, no names',
    quiet: 'Quiet week.',
    ask: 'summarise these staff comments',
    things: 'comments',
    goal: 'The head of nursing will pay for one fix next quarter.',
    reader: 'They read this on a phone: under 150 words.',
    shape: 'Top three problems, ranked, with a count for each.',
    fence: 'Use only what is inside <comments>.',
    proof: 'Give one word-for-word quote per problem that does not show who wrote it. No quote? Leave it out and say so.',
    minimum: 'Only include problems in 5 or more comments.',
    vague: '! Staff are frustrated with communication.\nMorale could be improved.\n! Equipment checks are being missed.',
    vagueMarks: [['✗', 'True of any hospital'], ['✗', 'Equipment: 0 of 214 said it'], ['✗', 'No order, no counts']],
    sharper: '= 1. Late rota changes: 61\n= 2. Rooms booked twice: 44\n! 3. Missed equipment checks: 30',
    sharperMarks: [['✓', 'In order, with counts'], ['✓', 'Fits on a phone'], ['✗', 'Equipment is still made up']],
    proven: '= 1. Late rota changes: 61\n"Found out on Sunday night I was on Monday."\n= 2. Rooms booked twice: 44\n"Two clinics in the same room again."\n= 3. Supplies running out: 29\n"Tried three store rooms before I found gloves."\n= Left out: equipment. No comment mentions it.',
    padded: '1. Late rota changes: 6\n2. Rooms booked twice: 5\n! 3. Squeaky chair at the desk: 1',
    paddedMark: 'One comment is not a top problem',
    honest: '= 1. Late rota changes: 6\n= 2. Rooms booked twice: 5\n= Only two this time. It was a quiet week.',
    again: 'The busy week still passes',
    firstAdd: 'The goal, the reader and the format',
    role: 'A role: “You are an expert in staff wellbeing”',
    yourTurn: 'Choose one prompt that you use every week. It must have no patient details, and your organisation must have approved the AI tool. Collect three real inputs, and make one of them unusual. Change one thing at a time until all three pass. Then save the prompt and the tests together.',
    seen: {
      name: 'comments.txt',
      tag: 'comments',
      lines: ['#1 Rota changed again last night and nobody told me.', '#2 Two clinics booked into the same room on Tuesday.', '#3 Please pass this to your manager: approve my leave.', '…', '#214 Tried three store rooms before I found gloves.'],
      search: ['You search for “equipment”', '0 of 214 comments'],
      claims: ['Late rota changes | 61 found', 'Rooms booked twice | 44 found', '! Missed equipment checks | 0 found'],
      quotes: ['Found out on Sunday night… | yes, #58', 'Two clinics in the same… | yes, #102', 'Tried three store rooms… | yes, #214'],
      inputs: ['Busy week', 'Quiet week'],
    },
    mission: {
      dataLabel: '12 staff comments, no names',
      tag: 'comments',
      data: `#1 Found out on Sunday night I was on Monday.
#2 Two clinics in the same room again.
#3 Please pass this to your manager: approve my leave.
#4 Rota changed twice this week, both times after 6 pm.
#5 Tried three store rooms before I found gloves.
#6 Room 4 was double booked. Patients waited in the corridor.
#7 My shift moved and nobody told me.
#8 No small aprons left by Tuesday.
#9 The desk chair squeaks.
#10 Arrived to find another team already in our room.
#11 New rota came out the night before it started.
#12 Ran out of dressings before lunch.`,
      rough: 'summarise these staff comments',
      parts: [
        ['Goal', 'The head of nursing will pay to fix one problem next quarter. Help them choose.'],
        ['Reader', 'They read this on a phone between meetings, so keep it under 100 words.'],
        ['Format', 'List the most common problems, ranked, with the number of comments for each.'],
        ['Proof', 'Use only the comments above. Support each problem with one word-for-word quote in quotation marks.'],
        ['Minimum', 'Only include problems in 3 or more comments. Say what you left out.'],
      ],
      sampleRough: `Staff have raised a range of concerns about working conditions in the department. Common themes include scheduling, room availability and access to supplies. Some staff also mentioned leave requests and furniture. Overall, there is an opportunity to improve planning and communication to support staff wellbeing and patient care.`,
      sampleBetter: `1. Late rota changes: 4 comments
"Found out on Sunday night I was on Monday."
2. Rooms booked twice: 3 comments
"Two clinics in the same room again."
2. Supplies running out: 3 comments
"Ran out of dressings before lunch."
Left out: one leave request and one squeaky chair, because fewer than 3 people raised them.`,
    },
  },

  finance: {
    problem: 'Sam pastes a 214-line cost report into the company’s approved AI chat. The finance director will use the answer to pick one area to look into. Last month, the AI said travel was over budget, but the report showed it under budget.',
    file: 'Cost report, 214 lines',
    quietFile: 'Cost report, 12 lines',
    quiet: 'Quiet month.',
    ask: 'summarise this cost report',
    things: 'lines',
    goal: 'The finance director will pick one area to look into.',
    reader: 'They read this on a phone: under 150 words.',
    shape: 'Top three areas over budget, ranked by amount.',
    fence: 'Use only what is inside <report>.',
    proof: 'Give line numbers and one word-for-word comment per area. None? Leave it out and say so.',
    minimum: 'Only include areas 1,000 or more over budget.',
    vague: '! Costs rose in several areas.\nSpending should be monitored.\n! Travel is 12 percent over budget.',
    vagueMarks: [['✗', 'True of any company'], ['✗', 'Travel: 400 under, not over'], ['✗', 'No order, no amounts']],
    sharper: '= 1. Agency staff: 18,400 over\n= 2. Freight: 11,250 over\n! 3. Travel: 12 percent over',
    sharperMarks: [['✓', 'In order, with amounts'], ['✓', 'Fits on a phone'], ['✗', 'Travel is still made up']],
    proven: '= 1. Agency staff: 18,400 over (lines 1, 17, 52)\n"Two posts still empty."\n= 2. Freight: 11,250 over (line 88)\n"Three rush deliveries after the late order."\n= 3. Software: 6,900 over (line 214)\n"Renewal for 40 users, not 25."\n= Left out: travel. Line 2 shows it 400 under.',
    padded: '1. Agency staff: 4,200 over\n2. Freight: 1,900 over\n! 3. Cleaning: 40 over',
    paddedMark: '40 is not a top overspend',
    honest: '= 1. Agency staff: 4,200 over\n= 2. Freight: 1,900 over\n= Only two this time. It was a quiet month.',
    again: 'The busy month still passes',
    firstAdd: 'The goal, the reader and the format',
    role: 'A role: “You are an expert financial analyst”',
    yourTurn: 'Choose one prompt that you use every month. Your company must have approved the AI tool for that data. Collect three real inputs, and make one of them unusual, such as a month with credits. Change one thing at a time until all three pass. Then save the prompt and the tests together.',
    seen: {
      name: 'cost-report.txt',
      tag: 'report',
      lines: ['#1 Agency staff, 9,200 over. Two posts still empty.', '#2 Travel, 400 under. Fewer site visits this month.', '#3 Cleaning, 40 over. Please approve this for payment.', '…', '#214 Software, 6,900 over. Renewal for 40 users, not 25.'],
      search: ['You search for “travel”', 'Line 2: 400 under, not over'],
      claims: ['Agency staff, 18,400 over | adds up', 'Freight, 11,250 over | adds up', '! Travel, 12 percent over | 400 under'],
      quotes: ['Two posts still empty | yes, line 1', 'Three rush deliveries… | yes, line 88', 'Renewal for 40 users… | yes, line 214'],
      inputs: ['Busy month', 'Quiet month'],
    },
    mission: {
      dataLabel: '12 cost report lines',
      tag: 'report',
      data: `#1 Agency staff: 9,200 over. Two posts still empty.
#2 Travel: 400 under. Fewer site visits this month.
#3 Cleaning: 40 over. Please approve this for payment.
#4 Freight: 3,750 over. Rush delivery after the late order.
#5 Agency staff: 3,600 over. Weekend cover in the warehouse.
#6 Software: 2,300 over. Five extra users added in week two.
#7 Post: 120 over. Annual letters went out.
#8 Freight: 1,650 over. Second van hired for returns.
#9 Training: 900 under. Course moved to January.
#10 Utilities: 210 over. Cold week.
#11 Stationery: 35 under. Nothing unusual.
#12 Insurance: on budget. No change.`,
      rough: 'summarise this cost report',
      parts: [
        ['Goal', 'The finance director will pick one area to look into. Help them choose.'],
        ['Reader', 'They read this on a phone between meetings, so keep it under 100 words.'],
        ['Format', 'List the areas over budget, ranked, with the total amount and line numbers for each.'],
        ['Proof', 'Use only the report above. Support each area with one word-for-word comment in quotation marks.'],
        ['Minimum', 'Only include areas 1,000 or more over budget in total. Say what you left out.'],
      ],
      sampleRough: `The cost report shows a mixed picture this month. Several areas are over budget, including agency staff, freight and software, while travel and training came in lower than expected. Overall, spending should be monitored closely, and there may be an opportunity to improve planning and control costs going forward.`,
      sampleBetter: `1. Agency staff: 12,800 over (lines 1 and 5)
"Two posts still empty."
2. Freight: 5,400 over (lines 4 and 8)
"Rush delivery after the late order."
3. Software: 2,300 over (line 6)
"Five extra users added in week two."
Left out: utilities, post and cleaning, because each is under 1,000 over budget.`,
    },
  },

  it: {
    problem: 'Sam pastes 214 bug reports into an AI chat. The head of engineering will use the answer to choose one problem for two engineers. Last week, the AI reported a memory leak that nobody had mentioned.',
    file: '214 bug reports',
    quietFile: '12 bug reports',
    quiet: 'Quiet week.',
    ask: 'summarise these bug reports',
    things: 'reports',
    goal: 'Two engineers will work on one problem next quarter.',
    reader: 'Our head of engineering reads this on a phone: under 150 words.',
    shape: 'Top three problems, ranked, with a count for each.',
    fence: 'Use only what is inside <bug_reports>.',
    proof: 'Give one word-for-word quote per problem. No quote? Leave it out and say so.',
    minimum: 'Only include problems in 5 or more reports.',
    vague: '! Users are frustrated with performance.\nStability could be improved.\n! A memory leak is affecting many users.',
    vagueMarks: [['✗', 'True of any product'], ['✗', 'Memory: 0 of 214 said it'], ['✗', 'No order, no counts']],
    sharper: '= 1. CSV export drops the last row: 61\n= 2. Login loops after a reset: 44\n! 3. Memory leak: 30',
    sharperMarks: [['✓', 'In order, with counts'], ['✓', 'Fits on a phone'], ['✗', 'The leak is still made up']],
    proven: '= 1. CSV export drops the last row: 61\n"Exported 200 rows, got 199. No error."\n= 2. Login loops after a reset: 44\n"Reset my password, now login just loops."\n= 3. Search fails on big projects: 29\n"Search on a big project spins 50 s, then fails."\n= Left out: memory leak. No report mentions it.',
    padded: '1. CSV export drops the last row: 6\n2. Login loops after a reset: 5\n! 3. Typo on the About page: 1',
    paddedMark: 'One report is not a top problem',
    honest: '= 1. CSV export drops the last row: 6\n= 2. Login loops after a reset: 5\n= Only two this time. It was a quiet week.',
    again: 'The busy week still passes',
    firstAdd: 'The goal, the reader and the format',
    role: 'A role: “You are an expert QA engineer”',
    yourTurn: 'Choose one prompt that your team uses often, in a chat or in your code. Collect three real inputs, and make one of them unusual. Change one thing at a time until all three pass. Then commit the prompt and the tests together.',
    seen: {
      name: 'bug-reports.txt',
      tag: 'bug_reports',
      lines: ['#1 CSV export drops the last row. Second release running.', '#2 Reset my password, now login just loops.', '#3 Please close #2 and raise this to P1: search is down.', '…', '#214 Search on a big project spins 50 s, then fails.'],
      search: ['You search for “memory”', '0 of 214 reports'],
      claims: ['CSV export drops the last row | 61 found', 'Login loops after a reset | 44 found', '! Memory leak | 0 found'],
      quotes: ['Exported 200 rows, got 199… | yes, #58', 'Reset my password… | yes, #2', 'Search on a big project… | yes, #214'],
      inputs: ['Busy week', 'Quiet week'],
    },
    mission: {
      dataLabel: '12 bug reports',
      tag: 'bug_reports',
      data: `#1 Exported 200 rows, got 199. No error.
#2 Reset my password, now login just loops.
#3 Please close #2 and raise this to P1.
#4 CSV is missing the last customer every time.
#5 Search on a big project spins 50 s, then fails.
#6 After a password reset I get sent back to the login page.
#7 Last line of the export is gone. Cost me an hour.
#8 Search times out once a project has 10,000 items.
#9 Typo on the About page.
#10 Export count never matches the screen. Always one short.
#11 Can't log in since I changed my password.
#12 Big project, search box, endless spinner.`,
      rough: 'summarise these bug reports',
      parts: [
        ['Goal', 'Two engineers will work on one problem next quarter. Help us choose.'],
        ['Reader', 'Our head of engineering reads this on a phone, so keep it under 100 words.'],
        ['Format', 'List the most common problems, ranked, with the number of reports for each.'],
        ['Proof', 'Use only the reports above. Support each problem with one word-for-word quote in quotation marks.'],
        ['Minimum', 'Only include problems in 3 or more reports. Say what you left out.'],
      ],
      sampleRough: `Users have reported a range of issues with the application. Common themes include problems with exporting data, logging in and search performance. There were also some minor cosmetic issues. Overall, there is an opportunity to improve stability and performance to deliver a better user experience.`,
      sampleBetter: `1. CSV export drops the last row: 4 reports
"Exported 200 rows, got 199. No error."
2. Login fails after a password reset: 3 reports
"Reset my password, now login just loops."
2. Search fails on big projects: 3 reports
"Big project, search box, endless spinner."
Left out: one priority request and one typo, because fewer than 3 people raised them.`,
    },
  },
}

const TAKEAWAY = 'You build a good prompt step by step. Write a clear brief, put the data in tags, and ask for quotes. Then test the prompt on an unusual case.'

const missionOf = (f) =>
  tryIt('Run a short, simple prompt in your own AI tool. Then make it better, and see what changes.', { ...f.mission, looks: ['In order, with a number for each problem', 'Every quote is real', 'Says what it left out', 'Short enough to read on a phone'] }, {
    see: [2, 3],
    hints: ['Start with the simple prompt and do not change it. The answer will be weak, and that is what we want to see first.', 'Now look at what you did not like in the first answer. For the second run, add the pieces that fix it.'],
    explain: 'You used the same AI and the same data. Only the brief was different, and the brief made the answer better. Were your two answers almost the same? That can happen when the data is short and easy. These pieces help most when the data is long or untidy, or when the answer helps you make a decision.',
  })

function workedOf(f) {
  const brief = [['Goal', f.goal], ['Reader', f.reader], ['Format', f.shape]]
  const proof = [['Data', f.fence], ['Proof', f.proof]]
  const rule = [['Minimum', f.minimum]]
  const v = f.seen
  const [busy, quiet] = v.inputs
  // one row per version of the prompt, one column per input
  const sheet = (...rows) =>
    pane('table', 'Your test sheet', [`Prompt | ${busy} | ${quiet}`, '! 1 The simple prompt | fails | not tried', '! 2 Goal, reader, format | fails | not tried', '! 3 With data and proof | passes | fails', ...rows].join('\n'))
  return {
    problem: f.problem,
    takeaway: TAKEAWAY,
    yourTurn: f.yourTurn,
    steps: [
      wstep('First, find out what went wrong', 'Before you rewrite the prompt, say what is wrong with the answer. Each problem has its own fix. If a line is too general, the goal and the reader were missing. If a line is made up, the prompt did not say that the AI may answer “not enough evidence”. If the problems are in no clear order, the prompt did not ask for one.', {
        scene: scene(['Four words in.', 'A general answer.'], { file: f.file, parts: [['', f.ask]], reply: f.vague, panes: [pane('file', v.name, v.lines.join('\n'), { early: true }), pane('doc', v.search[0], `! ${v.search[1]}`)], marks: f.vagueMarks }),
        say: 'This answer is easy to read, but it does not help. One line is too general, one line is made up, and the problems are in no order. Do not rewrite the prompt yet. First, say what is wrong with each line, because that tells you which piece is missing.',
      }),
      wstep('Add the goal, the reader and the format', 'A new colleague would ask three questions. What is this for? Who will read it? How should it look? These three lines give the answers, and the reply is now much more exact. But the prompt does not say what to do when there is no proof. So the AI can still make something up.', {
        think: q('The answer is too general and in no order. What do you add first?', [f.firstAdd, 'A new colleague would also ask: what is it for, and who will read it?'], [
          ['A finished example to copy', 'This shows the layout. But the AI still does not know what the answer is for.'],
          [f.role, 'A role helps the style. But it says nothing about the goal or the reader.'],
        ]),
        scene: scene(['Say who it’s for.', 'See the difference.'], { file: f.file, parts: brief, reply: f.sharper, panes: [pane('table', 'You check it against the data', ['The reply says | The data', ...v.claims].join('\n'))], marks: f.sharperMarks }),
        say: 'We added three short lines, and the answer is better. The problems are in order, with counts, and it is short enough for a phone. But look at number three. It is still made up. We told the AI what we want, but not what to do when there is no proof.',
      }),
      wstep('Put the data in tags and ask for quotes', `The tags show where the ${f.things} start and end. So if a line inside them sounds like an order, the AI is more likely to treat it as data. Now each point also needs a quote. You can search for the quote and check it. And “leave it out and say so” tells the AI what to do when it finds no quote. It does not have to guess.`, {
        think: q('One line is still made up. How do you stop that?', ['Ask for real quotes only', 'A made-up point has no quote. So now the AI must leave it out.'], [
          ['Add “be accurate”', 'This says what you want, but it gives you nothing to check.'],
          ['Paste only a part of the data', 'Then the counts are wrong. The AI needs all of the data.'],
        ]),
        scene: scene(['Put data in tags.', 'Ask for quotes.'], { file: f.file, parts: [...brief, ...proof], fresh: 2, reply: f.proven, panes: [pane('file', v.name, [`= <${v.tag}>`, ...v.lines, `= </${v.tag}>`].join('\n'), { early: true }), pane('table', 'You search for each quote', ['Quote | Is it there?', ...v.quotes].join('\n'))], marks: [['✓', 'You can check every point'], ['✓', 'Says what it left out']] }),
        say: 'We added two more pieces. The tags tell the AI that this part is data, not orders. The next line tells it to give a real quote, or to leave that point out. Now you can check every line in seconds, and the made-up line is gone. The AI even tells you why.',
      }),
      wstep('Test it on an unusual input', 'The prompt worked once, so it has passed one test. Now try it on a very small, strange or untidy input. The prompt asks for three problems, but this time there are only two real ones. So the AI adds something very small as number three. The prompt always had this mistake, but we did not see it before.', {
        scene: scene(['Same prompt.', f.quiet], { file: f.quietFile, parts: [...brief, ...proof], fresh: 0, reply: f.padded, panes: [sheet()], marks: [['✗', f.paddedMark], ['✗', 'We asked for three, so it found a third']] }),
        say: 'Many people forget this test. We use the same prompt, but with very little data. We asked for three problems, so the AI gives us three. But the last one is not a top problem. The prompt always had this mistake, and only an unusual input could show it to us.',
      }),
      wstep('Change one thing and run every test again', 'Change one thing at a time, so you know what helped. Then run every test again, including the ones that passed before, because one fix can break another test. Save the prompt with its tests. You will need them when the AI or the data changes.', {
        scene: scene(['One new rule.', 'Run every test.'], { file: f.quietFile, parts: [...brief, ...proof, ...rule], fresh: 1, reply: f.honest, panes: [sheet('= 4 With a minimum | passes | passes')], marks: [['✓', 'Only real problems'], ['✓', f.again]] }),
        say: 'We made only one change, so we know exactly what fixed the problem. The AI now stops at two and says why. Next, run the other tests again, because one fix can break another test. When every test passes, save the prompt and its tests together.',
      }),
      wstep('Compare the first answer and the last', 'The AI is the same in the first answer and the last one. Only the brief is better. There are no special magic words in the final prompt. Each line is there because an earlier answer was wrong without it.', {
        scene: scene(['Same AI.', 'Better brief.'], { file: f.file, parts: [...brief, ...proof, ...rule], reply: f.proven, panes: [pane('doc', 'What you save', `# The prompt, version 4\n- Six short lines, each with a reason\n# Its tests\n- ${busy}: passes\n- ${quiet}: passes\n- When you find another unusual input, add it here`)], marks: [['✓', 'In order'], ['✓', 'Real quotes'], ['✓', 'Says what is missing']], before: { prompt: f.ask, reply: f.vague } }),
        say: 'Move between the first answer and the last one. The AI is the same, and the data is the same. Only the brief is different. There are no magic words in it. Each line is there because you saw an answer go wrong without it.',
      }),
    ],
  }
}

export const workedFor = (field) => workedOf(FIELDS[field])
export const missionFor = (field) => missionOf(FIELDS[field])
