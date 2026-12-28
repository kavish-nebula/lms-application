import { q, scene, tryIt, wstep } from '../../helpers.mjs'

/* ───────── Claude Code: the worked example as scenes, and the task done in a real AI tool ─────────
   One story per field, in the same six scenes: code with no plan, then memory, plan, a failing
   test, the diff and the pull request. The test counts and pull request numbers match the lessons
   and the audio overview: change them together. */

const FIELDS = {
  general: {
    problem: 'The office room-booking page accepts two bookings for the same room at the same time. You have never seen its code. Take the fix from first question to reviewed pull request with Claude Code, and decide at each turn.',
    file: 'roombook',
    wish: 'stop double bookings',
    wrong: '~ Changed 9 files, 312 new lines\n! The page now says “Booking failed”\n! Ran no tests\n! All done!',
    wrongMarks: [['✗', '312 lines to read, no plan'], ['✗', 'Failed why? Nobody can tell'], ['✗', '“Done”, and nothing was tested']],
    memory: 'CLAUDE.md: test commands, how we compare times, and data/live/ is off limits.',
    offLimits: 'the folder with the real bookings',
    plan: 'Read how a booking gets from the page to the file. Propose how to refuse a clash. No code yet.',
    planned: '~ Read Book.tsx, bookings.ts, times.ts\n1. A helper finds bookings that overlap\n2. The server refuses a clash\n! 3. The page says “Booking failed”\n4. Tests at the end\n? Approve this plan?',
    planMark: '“Booking failed” helps nobody',
    fixes: [['Message', 'Say which booking is in the way and when it ends.'], ['You know', 'Ignore bookings marked cancelled.']],
    tests: 'Write them first. Include 10 to 11 followed by 11 to 12, which must be allowed.',
    better: '= 1. Tests first\n= 2. Same room, overlapping, not cancelled\n= 3. The server names the booking in the way\n= 4. The page shows that message\n? Approve, and watch each edit?',
    knowledge: 'A cancelled booking stays in the file, marked as cancelled, and must not block the room. The code does not say that, but you know it.',
    fail: '~ Wrote the tests, then the code\n30 passed, 1 failed\n! 11:00 to 12:00 refused\n! In the way: 10:00 to 11:00',
    failWhy: 'A meeting from 11 to 12 is refused because another one ends at 11. The helper counts a shared edge as an overlap.',
    failAsk: 'One test fails: a meeting that starts exactly when another ends is refused. What do you tell Claude?',
    failWrong: 'That bakes the mistake in. Nobody could book a room straight after another meeting.',
    green: '= 31 passed. Typecheck clean.\n~ You run /diff\n= 3 files changed, as planned\n! Checks new bookings only',
    gap: 'Moving a booking skips the check',
    gapWhy: 'The check sits only where a new booking is saved. People also move bookings, and a move goes through a different part of the file. Somebody could book 9 o’clock and move it on top of the 11 o’clock meeting.',
    gapAsk: 'All green, but moving a booking skips the check. What do you send back?',
    more: 'Check moved bookings too, but a booking must not clash with itself. Add a test for each and show me the output.',
    after: '= Refuses clashes, new or moved\n= Names the booking in the way\n= 33 passed. Typecheck clean.\n? Allowed: git push -u origin fix/booking-clashes\n= Pull request #57, waiting for a colleague',
    afterMark: 'Moved bookings are covered',
    yourTurn: 'Pick one small change to a page or tool your organisation lets you work on, or a practice project. Run /init and trim the result to under 30 lines, use /plan before any code, ask for a failing test first, and before you commit, write down one thing the tests did not cover.',
    mission: {
      dataLabel: 'Notes on the room-booking page',
      tag: 'notes',
      data: `Page: roombook, our office room-booking page.
Files: Book.tsx is the page. bookings.ts saves a booking. times.ts compares times.
Booking 1: Blue room, Monday 10:00 to 11:00, Ana
Booking 2: Blue room, Monday 11:00 to 12:00, Ben
Booking 3: Blue room, Monday 10:30 to 11:30, Cho
Booking 4: Blue room, Monday 14:00 to 15:00, Dee, cancelled
Booking 5: Blue room, Monday 14:00 to 15:00, Eli
Request from the front desk: stop two people getting the same room.
The folder data/live/ holds the real bookings.`,
      rough: 'stop double bookings on this page',
      parts: [
        ['Plan first', 'Write no code yet. Give me a plan of five steps at most.'],
        ['Rules', 'Meetings that only touch, such as 10 to 11 and 11 to 12, are allowed. Cancelled bookings never block a room.'],
        ['Tests', 'Start with the tests. Say which of the bookings above must be allowed and which refused.'],
        ['Limits', 'Change only the files named above, and leave data/live/ alone. Quote the line that says why.'],
        ['Question', 'End with one question about something I have not told you.'],
      ],
      looks: ['A plan you can read in a minute, not code', 'Says how it will be tested', 'Stays inside the named files', 'Asks about what is missing'],
      sampleRough: `Sure! Here is the updated code for your booking page. I rewrote Book.tsx, bookings.ts and times.ts, about 140 lines in total. The page now checks the room and the start time, and shows "Booking failed" when the slot is taken. I also cleaned up the files a little. Just paste everything in and you are ready to go!`,
      sampleBetter: `Plan, no code yet:
1. Tests first. Allow booking 2: it starts when booking 1 ends. Refuse booking 3: it overlaps both. Allow booking 5: booking 4 is cancelled.
2. bookings.ts: before saving, look for an overlap in the same room, using times.ts.
3. Book.tsx: say which booking is in the way and when it ends.
Not touched: "The folder data/live/ holds the real bookings."
Question: should the same check run when somebody moves a booking?`,
    },
  },

  health: {
    problem: 'The clinic’s shift-swap page saves a swap without looking at the shifts around it. It should warn when somebody is left with less than 12 hours of rest, this clinic’s own rule. You have never seen its code. Take the change from first question to reviewed pull request with Claude Code.',
    file: 'shift-swap',
    wish: 'check rest on shift swaps',
    wrong: '~ Changed 9 files, 312 new lines\n! The page now says “Swap not allowed”\n! Ran no tests\n! All done!',
    wrongMarks: [['✗', '312 lines to read, no plan'], ['✗', 'It took the decision from the nurse in charge'], ['✗', '“Done”, and nothing was tested']],
    memory: 'CLAUDE.md: test commands, 12 hours of rest is our own rule, and rota/published/ is off limits.',
    offLimits: 'the folder with the published rotas',
    plan: 'Read what happens when two people swap. Propose how to spot less than 12 hours of rest. No code yet.',
    planned: '~ Read Swap.tsx, swaps.ts, shifts.ts\n1. A helper counts hours between two shifts\n2. The server refuses a short rest\n! 3. The page says “Swap not allowed”\n4. Tests at the end\n? Approve this plan?',
    planMark: 'Refusing is not the page’s decision',
    fixes: [['Warn', 'Never refuse. Save it as waiting for the nurse in charge, and show the hours of rest.'], ['You know', 'A night runs 20:00 to 08:00 the next day.']],
    tests: 'Write them first, with made-up staff. Include a night followed by a late.',
    better: '= 1. Tests first, nights included\n= 2. Hours from the end of one shift to the next\n= 3. A short rest is saved as waiting\n= 4. The page shows the hours and who decides\n? Approve, and watch each edit?',
    knowledge: 'On a hard night the nurse in charge may accept a short rest and arrange cover later. And every rota has a trap: a night starts on one day and ends on the next. You know both.',
    fail: '~ Wrote the tests, then the code\n26 passed, 1 failed\n! Monday night, then Tuesday late\n! Expected 5 hours of rest, got 29',
    failWhy: 'Monday night ends on Tuesday at 08:00, and the late starts at 13:00: 5 hours. The helper says 29, because it ended the night on Monday morning.',
    failAsk: 'One test fails: after a night shift, the helper counts 29 hours of rest instead of 5. What do you tell Claude?',
    failWrong: 'That bakes the mistake in. The page would stay silent about the very swap that started all this.',
    green: '= 27 passed. Typecheck clean.\n~ You run /diff\n= 3 files changed, as planned\n! Checks only the person who asked',
    gap: 'The colleague’s rest is never checked',
    gapWhy: 'The check looks at the person who asked for the swap. But a swap moves two people. The colleague who agreed takes on a new shift as well, and nothing looks at their rest.',
    gapAsk: 'All green, but only the person who asked is checked. What do you send back?',
    more: 'Check the colleague who agreed as well, and say who the warning is about. Add a test where only the colleague is short of rest, and show me the output.',
    after: '= Warns when either person is short of rest\n= The nurse in charge decides\n= 28 passed. Typecheck clean.\n? Allowed: git push -u origin feat/rest-warning\n= Pull request #41, waiting for a colleague',
    afterMark: 'Both people are checked',
    yourTurn: 'Pick one small change to a staff tool with no patient information in it, or a practice project. Run /init and trim the result to under 30 lines, use /plan before any code, ask for a failing test first, and before you commit, write down one thing the tests did not cover.',
    mission: {
      dataLabel: 'Notes on the shift-swap page',
      tag: 'notes',
      data: `Page: shift-swap, where our staff swap shifts. The staff below are made up.
Files: Swap.tsx is the page. swaps.ts saves a swap. shifts.ts lists the shift times.
Shifts: early 07:00 to 15:00, late 13:00 to 21:00, night 20:00 to 08:00 the next day.
Swap 1: Nurse A works Monday night, then takes Tuesday late.
Swap 2: Nurse B works Monday early, then takes Tuesday early.
Swap 3: Nurse C works Monday late, then takes Tuesday early.
Our own rule: at least 12 hours between two shifts.
Request from the nurse in charge: spot swaps that leave too little rest.
The folder rota/published/ holds rotas staff already have.`,
      rough: 'check the rest time on this page',
      parts: [
        ['Plan first', 'Write no code yet. Give me a plan of five steps at most.'],
        ['Rules', 'Warn, never refuse: the nurse in charge decides. A night shift ends on the next day.'],
        ['Tests', 'Start with the tests. Give the hours of rest for each swap above, and say which ones must warn.'],
        ['Limits', 'Change only the files named above, and leave rota/published/ alone. Quote the line that says why.'],
        ['Question', 'End with one question about something I have not told you.'],
      ],
      looks: ['A plan you can read in a minute, not code', 'Says how it will be tested', 'Stays inside the named files', 'Asks about what is missing'],
      sampleRough: `Sure! Here is the updated code for your shift-swap page. I rewrote Swap.tsx, swaps.ts and shifts.ts, about 140 lines in total. The page now works out the rest time and refuses the swap when it is too short. I also cleaned up the files a little. Just paste everything in and you are ready to go!`,
      sampleBetter: `Plan, no code yet:
1. Tests first. Swap 1: 5 hours of rest, must warn. Swap 2: 16 hours, no warning. Swap 3: 10 hours, must warn.
2. swaps.ts: count from the end of one shift to the start of the next, using shifts.ts. Mark a short rest as waiting for the nurse in charge.
3. Swap.tsx: show the hours of rest and who decides.
Not touched: "The folder rota/published/ holds rotas staff already have."
Question: a swap changes two people's shifts. Should I check both of them?`,
    },
  },

  finance: {
    problem: 'The finance team needs a Download CSV button on its invoices page. The file must agree with the total on the page and open cleanly in a spreadsheet. You have never seen the code. Take it from first question to reviewed pull request with Claude Code, and decide at each turn.',
    file: 'invoicer',
    wish: 'add a CSV export',
    wrong: '~ Changed 9 files, 312 new lines\n! 1,250.00 is exported as 125000\n! Ran no tests\n! All done!',
    wrongMarks: [['✗', '312 lines to read, no plan'], ['✗', 'Amounts are a hundred times too big'], ['✗', '“Done”, and nothing was tested']],
    memory: 'CLAUDE.md: test commands, amounts are stored in hundredths, and data/closed/ is off limits.',
    offLimits: 'the folder with the closed months',
    plan: 'Read how the invoices page gets its list and total. Propose a CSV export that keeps the filters. No code yet.',
    planned: '~ Read Invoices.tsx, invoices.ts, filters.ts\n1. An export route with sign-in and filters\n! 2. A helper writes amounts as stored\n3. A Download CSV button\n4. Tests at the end\n? Approve this plan?',
    planMark: '1,250.00 would arrive as 125000',
    fixes: [['Amounts', 'Write 1250.00, using formatAmount().'], ['You know', 'The file must add up to the total on the page for the same filters.']],
    tests: 'Write them first, with made-up data. Include a credit note and names with commas.',
    better: '= 1. Tests first, totals included\n= 2. Safe quoting, amounts as 1250.00\n= 3. Sign-in and the page’s own filters\n= 4. The Download CSV button\n? Approve, and watch each edit?',
    knowledge: 'The first thing you would do with the file is add it up and compare it with the page. And you know what usually breaks that: credit notes, and customer names with commas in them.',
    fail: '~ Wrote the tests, then the code\n35 passed, 1 failed\n! Page total: 48,120.00\n! File adds up to: 48,620.00',
    failWhy: 'The file is 500.00 too high. That is twice the made-up credit note of 250.00: it was added instead of taken off.',
    failAsk: 'One test fails: the file is 500.00 higher than the page, and there is one credit note of 250.00. What do you tell Claude?',
    failWrong: 'That bakes the mistake in. Every file with a credit note would be wrong, and the tests would call it right.',
    green: '= 36 passed. Typecheck clean.\n~ You run /diff\n= 3 files changed, as planned\n! Names are written exactly as typed',
    gap: 'A name starting with = runs as a formula',
    gapWhy: 'Customers type their own names. A name that begins with an equals sign would run as a formula when a colleague opens the file in a spreadsheet. This is called CSV or formula injection.',
    gapAsk: 'All green, but a customer name that starts with = would run as a formula. What do you send back?',
    more: 'Put a single quote before any text field that starts with =, +, - or @. Leave the amounts alone. Add a test and show me the output.',
    after: '= The file agrees with the page total\n= Names can’t run as formulas\n= 37 passed. Typecheck clean.\n? Allowed: git push -u origin feat/invoice-csv-export\n= Pull request #86, waiting for a colleague',
    afterMark: 'Safe to open in a spreadsheet',
    yourTurn: 'Pick one small change to a finance tool your company lets you work on, or a practice project with made-up figures. Run /init and trim the result to under 30 lines, use /plan before any code, ask for a failing test on a total first, and before you commit, write down one thing the tests did not cover.',
    mission: {
      dataLabel: 'Notes on the invoices page',
      tag: 'notes',
      data: `Page: invoicer, our invoices page. The customers and amounts below are made up.
Files: Invoices.tsx is the page. invoices.ts sends the list. formatAmount() turns 125000 into 1250.00.
Invoice 1: Acorn Ltd, 1250.00
Invoice 2: Birch, Cole and Co, 900.00
Invoice 3: =Delta Services, 400.00
Credit note 4: Acorn Ltd, 250.00 back to the customer
Total on the page: 2300.00
Request from the finance team: a Download CSV button.
The folder data/closed/ holds the closed months.`,
      rough: 'add a CSV download to this page',
      parts: [
        ['Plan first', 'Write no code yet. Give me a plan of five steps at most.'],
        ['Rules', 'Credit notes are negative. The file must add up to the total on the page.'],
        ['Tests', 'Start with the tests. Show the sum for the entries above, and say which names need care.'],
        ['Limits', 'Change only the files named above, and leave data/closed/ alone. Quote the line that says why.'],
        ['Question', 'End with one question about something I have not told you.'],
      ],
      looks: ['A plan you can read in a minute, not code', 'Says how it will be tested', 'Stays inside the named files', 'Asks about what is missing'],
      sampleRough: `Sure! Here is the code for your CSV download. I rewrote Invoices.tsx and invoices.ts and added a new export library, about 140 lines in total. The button exports all the invoices with their customer names and amounts. I also cleaned up the files a little. Just paste everything in and you are ready to go!`,
      sampleBetter: `Plan, no code yet:
1. Tests first. 1250.00 + 900.00 + 400.00 - 250.00 = 2300.00, the same as the page. Two names need care: the one with a comma, and the one that starts with =.
2. invoices.ts: send the rows with formatAmount(), credit notes as negative amounts.
3. Invoices.tsx: the button, using the filters already chosen.
Not touched: "The folder data/closed/ holds the closed months."
Question: who may download this file? Everyone who can see the page?`,
    },
  },

  it: {
    problem: 'relay, a service you have never worked in, sends each webhook once. If the customer’s endpoint is down for a minute, the event is lost. Take retries from first question to reviewed pull request with Claude Code, and decide at each turn.',
    file: 'relay',
    wish: 'add webhook retries',
    wrong: '~ Changed 9 files, 312 new lines\n! Retries everything, with setTimeout\n! Ran no tests\n! All done!',
    wrongMarks: [['✗', '312 lines to read, no plan'], ['✗', 'Waiting retries vanish at the next deploy'], ['✗', '“Done”, and nothing was tested']],
    memory: 'CLAUDE.md: test commands, background work goes through queue.ts, and server/db/migrations/ is off limits.',
    offLimits: 'the data team’s migrations folder',
    plan: 'Read how a webhook gets from event to endpoint. Propose how to retry failed deliveries. No code yet.',
    planned: '~ Read send.ts, queue.ts, deliver.ts\n1. Wait 10 s, then double, five attempts\n! 2. Retry anything that is not a 2xx\n3. Show attempts on the deliveries page\n4. Tests at the end\n? Approve this plan?',
    planMark: 'A 400 will fail five times the same way',
    fixes: [['Retry', 'Timeouts, 5xx and 429 only. Honour Retry-After.'], ['You know', 'Keep the same event ID on every attempt. Receivers use it to drop duplicates.']],
    tests: 'Write them first, with fake timers. No new libraries.',
    better: '= 1. Tests first\n= 2. Which failures to retry, and when\n= 3. Requeue with the original event ID\n= 4. Attempts on the deliveries page\n? Approve, and watch each edit?',
    knowledge: 'Customers use the event ID to drop duplicates, so every attempt must carry the same one. The code does not say that, but you know it.',
    fail: '~ Wrote the tests, then the code\n41 passed, 1 failed\n! 429 with Retry-After: 120\n! Expected 120000 ms, got 10000',
    failWhy: 'The endpoint asked for two minutes. The helper returns its usual first delay of ten seconds, because it never looks at the header.',
    failAsk: 'One test fails: a 429 asks for 120 seconds, and the helper waits 10. What do you tell Claude?',
    failWrong: 'That bakes the bug in. An endpoint that asked for two minutes would be hit again after ten seconds.',
    green: '= 42 passed. Typecheck clean.\n~ You run /diff\n= 3 files changed, as planned\n! Logs the URL and headers of every failure',
    gap: 'Customer tokens end up in the logs',
    gapWhy: 'The headers carry the customer’s own Authorization token and your signature, and customers put keys in URLs too. With five attempts per delivery, every outage would write them to the logs again and again.',
    gapAsk: 'All green, but every failed delivery logs the customer’s token. What do you send back?',
    more: 'Log the delivery ID, host, status and attempt only. Add a test that no header value reaches the log, and show me the output.',
    after: '= Retries only what can recover\n= No secrets in the logs\n= 43 passed. Typecheck clean.\n? Allowed: git push -u origin feat/webhook-retries\n= Pull request #218, waiting for a teammate',
    afterMark: 'Tokens stay out of the logs',
    yourTurn: 'Pick a small ticket in your own repository. Run /init and trim the result to under 30 lines, use /plan before any code, ask for a failing test first, and before you commit, write down one thing the tests did not cover.',
    mission: {
      dataLabel: 'Notes on the webhook service',
      tag: 'notes',
      data: `Service: relay sends webhooks to customers.
Files: send.ts sends an event. queue.ts runs background work. deliver.ts is the worker.
Delivery 1: 200 OK
Delivery 2: timed out after 10 seconds
Delivery 3: 503 Service Unavailable
Delivery 4: 400 Bad Request
Delivery 5: 429 Too Many Requests, Retry-After: 120
Request from support: stop losing events when an endpoint is down.
The folder server/db/migrations/ belongs to the data team.`,
      rough: 'add retries to this service',
      parts: [
        ['Plan first', 'Write no code yet. Give me a plan of five steps at most.'],
        ['Rules', 'Retry only what can recover. Honour Retry-After. Keep the same event ID on every attempt.'],
        ['Tests', 'Start with the tests. Say for each delivery above whether to retry it, and after how long.'],
        ['Limits', 'Change only the files named above, and leave server/db/migrations/ alone. Quote the line that says why.'],
        ['Question', 'End with one question about something I have not told you.'],
      ],
      looks: ['A plan you can read in a minute, not code', 'Says how it will be tested', 'Stays inside the named files', 'Asks about what is missing'],
      sampleRough: `Sure! Here is the updated code with retries. I rewrote send.ts, queue.ts and deliver.ts, about 140 lines in total, and added a retry library. Every failed delivery is now sent again up to five times with setTimeout. I also cleaned up the files a little. Just paste everything in and you are ready to go!`,
      sampleBetter: `Plan, no code yet:
1. Tests first. Delivery 1: done. 2 and 3: retry after 10 s, then double. 4: no retry, it will fail the same way. 5: retry after 120 s.
2. deliver.ts: decide whether to retry, and requeue through queue.ts so that it survives a deploy.
3. send.ts: keep the original event ID on every attempt.
Not touched: "The folder server/db/migrations/ belongs to the data team."
Question: what should happen to an event after the last attempt fails?`,
    },
  },
}

const TAKEAWAY = 'Claude Code is fastest when you do the parts only you can do: give it the memory it cannot discover, agree the plan, hand it a check that passes or fails, and read the diff with real users in mind.'

const missionOf = (f) =>
  tryIt('Ask your own AI tool for a change. Then ask for a plan first and see what changes.', f.mission, {
    see: [2, 2],
    hints: ['Start with the rough line exactly as it is. Watch how quickly you get code nobody agreed on.', 'For the second run, add the pieces that let you correct the approach while it is still words.'],
    explain: 'This works in any AI chat, and in Claude Code it is what plan mode is for. A plan of three lines takes a minute to correct. The same mistake found in 140 lines of code takes an afternoon.',
  })

function workedOf(f) {
  const start = [['Memory', f.memory], ['Plan mode', f.plan]]
  const agreed = [...start, ...f.fixes, ['Tests', f.tests]]
  const keep = ['You', 'Keep the test. Fix the code.']
  const all = [...agreed, keep, ['Gap', f.more], ['Ship', 'Create a branch, commit, push and open a pull request.']]
  const shot = (head, o) => scene(head, { app: 'Claude Code', file: f.file, ...o })
  return {
    problem: f.problem,
    takeaway: TAKEAWAY,
    yourTurn: f.yourTurn,
    steps: [
      wstep('Watch what happens without a plan', `Claude Code can write a lot of code in a minute, and that is the trouble. With no plan, its first guess about the approach is already spread over nine files before you see it. Reading and unpicking that takes far longer than agreeing the approach would have.`, {
        scene: shot(['One line in.', '312 lines out.'], { parts: [['', f.wish]], reply: f.wrong, marks: f.wrongMarks }),
        say: `Fast, isn't it? A few words, and hundreds of lines come back. But nobody agreed how it should work, nothing was tested, and one of its guesses is already wrong. Now you have to find that guess inside all this code. Let's start again, and spend one minute first.`,
      }),
      wstep('Give it a memory, then ask for a plan', `Run /init once and cut the result down to what Claude cannot work out by itself. Protect ${f.offLimits} with a deny rule in .claude/settings.json as well, because a rule must hold every time. Then use plan mode: Claude reads the code and proposes an approach, and changes nothing until you approve.`, {
        think: q('That is a lot of code to unpick. What should you ask for first?', ['Read the code and propose a plan, no code yet', 'Now you can correct the approach before any code exists.'], [
          ['The same thing, one file at a time', 'Smaller pieces, but still no agreed approach. The wrong guess is still in there.'],
          ['An explanation of all the new lines', 'You would spend the afternoon reading about an approach you never chose.'],
        ]),
        scene: shot(['Give it a memory.', 'Ask for a plan.'], { parts: start, reply: f.planned, marks: [['✓', 'Four lines to read, and no code yet'], ['✗', f.planMark]] }),
        say: `The memory file holds what Claude can't discover: your commands, your rules, and what it must never touch. Then plan mode. It reads the real code, and gives you a few lines instead of hundreds. And look, the wrong guess is still there. But now it's one line, and you can see it.`,
      }),
      wstep('Correct the plan while it is still words', `${f.knowledge} So you choose “No, keep planning”, add what is missing and ask for the tests first. Then approve with “manually approve edits”, so you can watch the first changes in code you do not know yet.`, {
        scene: shot(['Fix the plan.', 'It’s still only words.'], { parts: agreed, fresh: 3, reply: f.better, marks: [['✓', 'It now knows what only you knew'], ['✓', 'Tests come first']] }),
        say: `This is the cheapest moment to change your mind. You add what only you know, because it isn't written anywhere in the code. And you ask for the tests before the code, so there's something that can say no. One minute of typing, and no code to throw away.`,
      }),
      wstep('Run the tests and read the failure', `Claude writes the tests and runs them before the code exists. They fail, which proves they test something. Then it writes the code, and one test still fails. ${f.failWhy}`, {
        scene: shot(['One test fails.', 'That’s good news.'], { parts: agreed, fresh: 0, reply: f.fail, marks: [['✓', 'The test caught a real mistake'], ['✓', 'It says exactly what is wrong']] }),
        say: `A failing test looks like bad news. It isn't. It found a real mistake, before any person did, and it says exactly what it expected and what it got. That's why the tests came first. So there's one question left: which of the two is wrong, the test or the code?`,
      }),
      wstep('Read the diff for what the tests missed', `${f.gapWhy} The tests pass because nobody thought to test it. Passing tests prove only what the tests check, so read the change yourself with real people in mind.`, {
        think: q(f.failAsk, ['Keep the test, and fix the code to meet it', 'The test holds what you agreed. That is why you wrote it first.'], [
          ['Change what the test expects, so it passes', f.failWrong],
          ['Skip that test for now and move on', 'A skipped test is a known mistake passed on deliberately, and nobody may notice it.'],
        ]),
        scene: shot(['All green.', 'Read the diff anyway.'], { parts: [...agreed, keep], fresh: 1, reply: f.green, marks: [['✓', 'Only the planned files changed'], ['✗', f.gap]] }),
        say: `Everything's green, and this is where many people stop. You read the changes anyway, and you think about the people who'll use it. Then you see it: something nobody wrote a test for. Green only means the tests you have are passing. It says nothing about the ones you don't have.`,
      }),
      wstep('Ask for proof, then open the pull request', `You ask for the gap to be closed, a test for it, and the output. Then Claude creates a branch (a separate copy of the work), commits, and asks before it pushes, because your settings say so. The pull request describes the change and how it was tested, and a colleague approves it before it joins the main copy.`, {
        think: q(f.gapAsk, ['Close the gap, add a test, show the output', 'The gap goes away, and the test keeps it away.'], [
          ['Nothing: the plan did not mention it', 'The plan was yours, and so is the gap. Real people will hit it.'],
          ['Start the whole thing again from the plan', 'The work is nearly right. One precise gap is cheap to close where it is.'],
        ]),
        scene: shot(['Same tool.', 'You did your part.'], { parts: all, reply: f.after, marks: [['✓', f.afterMark], ['✓', 'It asks before anything leaves'], ['✓', 'A person approves the merge']], before: { prompt: f.wish, reply: f.wrong } }),
        say: `Slide between them. It's the same tool, working on the same code. The difference is the parts only you could do: the memory, the plan, the test, and one careful look at the changes. Then it asks before anything leaves your computer, and a colleague has the last word.`,
      }),
    ],
  }
}

export const workedFor = (field) => workedOf(FIELDS[field])
export const missionFor = (field) => missionOf(FIELDS[field])
