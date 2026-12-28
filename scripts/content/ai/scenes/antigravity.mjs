import { q, scene, tryIt, wstep } from '../../helpers.mjs'

/* ───────── Antigravity: the worked example as scenes, and the task done in a real AI tool ─────────
   One story per field, in the same six scenes: a wish, a brief with a plan, one comment, evidence
   that does not add up, a fix with proof, and a rule. The counts and dates match the lessons, the
   slides and the audio overview: change them together. */

const FIELDS = {
  general: {
    problem: 'The equipment desk wants to filter its Loans page by date, to answer “what did we lend last week?” You will build it with an Antigravity agent. Watch the agent show its work, and decide what to accept.',
    file: 'Equipment loans',
    wish: 'Add a date filter to loans.',
    wrong: '~ Edited 6 files\n! Added a new date package\n! Filter added. Everything works!',
    goal: 'The desk can filter /loans by the day an item went out.',
    scope: 'Only app/loans and lib/api/loans.ts. Use lib/dates.ts. No new packages.',
    done: 'npm test passes, and 3 to 7 March matches the desk’s sign-out sheet.',
    planned: '~ Read the page, the data file and the dates helper\nFrom and To boxes above the table\nKeep loans between the two dates\n! Update the saved test answers if tests fail\nCheck 3 to 7 March on the real page\n? Proceed with this plan?',
    built: '~ Edited 2 files\n= 12 tests passed\n? Allow the browser agent on localhost:3000?\n~ Checked 3 to 7 March\n= Walkthrough ready, with screenshots',
    edge: ['12 tests passed.', '7 March is missing.'],
    evidence: 'Screenshot, 3 to 7 March: 24 loans\n! Newest loan: 6 March, 17:05\nThe desk’s sign-out sheet:\n9 loans on 7 March',
    evidenceMark: 'The whole last day is missing',
    evidenceWhy: 'The filter treats the To date as midnight at the start of 7 March, so every loan from that day drops out.',
    noTest: 'none of the test data fell on a last day',
    edgeAnswer: ['The edge: are loans from the last day there?', 'Date filters most often fail at the edges, and the screenshot already holds the answer.'],
    saw: '3 to 7 March shows nothing from 7 March.',
    right: 'The To date includes the whole of that day.',
    proof: 'Add a test with a loan at 17:30 on the last day. Check the page again and update the walkthrough.',
    fixed: '~ Added the new test first\n! 1 failed: loans late on the last day\n~ Fixed the date check in one file\n= 13 tests passed\n= The page shows 33 loans',
    fixedMark: '24 from before, plus the missing 9',
    rule: '/learn date filters include the whole of the last day',
    ruleWhy: 'nothing in the project said how date ranges should behave',
    after: '= 2 files changed, as planned\n= 13 tests passed\n= 33 loans, the last day included\n= New rule saved in AGENTS.md',
    yourTurn: 'Pick a small, real improvement to a page or tool your team owns, or a practice project. Write a brief with a goal, a scope and at least two done-when checks. Ask for a plan and leave one comment on it. When the walkthrough arrives, check one edge yourself, then save one rule in AGENTS.md.',
    mission: {
      dataLabel: 'A brief and the agent’s walkthrough',
      tag: 'review',
      data: `BRIEF
Goal: the desk can see which loans are overdue.
Done when: all tests pass.
Done when: the overdue list matches the desk's paper list.
Done when: nothing runs off the page on a phone.
Scope: only the Loans page. Do not change the reminder emails.

WALKTHROUGH FROM THE AGENT
Added an Overdue button above the table.
Tests: 12 passed, 0 failed.
Laptop screenshot: Overdue shows 8 loans.
Files changed: page.tsx, loans.ts, reminders.ts.
Everything works as expected.

A FACT FROM THE DESK
The paper list has 11 overdue loans.`,
      rough: 'is this finished?',
      parts: [
        ['Job', 'Compare the walkthrough with the brief, one “done when” line at a time.'],
        ['Evidence', 'For each line, quote the evidence word for word in quotation marks, or write: not shown.'],
        ['Fact', 'Compare every number with the fact from the desk.'],
        ['Scope', 'Name any changed file that the scope does not allow.'],
        ['Verdict', 'End with accept or send back, and the short message I should send to the agent.'],
      ],
      looks: ['Goes through the brief line by line', 'Notices 8 against 11', 'Notices the phone was never shown', 'Spots the file outside the scope'],
      sampleRough: `Yes, this looks finished! The agent added the Overdue button, all 12 tests pass and the screenshot shows the filter working. It also updated the related files so that everything stays in line. You may want to try it on a few more devices before you share it with the team, but overall this is great work.`,
      sampleBetter: `1. Tests pass: shown. "Tests: 12 passed, 0 failed."
2. Matches the paper list: no. "Overdue shows 8 loans", but "The paper list has 11 overdue loans." Three are missing.
3. Fits on a phone: not shown. The only screenshot is from a laptop.
4. Scope: reminders.ts was changed, and the brief says "Do not change the reminder emails."
Verdict: send back.
Message: Overdue shows 8 loans and the paper list has 11. Find the missing 3 and add a test for them. Undo reminders.ts. Send a phone screenshot.`,
    },
  },

  health: {
    problem: 'The clinic’s rota coordinator wants to filter the Shift swaps page by date, to answer “which shifts this week still have nobody?” You will build it with an Antigravity agent your organisation allows. Watch the agent show its work, and decide what to accept.',
    file: 'Shift swaps, made-up staff',
    wish: 'Add a date filter to swaps.',
    wrong: '~ Edited 6 files\n! Added a new date package\n! Filter added. Everything works!',
    goal: 'The rota coordinator can see open shifts between two dates.',
    scope: 'Only app/swaps and lib/api/swaps.ts. Do not change who approves a swap. No new packages.',
    done: 'npm test passes, and 3 to 9 March matches the rota on the wall.',
    planned: '~ Read the page, the data file and the dates helper\nFrom and To boxes above the list\nKeep open shifts between the two dates\n! Update the saved test answers if tests fail\nCheck 3 to 9 March on the real page\n? Proceed with this plan?',
    built: '~ Edited 2 files\n= 10 tests passed\n? Allow the browser agent on localhost:3000?\n~ Checked 3 to 9 March\n= Walkthrough ready, with screenshots',
    edge: ['10 tests passed.', 'Sunday night is missing.'],
    evidence: 'Screenshot, 3 to 9 March: 6 open shifts\n! Last row: Sunday 9 March, day shift\nThe rota on the wall:\nSunday night still needs 1 nurse',
    evidenceMark: 'The Sunday night shift is missing',
    evidenceWhy: 'That shift starts at 20:00 on 9 March and ends at 08:00 on 10 March. The filter keeps only shifts that finish inside the range, so it drops out.',
    noTest: 'none of the made-up shifts ran past midnight on the last day',
    edgeAnswer: ['The edge: is the last night shift there?', 'Night shifts cross midnight, so the last evening is where a date filter is most likely to go wrong.'],
    saw: '3 to 9 March leaves out Sunday night, which starts at 20:00 on 9 March.',
    right: 'A shift belongs to the day it starts.',
    proof: 'Add a test with a night shift on the last day. Check the page again and update the walkthrough.',
    fixed: '~ Added the new test first\n! 1 failed: a night that starts on the last day\n~ Fixed the date check in one file\n= 11 tests passed\n= The page shows 7 open shifts',
    fixedMark: '6 from before, plus Sunday night',
    rule: '/learn a shift belongs to the day it starts, night shifts included',
    ruleWhy: 'everyone at the clinic knows which day a night shift belongs to, so nobody had written it down',
    after: '= 2 files changed, as planned\n= 11 tests passed\n= 7 open shifts, Sunday night included\n= New rule saved in AGENTS.md',
    yourTurn: 'Pick a small, real improvement to a staff page with nothing about patients in it, or a practice project. Write a brief with a goal, a scope and at least two done-when checks. Ask for a plan and leave one comment on it. When the walkthrough arrives, check one edge yourself, then save one rule in AGENTS.md.',
    mission: {
      dataLabel: 'A brief and the agent’s walkthrough',
      tag: 'review',
      data: `BRIEF
Goal: the coordinator can see which night shifts are still open.
Done when: all tests pass.
Done when: the list matches the rota on the wall.
Done when: nothing runs off the page on a phone.
Scope: only the Shift swaps page. Do not change who approves a swap.

WALKTHROUGH FROM THE AGENT
Added an Open nights button above the list.
Tests: 10 passed, 0 failed.
Laptop screenshot: Open nights shows 3 shifts.
Files changed: page.tsx, swaps.ts, approvals.ts.
Everything works as expected.

A FACT FROM THE CLINIC
The rota on the wall has 5 open night shifts.`,
      rough: 'is this finished?',
      parts: [
        ['Job', 'Compare the walkthrough with the brief, one “done when” line at a time.'],
        ['Evidence', 'For each line, quote the evidence word for word in quotation marks, or write: not shown.'],
        ['Fact', 'Compare every number with the fact from the clinic.'],
        ['Scope', 'Name any changed file that the scope does not allow.'],
        ['Verdict', 'End with accept or send back, and the short message I should send to the agent.'],
      ],
      looks: ['Goes through the brief line by line', 'Notices 3 against 5', 'Notices the phone was never shown', 'Spots the file outside the scope'],
      sampleRough: `Yes, this looks finished! The agent added the Open nights button, all 10 tests pass and the screenshot shows the filter working. It also updated the related files so that everything stays in line. You may want to try it on a few more devices before you share it with the team, but overall this is great work.`,
      sampleBetter: `1. Tests pass: shown. "Tests: 10 passed, 0 failed."
2. Matches the rota: no. "Open nights shows 3 shifts", but "The rota on the wall has 5 open night shifts." Two are missing.
3. Fits on a phone: not shown. The only screenshot is from a laptop.
4. Scope: approvals.ts was changed, and the brief says "Do not change who approves a swap."
Verdict: send back.
Message: Open nights shows 3 shifts and the rota has 5. Find the missing 2 and add a test for them. Undo approvals.ts. Send a phone screenshot.`,
    },
  },

  finance: {
    problem: 'At month end, your team wants to filter the Expense claims page by date and agree the month to the ledger. You will build it with an Antigravity agent your company allows. Watch the agent show its work, and decide what to accept.',
    file: 'Expense claims, made-up data',
    wish: 'Add a date filter to claims.',
    wrong: '~ Edited 6 files\n! Added a new date package\n! Filter added. Everything works!',
    goal: 'Finance can filter /claims by the day a claim was submitted.',
    scope: 'Only app/claims and lib/api/claims.ts. Do not change any amount or approval. No new packages.',
    done: 'npm test passes, and 1 to 31 March agrees to the expense ledger.',
    planned: '~ Read the page, the data file and the dates helper\nFrom and To boxes above the table\nKeep claims between the two dates\n! Update the saved test answers if tests fail\nCheck 1 to 31 March on the real page\n? Proceed with this plan?',
    built: '~ Edited 2 files\n= 20 tests passed\n? Allow the browser agent on localhost:3000?\n~ Checked 1 to 31 March\n= Walkthrough ready, with screenshots',
    edge: ['20 tests passed.', '31 March is missing.'],
    evidence: 'Screenshot, March: 41 claims, 17,890\n! Newest claim: 30 March, 16:40\nThe expense ledger, March:\n58 claims, 24,310',
    evidenceMark: '17 claims and 6,420 short',
    evidenceWhy: 'The filter treats the To date as midnight at the start of 31 March, so all 17 claims from the busiest day of the month drop out. They come to exactly 6,420.',
    noTest: 'none of the test data fell on a last day',
    edgeAnswer: ['The edge: are claims from the last day there?', 'Date filters most often fail at the edges, and month end is the edge that matters here.'],
    saw: 'March is 17 claims and 6,420 short of the ledger. All 17 were submitted on 31 March.',
    right: 'The To date includes the whole of that day. Do not adjust any amount.',
    proof: 'Add a test with a claim at 23:30 on the last day. Check the page again and update the walkthrough.',
    fixed: '~ Added the new test first\n! 1 failed: claims late on the last day\n~ Fixed the date check in one file\n= 21 tests passed\n= The page shows 58 claims, 24,310',
    fixedMark: 'Agrees to the ledger',
    rule: '/learn date filters include the whole of the last day, month end included',
    ruleWhy: 'nothing in the project said how date ranges should behave',
    after: '= 2 files changed, no amount touched\n= 21 tests passed\n= 58 claims, 24,310, same as the ledger\n= New rule saved in AGENTS.md',
    yourTurn: 'Pick a small, real improvement to a finance page, on a copy with made-up figures and in a tool your company allows. Write a brief with a goal, a scope and two done-when checks, one a total you can agree to something independent. Comment on the plan, check one edge yourself, then save one rule in AGENTS.md.',
    mission: {
      dataLabel: 'A brief and the agent’s walkthrough',
      tag: 'review',
      data: `BRIEF
Goal: finance can see which claims have no receipt.
Done when: all tests pass.
Done when: the list agrees to the month-end checklist.
Done when: nothing runs off the page on a phone.
Scope: only the Expense claims page. Do not change who approves a claim.

WALKTHROUGH FROM THE AGENT
Added a No receipt button above the table.
Tests: 20 passed, 0 failed.
Laptop screenshot: No receipt shows 8 claims, total 1,940.
Files changed: page.tsx, claims.ts, approvals.ts.
Everything works as expected.

A FACT FROM FINANCE
The checklist has 11 claims without a receipt, total 2,615.`,
      rough: 'is this finished?',
      parts: [
        ['Job', 'Compare the walkthrough with the brief, one “done when” line at a time.'],
        ['Evidence', 'For each line, quote the evidence word for word in quotation marks, or write: not shown.'],
        ['Fact', 'Compare every number with the fact from finance, and show the difference.'],
        ['Scope', 'Name any changed file that the scope does not allow.'],
        ['Verdict', 'End with accept or send back, and the short message I should send to the agent.'],
      ],
      looks: ['Goes through the brief line by line', 'Finds the difference: 3 claims, 675', 'Notices the phone was never shown', 'Spots the file outside the scope'],
      sampleRough: `Yes, this looks finished! The agent added the No receipt button, all 20 tests pass and the screenshot shows the filter working. It also updated the related files so that everything stays in line. You may want to try it on a few more devices before you share it with the team, but overall this is great work.`,
      sampleBetter: `1. Tests pass: shown. "Tests: 20 passed, 0 failed."
2. Agrees to the checklist: no. "No receipt shows 8 claims, total 1,940", but "The checklist has 11 claims without a receipt, total 2,615." Difference: 3 claims, 675.
3. Fits on a phone: not shown. The only screenshot is from a laptop.
4. Scope: approvals.ts was changed, and the brief says "Do not change who approves a claim."
Verdict: send back.
Message: No receipt is 3 claims and 675 short of the checklist. Find them and add a test. Undo approvals.ts. Send a phone screenshot.`,
    },
  },

  it: {
    problem: 'Support leads want to filter the Returns dashboard by date, to answer “how many returns came in last week?” You will build it with an Antigravity agent. Watch the agent show its work, and decide what to accept.',
    file: 'Returns dashboard',
    wish: 'Add a date filter to returns.',
    wrong: '~ Edited 6 files\n! Added a new date package\n! Filter added. Everything works!',
    goal: 'Support leads filter /returns by from and to date.',
    scope: 'Only app/returns and lib/api/returns.ts. Keep the API response shape. No new packages.',
    done: 'npm test passes, and 3 to 7 March in the browser matches the ops report.',
    planned: '~ Read the page, the API and lib/dates.ts\nFrom and To inputs above the table\nFilter createdAt between the two dates\n! Update the snapshots if tests fail\nCheck 3 to 7 March in the browser\n? Proceed with this plan?',
    built: '~ Edited 2 files\n= 14 tests passed\n? Allow the browser agent on localhost:3000?\n~ Checked 3 to 7 March\n= Walkthrough ready, with screenshots',
    edge: ['14 tests passed.', '7 March is missing.'],
    evidence: 'Screenshot, 3 to 7 March: 41 returns\n! Newest return: 6 March, 17:05\nThe operations report:\n17 returns on 7 March',
    evidenceMark: 'The whole last day is missing',
    evidenceWhy: 'The filter treats the To date as midnight at the start of 7 March, so every return from that day drops out.',
    noTest: 'none of the test data fell on an end date',
    edgeAnswer: ['The edge: are returns from the last day there?', 'Date filters most often fail at the boundaries, and the screenshot already holds the answer.'],
    saw: '3 to 7 March shows nothing from 7 March.',
    right: 'To includes the whole of that day, in the user’s time zone.',
    proof: 'Add a test with a return at 23:30 on the end date. Rerun the browser check and update the walkthrough.',
    fixed: '~ Added the new test first\n! 1 failed: returns late on the end date\n~ Fixed the comparison in returns.ts\n= 15 tests passed\n= The page shows 58 returns',
    fixedMark: '41 from before, plus the missing 17',
    rule: '/learn date range filters include the whole end date',
    ruleWhy: 'nothing in the project said how date ranges should behave',
    after: '= 2 files changed, as planned\n= 15 tests passed\n= 58 returns, the end date included\n= New rule saved in AGENTS.md',
    yourTurn: 'Pick a small, real feature or bug in your own repository. Write a brief with a goal, a scope and at least two done-when checks, one in the browser. Ask for a plan and leave one comment on it. When the walkthrough arrives, check one boundary yourself, then save one rule in AGENTS.md.',
    mission: {
      dataLabel: 'A brief and the agent’s walkthrough',
      tag: 'review',
      data: `BRIEF
Goal: support leads can see returns that have waited over 14 days.
Done when: all tests pass.
Done when: the list matches the operations report.
Done when: there is no overflow at 390px.
Scope: only the Returns page and its API. Do not change the refund job.

WALKTHROUGH FROM THE AGENT
Added a Waiting button above the table.
Tests: 14 passed, 0 failed.
Screenshot at 1280px: Waiting shows 8 returns.
Files changed: page.tsx, returns.ts, refund-job.ts.
Everything works as expected.

A FACT FROM OPERATIONS
The report has 11 returns waiting over 14 days.`,
      rough: 'is this finished?',
      parts: [
        ['Job', 'Compare the walkthrough with the brief, one “done when” line at a time.'],
        ['Evidence', 'For each line, quote the evidence word for word in quotation marks, or write: not shown.'],
        ['Fact', 'Compare every number with the fact from operations.'],
        ['Scope', 'Name any changed file that the scope does not allow.'],
        ['Verdict', 'End with accept or send back, and the short message I should send to the agent.'],
      ],
      looks: ['Goes through the brief line by line', 'Notices 8 against 11', 'Notices 390px was never shown', 'Spots the file outside the scope'],
      sampleRough: `Yes, this looks finished! The agent added the Waiting button, all 14 tests pass and the screenshot shows the filter working. It also updated the related files so that everything stays in line. You may want to try it at a few more sizes before you merge it, but overall this is great work.`,
      sampleBetter: `1. Tests pass: shown. "Tests: 14 passed, 0 failed."
2. Matches the report: no. "Waiting shows 8 returns", but "The report has 11 returns waiting over 14 days." Three are missing.
3. No overflow at 390px: not shown. The only screenshot is at 1280px.
4. Scope: refund-job.ts was changed, and the brief says "Do not change the refund job."
Verdict: send back.
Message: Waiting shows 8 returns and the report has 11. Find the missing 3 and add a test for them. Undo refund-job.ts. Send a screenshot at 390px.`,
    },
  },
}

const TAKEAWAY = 'Agent-first work stays trustworthy when every hand-off has a checkpoint: a brief with a scope, a plan you comment on, evidence you read against a fact you know, and a rule that stops the same mistake twice.'

const missionOf = (f) =>
  tryIt('An agent says it has finished. Ask your own AI tool about it twice, and see what each answer finds.', f.mission, {
    see: [2, 6],
    hints: ['Start with the rough question exactly as it is. Notice how easily “finished” is believed.', 'For the second run, add the pieces that make it look for evidence and compare it with a fact.'],
    explain: 'The walkthrough was the same both times. “Is this finished?” invites a yes. Asking for evidence, line by line, against a fact the agent did not have, is what finds the gap. You can do the same check with your own eyes in two minutes.',
  })

function workedOf(f) {
  const brief = [['Goal', f.goal], ['Scope', f.scope], ['Done when', f.done], ['Show me', 'A plan first, then a walkthrough with screenshots.']]
  const comment = ['Comment', 'Do not update saved answers to make tests pass. Explain any failure first.']
  const fix = [['I saw', f.saw], ['Should be', f.right], ['Proof', f.proof]]
  const shot = (head, o) => scene(head, { app: 'Antigravity', file: f.file, ...o })
  return {
    problem: f.problem,
    takeaway: TAKEAWAY,
    yourTurn: f.yourTurn,
    steps: [
      wstep('Send a wish and see what you can check', `One line gives the agent nothing to aim at and nothing to stop it. It chose the files, it added a package nobody asked for, and it decided for itself that the work was finished. It may even be right. The trouble is that you have no way to tell.`, {
        scene: shot(['A wish goes in.', '“Trust me” comes out.'], { parts: [['', f.wish]], reply: f.wrong, marks: [['✗', 'Six files, and nobody agreed which'], ['✗', 'A package you never asked for'], ['✗', '“Everything works”, with no proof']] }),
        say: `Everything works, it says. Does it? You can't tell. There's no plan, no test result and no picture of the page, and it touched more than you expected. An agent that works on its own has to show its work. But it only shows what you ask to see.`,
      }),
      wstep('Write the brief, then read the plan', `A good brief says who it is for, which files may change, what “done” looks like and what you want to see. The plan it asks for is an artifact: a document you can comment on before any file changes. Most of this one is sound. One line is a trap, because a saved answer is what the test compares with. Updating it to match can make a real mistake look like a pass.`, {
        scene: shot(['Brief it.', 'Then read the plan.'], { parts: brief, reply: f.planned, marks: [['✓', 'Nothing has changed yet'], ['✓', 'Only the files you named'], ['✗', 'One line could hide a mistake']] }),
        say: `Four short lines, and now you get a plan before anything changes. Most of it is good. But read it slowly, because one line is a trap. If a test fails, it will change the saved right answer to match. That doesn't fix a mistake. It hides one.`,
      }),
      wstep('Leave one comment, then let it build', `You comment on the risky line and click Proceed with the comment attached. The agent edits the files and runs the tests inside the sandbox, which needs no prompt. It asks once, before its browser visits the copy of the page on your own computer. One question in total, so you still read it.`, {
        think: q('One line says: change the saved test answers if a test fails. What do you do?', ['Comment on that line, then let it proceed', 'You keep a good plan and remove the one risky step, before any file changes.'], [
          ['Let it proceed, since that is routine', 'Routine is the danger. A wrong result can quietly become the new right answer.'],
          ['Reject the plan and do it all yourself', 'Too drastic. One comment fixes the only problem in a good plan.'],
        ]),
        scene: shot(['One comment.', 'Then let it build.'], { parts: [...brief, comment], fresh: 1, reply: f.built, marks: [['✓', 'One comment, not a rewrite'], ['✓', 'It asks once, where it matters']] }),
        say: `You don't rewrite the plan. You leave one comment, on one line, and let it go. It builds, it tests, and it asks you a single question on the way. Then it hands you a walkthrough: what it did, what it checked, and pictures of the result. It all looks good. Almost too good.`,
      }),
      wstep('Check the evidence, not the claim', `${f.evidenceWhy} The tests passed because ${f.noTest}. The screenshot told you more than the test count did, but only because you read it against a fact you already knew.`, {
        think: q('The tests passed and the screenshots look tidy. What do you check first?', f.edgeAnswer, [
          ['The look: do the new boxes fit the page?', 'Worth a glance later, but that is not where a date filter goes wrong.'],
          ['The clock: how long did the tests take?', 'Speed says nothing about whether the right rows are there.'],
        ]),
        scene: shot(f.edge, { parts: [...brief, comment], fresh: 0, reply: f.evidence, marks: [['✓', 'Read against a fact you know'], ['✗', f.evidenceMark], ['✗', 'No test looked at the last day']] }),
        say: `The tests passed, and the page is still wrong. You didn't find it by reading code. You found it by putting the screenshot next to something you already knew. That's your part of the job. The agent brings the evidence, and you bring the fact it doesn't have.`,
      }),
      wstep('Ask for a fix with proof', `You answer in the same conversation: what you saw, what it should be, and the proof you want. The agent writes the new test first, and it fails, which proves the test really catches this mistake. Only then does it fix the date check, and both the tests and the page agree.`, {
        scene: shot(['Say what you saw.', 'Ask for proof.'], { parts: [...brief, comment, ...fix], fresh: 3, reply: f.fixed, marks: [['✓', 'The new test failed first'], ['✓', f.fixedMark]] }),
        say: `Say what you saw, say what it should be, and ask for proof. Look at the order. The new test comes first, and it fails. That's good, because now you know it really catches this mistake. Then comes the fix, and the numbers finally agree with the fact you knew.`,
      }),
      wstep('Save the rule, and compare', `The mistake was not the agent’s alone: ${f.ruleWhy}. You run the learn command, the agent proposes a rule for this project’s AGENTS.md, and you approve it. From now on, every conversation in this project starts with that rule.`, {
        scene: shot(['Same agent.', 'A checkpoint every time.'], { parts: [...brief, comment, ...fix, ['Rule', f.rule]], reply: f.after, marks: [['✓', 'A plan before the work'], ['✓', 'Proof you checked yourself'], ['✓', 'A rule for next time']], before: { prompt: f.wish, reply: f.wrong } }),
        say: `Slide between them. The first answer asked you to trust it. The second one showed you: a plan, a test, and a page you checked yourself. And the last line matters most. You saved the lesson as a rule, so the next agent starts with it, and nobody has to find this mistake twice.`,
      }),
    ],
  }
}

export const workedFor = (field) => workedOf(FIELDS[field])
export const missionFor = (field) => missionOf(FIELDS[field])
