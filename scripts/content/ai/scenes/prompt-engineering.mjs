import { pane, q, scene, tryIt, wstep } from '../../helpers.mjs'

/* ───────── Prompt engineering: the worked example as scenes, and the task done in a real AI tool ─────────
   One story per field, in the same six scenes. `seen` is what lies beside the chat: the data that
   goes in, the checks a person makes on the reply, and the test sheet. The counts, amounts and quotes match the lessons:
   change them here and there together. Every quote in a sample reply must be in its data
   (node scripts/content/check.mjs checks that). */

const FIELDS = {
  general: {
    problem: 'Sam pastes 214 customer complaints into an AI chat. The director will fix one problem with the answer. Last week it named a billing error nobody reported.',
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
    vagueMarks: [['✗', 'True of any company'], ['✗', 'Billing: 0 of 214 said it'], ['✗', 'No ranking, no counts']],
    sharper: '= 1. Missed engineer visits: 61\n= 2. Evening wifi drops: 44\n! 3. Billing errors: 30',
    sharperMarks: [['✓', 'Ranked, with counts'], ['✓', 'Fits on a phone'], ['✗', 'Billing is still invented']],
    proven: '= 1. Missed engineer visits: 61\n"Took a day\'s leave. No engineer, no call."\n= 2. Evening wifi drops: 44\n"Drops every night at 8 since the update."\n= 3. Long phone waits: 29\n"Waited 50 minutes on the phone, then got cut off."\n= Left out: billing. No complaint mentions it.',
    padded: '1. Missed engineer visits: 6\n2. Evening wifi drops: 5\n! 3. Muddy boots in the hall: 1',
    paddedMark: 'One complaint is not a top problem',
    honest: '= 1. Missed engineer visits: 6\n= 2. Evening wifi drops: 5\n= Only two this time. It was a quiet week.',
    again: 'Busy week still passes',
    firstAdd: 'The goal, the reader and what to count',
    role: 'A role: “You are an expert analyst”',
    yourTurn: 'Pick one prompt you reuse every week. Collect three real inputs, one of them awkward. Change one thing at a time until all three pass, then save the prompt and the tests together.',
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
        ['Way out', 'Only include problems in 3 or more complaints. Say what you left out.'],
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
    problem: 'Sam takes the names out of 214 staff comments and pastes them into the hospital’s approved AI chat. The head of nursing will fix one problem with the answer. Last week it said equipment checks were missed. Nobody said that.',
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
    vagueMarks: [['✗', 'True of any hospital'], ['✗', 'Equipment: 0 of 214 said it'], ['✗', 'No ranking, no counts']],
    sharper: '= 1. Late rota changes: 61\n= 2. Rooms booked twice: 44\n! 3. Missed equipment checks: 30',
    sharperMarks: [['✓', 'Ranked, with counts'], ['✓', 'Fits on a phone'], ['✗', 'Equipment is still invented']],
    proven: '= 1. Late rota changes: 61\n"Found out on Sunday night I was on Monday."\n= 2. Rooms booked twice: 44\n"Two clinics in the same room again."\n= 3. Supplies running out: 29\n"Tried three store rooms before I found gloves."\n= Left out: equipment. No comment mentions it.',
    padded: '1. Late rota changes: 6\n2. Rooms booked twice: 5\n! 3. Squeaky chair at the desk: 1',
    paddedMark: 'One comment is not a top problem',
    honest: '= 1. Late rota changes: 6\n= 2. Rooms booked twice: 5\n= Only two this time. It was a quiet week.',
    again: 'Busy week still passes',
    firstAdd: 'The goal, the reader and what to count',
    role: 'A role: “You are an expert in staff wellbeing”',
    yourTurn: 'Pick one prompt you reuse every week, with no patient details in it, and a tool your organisation has approved. Collect three real inputs, one of them awkward. Change one thing at a time until all three pass, then save the prompt and the tests together.',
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
        ['Way out', 'Only include problems in 3 or more comments. Say what you left out.'],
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
    problem: 'Sam pastes a 214-line cost report into the company’s approved AI chat. The finance director will look into one area because of the answer. Last month it said travel was over budget. The report showed it under.',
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
    vagueMarks: [['✗', 'True of any company'], ['✗', 'Travel: 400 under, not over'], ['✗', 'No ranking, no amounts']],
    sharper: '= 1. Agency staff: 18,400 over\n= 2. Freight: 11,250 over\n! 3. Travel: 12 percent over',
    sharperMarks: [['✓', 'Ranked, with amounts'], ['✓', 'Fits on a phone'], ['✗', 'Travel is still invented']],
    proven: '= 1. Agency staff: 18,400 over (lines 1, 17, 52)\n"Two posts still empty."\n= 2. Freight: 11,250 over (line 88)\n"Three rush deliveries after the late order."\n= 3. Software: 6,900 over (line 214)\n"Renewal for 40 users, not 25."\n= Left out: travel. Line 2 shows it 400 under.',
    padded: '1. Agency staff: 4,200 over\n2. Freight: 1,900 over\n! 3. Cleaning: 40 over',
    paddedMark: '40 is not a top overspend',
    honest: '= 1. Agency staff: 4,200 over\n= 2. Freight: 1,900 over\n= Only two this time. It was a quiet month.',
    again: 'Busy month still passes',
    firstAdd: 'The goal, the reader and what to rank by',
    role: 'A role: “You are an expert financial analyst”',
    yourTurn: 'Pick one prompt you reuse every month, and a tool your company has approved for that data. Collect three real inputs, one of them awkward, such as a month with credits. Change one thing at a time until all three pass, then save the prompt and the tests together.',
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
        ['Way out', 'Only include areas 1,000 or more over budget in total. Say what you left out.'],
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
    problem: 'Sam pastes 214 bug reports into an AI chat. The head of engineering will give one problem two engineers because of the answer. Last week it named a memory leak nobody reported.',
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
    vagueMarks: [['✗', 'True of any product'], ['✗', 'Memory: 0 of 214 said it'], ['✗', 'No ranking, no counts']],
    sharper: '= 1. CSV export drops the last row: 61\n= 2. Login loops after a reset: 44\n! 3. Memory leak: 30',
    sharperMarks: [['✓', 'Ranked, with counts'], ['✓', 'Fits on a phone'], ['✗', 'The leak is still invented']],
    proven: '= 1. CSV export drops the last row: 61\n"Exported 200 rows, got 199. No error."\n= 2. Login loops after a reset: 44\n"Reset my password, now login just loops."\n= 3. Search fails on big projects: 29\n"Search on a big project spins 50 s, then fails."\n= Left out: memory leak. No report mentions it.',
    padded: '1. CSV export drops the last row: 6\n2. Login loops after a reset: 5\n! 3. Typo on the About page: 1',
    paddedMark: 'One report is not a top problem',
    honest: '= 1. CSV export drops the last row: 6\n= 2. Login loops after a reset: 5\n= Only two this time. It was a quiet week.',
    again: 'Busy week still passes',
    firstAdd: 'The goal, the reader and what to count',
    role: 'A role: “You are an expert QA engineer”',
    yourTurn: 'Pick one prompt your team reuses, in a chat or in your code. Collect three real inputs, one of them awkward. Change one thing at a time until all three pass, then commit the prompt and the tests together.',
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
        ['Way out', 'Only include problems in 3 or more reports. Say what you left out.'],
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

const TAKEAWAY = 'Good prompts are built, not found. Brief it, fence the data, ask for proof, then test it on an awkward day.'

const missionOf = (f) =>
  tryIt('Run a rough prompt in your own AI tool. Then upgrade it and see what changes.', { ...f.mission, looks: ['Ranked, with a number for each', 'Every quote is real', 'Says what it left out', 'Quick to read on a phone'] }, {
    see: [2, 3],
    hints: ['Start with the rough prompt exactly as it is. The weak reply is the point.', 'For the second run, add the pieces that would fix what you disliked in the first reply.'],
    explain: 'Same AI, same data: the brief made the difference. If your two replies looked alike, that happens with short, easy data. The pieces matter most when the input is long, messy or decides something.',
  })

function workedOf(f) {
  const brief = [['Goal', f.goal], ['Reader', f.reader], ['Format', f.shape]]
  const proof = [['Data', f.fence], ['Proof', f.proof]]
  const rule = [['Minimum', f.minimum]]
  const v = f.seen
  const [busy, quiet] = v.inputs
  // one row per version of the prompt, one column per input
  const sheet = (...rows) =>
    pane('table', 'Your test sheet', [`Prompt | ${busy} | ${quiet}`, '! 1 The rough line | fails | not tried', '! 2 Goal, reader, format | fails | not tried', '! 3 With data and proof | passes | fails', ...rows].join('\n'))
  return {
    problem: f.problem,
    takeaway: TAKEAWAY,
    yourTurn: f.yourTurn,
    steps: [
      wstep('Read the failure first', `Name what went wrong before you rewrite anything, because each failure has its own fix. A line that fits anyone means the goal and reader were missing. An invented line means nothing allowed the AI to say “I don’t have evidence”. No ranking means nobody asked for one.`, {
        scene: scene(['Four words in.', 'Vague out.'], { file: f.file, parts: [['', f.ask]], reply: f.vague, panes: [pane('file', v.name, v.lines.join('\n'), { early: true }), pane('doc', v.search[0], `! ${v.search[1]}`)], marks: f.vagueMarks }),
        say: `It reads well, and it's useless. One line would fit anyone, one line was made up, and nothing is ranked. Don't start rewriting yet. Name each fault first, because each one points to the piece that's missing.`,
      }),
      wstep('Add the goal, the reader and the format', `These three lines answer what a new colleague would ask: what is this for, who reads it, and what should it look like? The reply gets specific at once. But nothing in the prompt says what to do when the evidence is thin, so an invented line can still slip in.`, {
        think: q('Bland and unranked. What do you add first?', [f.firstAdd, 'A new colleague would ask the same: what is it for, and who reads it?'], [
          ['A finished example to copy', 'It fixes the layout. The AI still doesn’t know what the answer is for.'],
          [f.role, 'It adds focus, but no facts about the goal or the reader.'],
        ]),
        scene: scene(['Say who it’s for.', 'Watch it sharpen.'], { file: f.file, parts: brief, reply: f.sharper, panes: [pane('table', 'You check it against the data', ['The reply says | The data', ...v.claims].join('\n'))], marks: f.sharperMarks }),
        say: `Three short lines, and the answer takes shape: ranked, measured, and short enough for a phone. But look at number three. It's still made up. We told the AI what we want, and never told it what to do when there's no evidence.`,
      }),
      wstep('Fence the data and ask for proof', `Tags show where the ${f.things} start and end, so a line inside them that sounds like an order stays data. The proof rule makes every claim checkable: search for the quote and see. And “leave it out and say so” gives the AI an honest way out, so it reports a gap instead of filling it.`, {
        think: q('One line is still made up. What stops that?', ['Ask for a real quote, or leave it out', 'Now a claim without evidence has somewhere to go: out.'], [
          ['Add “be accurate”', 'It names the wish, but gives nothing to check.'],
          ['Paste less data', 'Then the numbers are wrong. All of it has to count.'],
        ]),
        scene: scene(['Fence the data.', 'Ask for proof.'], { file: f.file, parts: [...brief, ...proof], fresh: 2, reply: f.proven, panes: [pane('file', v.name, [`= <${v.tag}>`, ...v.lines, `= </${v.tag}>`].join('\n'), { early: true }), pane('table', 'You search for each quote', ['Quote | Is it there?', ...v.quotes].join('\n'))], marks: [['✓', 'Every claim can be checked'], ['✓', 'Says what it left out']] }),
        say: `Two more pieces. The fence says: this part is data, not orders. The proof rule says: show me the words, or leave it out. Now you can check every line in seconds, and the invented one is gone. The AI even tells you why.`,
      }),
      wstep('Test it on an awkward input', `A prompt that works once has passed one test. Try it on something small, odd or messy. Here the format asks for three, so with only two real problems the AI promotes a single line to fill the gap. The rule was hidden in the prompt all along.`, {
        scene: scene(['Same prompt.', f.quiet], { file: f.quietFile, parts: [...brief, ...proof], fresh: 0, reply: f.padded, panes: [sheet()], marks: [['✗', f.paddedMark], ['✗', '“Top three” forced a third']] }),
        say: `Now the test most people skip. Same prompt, very little data. We asked for three, so it gives us three, even though the last one is barely anything. The prompt had a hidden rule in it, and only an awkward input could show us.`,
      }),
      wstep('Change one thing and rerun everything', `Change one thing at a time, so you know what helped. Then rerun every input, including the ones that passed before, because a fix for one can break another. Save the prompt with its tests, ready for the day the AI or the data changes.`, {
        scene: scene(['One new rule.', 'Run it all again.'], { file: f.quietFile, parts: [...brief, ...proof, ...rule], fresh: 1, reply: f.honest, panes: [sheet('= 4 With a minimum | passes | passes')], marks: [['✓', 'No padding'], ['✓', f.again]] }),
        say: `One change, so we know exactly what fixed it. The AI now stops at two and says why. Then run the earlier inputs again, because a fix for one case can quietly break another. When they all pass, save the prompt and its tests together.`,
      }),
      wstep('Compare the first and the last', `The AI did not get smarter between the first scene and this one. The brief did. No line in the final prompt is a magic phrase: each one is there because you saw a reply fail without it.`, {
        scene: scene(['Same AI.', 'Better brief.'], { file: f.file, parts: [...brief, ...proof, ...rule], reply: f.proven, panes: [pane('doc', 'What you save', `# The prompt, version 4\n- Six short lines, each there for a reason\n# Its tests\n- ${busy}: passes\n- ${quiet}: passes\n- The next odd one you meet: add it here`)], marks: [['✓', 'Ranked'], ['✓', 'Real quotes'], ['✓', 'Honest gaps']], before: { prompt: f.ask, reply: f.vague } }),
        say: `Slide between them. It's the same AI and the same data. The only thing that changed is the brief. And there's no magic phrase in it: every line is there because you watched an answer fail without it.`,
      }),
    ],
  }
}

export const workedFor = (field) => workedOf(FIELDS[field])
export const missionFor = (field) => missionOf(FIELDS[field])
